import { BleManager, Device, Subscription, State as BleState } from 'react-native-ble-plx';
import { useSyncExternalStore } from 'react';
import { getState, updateSettings } from './store';

const HR_SERVICE = '0000180d-0000-1000-8000-00805f9b34fb';
const HR_MEASUREMENT = '00002a37-0000-1000-8000-00805f9b34fb';

export type HrStatus = 'bluetooth-off' | 'idle' | 'scanning' | 'connecting' | 'connected';
export type Found = { id: string; name: string };
type HrState = { status: HrStatus; bpm: number | null; lastAt: number; deviceName: string | null; found: Found[]; error: string | null };

let s: HrState = { status: 'idle', bpm: null, lastAt: 0, deviceName: null, found: [], error: null };
const listeners = new Set<() => void>();
const set = (patch: Partial<HrState>) => {
  s = { ...s, ...patch };
  listeners.forEach((l) => l());
};

export const getHr = () => s;
export function useHr<T>(select: (h: HrState) => T): T {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => select(s),
  );
}

/** Current bpm, or null if the strap has been silent for 5+ seconds. */
export function liveBpm(): number | null {
  return s.bpm != null && Date.now() - s.lastAt < 5000 ? s.bpm : null;
}

let manager: BleManager | null = null;
let monitor: Subscription | null = null;
let disconnectSub: Subscription | null = null;
let connectedId: string | null = null;
let userDisconnected = false;
let scanTimer: ReturnType<typeof setTimeout> | null = null;

function mgr() {
  if (!manager) {
    manager = new BleManager();
    manager.onStateChange((st) => {
      if (st === BleState.PoweredOff) set({ status: 'bluetooth-off', bpm: null });
      else if (st === BleState.PoweredOn && s.status === 'bluetooth-off') {
        set({ status: 'idle' });
        autoConnect();
      }
    }, true);
  }
  return manager;
}

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function b64ToBytes(b64: string): number[] {
  const clean = b64.replace(/=+$/, '');
  const out: number[] = [];
  let buf = 0;
  let bits = 0;
  for (const ch of clean) {
    const v = B64.indexOf(ch);
    if (v < 0) continue;
    buf = (buf << 6) | v;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out.push((buf >> bits) & 0xff);
    }
  }
  return out;
}

// Bluetooth Heart Rate Measurement (0x2A37): byte 0 flags, bit 0 = 16-bit value.
function parseHr(b64: string): number | null {
  const b = b64ToBytes(b64);
  if (b.length < 2) return null;
  const v = b[0] & 0x01 ? b[1] | (b[2] << 8) : b[1];
  return v > 20 && v < 250 ? v : null;
}

/** Look for any Bluetooth heart rate monitor (Fitbit Air, chest straps, watches in HR-sharing mode). */
export function startScan(autoPickId?: string) {
  const m = mgr();
  stopScan();
  set({ status: 'scanning', found: [], error: null });
  m.startDeviceScan([HR_SERVICE], null, (err, dev) => {
    if (err) {
      set({ status: 'idle', error: err.message });
      return;
    }
    if (!dev) return;
    const name = dev.name || dev.localName || 'Heart rate monitor';
    if (!s.found.some((f) => f.id === dev.id)) set({ found: [...s.found, { id: dev.id, name }] });
    if (autoPickId && dev.id === autoPickId) connect(dev.id, name);
  });
  scanTimer = setTimeout(() => {
    stopScan();
    if (s.status === 'scanning') set({ status: 'idle' });
  }, 20000);
}

export function stopScan() {
  if (scanTimer) clearTimeout(scanTimer);
  scanTimer = null;
  manager?.stopDeviceScan();
}

export async function connect(id: string, name: string) {
  const m = mgr();
  stopScan();
  userDisconnected = false;
  set({ status: 'connecting', error: null });
  try {
    let d: Device = await m.connectToDevice(id, { autoConnect: false, timeout: 15000 });
    d = await d.discoverAllServicesAndCharacteristics();
    connectedId = id;
    updateSettings({ deviceId: id, deviceName: name });
    set({ status: 'connected', deviceName: name });
    monitor?.remove();
    monitor = m.monitorCharacteristicForDevice(id, HR_SERVICE, HR_MEASUREMENT, (err, ch) => {
      if (err || !ch?.value) return;
      const bpm = parseHr(ch.value);
      if (bpm != null) set({ bpm, lastAt: Date.now() });
    });
    disconnectSub?.remove();
    disconnectSub = m.onDeviceDisconnected(id, () => {
      connectedId = null;
      monitor?.remove();
      monitor = null;
      set({ status: 'idle', bpm: null });
      // Lost the strap mid-run (out of range, arm moved): keep trying.
      if (!userDisconnected) setTimeout(() => autoConnect(), 2000);
    });
  } catch (e: any) {
    set({ status: 'idle', error: e?.message ?? 'Could not connect' });
    if (!userDisconnected) setTimeout(() => autoConnect(), 4000);
  }
}

export async function disconnect() {
  userDisconnected = true;
  stopScan();
  if (connectedId) await manager?.cancelDeviceConnection(connectedId).catch(() => {});
  connectedId = null;
  set({ status: 'idle', bpm: null, deviceName: null });
}

export function forget() {
  disconnect();
  updateSettings({ deviceId: null, deviceName: null });
}

/** Reconnect to the last-used monitor if we know one. */
export function autoConnect() {
  const { deviceId } = getState().settings;
  if (!deviceId || s.status === 'connected' || s.status === 'connecting' || userDisconnected) return;
  startScan(deviceId);
}

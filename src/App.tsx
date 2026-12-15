import React, { useEffect, useState } from 'react';
import { Pressable, StatusBar, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { C } from './theme';
import { loadStore, useStore, ModeId } from './store';
import { autoConnect } from './hr';
import { Home } from './screens/Home';
import { Fundamentals, Article } from './screens/Fundamentals';
import { Activity, RunDetail } from './screens/Activity';
import { SettingsScreen, HrMonitor } from './screens/Settings';
import { Setup } from './screens/Setup';
import { Workout } from './screens/Workout';

type Tab = 'home' | 'learn' | 'activity';
type Route =
  | { name: 'tabs' }
  | { name: 'setup'; mode: ModeId }
  | { name: 'workout'; mode: ModeId }
  | { name: 'article'; mode: ModeId }
  | { name: 'run'; id: string }
  | { name: 'settings' }
  | { name: 'hr' };

export default function App() {
  const [tab, setTab] = useState<Tab>('home');
  const [stack, setStack] = useState<Route[]>([{ name: 'tabs' }]);
  const loaded = useStore((s) => s.loaded);
  const runs = useStore((s) => s.runs);

  useEffect(() => {
    loadStore().then(() => autoConnect());
  }, []);

  const push = (r: Route) => setStack((s) => [...s, r]);
  const pop = () => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s));
  const reset = (r?: Route) => setStack(r ? [{ name: 'tabs' }, r] : [{ name: 'tabs' }]);
  const route = stack[stack.length - 1];

  let content: React.ReactNode = null;
  if (!loaded) content = null;
  else if (route.name === 'tabs') {
    content = (
      <View style={{ flex: 1 }}>
        {tab === 'home' ? <Home onMode={(m) => push({ name: 'setup', mode: m })} onSettings={() => push({ name: 'settings' })} onHr={() => push({ name: 'hr' })} /> : null}
        {tab === 'learn' ? <Fundamentals onOpen={(m) => push({ name: 'article', mode: m })} /> : null}
        {tab === 'activity' ? <Activity onOpen={(id) => push({ name: 'run', id })} /> : null}
        <TabBar tab={tab} onTab={setTab} />
      </View>
    );
  } else if (route.name === 'setup') content = <Setup mode={route.mode} onClose={pop} onContinue={() => push({ name: 'workout', mode: route.mode })} />;
  else if (route.name === 'workout')
    content = (
      <Workout
        mode={route.mode}
        onExit={() => reset()}
        onDone={(id) => {
          setTab('activity');
          reset(id ? { name: 'run', id } : undefined);
        }}
        onHr={() => push({ name: 'hr' })}
      />
    );
  else if (route.name === 'article') content = <Article mode={route.mode} onBack={pop} onStart={() => push({ name: 'setup', mode: route.mode })} />;
  else if (route.name === 'run') {
    const run = runs.find((r) => r.id === route.id);
    content = run ? <RunDetail run={run} onBack={pop} /> : null;
  } else if (route.name === 'settings') content = <SettingsScreen onBack={pop} onHr={() => push({ name: 'hr' })} />;
  else if (route.name === 'hr') content = <HrMonitor onBack={pop} />;

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
        {content}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function TabBar({ tab, onTab }: { tab: Tab; onTab: (t: Tab) => void }) {
  const items: { id: Tab; label: string; icon: string }[] = [
    { id: 'home', label: 'Home', icon: '⌂' },
    { id: 'learn', label: 'Fundamentals', icon: '▤' },
    { id: 'activity', label: 'Activity', icon: '☰' },
  ];
  return (
    <View style={{ position: 'absolute', bottom: 30, left: 40, right: 40, height: 76, borderRadius: 38, backgroundColor: '#262935EE', borderWidth: 1, borderColor: '#3A3D4A', flexDirection: 'row', padding: 6 }}>
      {items.map((it) => {
        const on = it.id === tab;
        return (
          <Pressable key={it.id} onPress={() => onTab(it.id)} style={{ flex: 1, borderRadius: 32, backgroundColor: on ? C.bg : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: on ? C.orange : C.text, fontSize: 22 }}>{it.icon}</Text>
            <Text style={{ color: on ? C.orange : C.text, fontSize: 12, fontWeight: '600', marginTop: 2 }}>{it.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export const C = {
  bg: '#0E1018',
  bgTop: '#151830',
  card: '#1A1C25',
  cardHi: '#22252F',
  border: '#262935',
  text: '#FFFFFF',
  muted: '#8A8FA0',
  dim: '#4A4E5C',
  orange: '#FF4D12',
  green: '#3DDC97',
  yellow: '#F5B82E',
  red: '#E5484D',
  blue: '#4A90E2',
};

export const ZONE_COLORS = ['#6B7080', C.blue, C.green, C.yellow, '#FF7A3D', C.red];

export const MODE_META = {
  zone2: { kicker: 'ZONE TRAINING', title: 'Zone 2', color: C.green },
  race: { kicker: 'PACE TRAINING', title: 'Race Pace', color: '#FF7A3D' },
  speed: { kicker: 'DISTANCE INTERVALS', title: 'Speedwork', color: C.yellow },
  vo2: { kicker: 'TIMED INTERVALS', title: 'VO₂ Max', color: C.red },
} as const;

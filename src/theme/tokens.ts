export type Scheme = 'light' | 'dark';

export type Palette = {
  paper: string;
  surface: string;
  surface2: string;
  surface3: string;
  surfaceGlass: string;
  ink: string;
  inkSoft: string;
  muted: string;
  line: string;
  warm: string;
  warmInk: string;
  control: string;
  controlInk: string;
  clay: string;
  accent: string;
  accentGlow: string;
  accentOn: string;
  violet: string;
  rose: string;
  amber: string;
  danger: string;
  mango: string;
  sky: string;
  leaf: string;
};

export const palettes: Record<Scheme, Palette> = {
  light: {
    paper: '#F7F2EB',
    surface: '#FFFFFF',
    surface2: '#F1ECE4',
    surface3: '#E8E0D5',
    surfaceGlass: 'rgba(247, 242, 235, 0.96)',
    ink: '#1C1B19',
    inkSoft: '#3A3631',
    muted: '#8A8178',
    line: '#E5DDD2',
    warm: '#F1ECE4',
    warmInk: '#1C1B19',
    control: '#F1ECE4',
    controlInk: '#1C1B19',
    clay: '#D9663D',
    accent: '#D9663D',
    accentGlow: 'rgba(217, 102, 61, 0.14)',
    accentOn: '#FFFFFF',
    violet: '#8A8178',
    rose: '#D9663D',
    amber: '#D9A441',
    danger: '#B33A2B',
    mango: '#F6D8C7',
    sky: '#8A8178',
    leaf: '#4E8B57',
  },
  dark: {
    paper: '#0D0D0F',
    surface: '#16161A',
    surface2: '#1E1E23',
    surface3: '#2A2A31',
    surfaceGlass: 'rgba(13, 13, 15, 0.96)',
    ink: '#F2EDE4',
    inkSoft: '#D8D2C6',
    muted: '#8C857B',
    line: '#2A2A31',
    warm: '#1E1E23',
    warmInk: '#F2EDE4',
    control: '#1E1E23',
    controlInk: '#F2EDE4',
    clay: '#C9A96A',
    accent: '#C9A96A',
    accentGlow: 'rgba(201, 169, 106, 0.16)',
    accentOn: '#0D0D0F',
    violet: '#8C857B',
    rose: '#C9A96A',
    amber: '#C9A96A',
    danger: '#E06A5A',
    mango: '#3A2E22',
    sky: '#8C857B',
    leaf: '#6FBF7A',
  },
};

export function cssVariablesFor(scheme: Scheme) {
  const p = palettes[scheme];

  return {
    '--color-paper': p.paper,
    '--color-surface': p.surface,
    '--color-surface-2': p.surface2,
    '--color-surface-3': p.surface3,
    '--color-ink': p.ink,
    '--color-ink-soft': p.inkSoft,
    '--color-muted': p.muted,
    '--color-line': p.line,
    '--color-warm': p.warm,
    '--color-warm-ink': p.warmInk,
    '--color-control': p.control,
    '--color-control-ink': p.controlInk,
    '--color-clay': p.clay,
    '--color-accent': p.accent,
    '--color-accent-on': p.accentOn,
    '--color-danger': p.danger,
    '--color-mango': p.mango,
    '--color-sky': p.sky,
    '--color-leaf': p.leaf,
  } satisfies Record<`--${string}`, string>;
}
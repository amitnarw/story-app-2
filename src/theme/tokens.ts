export type Scheme = 'light' | 'dark';

export type Palette = {
  paper: string;
  surface: string;
  surface2: string;
  surface3: string;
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
  accentOn: string;
  danger: string;
};

export const palettes: Record<Scheme, Palette> = {
  light: {
    paper: '#FBF8F3', // Creamy book page parchment
    surface: '#FFFDF9', // Pristine book card surface
    surface2: '#F3ECE1', // Soft warm spine line & elevated cards
    surface3: '#E7DDD0',
    ink: '#1A1715', // Warm dark book ink
    inkSoft: '#443C35',
    muted: '#85786B',
    line: '#E2D9CC',
    warm: '#5D4738',
    warmInk: '#FAF7F2',
    control: '#EFE8DC',
    controlInk: '#1A1715',
    clay: '#9C4A38', // Leather bookbinding crimson/terracotta
    accent: '#8E3424', // Editorial crimson accent
    accentOn: '#FFFFFF',
    danger: '#A83226',
  },
  dark: {
    paper: '#0F0D0C', // Midnight espresso for night reading
    surface: '#1C1715', // Elevated night surface
    surface2: '#2A2320',
    surface3: '#3D332E',
    ink: '#F7F2EA', // Soft ivory ink
    inkSoft: '#D6CCC0',
    muted: '#998D83',
    line: '#362D27',
    warm: '#6B5445',
    warmInk: '#F7F2EA',
    control: '#2A2320',
    controlInk: '#F7F2EA',
    clay: '#E2785B', // Warm terracotta flame
    accent: '#DE6B50',
    accentOn: '#14100E',
    danger: '#E5695C',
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
  } satisfies Record<`--${string}`, string>;
}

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
};

export const palettes: Record<Scheme, Palette> = {
  // Warm, Cozy Light Storybook Theme (Pratilipi / Kindle Paper style)
  light: {
    paper: '#FDFBF7', // Warm cozy story paper
    surface: '#FFFFFF', // Clean card surface
    surface2: '#F5EFE6', // Soft warm cream
    surface3: '#EBE2D5', // Soft border
    surfaceGlass: 'rgba(255, 255, 255, 0.94)',
    ink: '#1C1917', // Deep warm charcoal (easy on the eyes)
    inkSoft: '#44403C', // Readable body text
    muted: '#78716C', // Soft stone
    line: '#E7E0D6', // Subtle warm border
    warm: '#F5EFE6',
    warmInk: '#7C2D12',
    control: '#F5EFE6',
    controlInk: '#1C1917',
    clay: '#E11D48',
    accent: '#DC2626', // Warm story crimson (like classic Hindi storybooks)
    accentGlow: 'rgba(220, 38, 38, 0.15)',
    accentOn: '#FFFFFF',
    violet: '#7C3AED',
    rose: '#E11D48',
    amber: '#D97706',
    danger: '#DC2626',
  },
  // Cozy Night Reading Mode (Warm espresso & soft cream text)
  dark: {
    paper: '#141211', // Deep cozy warm espresso (never harsh blue/neon)
    surface: '#1F1B19', // Elevated night card
    surface2: '#2B2623', // Warm secondary
    surface3: '#3A332F', // Highlight
    surfaceGlass: 'rgba(31, 27, 25, 0.94)',
    ink: '#F5EFE6', // Soft cream text (gentle on night eyes)
    inkSoft: '#D6CCC2', // Readable night body
    muted: '#A89F91', // Muted label
    line: '#332D28', // Soft night border
    warm: '#2B2623',
    warmInk: '#F5EFE6',
    control: '#2B2623',
    controlInk: '#F5EFE6',
    clay: '#FB7185',
    accent: '#EF4444', // Warm night red
    accentGlow: 'rgba(239, 68, 68, 0.2)',
    accentOn: '#FFFFFF',
    violet: '#A78BFA',
    rose: '#FB7185',
    amber: '#FBBF24',
    danger: '#EF4444',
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

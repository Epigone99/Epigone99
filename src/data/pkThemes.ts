export type PkThemeId =
  | 'monochrome-wireframe'
  | 'obsidian-slate'
  | 'stealth-glass'
  | 'cosmic-telemetry'
  | 'neon-hud'
  | 'crimson-ember';

export interface PkTheme {
  id: PkThemeId;
  shortLabel: string;
  name: string;
  description: string;
  bgRgb: [number, number, number];
  panelRgb: [number, number, number];
  fg: string;
  fgMuted: string;
  accent: string;
  accentRgb: [number, number, number];
  accentSecondary: string;
  accentSecondaryRgb: [number, number, number];
  border: string;
  borderSubtle: string;
  borderStrong: string;
  danger: string;
  radius: string;
  /** High-contrast text color used on solid accent-filled buttons/badges */
  onAccent: string;
}

export const PK_THEMES: Record<PkThemeId, PkTheme> = {
  'monochrome-wireframe': {
    id: 'monochrome-wireframe',
    shortLabel: 'MONO',
    name: 'Monochrome / Wireframe',
    description: 'Noir transparent et lignes blanches/acier ultra-sobres, esthétique terminal industriel pur.',
    bgRgb: [9, 9, 12],
    panelRgb: [20, 21, 26],
    fg: '#f4f4f5',
    fgMuted: '#a1a1aa',
    accent: '#f4f4f5',
    accentRgb: [244, 244, 245],
    accentSecondary: '#71717a',
    accentSecondaryRgb: [113, 113, 122],
    border: 'rgba(255, 255, 255, 0.18)',
    borderSubtle: 'rgba(255, 255, 255, 0.08)',
    borderStrong: 'rgba(244, 244, 245, 0.58)',
    danger: '#ef4444',
    radius: '2px',
    onAccent: '#09090c',
  },
  'obsidian-slate': {
    id: 'obsidian-slate',
    shortLabel: 'SLATE',
    name: 'Obsidian Slate',
    description: 'Noir pur et nuances gris acier minimalistes, sobriété architecturale.',
    bgRgb: [7, 8, 10],
    panelRgb: [19, 21, 26],
    fg: '#e5e7eb',
    fgMuted: '#6b7280',
    accent: '#d1d5db',
    accentRgb: [209, 213, 219],
    accentSecondary: '#4b5563',
    accentSecondaryRgb: [75, 85, 99],
    border: 'rgba(156, 163, 175, 0.20)',
    borderSubtle: 'rgba(107, 114, 128, 0.10)',
    borderStrong: 'rgba(209, 213, 219, 0.52)',
    danger: '#ef4444',
    radius: '2px',
    onAccent: '#07080a',
  },
  'stealth-glass': {
    id: 'stealth-glass',
    shortLabel: 'GLASS',
    name: 'Stealth & Glass',
    description: 'Verre fumé noir translucide, bordures fines cyan glacé.',
    bgRgb: [9, 13, 21],
    panelRgb: [19, 27, 41],
    fg: '#e2e8f0',
    fgMuted: '#94a3b8',
    accent: '#00f0ff',
    accentRgb: [0, 240, 255],
    accentSecondary: '#38bdf8',
    accentSecondaryRgb: [56, 189, 248],
    border: 'rgba(0, 240, 255, 0.22)',
    borderSubtle: 'rgba(148, 163, 184, 0.11)',
    borderStrong: 'rgba(0, 240, 255, 0.60)',
    danger: '#f43f5e',
    radius: '6px',
    onAccent: '#090d15',
  },
  'cosmic-telemetry': {
    id: 'cosmic-telemetry',
    shortLabel: 'COSMIC',
    name: 'Cosmic Telemetry',
    description: 'Obsidienne spatiale profonde, vecteurs cyan orbital et signaux vermillon.',
    bgRgb: [6, 8, 12],
    panelRgb: [15, 20, 29],
    fg: '#e8edf3',
    fgMuted: '#6b7b8d',
    accent: '#38bdf8',
    accentRgb: [56, 189, 248],
    accentSecondary: '#ff4b2b',
    accentSecondaryRgb: [255, 75, 43],
    border: 'rgba(56, 189, 248, 0.22)',
    borderSubtle: 'rgba(148, 163, 184, 0.10)',
    borderStrong: 'rgba(56, 189, 248, 0.62)',
    danger: '#ff3b30',
    radius: '1px',
    onAccent: '#06080c',
  },
  'neon-hud': {
    id: 'neon-hud',
    shortLabel: 'NEON',
    name: 'Néon / HUD Futuriste',
    description: 'Transparence sombre avec double lueur néon Cyan électrique et Magenta.',
    bgRgb: [12, 8, 22],
    panelRgb: [26, 17, 44],
    fg: '#f8fafc',
    fgMuted: '#cbd5e1',
    accent: '#00f0ff',
    accentRgb: [0, 240, 255],
    accentSecondary: '#ff007f',
    accentSecondaryRgb: [255, 0, 127],
    border: 'rgba(0, 240, 255, 0.28)',
    borderSubtle: 'rgba(255, 0, 127, 0.14)',
    borderStrong: 'rgba(0, 240, 255, 0.68)',
    danger: '#ff2a85',
    radius: '0px',
    onAccent: '#0c0816',
  },
  'crimson-ember': {
    id: 'crimson-ember',
    shortLabel: 'EMBER',
    name: 'Crimson Ember',
    description: 'Noir profond et lignes rouge-orange incandescentes, contraste thermique futuriste.',
    bgRgb: [9, 7, 9],
    panelRgb: [22, 16, 18],
    fg: '#f5e9e6',
    fgMuted: '#a8877f',
    accent: '#ff4d1a',
    accentRgb: [255, 77, 26],
    accentSecondary: '#ff8533',
    accentSecondaryRgb: [255, 133, 51],
    border: 'rgba(255, 77, 26, 0.26)',
    borderSubtle: 'rgba(255, 133, 51, 0.12)',
    borderStrong: 'rgba(255, 77, 26, 0.65)',
    danger: '#ff1744',
    radius: '2px',
    onAccent: '#090709',
  },
};

export const PK_THEME_ORDER: PkThemeId[] = [
  'monochrome-wireframe',
  'obsidian-slate',
  'stealth-glass',
  'cosmic-telemetry',
  'neon-hud',
  'crimson-ember',
];

export const DEFAULT_PK_THEME: PkThemeId = 'monochrome-wireframe';
export const PK_THEME_STORAGE_KEY = 'pk_portfolio_theme';

export function getInitialPkTheme(): PkThemeId {
  try {
    const saved = localStorage.getItem(PK_THEME_STORAGE_KEY) as PkThemeId | null;
    if (saved && saved in PK_THEMES) return saved;
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_PK_THEME;
}

export function applyPkTheme(themeId: PkThemeId): PkTheme {
  const theme = PK_THEMES[themeId] ?? PK_THEMES[DEFAULT_PK_THEME];
  const root = document.documentElement;
  const [br, bg, bb] = theme.bgRgb;
  const [pr, pg, pb] = theme.panelRgb;
  const [ar, ag, ab] = theme.accentRgb;
  const [sr, sg, sb] = theme.accentSecondaryRgb;

  root.dataset.pkTheme = theme.id;
  root.style.setProperty('--pk-bg', `rgb(${br}, ${bg}, ${bb})`);
  root.style.setProperty('--pk-bg-rgb', `${br}, ${bg}, ${bb}`);
  root.style.setProperty('--pk-bg-rgba', `rgba(${br}, ${bg}, ${bb}, 0.94)`);
  root.style.setProperty('--pk-panel', `rgb(${pr}, ${pg}, ${pb})`);
  root.style.setProperty('--pk-panel-rgb', `${pr}, ${pg}, ${pb}`);
  root.style.setProperty('--pk-panel-rgba', `rgba(${pr}, ${pg}, ${pb}, 0.88)`);
  root.style.setProperty('--pk-fg', theme.fg);
  root.style.setProperty('--pk-muted', theme.fgMuted);
  root.style.setProperty('--pk-accent', theme.accent);
  root.style.setProperty('--pk-accent-rgb', `${ar}, ${ag}, ${ab}`);
  root.style.setProperty('--pk-accent-secondary', theme.accentSecondary);
  root.style.setProperty('--pk-accent-secondary-rgb', `${sr}, ${sg}, ${sb}`);
  root.style.setProperty('--pk-border', theme.border);
  root.style.setProperty('--pk-border-subtle', theme.borderSubtle);
  root.style.setProperty('--pk-border-strong', theme.borderStrong);
  root.style.setProperty('--pk-danger', theme.danger);
  root.style.setProperty('--pk-radius', theme.radius);
  root.style.setProperty('--pk-on-accent', theme.onAccent);

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', `rgb(${br}, ${bg}, ${bb})`);
  }

  try {
    localStorage.setItem(PK_THEME_STORAGE_KEY, theme.id);
  } catch {
    // Ignore storage errors
  }

  return theme;
}

// database/themes.js
// The one place an app changes its colors.
//
// Every widget reads its colors from the framework's tokens (colors.text,
// colors.primary, colors.border...), so a value changed here changes buttons,
// text, inputs, dialogs and every surface at once - no screen has to be
// touched. Theme choice itself is handled by the framework and follows the
// saved or system setting.
import { palettes, registerPalette, getData, saveData, getTheme, applyPalette } from 'flet-box';
import { doodleBackgroundLight, doodleBackgroundDark } from './doodles.js';

// Color theme: one entry per token, starting at the framework's own value.
// Replace a value with a color to change it, or delete a line to keep the
// framework's. Any other token of the palette can be added the same way: this
// object is merged over palettes.light / dark.
const themed = (base) => ({
  // Brand: the indigo of the app, worn by buttons, the active tab and links
  primary: '#4f46e5',
  onPrimary: '#ffffff',
  secondary: '#7c3aed',
  onSecondary: '#ffffff',
  // Text
  text: base.text,
  textSecondary: base.textSecondary,
  textDisabled: base.textDisabled,
  // Surfaces: the page, panels, cards and controls
  background: base.background,
  surface: base.surface,
  card: base.card,
  border: base.border,
  divider: base.divider,
  // Feedback: status only, never decoration
  success: base.success,
  warning: base.warning,
  danger: base.danger,
  error: base.error,
});

// One color theme per mode: a value that reads on white rarely reads on the
// dark page, so they are edited separately.
export const colorTheme = {
  light: themed(palettes.light),
  dark: themed(palettes.dark),
};

// Dark reads the brand as ink on black, so it gets the lifted indigo and the
// dark ink on that fill (6.66:1 either way).
colorTheme.dark.primary = '#818cf8';
colorTheme.dark.onPrimary = '#09090b';
colorTheme.dark.secondary = '#a78bfa';
colorTheme.dark.onSecondary = '#09090b';

// Welcome stage (RootScreen): it sits on its own photo with a dark overlay in
// both modes, so its palette is the same in light and dark. Tokens live here
// so no screen types a colour by hand and check-ui can measure them.
export const landingColors = {
  landingBg: '#090c0f',
  landingInk: '#0e0f0c',
  landingInkSoft: '#454745',
  landingCard: '#ffffff',
  landingOnDark: '#f7f7f2',
  landingOnDarkSoft: '#cececf',
  landingOnDarkMuted: '#9d9e9f',
  landingLime: '#9fe870',
  landingDeepGreen: '#163300',
  landingTile: '#f2fbe9',
  landingMint: '#e2f6d5',
  landingChip: '#d2e6c4'
};

// Both registered palettes carry the landing tokens, so colors.landing* is
// defined whichever mode is on screen.
Object.assign(colorTheme.light, landingColors);
Object.assign(colorTheme.dark, landingColors);

// Frosted glass that follows the theme: white mist in light mode, dark mist
// in dark mode, over a soft brand-tinted backdrop. The screens paint their
// root with `glass` + backdropFilter and the cards with `glassCard`.
const glassTokens = {
  light: {
    glass: 'rgba(255, 255, 255, 0.72)',
    glassBorder: 'rgba(15, 23, 42, 0.10)',
    glassCard: 'rgba(255, 255, 255, 0.82)',
    fieldBg: 'rgba(15, 23, 42, 0.05)',
    appBackdrop: 'linear-gradient(160deg, #eef2ff 0%, #f8fafc 52%, #ede9fe 100%)'
  },
  dark: {
    glass: 'rgba(13, 16, 26, 0.62)',
    glassBorder: 'rgba(255, 255, 255, 0.12)',
    glassCard: 'rgba(255, 255, 255, 0.06)',
    fieldBg: 'rgba(255, 255, 255, 0.08)',
    appBackdrop: 'linear-gradient(160deg, #0b1026 0%, #090c14 55%, #1a1033 100%)'
  }
};
Object.assign(colorTheme.light, glassTokens.light);
Object.assign(colorTheme.dark, glassTokens.dark);

// Hero card (result / total): the blue-to-violet plate of the concept, with
// white ink in both modes. Shared so no screen writes a gradient by hand.
export const heroColors = {
  heroFrom: '#2563eb',
  heroTo: '#7c3aed',
  onHero: '#ffffff',
  heroChip: 'rgba(255, 255, 255, 0.18)',
  heroShadow: 'rgba(79, 70, 229, 0.28)'
};
Object.assign(colorTheme.light, heroColors);
Object.assign(colorTheme.dark, heroColors);

// Doodle backgrounds (banks, money, wallets) per theme — WhatsApp/Telegram style.
// Light theme uses a light green/gray doodle; dark theme uses a blue/green/gold doodle.
// Screens apply these as bgImage over their glass surface so the doodle reads
// through the frosted layer in both modes.
colorTheme.light.doodleBackground = doodleBackgroundLight;
colorTheme.dark.doodleBackground = doodleBackgroundDark;

// Doodle opacity per mode: lighter on light, bolder on dark so it shows through glass.
colorTheme.light.doodleOpacity = '0.18';
colorTheme.dark.doodleOpacity = '0.30';

// The bottom bar is a glass layer over the page image; keep enough alpha for
// the photo to read through while staying legible over light content.
colorTheme.dark.background = '#090c0f';

export const lightColors = { ...palettes.light, ...colorTheme.light };
export const darkColors = { ...palettes.dark, ...colorTheme.dark };

// Registered under the framework's own palette names: setTheme('light') and
// the system preference both open with these colors.
registerPalette('light', lightColors);
registerPalette('dark', darkColors);

// ── Per-token overrides (Ajustes -> Colores) ───────────────────────────────
// What the color modal writes: token -> color, per mode, stored so it
// survives a restart. The base is kept aside because re-registering over the
// live palette would make every change permanent (an override could never be
// undone).
const BASE = { light: { ...lightColors }, dark: { ...darkColors } };
const OVERRIDES_KEY = 'color-theme-overrides.v1';

export const COLOR_TOKENS = [
  'primary',
  'onPrimary',
  'text',
  'textSecondary',
  'background',
  'surface',
  'card',
  'border',
  'success',
  'warning',
  'danger',
  'focusRing',
];

export const COLOR_TOKEN_LABELS = {
  primary: 'Brand',
  onPrimary: 'On brand',
  text: 'Text',
  textSecondary: 'Soft text',
  background: 'Background',
  surface: 'Panel',
  card: 'Card',
  border: 'Border',
  success: 'Success',
  warning: 'Warning',
  danger: 'Danger',
  focusRing: 'Focus',
};

const readOverrides = () => {
  try {
    return getData(OVERRIDES_KEY) || {};
  } catch {
    return {};
  }
};

const paintOverrides = () => {
  const overrides = readOverrides();
  for (const mode of ['light', 'dark']) {
    registerPalette(mode, { ...BASE[mode], ...(overrides[mode] || {}) });
  }
  applyPalette(getTheme());
};

/** The color a token shows right now (override, else the base). */
export const colorValue = (token, mode = getTheme()) =>
  (readOverrides()[mode] || {})[token] || (BASE[mode] || BASE.light)[token] || '#000000';

/** The colors offered for any token: the palette's families and neutrals. */
export const colorSwatches = (mode = getTheme()) => {
  const base = BASE[mode] || BASE.light;
  const names = [
    'primary',
    'secondary',
    'success',
    'warning',
    'danger',
    'info',
    'focusRing',
    'text',
    'textSecondary',
    'background',
    'surface',
    'card',
    'border',
    'gray200',
    'gray400',
    'gray600',
    'gray800',
  ];
  return [...new Set(names.map((name) => base[name]).filter(Boolean))];
};

export const setColorToken = (token, value) => {
  const mode = getTheme();
  const overrides = readOverrides();
  overrides[mode] = { ...(overrides[mode] || {}), [token]: value };
  saveData(OVERRIDES_KEY, overrides);
  paintOverrides();
};

export const resetColorTheme = () => {
  saveData(OVERRIDES_KEY, {});
  paintOverrides();
};

// Saved overrides apply from the first paint, without flashing the base.
const savedOverrides = readOverrides();
for (const mode of ['light', 'dark']) {
  registerPalette(mode, { ...BASE[mode], ...(savedOverrides[mode] || {}) });
}

// database/themes.js
// The one place an app changes its colors.
//
// Every widget reads its colors from the framework's tokens (colors.text,
// colors.primary, colors.border...), so a value changed here changes buttons,
// text, inputs, dialogs and every surface at once - no screen has to be
// touched. Theme choice itself is handled by the framework and follows the
// saved or system setting.
import { palettes, registerPalette, getData, saveData, getTheme, applyPalette } from 'flet-box';

// Color theme: one entry per token, starting at the framework's own value.
// Replace a value with a color to change it, or delete a line to keep the
// framework's. Any other token of the palette can be added the same way: this
// object is merged over palettes.light / dark.
const themed = (base) => ({
  // Brand: buttons, active tab, links, focus ring
  primary: '#0f766e',
  onPrimary: '#ffffff',
  secondary: '#b45309',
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

// The bottom bar is a glass layer over the page image; keep enough alpha for
// the photo to read through while staying legible over light content.
colorTheme.light.glass = 'rgba(255, 255, 255, 0.55)';
colorTheme.dark.glass = 'rgba(24, 24, 27, 0.45)';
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

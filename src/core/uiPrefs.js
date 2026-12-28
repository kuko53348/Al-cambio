// core/uiPrefs.js
// Shell preferences (sidebar pin, rail position): Ajustes edits them and the
// navigation reads them. Chrome, not content.
import { getData, saveData } from 'flet-box';

const KEY = 'app.ui.v1';
const DEFAULTS = { sidebarPinned: true, railPosition: 'center' };

const listeners = new Set();
let state = { ...DEFAULTS };
try {
    Object.assign(state, getData(KEY) || {});
} catch {
    // Storage unavailable (private mode): defaults for this session.
}

export const uiPrefs = {
    get: () => state,

    set(patch) {
        state = { ...state, ...patch };
        try {
            saveData(KEY, state);
        } catch {
            // Storage unavailable: this session keeps the change.
        }
        for (const listener of [...listeners]) listener(state);
    },

    subscribe(listener) {
        listeners.add(listener);
        return () => listeners.delete (listener);
    }
};

/** The pin as the shell reads it: anything but an explicit false is pinned. */
export const sidebarPinnedNow = () => uiPrefs.get().sidebarPinned !== false;

/** @returns {'top' | 'center' | 'bottom'} The rail position, defaulting to center. */
export const currentRailPosition = () => {
    switch (uiPrefs.get().railPosition) {
        case 'top':
            return 'top';
        case 'bottom':
            return 'bottom';
        default:
            return 'center';
    }
};

// ── Apariencia del chrome (misma forma que fletbox-ui del framework) ───────
// Iconos, barra inferior, barra adaptable (lateral) y app bar. Se guardan en
// localStorage y se reflejan en <body data-…> para que CSS/framework las lean.
const APPEARANCE_KEY = 'fletbox-ui';
const APPEARANCE_DEFAULTS = { icons: 'filled', bartheme: 'solid', nav: 'solid', appbar: 'solid' };
const appearanceListeners = new Set();
let appearance = { ...APPEARANCE_DEFAULTS };
try {
    const stored = getData(APPEARANCE_KEY) || {};
    if (stored && typeof stored === 'object') Object.assign(appearance, stored);
} catch {
    // Sin almacenamiento: valores por defecto.
}
const applyAppearance = () => {
    if (typeof document === 'undefined' || !document.body) return;
    for (const key of Object.keys(APPEARANCE_DEFAULTS)) {
        if (appearance[key]) document.body.dataset[key] = appearance[key];
    }
};
applyAppearance();
export const uiAppearance = {
    get: () => ({ ...appearance }),
    set(patch) {
        appearance = { ...appearance, ...patch };
        try {
            saveData(APPEARANCE_KEY, appearance);
        } catch {
            // Sesión solamente.
        }
        applyAppearance();
        for (const listener of [...appearanceListeners]) listener(appearance);
    },
    subscribe(listener) {
        appearanceListeners.add(listener);
        return () => appearanceListeners.delete (listener);
    }
};

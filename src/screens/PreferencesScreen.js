// screens/PreferencesScreen.js
// The app manager: the framework's Settings screen, wired to this app's
// language, background, shell presets, community group and license. Each app
// trims it with its own rows.
import { Container, SettingsScreen, colors } from 'flet-box';
import { APP_NAME, APP_VERSION, APP_REPO, FRAMEWORK_REPO } from '../core/appInfo.js';
import { LANGUAGES, currentLanguage, changeLanguage } from '../core/i18n.js';
import { uiPrefs, sidebarPinnedNow, currentRailPosition } from '../core/uiPrefs.js';
import { BACKGROUNDS, currentBackground, changeBackground } from '../database/backgrounds.js';

export const PreferencesScreen = () => Container({
    flex: 1,
    bgColor: colors.background,
    bgImage: colors.doodleBackground,
    bgRepeat: 'repeat',
    bgSize: '380px auto',
        bgBlur: 3,
    child: SettingsScreen({
        appName: APP_NAME,
        appVersion: APP_VERSION,
        appRepo: APP_REPO,
        frameworkRepo: FRAMEWORK_REPO,
        // Languages: the choice is stored and the app reads it through t().
        languages: LANGUAGES,
        language: currentLanguage().valueOf(),
        // Labels read t() inside the app render, so the language repaints the
        // shell in place - no reload, and deep routes keep working on any host.
        onLanguage: (id) => changeLanguage(id),
        // Theme is the framework's own; the background is this app's gradient.
        backgrounds: BACKGROUNDS,
        background: currentBackground().valueOf(),
        onBackground: (id) => changeBackground(id),
        // The shell's sidebar: the same prefs the navigation reads, applied live.
        sidebarPinned: sidebarPinnedNow(),
        onSidebarPinned: (pinned) => uiPrefs.set({ sidebarPinned: pinned }),
        railPosition: currentRailPosition(),
        onRailPosition: (position) => uiPrefs.set({ railPosition: position })
    })
});

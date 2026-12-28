// app.js - Blank template (welcome, framework home, Settings)
import { runApp, Scaffold, Text, colors, ensureErrorReporter, useState, onBreakpointChange, currentBreakpoint, FloatingActionButton } from 'flet-box';
// Registers this app's design tokens. Without it every screen paints
// with the framework's own palette, and the file that looks like the design
// system is decoration.
import './database/themes.js';
import { APP_NAME, APP_VERSION, APP_REPO, FRAMEWORK_REPO } from './core/appInfo.js';
import { backgroundGradient } from './database/backgrounds.js';
import { NavBar } from './components/NavBar.js';
import { Sidebar } from './components/Sidebar.js';
import { DrawerMenu } from './components/DrawerMenu.js';
import { RootScreen } from './screens/RootScreen.js';
import { HomeScreen, openRatesModal } from './screens/HomeScreen.js';
import { CounterScreen, resetCounter } from './screens/CounterScreen.js';
import { PreferencesScreen } from './screens/PreferencesScreen.js';

// Fill appInfo.js with the repositories this project lives in: the error
// report offers this app's tracker and FletBox's own.
ensureErrorReporter({
    githubRepo: APP_REPO,
    frameworkRepo: FRAMEWORK_REPO,
    appName: APP_NAME,
    appVersion: APP_VERSION
});

const routes = {
    '/': { body: RootScreen, bottomBar: false },
    '/cambio': {
        body: HomeScreen,
        fab: FloatingActionButton({
            icon: 'show_chart',
            label: 'Tasas',
            onPress: openRatesModal,
            backgroundColor: colors.primary,
            foregroundColor: colors.onPrimary,
            'aria-label': 'Tasas',
            position: 'absolute',
            right: 0,
            bottom: '80px'
        })
    },
    '/contador': {
        body: CounterScreen,
        fab: FloatingActionButton({
            icon: 'restart_alt',
            label: 'Reiniciar',
            onPress: resetCounter,
            backgroundColor: colors.primary,
            foregroundColor: colors.onPrimary,
            'aria-label': 'Reiniciar conteo',
            position: 'absolute',
            right: 0,
            bottom: '80px'
        })
    },
    '/ajustes': { body: PreferencesScreen }
};

// Registered once at boot: registering inside App() added a listener on every
// re-render and kept them all, so each resize step fired the old closures too.
const [bpState, setBp] = useState('adaptive-bp', currentBreakpoint());
if (typeof window !== 'undefined') {
    onBreakpointChange((next) => setBp(next || currentBreakpoint()));
}

const App = () => {
    const currentBp = String(bpState);
    const wide = ['md', 'lg', 'xl'].includes(currentBp);
    const drawerMenu = [
        { icon: 'swap_horiz', label: 'Cambio', route: '/cambio' },
        { icon: 'account_balance', label: 'Contador', route: '/contador' },
        { icon: 'settings', label: 'Ajustes', route: '/ajustes' }
    ];

    return Scaffold({
        // The background preset the Settings screen writes, bound reactively.
        gradient: backgroundGradient(),
        routes,
        backgroundColor: colors.background,
        // Same drawer the bottom bar's last button opens.
        drawer: wide ? null : () => DrawerMenu({ items: drawerMenu }),
        closeDrawerOnNavigate: true,
        // One navigation at a time: sidebar above md, bottom bar below it.
        leftNavBar: wide ? () => Sidebar() : null,
        leftNavBarWidth: 240,
        bottomBar: wide ? null : () => NavBar()
    });
};

runApp(App, 'root');

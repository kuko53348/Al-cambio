// components/BottomNav.js - barra de navegación inferior (estilo dashboard oscuro)
import { Container, Icon, Row, colors, getCurrentPath, goTo, openDrawer } from 'flet-box';
import { uiAppearance } from '../core/uiPrefs.js';

// Scaffold re-runs this on every route change, which is why the current path is
// read here rather than passed in by the app.
export const BottomNav = ({ items = [] } = {}) => {
    const navItems = items.length
        ? items.map((item) => (item.action === 'drawer' ? { ...item, route: null, onPress: () => openDrawer() } : item))
        : [
              { icon: 'swap_horiz', label: 'Cambio', route: '/cambio' },
              { icon: 'account_balance', label: 'Contador', route: '/contador' },
              { icon: 'settings', label: 'Ajustes', route: '/ajustes' }
          ];
    const path = getCurrentPath();
    const currentIndex = Math.max(
        0,
        navItems.findIndex((item) => item.route && (path === item.route || (path !== '/' && path.startsWith(item.route))))
    );

    const bar = Container({
        bgColor: colors.card,
        border: '1px solid ' + colors.border,
        borderRadius: 24,
        padding: 8,
        child: Row({
            justifyContent: 'space-around',
            alignItems: 'center',
            gap: 8,
            children: navItems.map((item, index) => {
                const active = index === currentIndex;
                return Container({
                    width: 48,
                    height: 48,
                    borderRadius: 16,
                    bgColor: active ? colors.navActiveBg : 'transparent',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    onPress: () => {
                        if (item.onPress) item.onPress();
                        else if (item.route) goTo(item.route);
                    },
                    child: Icon({
                        name: item.icon,
                        size: 22,
                        color: active ? colors.navActiveIcon : colors.navInactive
                    })
                });
            })
        })
    });

    // El tema de la barra se elige en Ajustes (misma preferencia que el framework).
    const paintBarTheme = (theme) => {
        const base = {
            borderRadius: 24,
            bgColor: colors.card,
            border: '1px solid ' + colors.border,
            boxShadow: 'none',
            backdropFilter: 'none'
        };
        if (theme === 'glass') {
            bar.update({ ...base, bgColor: colors.glass, border: '1px solid ' + colors.glassBorder, backdropFilter: 'blur(16px)' });
        } else if (theme === 'neon') {
            bar.update({
                ...base,
                border: '1px solid ' + colors.primary,
                boxShadow: '0 0 18px color-mix(in srgb, ' + colors.primary + ' 35%, transparent)'
            });
        } else if (theme === 'floating') {
            bar.update({ ...base, borderRadius: 999, bgColor: colors.glass, backdropFilter: 'blur(16px)', boxShadow: '0 12px 30px ' + colors.shadow });
        } else if (theme === 'bounce') {
            bar.update({ ...base, borderRadius: 32, boxShadow: '0 8px 20px ' + colors.shadow });
        } else if (theme === 'spotlight') {
            bar.update({ ...base, boxShadow: '0 0 0 1px ' + colors.border + ', 0 10px 30px ' + colors.shadow });
        } else if (theme === 'neon-wave') {
            bar.update({
                ...base,
                border: '1px solid ' + colors.secondary,
                boxShadow: '0 0 22px color-mix(in srgb, ' + colors.secondary + ' 30%, transparent)'
            });
        } else {
            bar.update(base);
        }
    };
    paintBarTheme(uiAppearance.get().bartheme);

    const wrapper = Container({
        padding: '8px 16px 12px 16px',
        bgColor: colors.background,
        child: bar
    });
    const off = uiAppearance.subscribe((prefs) => paintBarTheme(prefs.bartheme));
    wrapper.onUnmount(off);
    return wrapper;
};

export default BottomNav;

// components/BottomNav.js - barra de navegación inferior (estilo dashboard oscuro)
import { Container, Icon, Row, colors, getCurrentPath, goTo, openDrawer } from 'flet-box';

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

    return Container({
        padding: '8px 16px 12px 16px',
        bgColor: colors.background,
        child: Container({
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
        })
    });
};

export default BottomNav;

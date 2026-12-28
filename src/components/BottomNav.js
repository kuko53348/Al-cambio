// components/BottomNav.js - navegación bottom using Tabs
import { Tabs, colors, goTo } from 'flet-box';

// Scaffold re-runs this on every route change, which is why the current path is
// read here rather than passed in by the app.
export const BottomNav = ({ items = [] } = {}) => {
    const navItems = items.length
        ? items.map((item) => (item.action === 'drawer' ? { ...item, route: null, onPress: () => openDrawer() } : item))
        : [
              { icon: 'home', label: 'Inicio', route: '/home' },
              { icon: 'menu_book', label: 'Recetas', route: '/recetas' },
              { icon: 'favorite', label: 'Favoritos', route: '/favoritos' },
              { icon: 'tune', label: 'Ajustes', route: '/ajustes' }
          ];
    const path = getCurrentPath();
    const currentIndex = Math.max(
        0,
        navItems.findIndex((item) => item.route && (path === item.route || (item.route !== '/' && path.startsWith(item.route))))
    );
    // Tabs bottom navigation
    return Tabs({
        activeIndex: currentIndex,
        onChange: (index) => {
            const item = navItems[index];
            if (item.route) goTo(item.route);
        },
        tabAlignment: 'center',
        tabs: navItems.map((item) => ({
            icon: item.icon,
            text: item.label
        })),
        backgroundColor: colors.background,
        selectedColor: colors.primary,
        unselectedColor: colors.textSecondary
    });
    };

export default BottomNav;
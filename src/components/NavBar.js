// components/NavBar.js - mismo bottombar que Sabor Cubano
import { getCurrentPath } from 'flet-box';
import { BottomNav } from './BottomNav.js';

const items = [
    { icon: 'swap_horiz', label: 'Cambio', route: '/cambio' },
    { icon: 'account_balance', label: 'Contador', route: '/contador' },
    { icon: 'settings', label: 'Ajustes', route: '/ajustes' },
    { icon: 'menu', label: 'Menú', action: 'drawer' }
];

export const NavBar = () => {
    // On the converter screens the Ajustes tab is redundant: the drawer already
    // carries it, so the bar keeps three destinations + Menu.
    const path = getCurrentPath();
    const converter = path.startsWith('/cambio') || path.startsWith('/contador');
    const visible = converter
        ? items.filter((item) => item.label !== 'Ajustes')
        : items;
    return BottomNav({ items: visible });
};

export default NavBar;

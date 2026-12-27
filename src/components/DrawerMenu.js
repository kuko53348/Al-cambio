// components/DrawerMenu.js - mismo drawer que Sabor Cubano, sin dependencias extra
import { Drawer, DrawerItem, Container, Column, Text, colors, closeDrawer } from 'flet-box';
import { APP_NAME, APP_VERSION } from '../core/appInfo.js';

export const DrawerMenu = ({ items = [] } = {}) => {
    const menuItems = items.length
        ? items
        : [
              { icon: 'swap_horiz', label: 'Cambio', route: '/cambio' },
              { icon: 'account_balance', label: 'Contador', route: '/contador' },
              { icon: 'settings', label: 'Ajustes', route: '/ajustes' }
          ];
    return Drawer({
        header: Container({
            padding: 24,
            backgroundColor: colors.surface,
            borderBottom: '1px solid ' + colors.border,
            child: Column({
                alignItems: 'center',
                gap: 8,
                children: [
                    Text({ text: APP_NAME, size: 18, weight: 'bold', color: colors.text }),
                    Text({ text: 'Cambio, contador y ajustes', size: 12, color: colors.textSecondary })
                ]
            })
        }),
        body: menuItems.map((item) => DrawerItem({ icon: item.icon, label: item.label, route: item.route, onPress: () => closeDrawer() })),
        footer: Container({
            padding: 16,
            borderTop: '1px solid ' + colors.border,
            child: Text({ text: 'v ' + APP_VERSION, size: 12, color: colors.textSecondary, align: 'center' })
        })
    });
};

export default DrawerMenu;

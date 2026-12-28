// components/Sidebar.js - navegación lateral para pantallas anchas
import {
    CollapsibleSideBar,
    Icon,
    Row,
    Text,
    colors,
    getCurrentPath,
    goTo
} from 'flet-box';

import { uiPrefs, sidebarPinnedNow, currentRailPosition, uiAppearance } from '../core/uiPrefs.js';

import { APP_NAME } from '../core/appInfo.js';

const NAV_ITEMS = [
    { icon: 'swap_horiz', label: 'Cambio', route: '/cambio' },
    { icon: 'account_balance', label: 'Contador', route: '/contador' },
    { icon: 'settings', label: 'Ajustes', route: '/ajustes' }
];

export const Sidebar = () => {
    const path = getCurrentPath();

    const makeItem = ({ icon, label, route }) => {
        const active = route === path;
        const labelWidget = Text({
            text: label,
            size: 14,
            weight: active ? '700' : '500',
            color: active ? colors.primary : colors.textSecondary,
            lineClamp: 1
        });
        const row = Row({
            width: '100%',
            height: 44,
            gap: 12,
            paddingLeft: 12,
            paddingRight: 12,
            borderRadius: 999,
            alignItems: 'center',
            cursor: 'pointer',
            bgColor: active ? colors.surface2 : 'transparent',
            onPress: () => goTo(route),
            children: [
                Icon({
                    name: icon,
                    size: 22,
                    color: active ? colors.primary : colors.textSecondary
                }),
                labelWidget
            ]
        });
        return { navItem: { icon, label, route }, row, label: labelWidget };
    };

    const entries = NAV_ITEMS.map(makeItem);

    const sidebar = CollapsibleSideBar({
        id: 'app-sidebar',
        header: Row({
            width: '100%',
            gap: 12,
            paddingLeft: 16,
            alignItems: 'center',
            children: [
                Icon({ name: 'swap_horiz', size: 24, color: colors.primary }),
                Text({
                    text: APP_NAME,
                    size: 16,
                    weight: '700',
                    color: colors.text,
                    lineClamp: 1
                })
            ]
        }),
        collapsedHeader: Row({
            width: '100%',
            paddingLeft: 16,
            alignItems: 'center',
            children: [Icon({ name: 'swap_horiz', size: 24, color: colors.primary })]
        }),
        widthExpanded: 240,
        widthCollapsed: 72,
        railGroups: [{ items: entries.map((entry) => entry.row), position: 'center' }],
        pinned: sidebarPinnedNow(),
        railPosition: currentRailPosition(),
        railBgColor: colors.surface2,
        onPinChange: (pinned) => uiPrefs.set({ sidebarPinned: pinned }),
        onExpansionChange: () => sync()
    });

    // The rail is 72px wide; labels must be hidden there. The panel is the
    // reverse. The component drives the width, so rows are synced from the real
    // level (plus a width fallback before the first paint).
    const level = () =>
        sidebar.getExpansion?. () ||
        (sidebar.getBoundingClientRect().width > 100 ? 'panel' : 'rail');

    const layout = (narrow) => {
        entries.forEach(({ row, label }) => {
            row.update({
                width: narrow ? 44 : '100%',
                justifyContent: narrow ? 'center' : 'flex-start',
                paddingLeft: narrow ? 0 : 12,
                paddingRight: narrow ? 0 : 12,
                gap: narrow ? 0 : 12
            });
            label.update({ visible: !narrow });
        });
    };

    const paintPanel = () => {
        const expanded = level() !== 'rail';
        const navTheme = uiAppearance.get().nav;
        if (navTheme === 'glass') {
            sidebar.update({
                bgColor: expanded ? colors.glass : 'transparent',
                borderRight: expanded ? '1px solid ' + colors.glassBorder : 'none',
                backdropFilter: expanded ? 'blur(16px)' : 'none'
            });
        } else if (navTheme === 'rounded') {
            sidebar.update({
                bgColor: expanded ? colors.surface : 'transparent',
                borderRight: 'none',
                borderRadius: expanded ? 24 : 0,
                margin: expanded ? 8 : 0
            });
        } else {
            sidebar.update({
                bgColor: expanded ? colors.surface : 'transparent',
                borderRight: expanded ? '1px solid ' + colors.border : 'none',
                backdropFilter: 'none',
                borderRadius: 0,
                margin: 0
            });
        }
    };

    const sync = () => {
        layout(level() === 'rail');
        paintPanel();
    };

    const observer = new ResizeObserver(() => {
        if (sidebar.getBoundingClientRect().width > 0) sync();
    });
    observer.observe(sidebar);

    entries.forEach(({ navItem, row, label }) => {
        const active = navItem.route === path;
        row.update({ bgColor: active ? colors.surface2 : 'transparent' });
        label.update({
            color: active ? colors.primary : colors.textSecondary,
            weight: active ? '700' : '500'
        });
    });

    sync();

    const offPrefs = uiPrefs.subscribe(() => {
        if (sidebar.isPinned?. () !== sidebarPinnedNow()) {
            sidebar.setPinned(sidebarPinnedNow());
        }
        sidebar.setRailPosition(currentRailPosition());
        sync();
    });
    sidebar.onUnmount(() => {
        observer.disconnect();
        offPrefs();
    });

    return sidebar;
};

export default Sidebar;

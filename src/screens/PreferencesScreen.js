// screens/PreferencesScreen.js - Ajustes con el lenguaje oscuro de la app
import {
    BottomSheet,
    Column,
    Container,
    Dropdown,
    Icon,
    Row,
    Switch,
    Text,
    colors,
    getTheme,
    isSystemTheme,
    setTheme,
    useSystemTheme,
    applySystemTheme,
    useState
} from 'flet-box';
import { APP_NAME, APP_VERSION, APP_REPO, FRAMEWORK_REPO, APP_COMMUNITY, APP_LICENSE } from '../core/appInfo.js';
import { LANGUAGES, currentLanguage, changeLanguage } from '../core/i18n.js';
import { uiPrefs, sidebarPinnedNow, currentRailPosition, uiAppearance } from '../core/uiPrefs.js';
import { BACKGROUNDS, currentBackground, changeBackground, backgroundGradient } from '../database/backgrounds.js';

const THEME_OPTIONS = [
    { id: 'dark', label: 'Oscuro' },
    { id: 'light', label: 'Claro' },
    { id: 'system', label: 'Sistema' }
];

const RAIL_OPTIONS = [
    { id: 'top', label: 'Arriba' },
    { id: 'center', label: 'Centro' },
    { id: 'bottom', label: 'Abajo' }
];

// Dropdown reads { label, value }, not { id, label }.
const LANGUAGE_OPTIONS = LANGUAGES.map((language) => ({ label: language.label, value: language.id }));

const ICON_OPTIONS = [
    { id: 'filled', label: 'Relleno' },
    { id: 'rounded', label: 'Redondeado' },
    { id: 'rounded-medium', label: 'Redondeado medio' },
    { id: 'outlined', label: 'Contorno' },
    { id: 'sharp', label: 'Nítido' }
];

const BAR_OPTIONS = [
    { id: 'solid', label: 'Sólida' },
    { id: 'glass', label: 'Cristal' },
    { id: 'neon', label: 'Neón' },
    { id: 'floating', label: 'Píldora flotante' },
    { id: 'bounce', label: 'Rebote' },
    { id: 'spotlight', label: 'Foco' },
    { id: 'neon-wave', label: 'Onda neón' }
];

const NAV_OPTIONS = [
    { id: 'solid', label: 'Sólida' },
    { id: 'glass', label: 'Cristal' },
    { id: 'rounded', label: 'Redondeada' }
];

const APPBAR_OPTIONS = [
    { id: 'solid', label: 'Sólida' },
    { id: 'glass', label: 'Cristal' },
    { id: 'neon', label: 'Neón' },
    { id: 'floating', label: 'Flotante' }
];

const themeOption = () => (isSystemTheme() ? 'system' : getTheme() === 'dark' ? 'dark' : 'light');
const labelOf = (options, id) => options.find((option) => option.id === id)?.label || id;

const openExternal = (url) => {
    if (url && typeof window !== 'undefined') window.open(url, '_blank', 'noopener');
};

// Un solo BottomSheet reutilizable para todos los selectores de Ajustes.
let pickerSheet = null;
const openPicker = ({ title, options, current, onPick }) => {
    const buildContent = () => Column({
        width: '100%',
        gap: 4,
        children: options.map((option) => Row({
            width: '100%',
            gap: 12,
            padding: 12,
            borderRadius: 12,
            alignItems: 'center',
            cursor: 'pointer',
            bgColor: option.id === current ? colors.chipBg : 'transparent',
            onPress: () => {
                pickerSheet?.close();
                onPick(option.id);
            },
            children: [
                Text({ text: option.label, size: 16, color: colors.text, flex: 1, align: 'left' }),
                option.id === current ? Icon({ name: 'check', size: 20, color: colors.primary }) : null
            ].filter(Boolean)
        }))
    });
    if (!pickerSheet) {
        pickerSheet = BottomSheet({
            title,
            content: buildContent(),
            maxHeight: '75vh',
            borderRadius: 24,
            closeOnOverlayClick: true
        });
    } else {
        pickerSheet.updateTitle?. (title);
        pickerSheet.updateContent(buildContent());
    }
    pickerSheet.open();
};

const SettingRow = ({ icon, title, subtitle, trailing, onPress }) => Row({
    width: '100%',
    gap: 12,
    alignItems: 'center',
    cursor: onPress ? 'pointer' : 'default',
    onPress,
    children: [
        Container({
            width: 40,
            height: 40,
            borderRadius: 12,
            bgColor: colors.chipBg,
            alignItems: 'center',
            justifyContent: 'center',
            child: Icon({ name: icon, size: 20, color: colors.primary })
        }),
        Column({
            flex: 1,
            gap: 4,
            children: [
                Text({ text: title, size: 14, weight: 600, color: colors.text, align: 'left' }),
                subtitle ? (typeof subtitle === 'string' ? Text({ text: subtitle, size: 12, color: colors.textSecondary, align: 'left' }) : subtitle) : null
            ].filter(Boolean)
        }),
        trailing || null
    ].filter(Boolean)
});

const SectionCard = ({ title, children }) => Column({
    width: '100%',
    gap: 8,
    children: [
        Text({ text: title, size: 14, weight: 600, color: colors.textSecondary, align: 'left' }),
        Container({
            width: '100%',
            padding: 12,
            borderRadius: 20,
            bgColor: colors.card,
            border: '1px solid ' + colors.border,
            child: Column({ width: '100%', gap: 12, children })
        })
    ]
});

const Chevron = () => Icon({ name: 'chevron_right', size: 20, color: colors.textSecondary });

// Textos de subtitulo que cambian al elegir: se guardan para actualizarlos.
const subtitleNodes = {};
const subtitleText = (key, text) => {
    const node = Text({ text, size: 12, color: colors.textSecondary, align: 'left' });
    subtitleNodes[key] = node;
    return node;
};
const setSubtitle = (key, text) => subtitleNodes[key]?.update({ text });

export const PreferencesScreen = () => {
    const [themeId, setThemeId] = useState('al-cambio-prefs-theme', themeOption());
    const [backgroundId, setBackgroundId] = useState('al-cambio-prefs-bg', String(currentBackground()));
    const [pinned, setPinned] = useState('al-cambio-prefs-pinned', sidebarPinnedNow());
    const [railId, setRailId] = useState('al-cambio-prefs-rail', currentRailPosition());
    const [languageId, setLanguageId] = useState(
        'al-cambio-prefs-language',
        String(currentLanguage()?.valueOf?. () ?? currentLanguage() ?? 'es')
    );
    const initialAppearance = uiAppearance.get();
    const [iconId, setIconId] = useState('al-cambio-prefs-icons', initialAppearance.icons);
    const [barId, setBarId] = useState('al-cambio-prefs-bartheme', initialAppearance.bartheme);
    const [navId, setNavId] = useState('al-cambio-prefs-nav', initialAppearance.nav);
    const [appBarId, setAppBarId] = useState('al-cambio-prefs-appbar', initialAppearance.appbar);

    const pickTheme = (id) => {
        if (id === 'system') {
            useSystemTheme(true);
            applySystemTheme();
        } else {
            useSystemTheme(false);
            setTheme(id);
        }
        setThemeId(id);
        setSubtitle('theme', labelOf(THEME_OPTIONS, id));
    };

    const pickBackground = (id) => {
        changeBackground(id);
        setBackgroundId(id);
        setSubtitle('background', labelOf(BACKGROUNDS, id));
    };

    const pickRail = (id) => {
        uiPrefs.set({ railPosition: id });
        setRailId(id);
        setSubtitle('rail', labelOf(RAIL_OPTIONS, id));
    };

    const pickLanguage = (id) => {
        changeLanguage(id);
        setLanguageId(id);
        setSubtitle('language', labelOf(LANGUAGE_OPTIONS, id));
    };

    const pickAppearance = (key, id, setter, options) => {
        uiAppearance.set({ [key]: id });
        setter(id);
        setSubtitle(key, labelOf(options, id));
    };

    const currentThemeId = String(themeId?.valueOf?. () ?? themeId);
    const currentBackgroundId = String(backgroundId?.valueOf?. () ?? backgroundId);
    const currentRail = String(railId?.valueOf?. () ?? railId);
    const currentLanguageId = String(languageId?.valueOf?. () ?? languageId);
    const isPinned = Boolean(pinned?.valueOf?. () ?? pinned);
    const currentAppearance = uiAppearance.get();

    return Container({
        flex: 1,
        bgColor: colors.background,
        gradient: backgroundGradient(),
        bgImage: colors.doodleBackground,
        bgRepeat: 'repeat',
        bgSize: '380px auto',
        bgBlur: 3,
        child: Column({
            flex: 1,
            minHeight: 0,
            overflow: 'auto',
            alignItems: 'center',
            padding: 16,
            children: [
                Container({
                    width: '100%',
                    paddingBottom: 24,
                    child: Column({
                        width: '100%',
                        gap: 16,
                        children: [
                            // Cabecera
                            Row({
                                justify: 'space-between',
                                alignItems: 'center',
                                children: [
                                    Column({
                                        gap: 4,
                                        children: [
                                            Text({ text: 'Ajustes', size: 24, weight: 700, color: colors.text, align: 'left' }),
                                            Text({ text: 'Apariencia y preferencias', size: 12, color: colors.textSecondary, align: 'left' })
                                        ]
                                    }),
                                    Container({
                                        width: 48,
                                        height: 48,
                                        borderRadius: 999,
                                        bgColor: colors.card,
                                        border: '1px solid ' + colors.border,
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        child: Icon({ name: 'settings', size: 22, color: colors.text })
                                    })
                                ]
                            }),

                            // Apariencia
                            SectionCard({
                                title: 'Apariencia',
                                children: [
                                    SettingRow({
                                        icon: 'contrast',
                                        title: 'Tema',
                                        subtitle: subtitleText('theme', labelOf(THEME_OPTIONS, currentThemeId)),
                                        trailing: Chevron(),
                                        onPress: () => openPicker({
                                            title: 'Tema',
                                            options: THEME_OPTIONS,
                                            current: currentThemeId,
                                            onPick: pickTheme
                                        })
                                    }),
                                    SettingRow({
                                        icon: 'interests',
                                        title: 'Iconos',
                                        subtitle: subtitleText('icons', labelOf(ICON_OPTIONS, currentAppearance.icons)),
                                        trailing: Chevron(),
                                        onPress: () => openPicker({
                                            title: 'Iconos',
                                            options: ICON_OPTIONS,
                                            current: currentAppearance.icons,
                                            onPick: (id) => pickAppearance('icons', id, setIconId, ICON_OPTIONS)
                                        })
                                    }),
                                    SettingRow({
                                        icon: 'wallpaper',
                                        title: 'Fondo',
                                        subtitle: subtitleText('background', labelOf(BACKGROUNDS, currentBackgroundId)),
                                        trailing: Chevron(),
                                        onPress: () => openPicker({
                                            title: 'Fondo',
                                            options: BACKGROUNDS,
                                            current: currentBackgroundId,
                                            onPick: pickBackground
                                        })
                                    })
                                ]
                            }),

                            // Navegación
                            SectionCard({
                                title: 'Navegación',
                                children: [
                                    SettingRow({
                                        icon: 'tune',
                                        title: 'Barra inferior',
                                        subtitle: subtitleText('bartheme', labelOf(BAR_OPTIONS, currentAppearance.bartheme)),
                                        trailing: Chevron(),
                                        onPress: () => openPicker({
                                            title: 'Barra inferior',
                                            options: BAR_OPTIONS,
                                            current: currentAppearance.bartheme,
                                            onPick: (id) => pickAppearance('bartheme', id, setBarId, BAR_OPTIONS)
                                        })
                                    }),
                                    SettingRow({
                                        icon: 'dock_to_right',
                                        title: 'Barra adaptable',
                                        subtitle: subtitleText('nav', labelOf(NAV_OPTIONS, currentAppearance.nav)),
                                        trailing: Chevron(),
                                        onPress: () => openPicker({
                                            title: 'Barra adaptable',
                                            options: NAV_OPTIONS,
                                            current: currentAppearance.nav,
                                            onPick: (id) => pickAppearance('nav', id, setNavId, NAV_OPTIONS)
                                        })
                                    }),
                                    SettingRow({
                                        icon: 'web_asset',
                                        title: 'App bar',
                                        subtitle: subtitleText('appbar', labelOf(APPBAR_OPTIONS, currentAppearance.appbar)),
                                        trailing: Chevron(),
                                        onPress: () => openPicker({
                                            title: 'App bar',
                                            options: APPBAR_OPTIONS,
                                            current: currentAppearance.appbar,
                                            onPick: (id) => pickAppearance('appbar', id, setAppBarId, APPBAR_OPTIONS)
                                        })
                                    }),
                                    Row({
                                        width: '100%',
                                        gap: 12,
                                        alignItems: 'center',
                                        children: [
                                            Container({
                                                width: 40,
                                                height: 40,
                                                borderRadius: 12,
                                                bgColor: colors.chipBg,
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                child: Icon({ name: 'push_pin', size: 20, color: colors.primary })
                                            }),
                                            Column({
                                                flex: 1,
                                                gap: 4,
                                                children: [
                                                    Switch({
                                                        label: 'Barra lateral fija',
                                                        value: isPinned,
                                                        activeColor: colors.primary,
                                                        width: '100%',
                                                        onToggle: (value) => {
                                                            uiPrefs.set({ sidebarPinned: value });
                                                            setPinned(value);
                                                            setSubtitle('pinned', value ? 'Panel expandido' : 'Solo iconos');
                                                        }
                                                    }),
                                                    subtitleText('pinned', isPinned ? 'Panel expandido' : 'Solo iconos')
                                                ]
                                            })
                                        ]
                                    }),
                                    SettingRow({
                                        icon: 'align_vertical_center',
                                        title: 'Posición del rail',
                                        subtitle: subtitleText('rail', labelOf(RAIL_OPTIONS, currentRail)),
                                        trailing: Chevron(),
                                        onPress: () => openPicker({
                                            title: 'Posición del rail',
                                            options: RAIL_OPTIONS,
                                            current: currentRail,
                                            onPick: pickRail
                                        })
                                    })
                                ]
                            }),

                            // Idioma
                            SectionCard({
                                title: 'Idioma',
                                children: [
                                    Dropdown({
                                        label: 'Idioma de la app',
                                        value: languageId,
                                        options: LANGUAGE_OPTIONS,
                                        variant: 'filled',
                                        width: '100%',
                                        onPress: pickLanguage
                                    })
                                ]
                            }),

                            // Acerca de
                            SectionCard({
                                title: 'Acerca de',
                                children: [
                                    Row({
                                        width: '100%',
                                        gap: 12,
                                        alignItems: 'center',
                                        children: [
                                            Container({
                                                width: 48,
                                                height: 48,
                                                borderRadius: 16,
                                                gradient: 'linear-gradient(135deg, ' + colors.heroFrom + ' 0%, ' + colors.heroTo + ' 100%)',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                child: Icon({ name: 'swap_horiz', size: 24, color: colors.onHero })
                                            }),
                                            Column({
                                                flex: 1,
                                                gap: 4,
                                                children: [
                                                    Text({ text: APP_NAME, size: 16, weight: 700, color: colors.text, align: 'left' }),
                                                    Text({ text: 'Versión ' + APP_VERSION, size: 12, color: colors.textSecondary, align: 'left' })
                                                ]
                                            })
                                        ]
                                    }),
                                    Container({ height: 1, bgColor: colors.divider }),
                                    SettingRow({
                                        icon: 'code',
                                        title: 'Repositorio de la app',
                                        subtitle: APP_REPO,
                                        trailing: Icon({ name: 'open_in_new', size: 18, color: colors.textSecondary }),
                                        onPress: () => openExternal('https://github.com/' + APP_REPO)
                                    }),
                                    SettingRow({
                                        icon: 'widgets',
                                        title: 'Framework FletBox',
                                        subtitle: FRAMEWORK_REPO,
                                        trailing: Icon({ name: 'open_in_new', size: 18, color: colors.textSecondary }),
                                        onPress: () => openExternal('https://github.com/' + FRAMEWORK_REPO)
                                    }),
                                    SettingRow({
                                        icon: 'forum',
                                        title: 'Comunidad',
                                        subtitle: 'Grupo de WhatsApp',
                                        trailing: Icon({ name: 'open_in_new', size: 18, color: colors.textSecondary }),
                                        onPress: () => openExternal(APP_COMMUNITY)
                                    }),
                                    SettingRow({
                                        icon: 'verified',
                                        title: 'Licencia',
                                        subtitle: APP_LICENSE
                                    })
                                ]
                            }),

                            Text({
                                text: 'Tasas BCC en vivo · el toque es manual y no oficial.',
                                size: 12,
                                color: colors.textSecondary,
                                align: 'center'
                            })
                        ]
                    })
                })
            ]
        })
    });
};

export default PreferencesScreen;

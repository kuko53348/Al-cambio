// screens/RootScreen.js - bienvenida de Al cambio
import {
    Button,
    Column,
    Container,
    Icon,
    Row,
    Stack,
    Text,
    colors,
    goTo
} from 'flet-box';
import { APP_VERSION } from '../core/appInfo.js';

// Breakpoint detection based on viewport width
const isXs = window.innerWidth < 640;
const isSm = window.innerWidth < 768;
import { doodleBackgroundLight, doodleBackgroundDark } from '../database/doodles.js';
import { getTheme } from 'flet-box';

const FeatureRow = ({ icon, title, body }) => Container({
    bgColor: colors.card,
    borderRadius: 16,
    border: '1px solid ' + colors.border,
    padding: 8,
    child: Row({
        gap: 12,
        children: [
            Container({
                padding: 12,
                borderRadius: 12,
                bgColor: colors.surface,
                border: '1px solid ' + colors.border,
                child: Icon({ name: icon, size: 20, color: colors.primary })
            }),
            Column({
                flex: 1,
                gap: 4,
                children: [
                    Text({ text: title, size: 14, weight: 600, color: colors.text }),
                    Text({ text: body, size: 12, color: colors.textSecondary })
                ]
            })
        ]
    })
});

const Chip = ({ label }) => Container({
    padding: 8,
    borderRadius: 999,
    bgColor: colors.surface,
    border: '1px solid ' + colors.border,
    child: Text({ text: label, size: 12, weight: 500, color: colors.primary })
});

export const RootScreen = () => {
    const theme = getTheme();
    const bp = useBreakpoint();
    const isSmall = bp === 'xs' || bp === 'sm';
    const isXs = bp === 'xs';
    const isSm = bp === 'sm';
    const heroTitleSize = isXs ? 38 : isSm ? 44 : 48;
    const heroSubtitleSize = isXs ? 17 : 20;
    const heroVersionSize = isXs ? 13 : 14;
    const heroIconSize = isXs ? 38 : isSm ? 44 : 48;
    const doodleBg = theme === 'dark' ? doodleBackgroundDark : doodleBackgroundLight;

    const hero = Container({
        width: '100%',
        flex: isSmall ? 1 : undefined,
        height: isSmall ? '100%' : '100dvh',
        child: Column({
            flex: isSmall ? 1 : undefined,
            height: isSmall ? '100%' : undefined,
            justifyContent: 'center',
            alignItems: 'center',
            paddingTop: isXs ? 16 : isSm ? 24 : 64,
            paddingRight: 16,
            paddingLeft: 16,
            gap: isXs ? 10 : isSm ? 12 : 16,
            children: [
                Container({
                    padding: isSmall ? 12 : 16,
                    borderRadius: 20,
                    bgColor: colors.surface,
                    border: '1px solid ' + colors.border,
                    child: Icon({ name: 'swap_horiz', size: heroIconSize, color: colors.primary })
                }),
                Text({
                    text: 'Al cambio',
                    size: heroTitleSize,
                    weight: 700,
                    color: colors.text,
                    align: 'center'
                }),
                Text({
                    text: 'Cuba · Latinoamérica',
                    size: heroSubtitleSize,
                    color: colors.textSecondary,
                    align: 'center'
                }),
                Text({
                    text: 'v' + APP_VERSION,
                    size: heroVersionSize,
                    color: colors.textSecondary,
                    align: 'center'
                })
            ]
        })
    });

    const featuresBlock = isSmall
        ? Container({
            width: '100%',
            child: Text({
                text: 'Tasas BCC · Toque manual · Denominaciones',
                size: 12,
                color: colors.textSecondary,
                align: 'center'
            })
        })
        : Container({
            width: '100%',
            child: Column({
                gap: 12,
                children: [
                    Text({ text: 'Qué incluye', size: 16, weight: 600, color: colors.text }),
                    FeatureRow({
                        icon: 'show_chart',
                        title: 'Tasas BCC',
                        body: 'Tipo oficial por segmento, actualizado en vivo.'
                    }),
                    FeatureRow({
                        icon: 'handshake',
                        title: 'Toque manual',
                        body: 'Referencia informal, siempre marcada como no oficial.'
                    }),
                    FeatureRow({
                        icon: 'account_balance',
                        title: 'Denominaciones',
                        body: 'Listas por moneda; CUP sin el 2 que no existe.'
                    })
                ]
            })
        });

    const card = Container({
        width: '100%',
        maxWidth: 560,
        ...(isSmall
            ? { position: 'static' }
            : { position: 'absolute', bottom: 24, left: 16, right: 16 }),
        child: Container({
            width: '100%',
            padding: isSmall ? 16 : 18,
            borderRadius: 24,
            bgColor: colors.surface,
            border: '1px solid ' + colors.border,
            child: Column({
                gap: isSmall ? 12 : 16,
                alignItems: 'center',
                children: [
                    featuresBlock,

                    Container({
                        width: '100%',
                        padding: isSmall ? 16 : 18,
                        borderRadius: 24,
                        bgColor: colors.primary,
                        child: Column({
                            gap: 12,
                            alignItems: 'center',
                            children: [
                                Text({
                                    text: 'Cambia y cuenta en un solo lugar',
                                    size: 24,
                                    weight: 600,
                                    color: colors.onPrimary,
                                    align: 'center'
                                }),
                                Text({
                                    text: 'Convierte entre monedas latinoamericanas y cuenta el efectivo con denominaciones reales.',
                                    size: 14,
                                    color: colors.onPrimary,
                                    align: 'center'
                                }),
                                Row({
                                    gap: 8,
                                    children: [
                                        Button({
                                            text: 'Convertir',
                                            icon: 'swap_horiz',
                                            bgColor: colors.onPrimary,
                                            color: colors.primary,
                                            flex: 1,
                                            height: 52,
                                            onPress: () => goTo('/cambio')
                                        }),
                                        Button({
                                            text: 'Contador',
                                            icon: 'account_balance',
                                            variant: 'outlined',
                                            color: colors.onPrimary,
                                            flex: 1,
                                            height: 52,
                                            onPress: () => goTo('/contador')
                                        })
                                    ]
                                })
                            ]
                        })
                    }),

                    Text({
                        text: 'Las tasas se consultan en vivo; el toque es manual.',
                        size: 12,
                        color: colors.textSecondary,
                        align: 'center'
                    })
                ]
            })
        })
    });

    return Container({
        flex: 1,
        height: '100dvh',
        minHeight: isSmall ? '100dvh' : undefined,
        backgroundColor: colors.background,
        bgImage:
            'linear-gradient(180deg, rgba(9, 12, 20, 0.45) 0%, rgba(9, 12, 20, 0.70) 55%, rgba(9, 12, 20, 0.88) 100%), ' +
            `url("${doodleBg}")`,
        bgSize: 'cover',
        bgPosition: 'center',
        bgRepeat: 'no-repeat',
        bgBlur: 8,
        child: isSmall
            ? Column({
                flex: 1,
                overflow: 'auto',
                gap: 16,
                padding: isSmall ? '16px 16px 24px' : 16,
                children: [hero, card]
              })
            : Stack({
                children: [hero, card]
              })
    });
};

export default RootScreen;

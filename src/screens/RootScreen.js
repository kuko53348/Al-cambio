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
import { doodleBackgroundLight, doodleBackgroundDark } from '../database/doodles.js';
import { getTheme } from 'flet-box';

const FeatureRow = ({ icon, title, body }) => Container({
    bgColor: colors.card,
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
    const doodleBg = theme === 'dark' ? doodleBackgroundDark : doodleBackgroundLight;
    const doodleOpacity = theme === 'dark' ? '0.35' : '0.20';

    return Container({
        flex: 1,
        height: '100dvh',
        backgroundColor: colors.background,
        bgImage:
            'linear-gradient(180deg, rgba(9, 12, 20, 0.45) 0%, rgba(9, 12, 20, 0.70) 55%, rgba(9, 12, 20, 0.88) 100%), ' +
            `url("${doodleBg}")`,
        bgSize: 'cover',
        bgPosition: 'center',
        bgRepeat: 'no-repeat',
        bgBlur: 8,
        child: Stack({
            children: [
                Container({
                    width: '100%',
                    height: '100dvh',
                    child: Column({
                        justifyContent: 'center',
                        alignItems: 'center',
                        paddingTop: 64,
                        paddingRight: 16,
                        paddingLeft: 16,
                        gap: 16,
                        children: [
                            Container({
                                padding: 16,
                                borderRadius: 20,
                                bgColor: colors.surface,
                                border: '1px solid ' + colors.border,
                                child: Icon({ name: 'swap_horiz', size: 40, color: colors.primary })
                            }),
                            Text({
                                text: 'Al cambio',
                                size: 40,
                                weight: 700,
                                color: colors.text,
                                align: 'center'
                            }),
                            Text({
                                text: 'Cuba · Latinoamérica',
                                size: 16,
                                color: colors.textSecondary,
                                align: 'center'
                            }),
                            Text({
                                text: 'v' + APP_VERSION,
                                size: 12,
                                color: colors.textSecondary,
                                align: 'center'
                            })
                        ]
                    })
                }),

                Container({
                    position: 'absolute',
                    bottom: 32,
                    left: 16,
                    right: 16,
                    maxWidth: 560,
                    child: Container({
                        width: '100%',
                        padding: 18,
                        borderRadius: 24,
                        bgColor: colors.surface,
                        border: '1px solid ' + colors.border,
                        child: Column({
                            gap: 16,
                            alignItems: 'center',
                            children: [
                                Container({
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
                                }),

                                Container({
                                    width: '100%',
                                    padding: 18,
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
                                                align: 'left'
                                            }),
                                            Row({
                                                justify: 'center',
                                                wrap: 'wrap',
                                                gap: 8,
                                                children: [
                                                    Chip({ label: 'BCC en vivo' }),
                                                    Chip({ label: 'Toque manual' }),
                                                    Chip({ label: 'MLC / CUP' })
                                                ]
                                            }),
                                            Row({
                                                gap: 8,
                                                children: [
                                                    Button({
                                                        text: 'Convertir',
                                                        bgColor: colors.onPrimary,
                                                        color: colors.primary,
                                                        flex: 1,
                                                        height: 48,
                                                        onPress: () => goTo('/cambio')
                                                    }),
                                                    Button({
                                                        text: 'Contar dinero',
                                                        variant: 'outlined',
                                                        color: colors.onPrimary,
                                                        flex: 1,
                                                        height: 48,
                                                        onPress: () => goTo('/contador')
                                                    })
                                                ]
                                            })
                                        ]
                                    })
                                }),

                                Text({
                                    text: 'Las tasas se consultan en vivo; el toque es manual. FletBox.',
                                    size: 12,
                                    color: colors.textSecondary,
                                    align: 'center'
                                })
                            ]
                        })
                    })
                })
            ]
        })
    });
};

export default RootScreen;

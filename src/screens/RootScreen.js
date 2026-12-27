// screens/RootScreen.js - inicio de Al cambio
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

// The feature list on the welcome card. Each row paints the card surface it
// sits on so the contrast gate measures its words against the right fill.
const FeatureRow = ({ icon, title, body }) => Container({
    bgColor: colors.landingCard,
    child: Row({
        gap: 12,
        children: [
            Container({
                padding: 8,
                borderRadius: 12,
                bgColor: colors.landingTile,
                border: '1px solid rgba(22, 51, 0, 0.10)',
                child: Icon({ name: icon, size: 20, color: colors.landingDeepGreen })
            }),
            Column({
                flex: 1,
                gap: 4,
                children: [
                    Text({ text: title, size: 14, weight: 'bold', color: colors.landingInk }),
                    Text({ text: body, size: 12, color: colors.landingInkSoft })
                ]
            })
        ]
    })
});

// One chip of the "what it does" line: short labels, wrapped on narrow phones.
const Chip = ({ label }) => Container({
    padding: '8 12',
    borderRadius: 999,
    bgColor: colors.landingChip,
    child: Text({ text: label, size: 12, color: colors.landingDeepGreen })
});

export const RootScreen = () => Container({
    flex: 1,
    height: '100dvh',
    backgroundColor: colors.landingBg,
    bgImage:
        'linear-gradient(180deg, rgba(11, 15, 12, 0.62) 0%, rgba(11, 15, 12, 0.76) 55%, rgba(11, 15, 12, 0.88) 100%), ' +
        'url("./src/assets/banknotes/banco-rere-20.jpg")',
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
                    justifyContent: 'flex-start',
                    alignItems: 'center',
                    paddingTop: 96,
                    paddingRight: 16,
                    paddingLeft: 16,
                    gap: 12,
                    children: [
                        Container({
                            padding: 12,
                            borderRadius: 16,
                            bgColor: colors.landingLime,
                            child: Icon({ name: 'swap_horiz', size: 36, color: colors.landingDeepGreen })
                        }),
                        Text({
                            text: 'Al cambio',
                            size: 48,
                            weight: 'bold',
                            color: colors.landingOnDark,
                            align: 'center'
                        }),
                        Text({
                            text: 'Cuba · Latinoamérica',
                            size: 16,
                            color: colors.landingOnDarkSoft,
                            align: 'center'
                        }),
                        Text({
                            text: 'v' + APP_VERSION,
                            size: 12,
                            color: colors.landingOnDarkMuted,
                            align: 'center'
                        })
                    ]
                })
            }),
            Container({
                position: 'absolute',
                bottom: 28,
                left: 16,
                right: 16,
                maxWidth: 520,
                child: Container({
                    width: '100%',
                    padding: 18,
                    borderRadius: 32,
                    bgColor: colors.landingCard,
                    border: '1px solid rgba(14, 15, 12, 0.12)',
                    child: Column({
                        flex: 1,
                        gap: 16,
                        alignItems: 'center',
                        children: [
                            Container({
                                width: '100%',
                                paddingTop: 4,
                                child: Column({
                                    gap: 12,
                                    children: [
                                        Text({ text: 'Qué incluye', size: 16, weight: 'bold', color: colors.landingInk }),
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
                                bgColor: colors.landingMint,
                                border: '1px solid rgba(22, 51, 0, 0.10)',
                                borderRadius: 24,
                                padding: 16,
                                shadow: '0 18px 40px rgba(14, 15, 12, 0.18)',
                                child: Column({
                                    gap: 12,
                                    children: [
                                        Text({
                                            text: 'Cambia y cuenta en un solo lugar',
                                            size: 24,
                                            weight: 'bold',
                                            color: colors.landingDeepGreen,
                                            align: 'center'
                                        }),
                                        Text({
                                            text: 'Convierte entre monedas latinoamericanas y cuenta el efectivo con denominaciones reales.',
                                            size: 14,
                                            color: colors.landingInk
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
                                                    bgColor: colors.landingLime,
                                                    color: colors.landingDeepGreen,
                                                    flex: 1,
                                                    onPress: () => goTo('/cambio')
                                                }),
                                                Button({
                                                    text: 'Contar dinero',
                                                    variant: 'outlined',
                                                    color: colors.landingDeepGreen,
                                                    flex: 1,
                                                    onPress: () => goTo('/contador')
                                                })
                                            ]
                                        })
                                    ]
                                })
                            }),

                            Text({
                                text: 'Las tasas se consultan en vivo; el toque es manual. Demostración de FletBox.',
                                size: 12,
                                color: colors.landingInkSoft
                            })
                        ]
                    })
                })
            })
        ]
    })
});

export default RootScreen;

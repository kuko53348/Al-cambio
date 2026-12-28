// screens/RootScreen.js - portada de bienvenida e introducción de Al cambio
import {
    Button,
    Column,
    Container,
    Icon,
    Row,
    Text,
    colors,
    goTo
} from 'flet-box';
import { backgroundGradient } from '../database/backgrounds.js';
import { APP_VERSION } from '../core/appInfo.js';

const HERO_GRADIENT = 'linear-gradient(135deg, ' + colors.heroFrom + ' 0%, ' + colors.heroTo + ' 100%)';

const IntroRow = ({ icon, title, body }) => Row({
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
            child: Icon({ name: icon, size: 20, color: colors.primary })
        }),
        Column({
            flex: 1,
            gap: 4,
            children: [
                Text({ text: title, size: 14, weight: 600, color: colors.text, align: 'left' }),
                Text({ text: body, size: 12, color: colors.textSecondary, align: 'left' })
            ]
        })
    ]
});

export const RootScreen = () => Container({
    flex: 1,
    bgColor: colors.background,
    gradient: backgroundGradient(),
    bgImage: colors.doodleBackground,
    bgRepeat: 'repeat',
    bgSize: '380px auto',
        bgBlur: 3,
    child: Column({
        flex: 1,
        overflow: 'auto',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        gap: 16,
        children: [
            Container({
                width: '100%',
                maxWidth: 480,
                child: Column({
                    width: '100%',
                    gap: 16,
                    children: [
                        // Marca
                        Row({
                            justify: 'space-between',
                            alignItems: 'center',
                            children: [
                                Row({
                                    gap: 12,
                                    alignItems: 'center',
                                    children: [
                                        Container({
                                            width: 40,
                                            height: 40,
                                            borderRadius: 12,
                                            gradient: HERO_GRADIENT,
                                            shadow: '0 8px 20px ' + colors.heroShadow,
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            child: Icon({ name: 'swap_horiz', size: 22, color: colors.onHero })
                                        }),
                                        Text({ text: 'Al cambio', size: 18, weight: 700, color: colors.text })
                                    ]
                                }),
                                Text({ text: 'v' + APP_VERSION, size: 12, color: colors.textSecondary })
                            ]
                        }),

                        // Bienvenida
                        Column({
                            width: '100%',
                            gap: 12,
                            children: [
                                Text({
                                    text: 'Bienvenido a Al cambio',
                                    size: 32,
                                    weight: 700,
                                    color: colors.text,
                                    align: 'left'
                                }),
                                Text({
                                    text: 'La app para convertir monedas y contar tu efectivo en Cuba. Tasas del BCC en vivo, el toque a mano y denominaciones reales, todo en un solo lugar y sin registro.',
                                    size: 16,
                                    color: colors.textSecondary,
                                    align: 'left'
                                })
                            ]
                        }),

                        // Ejemplo comercial
                        Container({
                            width: '100%',
                            padding: 16,
                            borderRadius: 24,
                            gradient: HERO_GRADIENT,
                            shadow: '0 12px 32px ' + colors.heroShadow,
                            child: Column({
                                gap: 8,
                                children: [
                                    Text({ text: '100 USD hoy', size: 12, weight: 500, color: colors.onHeroSoft }),
                                    Text({ text: '93 400 CUP', size: 40, weight: 700, color: colors.onHero }),
                                    Text({
                                        text: 'al toque de 934 CUP · sin comisiones',
                                        size: 12,
                                        color: colors.onHeroSoft
                                    })
                                ]
                            })
                        }),

                        // Introducción: qué puedes hacer
                        Container({
                            width: '100%',
                            padding: 16,
                            borderRadius: 20,
                            bgColor: colors.card,
                            border: '1px solid ' + colors.border,
                            child: Column({
                                gap: 12,
                                children: [
                                    Text({
                                        text: 'Qué puedes hacer',
                                        size: 14,
                                        weight: 600,
                                        color: colors.text,
                                        align: 'left'
                                    }),
                                    IntroRow({
                                        icon: 'swap_horiz',
                                        title: 'Convertir al instante',
                                        body: 'USD, EUR, MLC, CUP y más de 160 monedas, con BCC o toque.'
                                    }),
                                    IntroRow({
                                        icon: 'account_balance',
                                        title: 'Contar tu efectivo',
                                        body: 'Suma billetes y monedas por la denominación real.'
                                    }),
                                    IntroRow({
                                        icon: 'verified',
                                        title: 'Controlar las tasas',
                                        body: 'Segmentos BCC, toque y tasa manual, también sin conexión.'
                                    })
                                ]
                            })
                        }),

                        // Entrada
                        Button({
                            text: 'Empezar a cambiar',
                            icon: 'swap_horiz',
                            gradient: HERO_GRADIENT,
                            color: colors.onHero,
                            fullWidth: true,
                            height: 48,
                            borderRadius: 16,
                            onPress: () => goTo('/cambio')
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

export default RootScreen;

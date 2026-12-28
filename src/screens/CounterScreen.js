// screens/CounterScreen.js - conteo de efectivo con denominaciones por moneda
import {
    Button,
    Column,
    Container,
    Dropdown,
    Icon,
    Input,
    Row,
    Text,
    colors,
    getState,
    useWatchState,
    useState
} from 'flet-box';
import { CURRENCIES, getDenominations } from '../core/currencies.js';

const ALL_DENOMINATIONS = [
    1, 2, 3, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 3000, 5000, 10000, 20000, 50000, 100000
];

const formatAmount = (value) => {
    if (!Number.isFinite(value)) return '0.00';
    return value.toLocaleString('es-ES', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
};

const readState = (value) => {
    if (value && typeof value === 'object' && value._isReactive) {
        return value.valueOf?. () ?? value;
    }
    if (typeof value === 'function' && value._isReactive) {
        return value.valueOf?. () ?? value();
    }
    return value;
};

const DenominationRow = ({ denomination, currency, quantity, onQuantity, keyPrefix }) => Container({
    padding: 12,
    borderRadius: 16,
    bgColor: colors.card,
    border: '1px solid ' + colors.border,
    child: Row({
        gap: 12,
        alignItems: 'center',
        children: [
            Container({
                width: 40,
                height: 40,
                borderRadius: 999,
                bgColor: colors.chipBg,
                alignItems: 'center',
                justifyContent: 'center',
                child: Icon({ name: 'payments', size: 20, color: colors.text })
            }),
            Column({
                flex: 1,
                gap: 4,
                children: [
                    Text({
                        text: denomination + ' ' + currency,
                        size: 14,
                        weight: 600,
                        color: colors.text
                    }),
                    Text({ text: 'billetes o monedas', size: 12, color: colors.textSecondary })
                ]
            }),
            Input({
                value: quantity,
                placeholder: '0',
                type: 'number',
                inputmode: 'numeric',
                min: 0,
                size: 'small',
                variant: 'filled',
                borderRadius: 12,
                width: 96,
                key: 'qty-' + keyPrefix + '-' + denomination,
                onChange: (value) => onQuantity(denomination, value)
            })
        ]
    })
});

export const CounterScreen = () => {
    const [currency, setCurrency] = useState('al-cambio-counter-currency', 'USD');
    const [resetKey, setResetKey] = useState('al-cambio-counter-reset', 0);
    const [totalText, setTotalText] = useState('al-cambio-total', '0.00 USD');

    const currencyValue = String(readState(currency) || 'USD');
    const resetValue = Number(readState(resetKey)) || 0;
    const denominations = getDenominations(currencyValue);
    const quantityStates = ALL_DENOMINATIONS.map((denomination) =>
        useState('al-cambio-counter-qty-' + currencyValue + '-' + resetValue + '-' + denomination, 0)
    );

    const updateQuantity = (denomination, value) => {
        const index = ALL_DENOMINATIONS.indexOf(denomination);
        if (index >= 0) quantityStates[index][1](Number(value) || 0);
    };

    const updateTotal = () => {
        const total = denominations.reduce((sum, denomination) => {
            const index = ALL_DENOMINATIONS.indexOf(denomination);
            const key = 'al-cambio-counter-qty-' + currencyValue + '-' + resetValue + '-' + denomination;
            const quantity = index >= 0 ? Number(getState(key)) || 0 : 0;
            return sum + denomination * quantity;
        }, 0);
        setTotalText(formatAmount(total) + ' ' + currencyValue);
    };

    ALL_DENOMINATIONS.forEach((denomination, index) => {
        useWatchState(
            'al-cambio-counter-qty-' + currencyValue + '-' + resetValue + '-' + denomination,
            updateTotal
        );
        void index;
    });
    useWatchState('al-cambio-counter-currency', updateTotal);
    useWatchState('al-cambio-counter-reset', updateTotal);
    updateTotal();

    return Container({
        flex: 1,
        bgColor: colors.background,
        bgImage: colors.doodleBackground,
        bgRepeat: 'repeat',
        bgSize: '380px auto',
        bgBlur: 3,
        child: Column({
            flex: 1,
            minHeight: 0,
            overflow: 'auto',
            gap: 12,
            padding: 16,
            children: [
                Row({
                    justify: 'space-between',
                    alignItems: 'center',
                    children: [
                        Column({
                            gap: 4,
                            children: [
                                Text({ text: 'Contador', size: 24, weight: 700, color: colors.text }),
                                Text({ text: 'Efectivo', size: 12, color: colors.textSecondary })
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
                            child: Icon({ name: 'account_balance', size: 22, color: colors.text })
                        })
                    ]
                }),

                // Tarjeta hero degradada: total
                Container({
                    padding: 16,
                    borderRadius: 24,
                    gradient: `linear-gradient(135deg, ${colors.heroFrom} 0%, ${colors.heroTo} 100%)`,
                    shadow: '0 12px 32px ' + colors.heroShadow,
                    child: Column({
                        gap: 8,
                        children: [
                            Row({
                                gap: 8,
                                alignItems: 'center',
                                children: [
                                    Text({ text: 'Total en efectivo', size: 12, weight: 500, color: colors.onHeroSoft }),
                                    Icon({ name: 'visibility', size: 16, color: colors.onHeroSoft })
                                ]
                            }),
                            Text({
                                text: totalText,
                                size: 32,
                                weight: 700,
                                color: colors.onHero
                            }),
                            Text({
                                text: 'Cuenta por denominaciones reales',
                                size: 12,
                                color: colors.onHeroSoft
                            })
                        ]
                    })
                }),

                // Selector de moneda
                Container({
                    padding: 16,
                    borderRadius: 20,
                    bgColor: colors.card,
                    border: '1px solid ' + colors.border,
                    child: Column({
                        gap: 8,
                        children: [
                            Dropdown({
                                label: 'Moneda',
                                value: currencyValue,
                                options: CURRENCIES,
                                variant: 'filled',
                                onPress: (value) => {
                                    setCurrency(value);
                                    setResetKey((key) => key + 1);
                                }
                            })
                        ]
                    })
                }),

                // Lista de denominaciones
                Column({
                    gap: 8,
                    children: denominations.map((denomination) => DenominationRow({
                        denomination,
                        currency: currencyValue,
                        quantity: quantityStates[ALL_DENOMINATIONS.indexOf(denomination)][0],
                        onQuantity: updateQuantity,
                        keyPrefix: currencyValue + '-' + resetValue
                    }))
                }),

                Button({
                    text: 'Reiniciar conteo',
                    variant: 'outlined',
                    fullWidth: true,
                    height: 48,
                    borderRadius: 16,
                    onPress: () => {
                        setResetKey((key) => key + 1);
                        ALL_DENOMINATIONS.forEach((denomination, index) => {
                            quantityStates[index][1](0);
                        });
                    }
                }),

                Text({
                    text: 'Las denominaciones cambian según la moneda. En CUP se omiten valores que no son billetes o monedas habituales.',
                    size: 12,
                    color: colors.textSecondary,
                    align: 'left'
                })
            ]
        })
    });
};

export default CounterScreen;

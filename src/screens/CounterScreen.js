// screens/CounterScreen.js - conteo de efectivo con denominaciones por moneda
import {
    Button,
    Column,
    Container,
    Dropdown,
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
    padding: 8,
    borderRadius: 12,
    bgColor: colors.surface,
    border: '1px solid ' + colors.border,
    child: Row({
        gap: 8,
        alignItems: 'center',
        justify: 'space-between',
        children: [
            Text({
                text: denomination + ' ' + currency,
                size: 14,
                weight: 'bold',
                color: colors.text,
                flex: 1
            }),
            Input({
                value: quantity,
                placeholder: '0',
                type: 'number',
                inputmode: 'numeric',
                min: 0,
                size: 'small',
                dense: true,
                borderRadius: 8,
                width: 96,
                key: 'qty-' + keyPrefix + '-' + denomination,
                onChange: (value) => onQuantity(denomination, value)
            })
        ]
    })
});

export const CounterScreen = () => {
    const [currency, setCurrency] = useState('al-cambio-counter-currency', 'CUP');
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
        // The photo and its dark overlay are the real surface in both themes;
        // the fill behind them is the same dark tone so contrast is stable.
        // Frosted glass that follows the theme: white mist in light mode, dark mist in dark mode
        bgColor: colors.glass,
        bgImage: `linear-gradient(180deg, rgba(11, 15, 12, 0.62) 0%, rgba(11, 15, 12, 0.76) 55%, rgba(11, 15, 12, 0.88) 100%), ${colors.glass.startsWith('rgba(255') ? 'url("./src/assets/backgrounds/light-bg.jpg")' : 'url("./src/assets/backgrounds/dark-bg.jpg")'}`,
        backdropFilter: 'blur(24px)',
        bgSize: 'cover',
        bgPosition: 'center',
        bgRepeat: 'no-repeat',
        bgBlur: 8,
        child: Column({
            flex: 1,
            minHeight: 0,
            overflow: 'auto',
            gap: 12,
            padding: 16,
            children: [
                Container({
                    child: Row({
                        justify: 'space-between',
                        children: [
                            Text({ text: 'Contador', size: 24, weight: 'bold', color: colors.text }),
                            Text({ text: 'Efectivo', size: 14, color: colors.text })
                        ]
                    })
                }),

                Container({
                    padding: 18,
                    borderRadius: 20,
                    bgColor: colors.primary,
                    child: Column({
                        gap: 4,
                        children: [
                            Text({ text: 'Total', size: 14, color: colors.onPrimary }),
                            Text({
                                text: totalText,
                                size: 32,
                                weight: 'bold',
                                color: colors.onPrimary
                            })
                        ]
                    })
                }),

                Container({
                    padding: 18,
                    borderRadius: 20,
                    bgColor: colors.surface,
                    border: '1px solid ' + colors.border,
                    child: Column({
                        gap: 12,
                        children: [
                            Text({ text: 'Cuenta por denominaciones', size: 18, weight: 'bold', color: colors.text }),
                            Text({
                                text: 'Elige la moneda y escribe cuántas notas o monedas de cada valor hay.',
                                size: 14,
                                color: colors.textSecondary
                            }),
                            Dropdown({
                                label: 'Moneda',
                                value: currencyValue,
                                options: CURRENCIES,
                                onPress: (value) => {
                                    setCurrency(value);
                                    setResetKey((key) => key + 1);
                                }
                            })
                        ]
                    })
                }),

                Container({
                    padding: 8,
                    borderRadius: 20,
                    bgColor: colors.surface,
                    border: '1px solid ' + colors.border,
                    child: Column({
                        gap: 4,
                        children: denominations.map((denomination) => DenominationRow({
                            denomination,
                            currency: currencyValue,
                            quantity: quantityStates[ALL_DENOMINATIONS.indexOf(denomination)][0],
                            onQuantity: updateQuantity,
                            keyPrefix: currencyValue + '-' + resetValue
                        }))
                    })
                }),

                Button({
                    text: 'Reiniciar conteo',
                    variant: 'outlined',
                    fullWidth: true,
                    onPress: () => {
                        setResetKey((key) => key + 1);
                        ALL_DENOMINATIONS.forEach((denomination, index) => {
                            quantityStates[index][1](0);
                        });
                    }
                }),

                Text({
                    text: 'Las denominaciones cambian según la moneda. En CUP se omiten valores que no son notas o monedas habituales.',
                    size: 12,
                    color: colors.text
                })
            ]
        })
    });
};

export default CounterScreen;

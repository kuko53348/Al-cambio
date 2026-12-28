// screens/CounterScreen.js - conteo de efectivo con denominaciones por moneda
import {
    Column,
    Container,
    Dropdown,
    Icon,
    Input,
    Row,
    Text,
    colors,
    useState
} from 'flet-box';
import { backgroundGradient } from '../database/backgrounds.js';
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

const quantityKey = (currency, reset, denomination) =>
    `al-cambio-counter-qty-${currency}-${reset}-${denomination}`;

const readQuantity = (currency, reset, denomination) => {
    try {
        return localStorage.getItem(quantityKey(currency, reset, denomination)) || '0';
    } catch {
        return '0';
    }
};

const writeQuantity = (currency, reset, denomination, value) => {
    try {
        localStorage.setItem(quantityKey(currency, reset, denomination), String(value || 0));
    } catch {}
};

const clearQuantities = (currency, reset) => {
    ALL_DENOMINATIONS.forEach((denomination) => {
        try {
            localStorage.removeItem(quantityKey(currency, reset, denomination));
        } catch {}
    });
};

const calculateTotal = (currency, reset) => getDenominations(currency).reduce((sum, denomination) => {
    const quantity = Number(readQuantity(currency, reset, denomination)) || 0;
    return sum + denomination * quantity;
}, 0);

const paintTotal = (currency, reset) => {
    const element = document.getElementById('al-cambio-counter-total');
    if (element) element.textContent = formatAmount(calculateTotal(currency, reset)) + ' ' + currency;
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

let resetCounterHandler = () => {};

export const resetCounter = () => resetCounterHandler();

export const CounterScreen = () => {
    const [currency, setCurrency] = useState('al-cambio-counter-currency', 'USD');
    const [resetKey, setResetKey] = useState('al-cambio-counter-reset', 0);

    const currencyValue = String(readState(currency) || 'USD');
    const resetValue = Number(readState(resetKey)) || 0;
    const denominations = getDenominations(currencyValue);
    const totalLabel = formatAmount(calculateTotal(currencyValue, resetValue)) + ' ' + currencyValue;

    const updateQuantity = (denomination, value) => {
        writeQuantity(currencyValue, resetValue, denomination, value);
        paintTotal(currencyValue, resetValue);
    };

    const resetCount = () => {
        clearQuantities(currencyValue, resetValue);
        setResetKey((key) => key + 1);
    };
    resetCounterHandler = resetCount;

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
                                id: 'al-cambio-counter-total',
                                text: totalLabel,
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
                        quantity: readQuantity(currencyValue, resetValue, denomination),
                        onQuantity: updateQuantity,
                        keyPrefix: currencyValue + '-' + resetValue
                    }))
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

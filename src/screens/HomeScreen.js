// screens/HomeScreen.js - convertidor de divisas profesional
// Concepto financiero: header + tarjeta hero de resultado + acciones rápidas +
// chips de categoría + lista de activos en dos columnas + actividad reciente.
import {
    Button,
    Column,
    Container,
    Dropdown,
    AlertDialog,
    Icon,
    Input,
    Modal,
    Row,
    Stack,
    Text,
    colors,
    getState,
    useWatchState,
    useState
} from 'flet-box';
import { loadRates, refreshRates as refreshRemoteRates } from '../core/rates.js';
import { CURRENCIES } from '../core/currencies.js';
import { doodleBackgroundLight, doodleBackgroundDark } from '../database/doodles.js';
import { getTheme } from 'flet-box';

const SEGMENTS = [
    { label: 'Segmento I — Estatal', value: 'I' },
    { label: 'Segmento II — Especial', value: 'II' },
    { label: 'Segmento III — Población y FGNE', value: 'III' }
];

const CUP_SOURCES = [
    { label: 'Tasa del BCC', value: 'bcc' },
    { label: 'Toque (informal/manual)', value: 'toque' }
];

const formatAmount = (value) => {
    if (!Number.isFinite(value)) return '0.00';
    return value.toLocaleString('es-ES', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
};

const formatRate = (value) => {
    if (!Number.isFinite(value)) return '0.00';
    return value.toLocaleString('es-ES', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 6
    });
};

const formatDate = (value) => {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleString('es-ES', {
        dateStyle: 'short',
        timeStyle: 'short'
    });
};

let ratesBootStarted = false;

let ratesModal = null;
let openRatesHandler = () => {};

export const openRatesModal = () => openRatesHandler();

let helpDialog = null;
const getHelpDialog = () => {
    if (!helpDialog) {
        helpDialog = AlertDialog({
            title: 'Segmentos BCC',
            message: 'I — Estatal: tasa oficial del BCT (USD 24 según la API). '
                + 'II — Especial: tasa pública (USD 120). '
                + 'III — Población y FGNE: tasa especial (USD 934). '
                + 'CUP y MLC son base 1 con BCC. No son comisiones: son tasas distintas. '
                + 'Si no hay BCC, se usa la referencia internacional; con Toque, el valor manual.',
            confirmText: 'Entendido',
            showCancel: false,
            width: 540,
            borderRadius: 16
        });
    }
    return helpDialog;
};

const QuickAction = ({ icon, label, onPress }) => Container({
    flex: 1,
    alignItems: 'center',
    gap: 8,
    child: Column({
        alignItems: 'center',
        gap: 8,
        children: [
            Container({
                width: 48,
                height: 48,
                borderRadius: 999,
                bgColor: colors.surface,
                border: '1px solid ' + colors.border,
                child: Button({
                    icon: icon,
                    variant: 'text',
                    'aria-label': label,
                    onPress: onPress
                })
            }),
            Text({ text: label, size: 12, color: colors.textSecondary })
        ]
    })
});

const AssetRow = ({ symbol, name, amount, variation }) => Container({
    padding: 12,
    borderRadius: 16,
    bgColor: colors.surface,
    border: '1px solid ' + colors.border,
    child: Row({
        gap: 8,
        alignItems: 'center',
        children: [
            Container({
                width: 36,
                height: 36,
                borderRadius: 999,
                bgColor: colors.primary,
                child: Text({ text: symbol.substring(0, 2), size: 12, weight: 700, color: colors.onPrimary, align: 'center' })
            }),
            Column({
                flex: 1,
                gap: 4,
                children: [
                    Text({ text: symbol, size: 14, weight: 600, color: colors.text }),
                    Text({ text: name, size: 12, color: colors.textSecondary })
                ]
            }),
            Column({
                alignItems: 'flex-end',
                gap: 4,
                children: [
                    Text({ text: amount, size: 14, weight: 600, color: colors.text }),
                    Text({ text: variation, size: 12, color: colors.textSecondary })
                ]
            })
        ]
    })
});

const ActivityRow = ({ title, date, amount }) => Row({
    gap: 12,
    alignItems: 'center',
    children: [
        Container({
            width: 36,
            height: 36,
            borderRadius: 999,
            bgColor: colors.surface,
            border: '1px solid ' + colors.border,
            child: Icon({ name: 'swap_horiz', size: 18, color: colors.primary })
        }),
        Column({
            flex: 1,
            gap: 4,
            children: [
                Text({ text: title, size: 14, weight: 500, color: colors.text }),
                Text({ text: date, size: 12, color: colors.textSecondary })
            ]
        }),
        Text({ text: amount, size: 14, weight: 600, color: colors.text })
    ]
});

export const HomeScreen = () => {
    const [amount, setAmount] = useState('al-cambio-amount-v2', '1');
    const [from, setFrom] = useState('al-cambio-from-v2', 'USD');
    const [to, setTo] = useState('al-cambio-to-v2', 'CUP');
    const [rates, setRates] = useState('al-cambio-rates', null);
    const [ratesStatus, setRatesStatus] = useState('al-cambio-rates-status', 'loading');
    const [toque, setToque] = useState('al-cambio-toque-v3', '934');
    const [manualRate, setManualRate] = useState('al-cambio-manual-rate-v1', '');
    const [bccSegment, setBccSegment] = useState('al-cambio-bcc-segment-v2', 'I');
    const [cupSource, setCupSource] = useState('al-cambio-cup-source-v3', 'toque');
    const [refreshing, setRefreshing] = useState('al-cambio-refreshing', false);
    const [resultText, setResultText] = useState('al-cambio-result', '—');
    const [rateText, setRateText] = useState('al-cambio-rate', '');
    const [cupRatesText, setCupRatesText] = useState('al-cambio-cup-rates', 'Cargando tasas…');
    const [statusText, setStatusText] = useState('al-cambio-status', 'Cargando tasas…');

    const refreshResult = () => {
        const snapshot = getState('al-cambio-rates') || {};
        const bcc = snapshot.bcc || null;
        const international = snapshot.international || null;
        const internationalRates = international?.rates || {};
        const status = String(getState('al-cambio-rates-status') || 'loading');
        const segment = String(getState('al-cambio-bcc-segment-v2') || 'III');
        const source = String(getState('al-cambio-cup-source-v3') || 'bcc');
        const manualToque = Number(getState('al-cambio-toque-v3')) || 0;
        const fromCode = String(getState('al-cambio-from-v2'));
        const toCode = String(getState('al-cambio-to-v2'));
        const usesCup = fromCode === 'CUP' || toCode === 'CUP';
        const manualRaw = String(getState('al-cambio-manual-rate-v1') ?? '').trim();
        const parsedManual = Number(manualRaw.replace(',', '.'));
        const manualValid = manualRaw !== '' && Number.isFinite(parsedManual) && parsedManual > 0;

        const bccRate = (code) => {
            if (code === 'CUP' || code === 'MLC') return 1;
            const item = bcc?.currencies?.[code];
            if (!item) return null;
            const value = segment === 'I' ? item.official : segment === 'II' ? item.public : item.special;
            return value ?? item.official ?? null;
        };

        const bccHas = (code) => code === 'CUP' || code === 'MLC' || !!bcc?.currencies?.[code];
        const useBcc = source === 'bcc' && bccHas(fromCode) && bccHas(toCode);

        const unitsFor = (code) => {
            if (code === 'CUP') {
                if (source === 'toque') return manualToque;
                if (useBcc) return 1;
                return internationalRates.CUP ?? 1;
            }
            if (useBcc) return bccRate(code);
            if (fromCode === 'CUP' || toCode === 'CUP') {
                return internationalRates[code] ?? bccRate(code);
            }
            return internationalRates[code] ?? bccRate(code);
        };

        const fromRate = unitsFor(fromCode);
        const toRate = unitsFor(toCode);
        const sourceLabel = useBcc
            ? `BCC segmento ${segment}`
            : source === 'toque' && usesCup
                ? 'Toque manual + internacional'
                : 'Referencia internacional';

        const usd = bcc?.currencies?.USD;
        const eur = bcc?.currencies?.EUR;
        if (usd && eur) {
            setCupRatesText(
                'USD: ' + formatAmount(usd.official) + ' / ' + formatAmount(usd.public) + ' / ' + formatAmount(usd.special) +
                '  ·  EUR: ' + formatAmount(eur.official) + ' / ' + formatAmount(eur.public) + ' / ' + formatAmount(eur.special) +
                '  ·  ' + Object.keys(internationalRates).length + ' monedas internacionales'
            );
        } else {
            setCupRatesText(
                'Sin datos del BCC; ' + Object.keys(internationalRates).length +
                ' monedas internacionales disponibles. Usa la tasa manual del toque.'
            );
        }

        if (international?.usdEur) {
            setStatusText(
                'BCC: ' + (status === 'live' ? 'actualizado' : status === 'partial' ? 'parcial' : 'sin datos') +
                ' · ' + formatDate(snapshot.updatedAt) +
                ' · Internacional: 1 USD = ' + formatRate(international.usdEur) + ' EUR (' + formatDate(international.date) + ')'
            );
        } else {
            setStatusText(
                'BCC: ' + (status === 'live' ? 'actualizado' : status === 'partial' ? 'parcial' : 'sin datos') +
                ' · ' + formatDate(snapshot.updatedAt) +
                ' · Referencia internacional no disponible.'
            );
        }

        const numericAmount = Number(getState('al-cambio-amount-v2')) || 0;
        if (manualValid) {
            setResultText(formatAmount(numericAmount * parsedManual) + ' ' + toCode);
            setRateText('1 ' + fromCode + ' = ' + formatRate(parsedManual) + ' ' + toCode + ' (tasa manual)');
            return;
        }

        if (!fromRate || !toRate) {
            setResultText('—');
            setRateText(
                source === 'toque' && usesCup && !manualToque
                    ? 'Escribe la tasa del toque para CUP.'
                    : 'Introduce una tasa válida para la conversión.'
            );
            return;
        }

        const converted = (numericAmount / fromRate) * toRate;
        const currentRate = toRate / fromRate;
        setResultText(formatAmount(converted) + ' ' + toCode);
        setRateText(
            '1 ' + fromCode + ' = ' + formatRate(currentRate) + ' ' + toCode +
            (usesCup || source === 'bcc' ? ' (' + sourceLabel + ')' : '')
        );
    };

    const refresh = async() => {
        setRefreshing(true);
        try {
            const next = await refreshRemoteRates();
            setRates(next.rates);
            setRatesStatus(next.status);
        } finally {
            setRefreshing(false);
        }
    };

    const buildRatesPanel = () => Column({
        width: '100%',
        gap: 12,
        children: [
            Text({ text: statusText, size: 12, color: colors.textSecondary }),
            Text({ text: cupRatesText, size: 14, color: colors.text }),
            Dropdown({
                label: 'Segmento BCC',
                value: bccSegment,
                options: SEGMENTS,
                onPress: (value) => {
                    setBccSegment(value);
                    if (ratesModal) ratesModal.updateContent(buildRatesPanel());
                }
            }),
            Button({
                text: 'Ayuda: segmentos BCC',
                variant: 'outlined',
                fullWidth: true,
                onPress: () => getHelpDialog().open()
            }),
            Dropdown({
                label: 'Para conversiones con CUP',
                value: cupSource,
                options: CUP_SOURCES,
                onPress: (value) => {
                    setCupSource(value);
                    if (ratesModal) ratesModal.updateContent(buildRatesPanel());
                }
            }),
            Input({
                label: 'Toque (informal) — CUP por 1 USD',
                value: toque,
                placeholder: 'Ej. 934',
                type: 'number',
                inputmode: 'decimal',
                min: 0,
                step: '0.01',
                fullWidth: true,
                onChange: (value) => setToque(value)
            }),
            Button({
                text: refreshing ? 'Actualizando…' : 'Actualizar',
                onPress: async() => {
                    await refresh();
                    if (ratesModal) ratesModal.updateContent(buildRatesPanel());
                }
            }),
            Text({
                text: 'Las tasas BCC se consultan en vivo; el toque es manual y no es oficial.',
                size: 12,
                color: colors.textSecondary
            })
        ]
    });

    const openRatesPanel = () => {
        if (!ratesModal) {
            ratesModal = Modal({
                title: 'Tasas',
                ariaLabel: 'Tasas',
                content: buildRatesPanel(),
                actions: [Button({ text: 'Cerrar', onPress: () => ratesModal?.close() })],
                width: 540,
                maxHeight: '85vh',
                padding: 16,
                borderRadius: 16,
                closeOnOverlayClick: true,
                closeOnEsc: true,
                showCloseButton: false
            });
        } else {
            ratesModal.updateContent(buildRatesPanel());
        }
        ratesModal.open();
    };

    openRatesHandler = openRatesPanel;

    if (!ratesBootStarted) {
        ratesBootStarted = true;
        setTimeout(() => {
            loadRates().then((next) => {
                setRates(next.rates);
                setRatesStatus(next.status);
            }).catch (() => {
                setRatesStatus('offline');
            });
        }, 0);
    }

    useWatchState('al-cambio-amount-v2', refreshResult);
    useWatchState('al-cambio-from-v2', refreshResult);
    useWatchState('al-cambio-to-v2', refreshResult);
    useWatchState('al-cambio-rates', refreshResult);
    useWatchState('al-cambio-rates-status', refreshResult);
    useWatchState('al-cambio-toque-v3', refreshResult);
    useWatchState('al-cambio-bcc-segment-v2', refreshResult);
    useWatchState('al-cambio-cup-source-v3', refreshResult);
    useWatchState('al-cambio-manual-rate-v1', refreshResult);
    refreshResult();

    const theme = getTheme();
    const doodleBg = theme === 'dark' ? doodleBackgroundDark : doodleBackgroundLight;

    return Container({
        flex: 1,
        bgColor: colors.glass,
        bgImage:
            'linear-gradient(180deg, rgba(9, 12, 20, 0.55) 0%, rgba(9, 12, 20, 0.75) 55%, rgba(9, 12, 20, 0.90) 100%), ' +
            `url("${doodleBg}")`,
        backdropFilter: `blur(24px)`,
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
                // Header
                Container({
                    child: Row({
                        justify: 'space-between',
                        children: [
                            Column({
                                gap: 4,
                                children: [
                                    Text({ text: 'Hola', size: 14, color: colors.textSecondary }),
                                    Text({ text: 'Al cambio', size: 24, weight: 700, color: colors.text })
                                ]
                            }),
                            Container({
                                width: 44,
                                height: 44,
                                borderRadius: 999,
                                bgColor: colors.surface,
                                border: '1px solid ' + colors.border,
                                alignItems: 'center',
                                justifyContent: 'center',
                                child: Icon({ name: 'person', size: 22, color: colors.primary })
                            })
                        ]
                    })
                }),

                // Hero result card (gradient blue-violet)
                Container({
                    padding: 24,
                    borderRadius: 24,
                    gradient: 'linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)',
                    shadow: '0 12px 32px rgba(79, 70, 229, 0.28)',
                    child: Column({
                        gap: 8,
                        children: [
                            Text({ text: 'Resultado', size: 14, color: 'white', weight: 500 }),
                            Text({
                                text: resultText,
                                size: 40,
                                weight: 700,
                                color: 'white'
                            }),
                            Text({
                                text: rateText || 'Elige monedas y monto para ver la tasa.',
                                size: 14,
                                color: 'white'
                            })
                        ]
                    })
                }),

                // Conversion form
                Container({
                    padding: 18,
                    borderRadius: 20,
                    bgColor: colors.surface,
                    border: '1px solid ' + colors.border,
                    child: Column({
                        gap: 12,
                        children: [
                            Text({ text: 'Convertir', size: 18, weight: 600, color: colors.text }),
                            Input({
                                label: 'Monto',
                                value: amount,
                                placeholder: '0.00',
                                type: 'number',
                                inputmode: 'decimal',
                                min: 0,
                                step: '0.01',
                                fullWidth: true,
                                onChange: (value) => setAmount(value)
                            }),
                            Row({
                                gap: 12,
                                children: [
                                    Container({
                                        flex: 1,
                                        child: Dropdown({
                                            label: 'Desde',
                                            value: from,
                                            options: CURRENCIES,
                                            onPress: (value) => {
                                                setFrom(value);
                                                setManualRate('');
                                            }
                                        })
                                    }),
                                    Container({
                                        flex: 1,
                                        child: Dropdown({
                                            label: 'Hasta',
                                            value: to,
                                            options: CURRENCIES,
                                            onPress: (value) => {
                                                setTo(value);
                                                setManualRate('');
                                            }
                                        })
                                    })
                                ]
                            }),
                            Input({
                                label: 'Tasa manual',
                                value: manualRate,
                                placeholder: 'Vacío = tasa automática',
                                helper: 'Cuántas unidades de destino vale 1 de origen.',
                                type: 'number',
                                inputmode: 'decimal',
                                min: 0,
                                step: '0.0001',
                                clearable: true,
                                fullWidth: true,
                                onChange: (value) => setManualRate(value)
                            }),
                            Button({
                                text: 'Intercambiar',
                                icon: 'swap_vert',
                                variant: 'outlined',
                                height: 44,
                                textAlign: 'center',
                                onPress: () => {
                                    const nextFrom = getState('al-cambio-to-v2');
                                    const nextTo = getState('al-cambio-from-v2');
                                    setFrom(nextFrom);
                                    setTo(nextTo);
                                    setManualRate('');
                                }
                            })
                        ]
                    })
                }),

                // Rates status
                Container({
                    padding: 16,
                    borderRadius: 20,
                    bgColor: colors.surface,
                    border: '1px solid ' + colors.border,
                    child: Column({
                        gap: 8,
                        children: [
                            Row({
                                justify: 'space-between',
                                children: [
                                    Text({ text: 'Tasas en vivo', size: 14, weight: 600, color: colors.text }),
                                    Button({
                                        text: refreshing ? 'Actualizando…' : 'Actualizar',
                                        variant: 'outlined',
                                        textAlign: 'center',
                                        onPress: async() => {
                                            await refresh();
                                            if (ratesModal) ratesModal.updateContent(buildRatesPanel());
                                        }
                                    })
                                ]
                            }),
                            Text({ text: statusText, size: 12, color: colors.textSecondary }),
                            Text({ text: cupRatesText, size: 12, color: colors.textSecondary })
                        ]
                    })
                }),

                Text({
                    text: 'Tasas BCC en vivo · el toque es manual y no oficial.',
                    size: 12,
                    color: colors.textSecondary,
                    align: 'center'
                })
            ]
        })
    });
};

export default HomeScreen;

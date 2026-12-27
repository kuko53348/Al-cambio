// screens/HomeScreen.js - convertidor con tasas BCC, referencia internacional y toque manual
import {
    Button,
    Column,
    Container,
    Dropdown,
    AlertDialog,
    Input,
    Modal,
    Row,
    Text,
    colors,
    getState,
    useWatchState,
    useState
} from 'flet-box';
import { loadRates, refreshRates as refreshRemoteRates } from '../core/rates.js';
import { CURRENCIES } from '../core/currencies.js';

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

// The rates card lives in a modal opened by a floating action button. The
// handler lives at module scope so the FAB in app.js can call the latest one.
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
            width: '92vw',
            maxWidth: 560
        });
    }
    return helpDialog;
};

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

    // Reads the store directly instead of coercing the reactive hooks: this
    // runs while the screen builds, and a coerced hook there marks the key
    // structural and turns every keystroke into a full app re-render. The
    // result texts are reactive props, so writing them already repaints them.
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
                // With BCC, CUP is the base unit (1). Without BCC the
                // international quote already expresses CUP per USD.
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

    // The modal is rebuilt from the current state whenever it opens, so it
    // never shows a stale snapshot while the FAB stays available.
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
                width: '95vw',
                maxWidth: 640,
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
                            Text({ text: 'Al cambio', size: 24, weight: 'bold', color: colors.text }),
                            Text({ text: 'Conversor', size: 14, color: colors.textSecondary })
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
                            Text({ text: 'Resultado', size: 14, color: colors.onPrimary }),
                            Text({
                                text: resultText,
                                size: 32,
                                weight: 'bold',
                                color: colors.onPrimary
                            }),
                            Text({
                                text: rateText,
                                size: 14,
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
                            Text({ text: 'Convierte entre monedas', size: 18, weight: 'bold', color: colors.text }),
                            Text({
                                text: 'Escribe un monto, elige las monedas y revisa el resultado.',
                                size: 14,
                                color: colors.textSecondary
                            }),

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

                            Dropdown({
                                label: 'Desde',
                                value: from,
                                options: CURRENCIES,
                                onPress: (value) => {
                                    setFrom(value);
                                    setManualRate('');
                                }
                            }),

                            Dropdown({
                                label: 'Hasta',
                                value: to,
                                options: CURRENCIES,
                                onPress: (value) => {
                                    setTo(value);
                                    setManualRate('');
                                }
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
                                alignSelf: 'flex-end',
                                onPress: () => {
                                    // Leer ambos valores antes de escribir: los
                                    // setters actualizan el store al instante y,
                                    // si se lee "from" después de setFrom,
                                    // se copiaría el nuevo valor y no habría swap.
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

                Text({
                    text: 'Tasas BCC en vivo; el toque es manual y no oficial.',
                    size: 12,
                    color: colors.textSecondary,
                    align: 'center'
                })
            ]
        })
    });
};

export default HomeScreen;

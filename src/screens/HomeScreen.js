// screens/HomeScreen.js - dashboard de cambio con la UI financiera oscura
// Header + tarjeta hero degradada con acciones rápidas + chips de pares +
// tarjetas de tasas + tarjetas Enviar/Recibir + actividad reciente.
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
    Tabs,
    Text,
    colors,
    getState,
    goTo,
    saveRam,
    useState
} from 'flet-box';
import { backgroundGradient } from '../database/backgrounds.js';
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

const PAIRS = [
    { label: 'USD/CUP', from: 'USD', to: 'CUP' },
    { label: 'EUR/CUP', from: 'EUR', to: 'CUP' },
    { label: 'MLC/CUP', from: 'MLC', to: 'CUP' },
    { label: 'USD/EUR', from: 'USD', to: 'EUR' }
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
let ratesAutoRefreshStarted = false;

const startRatesAutoRefresh = (onUpdate) => {
    if (ratesAutoRefreshStarted) return;
    ratesAutoRefreshStarted = true;
    setInterval(() => {
        refreshRemoteRates()
            .then((next) => {
                saveRam('al-cambio-rates', next.rates);
                saveRam('al-cambio-rates-status', next.status);
                onUpdate?.();
            })
            .catch(() => {
                // Se conserva la última tasa válida; no poner la app en offline
                // por un fallo transitorio de la API.
            });
    }, 30_000);
};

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

const QuickAction = ({ icon, label, onPress }) => Column({
    alignItems: 'center',
    gap: 8,
    flex: 1,
    children: [
        Container({
            width: 48,
            height: 48,
            borderRadius: 999,
            bgColor: colors.heroChip,
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            onPress,
            child: Icon({ name: icon, size: 22, color: colors.onHero })
        }),
        Text({ text: label, size: 12, color: colors.onHeroSoft, align: 'center' })
    ]
});

const CoinBadge = ({ icon, bgColor }) => Container({
    width: 40,
    height: 40,
    borderRadius: 999,
    bgColor,
    alignItems: 'center',
    justifyContent: 'center',
    child: Icon({ name: icon, size: 20, color: colors.onHero })
});

const RateCard = ({ icon, badgeBg, title, value, caption, tag }) => Container({
    flex: 1,
    padding: 12,
    borderRadius: 20,
    bgColor: colors.card,
    border: '1px solid ' + colors.border,
    child: Column({
        gap: 8,
        children: [
            Row({
                justify: 'space-between',
                alignItems: 'center',
                children: [
                    CoinBadge({ icon, bgColor: badgeBg }),
                    Container({
                        padding: '4px 8px',
                        borderRadius: 999,
                        bgColor: colors.successSoft,
                        child: Text({ text: tag, size: 12, weight: 600, color: colors.successStrong })
                    })
                ]
            }),
            Text({ text: title, size: 14, weight: 600, color: colors.textSecondary }),
            Text({ text: value, size: 18, weight: 700, color: colors.text }),
            Text({ text: caption, size: 12, color: colors.textSecondary })
        ]
    })
});

const InfoRow = ({ label, value }) => Row({
    gap: 12,
    justify: 'space-between',
    alignItems: 'center',
    children: [
        Text({ text: label, size: 12, color: colors.textSecondary }),
        Text({ text: value, size: 12, weight: 500, color: colors.text, align: 'right', flex: 1, lineClamp: 1 })
    ]
});

export const HomeScreen = () => {
    const [from, setFrom] = useState('al-cambio-from-v2', 'USD');
    const [to, setTo] = useState('al-cambio-to-v2', 'CUP');
    const [toque, setToque] = useState('al-cambio-toque-v3', '934');
    const [manualRate, setManualRate] = useState('al-cambio-manual-rate-v1', '');
    const [bccSegment, setBccSegment] = useState('al-cambio-bcc-segment-v2', 'I');
    const [cupSource, setCupSource] = useState('al-cambio-cup-source-v3', 'toque');

    const getAmount = () => {
        try {
            return localStorage.getItem('al-cambio-amount-v2') || '1';
        } catch {
            return '1';
        }
    };

    const swapCurrencies = () => {
        const nextFrom = getState('al-cambio-to-v2');
        const nextTo = getState('al-cambio-from-v2');
        setFrom(nextFrom);
        setTo(nextTo);
        setManualRate('');
        paintResult();
    };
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

        const valueInUsd = (code) => {
            if (code === 'USD') return 1;
            const bccUsd = bccRate('USD');

            if (code === 'CUP' && source === 'toque') {
                return manualToque > 0 ? 1 / manualToque : null;
            }

            if (useBcc && bccUsd > 0) {
                const rate = bccRate(code);
                if (rate && rate > 0) return rate / bccUsd;
            }

            const intl = internationalRates[code];
            if (intl && intl > 0) return 1 / intl;

            if (bccUsd > 0) {
                const rate = bccRate(code);
                if (rate && rate > 0) return rate / bccUsd;
            }
            return null;
        };

        const fromValue = valueInUsd(fromCode);
        const toValue = valueInUsd(toCode);
        const sourceLabel = useBcc
            ? `BCC segmento ${segment}`
            : source === 'toque' && usesCup
                ? 'Toque manual + internacional'
                : 'Referencia internacional';

        const usdInfo = bcc?.currencies?.USD;
        const usdOfficial = segment === 'I' ? usdInfo?.official : segment === 'II' ? usdInfo?.public : usdInfo?.special;
        const usdCardRate = usdOfficial ? formatAmount(usdOfficial) : '—';
        const usdCardCaption = 'CUP por USD · Seg. ' + segment;
        const toqueCardRate = manualToque > 0 ? formatAmount(manualToque) : '—';
        const pairTitle = fromCode + ' → ' + toCode;

        const usd = bcc?.currencies?.USD;
        const eur = bcc?.currencies?.EUR;
        if (usd && eur) {
            var cupRatesText =
                'USD: ' + formatAmount(usd.official) + ' / ' + formatAmount(usd.public) + ' / ' + formatAmount(usd.special) +
                '  ·  EUR: ' + formatAmount(eur.official) + ' / ' + formatAmount(eur.public) + ' / ' + formatAmount(eur.special) +
                '  ·  ' + Object.keys(internationalRates).length + ' monedas internacionales';
        } else {
            var cupRatesText =
                'Sin datos del BCC; ' + Object.keys(internationalRates).length +
                ' monedas internacionales disponibles. Usa la tasa manual del toque.';
        }

        const statusWord = status === 'live' ? 'En vivo' : status === 'partial' ? 'Parcial' : status === 'cached' ? 'Caché' : 'Sin conexión';
        const updatedLabel = statusWord + ' · ' + formatDate(snapshot.updatedAt);

        let statusText;
        if (international?.usdEur) {
            statusText =
                'BCC: ' + (status === 'live' ? 'actualizado' : status === 'partial' ? 'parcial' : 'sin datos') +
                ' · ' + formatDate(snapshot.updatedAt) +
                ' · Internacional: 1 USD = ' + formatRate(international.usdEur) + ' EUR (' + formatDate(international.date) + ')';
        } else {
            statusText =
                'BCC: ' + (status === 'live' ? 'actualizado' : status === 'partial' ? 'parcial' : 'sin datos') +
                ' · ' + formatDate(snapshot.updatedAt) +
                ' · Referencia internacional no disponible.';
        }

        const numericAmount = Number(getAmount()) || 0;
        let resultText;
        let rateText;
        let sourceTag;

        if (manualValid) {
            resultText = formatAmount(numericAmount * parsedManual) + ' ' + toCode;
            rateText = '1 ' + fromCode + ' = ' + formatRate(parsedManual) + ' ' + toCode + ' (tasa manual)';
            sourceTag = 'Manual';
        } else if (!fromValue || !toValue) {
            resultText = '—';
            rateText =
                source === 'toque' && usesCup && !manualToque
                    ? 'Escribe la tasa del toque para CUP.'
                    : 'Introduce una tasa válida para la conversión.';
            sourceTag = source === 'toque' && usesCup ? 'Toque' : 'Sin datos';
        } else {
            const converted = (numericAmount * fromValue) / toValue;
            const currentRate = fromValue / toValue;
            resultText = formatAmount(converted) + ' ' + toCode;
            rateText =
                '1 ' + fromCode + ' = ' + formatRate(currentRate) + ' ' + toCode +
                (usesCup || source === 'bcc' ? ' (' + sourceLabel + ')' : '');
            sourceTag = useBcc ? 'BCC' : source === 'toque' && usesCup ? 'Toque' : 'Internacional';
        }

        return {
            usdCardRate,
            usdCardCaption,
            toqueCardRate,
            pairTitle,
            cupRatesText,
            updatedLabel,
            statusText,
            resultText,
            rateText,
            sourceTag,
        };
    };

    const paintResult = () => {
        const next = refreshResult();
        const setText = (id, value) => {
            const element = document.getElementById(id);
            if (element) element.textContent = value;
        };
        setText('al-cambio-result-hero', next.resultText);
        setText('al-cambio-rate-hero', next.rateText || 'Elige monedas y monto para ver la tasa.');
        setText('al-cambio-result-receive', next.resultText);
        setText('al-cambio-result-activity', next.resultText);
        setText('al-cambio-source-activity', next.sourceTag);
    };

    const refresh = async() => {
        try {
            const next = await refreshRemoteRates();
            saveRam('al-cambio-rates', next.rates);
            saveRam('al-cambio-rates-status', next.status);
            paintResult();
        } catch {
            saveRam('al-cambio-rates-status', 'offline');
        }
    };

    startRatesAutoRefresh(paintResult);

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
                    paintResult();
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
                    paintResult();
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
                onChange: (value) => {
                    setToque(value);
                    paintResult();
                }
            }),
            Button({
                text: 'Actualizar',
                variant: 'outlined',
                fullWidth: true,
                onPress: async() => {
                    await refresh();
                    if (ratesModal) ratesModal.updateContent(buildRatesPanel());
                }
            }),
            Text({
                text: 'Se actualiza automáticamente cada 30 s; el toque es manual y no es oficial.',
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
                saveRam('al-cambio-rates', next.rates);
                saveRam('al-cambio-rates-status', next.status);
                paintResult();
            }).catch (() => {
                saveRam('al-cambio-rates-status', 'offline');
                paintResult();
            });
        }, 0);
    }

    const derived = refreshResult();
    const {
        usdCardRate, usdCardCaption, toqueCardRate, pairTitle,
        cupRatesText, updatedLabel, statusText, resultText, rateText, sourceTag,
    } = derived;

    const fromValue = String(getState('al-cambio-from-v2') || 'USD');
    const toValue = String(getState('al-cambio-to-v2') || 'CUP');
    const initialPair = Math.max(0, PAIRS.findIndex((pair) => pair.from === fromValue && pair.to === toValue));

    const quickPairs = Tabs({
        tabs: PAIRS.map((pair) => ({ label: pair.label })),
        children: PAIRS.map(() => Container({ height: 0, padding: 0 })),
        activeIndex: initialPair,
        onChange: (index) => {
            const pair = PAIRS[index];
            if (!pair) return;
            setFrom(pair.from);
            setTo(pair.to);
            setManualRate('');
            paintResult();
        },
        variant: 'pills',
        size: 'small',
        fullWidth: true,
        borderRadius: 16,
        bgColor: colors.card,
        color: colors.primary,
        textColor: colors.textSecondary,
        showDivider: false
    });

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
            width: '100%',
            minHeight: 0,
            overflow: 'auto',
            gap: 12,
            padding: 16,
            maxWidth: 540,
            alignSelf: 'center',
            children: [
                // Header: saludo + campana
                Row({
                    justify: 'space-between',
                    alignItems: 'center',
                    children: [
                        Row({
                            gap: 12,
                            alignItems: 'center',
                            children: [
                                Container({
                                    width: 48,
                                    height: 48,
                                    borderRadius: 999,
                                    bgColor: colors.chipBg,
                                    border: '1px solid ' + colors.border,
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    child: Icon({ name: 'person', size: 22, color: colors.text })
                                }),
                                Column({
                                    gap: 4,
                                    children: [
                                        Text({ text: 'Hola', size: 12, color: colors.textSecondary }),
                                        Text({ text: 'Al cambio', size: 18, weight: 700, color: colors.text })
                                    ]
                                })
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
                            cursor: 'pointer',
                            onPress: () => openRatesPanel(),
                            child: Icon({ name: 'notifications_none', size: 22, color: colors.text })
                        })
                    ]
                }),

                // Tarjeta hero degradada: resultado + acciones rápidas
                Container({
                    padding: 16,
                    borderRadius: 24,
                    gradient: `linear-gradient(135deg, ${colors.heroFrom} 0%, ${colors.heroTo} 100%)`,
                    shadow: '0 12px 32px ' + colors.heroShadow,
                    child: Column({
                        gap: 12,
                        children: [
                            Row({
                                gap: 8,
                                alignItems: 'center',
                                children: [
                                    Text({ text: 'Resultado', size: 12, weight: 500, color: colors.onHeroSoft }),
                                    Icon({ name: 'visibility', size: 16, color: colors.onHeroSoft })
                                ]
                            }),
                            Text({ id: 'al-cambio-result-hero', text: resultText, size: 32, weight: 700, color: colors.onHero }),
                            Text({
                                id: 'al-cambio-rate-hero',
                                text: rateText || 'Elige monedas y monto para ver la tasa.',
                                size: 12,
                                color: colors.onHeroSoft
                            }),
                            Row({
                                gap: 8,
                                marginTop: 8,
                                children: [
                                    QuickAction({ icon: 'swap_vert', label: 'Intercambiar', onPress: swapCurrencies }),
                                    QuickAction({ icon: 'show_chart', label: 'Tasas', onPress: () => openRatesPanel() }),
                                    QuickAction({ icon: 'account_balance', label: 'Contador', onPress: () => goTo('/contador') }),
                                    QuickAction({ icon: 'settings', label: 'Ajustes', onPress: () => goTo('/ajustes') })
                                ]
                            })
                        ]
                    })
                }),

                // Chips de pares rápidos + botón de tasas
                Row({
                    gap: 8,
                    alignItems: 'center',
                    children: [
                        Container({ flex: 1, minWidth: 0, child: quickPairs })
                    ]
                }),

                // Tarjeta Enviar
                Container({
                    padding: 16,
                    borderRadius: 20,
                    bgColor: colors.card,
                    border: '1px solid ' + colors.border,
                    child: Column({
                        gap: 12,
                        children: [
                            Row({
                                justify: 'space-between',
                                alignItems: 'center',
                                children: [
                                    Text({ text: 'Enviar', size: 12, color: colors.textSecondary }),
                                    Text({ text: 'Monto', size: 12, color: colors.textSecondary })
                                ]
                            }),
                            Row({
                                gap: 8,
                                alignItems: 'center',
                                children: [
                                    CoinBadge({ icon: 'payments', bgColor: colors.coinOrange }),
                                    Container({
                                        flex: 1,
                                        minWidth: 0,
                                        child: Dropdown({
                                            label: 'Desde',
                                            value: from,
                                            options: CURRENCIES,
                                            variant: 'filled',
                                            onPress: (value) => {
                                                setFrom(value);
                                                setManualRate('');
                                                paintResult();
                                            }
                                        })
                                    })
                                ]
                            }),
                            Input({
                                value: getAmount(),
                                placeholder: '0.00',
                                type: 'number',
                                inputmode: 'decimal',
                                min: 0,
                                step: '0.01',
                                variant: 'filled',
                                size: 'large',
                                fullWidth: true,
                                onChange: (value) => {
                                    try {
                                        localStorage.setItem('al-cambio-amount-v2', value);
                                    } catch {}
                                    paintResult();
                                }
                            })
                        ]
                    })
                }),

                // Botón central de intercambio
                Row({
                    justifyContent: 'center',
                    children: [
                        Container({
                            width: 48,
                            height: 48,
                            borderRadius: 999,
                            bgColor: colors.background,
                            border: '1px solid ' + colors.border,
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            onPress: swapCurrencies,
                            child: Icon({ name: 'swap_vert', size: 22, color: colors.text })
                        })
                    ]
                }),

                // Tarjeta Recibir
                Container({
                    padding: 16,
                    borderRadius: 20,
                    bgColor: colors.card,
                    border: '1px solid ' + colors.border,
                    child: Column({
                        gap: 12,
                        children: [
                            Row({
                                justify: 'space-between',
                                alignItems: 'center',
                                children: [
                                    Text({ text: 'Recibir', size: 12, color: colors.textSecondary }),
                                    Text({ text: 'Resultado', size: 12, color: colors.textSecondary })
                                ]
                            }),
                            Row({
                                gap: 8,
                                alignItems: 'center',
                                children: [
                                    CoinBadge({ icon: 'swap_horiz', bgColor: colors.coinGreen }),
                                    Container({
                                        flex: 1,
                                        minWidth: 0,
                                        child: Dropdown({
                                            label: 'Hasta',
                                            value: to,
                                            options: CURRENCIES,
                                            variant: 'filled',
                                            onPress: (value) => {
                                                setTo(value);
                                                setManualRate('');
                                                paintResult();
                                            }
                                        })
                                    })
                                ]
                            }),
                            Text({ id: 'al-cambio-result-receive', text: resultText, size: 32, weight: 700, color: colors.text })
                        ]
                    })
                }),

                // Botón principal degradado
                Button({
                    text: 'Actualizar tasas',
                    icon: 'sync',
                    gradient: `linear-gradient(135deg, ${colors.heroFrom} 0%, ${colors.heroTo} 100%)`,
                    color: colors.onHero,
                    fullWidth: true,
                    height: 48,
                    borderRadius: 16,
                    onPress: async() => {
                        await refresh();
                        if (ratesModal) ratesModal.updateContent(buildRatesPanel());
                    }
                }),

                // Tarjeta de tasa manual
                Container({
                    padding: 16,
                    borderRadius: 20,
                    bgColor: colors.card,
                    border: '1px solid ' + colors.border,
                    child: Column({
                        gap: 8,
                        children: [
                            Text({ text: 'Tasa manual (opcional)', size: 12, color: colors.textSecondary }),
                            Input({
                                value: manualRate,
                                placeholder: 'Vacío = tasa automática',
                                type: 'number',
                                inputmode: 'decimal',
                                min: 0,
                                step: '0.0001',
                                clearable: true,
                                variant: 'filled',
                                fullWidth: true,
                                onChange: (value) => {
                                    setManualRate(value);
                                    paintResult();
                                }
                            }),
                            Text({
                                text: 'Cuántas unidades de destino vale 1 de origen.',
                                size: 12,
                                color: colors.textSecondary
                            })
                        ]
                    })
                }),

                // Tarjetas de tasas (USD BCC / Toque)
                Row({
                    gap: 12,
                    children: [
                        RateCard({
                            icon: 'attach_money',
                            badgeBg: colors.coinOrange,
                            title: 'USD · BCC',
                            value: usdCardRate,
                            caption: usdCardCaption,
                            tag: 'BCC'
                        }),
                        RateCard({
                            icon: 'payments',
                            badgeBg: colors.coinGreen,
                            title: 'Toque',
                            value: toqueCardRate,
                            caption: 'CUP por USD · informal',
                            tag: 'Manual'
                        })
                    ]
                }),

                // Actividad reciente
                Text({ text: 'Actividad reciente', size: 14, weight: 600, color: colors.text }),
                Container({
                    padding: 12,
                    borderRadius: 20,
                    bgColor: colors.card,
                    border: '1px solid ' + colors.border,
                    child: Column({
                        gap: 12,
                        children: [
                            Row({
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
                                        child: Icon({ name: 'swap_horiz', size: 20, color: colors.text })
                                    }),
                                    Column({
                                        flex: 1,
                                        gap: 4,
                                        children: [
                                            Text({ text: pairTitle, size: 14, weight: 600, color: colors.text }),
                                            Text({ text: updatedLabel, size: 12, color: colors.textSecondary })
                                        ]
                                    }),
                                    Column({
                                        alignItems: 'flex-end',
                                        gap: 4,
                                        children: [
                                            Text({ id: 'al-cambio-result-activity', text: resultText, size: 14, weight: 600, color: colors.successStrong, align: 'right' }),
                                            Text({ id: 'al-cambio-source-activity', text: sourceTag, size: 12, color: colors.textSecondary, align: 'right' })
                                        ]
                                    })
                                ]
                            }),
                            Container({ height: 1, bgColor: colors.divider }),
                            InfoRow({ label: 'Par', value: pairTitle }),
                            InfoRow({ label: 'Fuente', value: sourceTag }),
                            InfoRow({ label: 'Actualizado', value: updatedLabel })
                        ]
                    })
                }),

                Text({
                    text: 'Tasas BCC en vivo · el toque es manual y no oficial.',
                    size: 12,
                    color: colors.textSecondary,
                    align: 'left'
                })
            ]
        })
    });
};

export default HomeScreen;

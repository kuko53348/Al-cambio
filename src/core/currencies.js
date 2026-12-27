// core/currencies.js - monedas y denominaciones reales para el contador
export const CURRENCIES = [
    { label: 'MXN — Peso mexicano', value: 'MXN' },
    { label: 'BRL — Real brasileño', value: 'BRL' },
    { label: 'ARS — Peso argentino', value: 'ARS' },
    { label: 'CLP — Peso chileno', value: 'CLP' },
    { label: 'COP — Peso colombiano', value: 'COP' },
    { label: 'PEN — Sol peruano', value: 'PEN' },
    { label: 'USD — Dólar estadounidense', value: 'USD' },
    { label: 'EUR — Euro', value: 'EUR' },
    { label: 'CUP — Peso cubano', value: 'CUP' },
    { label: 'MLC — Peso convertible', value: 'MLC' },
    { label: 'UYU — Peso uruguayo', value: 'UYU' },
    { label: 'BOB — Boliviano', value: 'BOB' },
    { label: 'PYG — Guaraní paraguayo', value: 'PYG' },
    { label: 'GTQ — Quetzal guatemalteco', value: 'GTQ' },
    { label: 'HNL — Lempira hondureño', value: 'HNL' },
    { label: 'NIO — Córdoba nicaragüense', value: 'NIO' },
    { label: 'CRC — Colón costarricense', value: 'CRC' },
    { label: 'DOP — Peso dominicano', value: 'DOP' },
    { label: 'JMD — Dólar jamaiquino', value: 'JMD' },
    { label: 'TTD — Dólar trinitario', value: 'TTD' },
    { label: 'BBD — Dólar barbadense', value: 'BBD' },
    { label: 'BZD — Dólar beliceño', value: 'BZD' },
    { label: 'GYD — Dólar guyanés', value: 'GYD' },
    { label: 'SRD — Dólar surinamense', value: 'SRD' },
    { label: 'CAD — Dólar canadiense', value: 'CAD' },
    { label: 'RUB — Rublo ruso', value: 'RUB' }
];

// Denominaciones de efectivo habituales. El 2 de CUP se omite a propósito:
// no es una nota en circulación; el 500/1000/3000/5000/10000+ sí.
export const DENOMINATIONS_BY_CURRENCY = {
    USD: [1, 2, 5, 10, 20, 50, 100],
    EUR: [1, 2, 5, 10, 20, 50, 100, 200, 500],
    CUP: [1, 3, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 3000, 5000, 10000, 20000, 50000, 100000],
    MLC: [1, 2, 5, 10, 20, 50, 100],
    CAD: [1, 2, 5, 10, 20, 50, 100],
    RUB: [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000],
    CLP: [1, 5, 10, 50, 100, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000],
    BRL: [1, 2, 5, 10, 20, 50, 100],
    ARS: [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000],
    COP: [50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000],
    PEN: [1, 5, 10, 20, 50, 100, 200],
    UYU: [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000],
    BOB: [1, 2, 10, 20, 50, 100, 200],
    PYG: [1, 5, 10, 20, 50, 100, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000],
    GTQ: [1, 5, 10, 20, 50, 100],
    HNL: [1, 2, 5, 10, 20, 50, 100, 200, 500],
    NIO: [1, 2, 5, 10, 20, 50, 100, 200, 500],
    CRC: [50, 100, 500, 1000, 2000, 5000, 10000, 20000, 50000],
    DOP: [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000],
    JMD: [20, 50, 100, 200, 500, 1000, 2000, 5000],
    TTD: [1, 2, 5, 10, 20, 50, 100],
    BBD: [1, 5, 10, 20, 50, 100],
    BZD: [1, 5, 10, 20, 50, 100],
    GYD: [1, 5, 10, 20, 50, 100, 200, 500, 1000],
    SRD: [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000],
    MXN: [2, 5, 10, 20, 50, 100, 200, 500]
};

export const getDenominations = (currency) => DENOMINATIONS_BY_CURRENCY[currency] || [1, 2, 5, 10, 20, 50, 100];

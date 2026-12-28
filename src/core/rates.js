// core/rates.js - tasas BCC + referencia internacional + manual "toque"
import { httpGet } from 'flet-box';

const CACHE_KEY = 'al-cambio-rates-v1';
const CACHE_TTL = 5 * 60 * 1000;
const BCC_URL = '/api/bc/tasas-de-cambio/activas';
const INTERNATIONAL_URL = 'https://open.er-api.com/v6/latest/USD';

// Último valor conocido por si la API no responde. No son una cotización viva.
const DEFAULT_BCC = {
  date: null,
  currencies: {
    USD: { name: 'DÓLAR ESTADUNIDENSE', official: 24, public: 120, special: 934 },
    EUR: { name: 'EURO', official: 25.6728, public: 128.364, special: 999.0998 },
    CAD: { name: 'DÓLAR CANADIENSE', official: 16.72707, public: 83.63535, special: 650.96181 },
    CNY: { name: 'YUAN CHINO', official: 3.59333, public: 17.96663, special: 139.84025 },
    GBP: { name: 'LIBRAS ESTERLINAS', official: 30.6768, public: 153.384, special: 1193.8388 },
    JPY: { name: 'YEN JAPONÉS', official: 0.23, public: 1.15, special: 10.3 },
    CHF: { name: 'FRANCOS SUIZOS', official: 27.77617, public: 138.88085, special: 1080.95596 },
    AUD: { name: 'DÓLAR AUSTRALIANO', official: 15.648, public: 78.24, special: 608.968 },
    SEK: { name: 'CORONA SUECA', official: 1.0, public: 5.0, special: 39.0 },
    NOK: { name: 'CORONA NORUEGA', official: 1.0, public: 5.0, special: 39.0 },
    DKK: { name: 'CORONA DANESA', official: 1.0, public: 5.0, special: 39.0 },
    MXN: { name: 'PESO MEXICANO', official: 1.0, public: 5.0, special: 39.0 },
    RUB: { name: 'RUBLOS RUSOS', official: 1.0, public: 5.0, special: 39.0 }
  }
};

const readCache = () => {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const writeCache = (payload) => {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Sin almacenamiento local: la app sigue con los datos en memoria.
  }
};

const numberOrNull = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};

const parseBcc = (payload) => {
  const rows = Array.isArray(payload?.tasas) ? payload.tasas : [];
  const currencies = {};

  for (const row of rows) {
    const code = String(row.codigoMoneda || '').toUpperCase();
    if (!code) continue;
    currencies[code] = {
      name: row.nombreMoneda || code,
      official: numberOrNull(row.tasaOficial),
      public: numberOrNull(row.tasaPublica),
      special: numberOrNull(row.tasaEspecial)
    };
  }

  if (!Object.keys(currencies).length) return null;

  return {
    source: 'Banco Central de Cuba',
    date: rows[0]?.fechaDia || rows[0]?.fechaDesde || null,
    updatedAt: rows[0]?.fechaSubida || rows[0]?.updatedAt || null,
    currencies
  };
};

const fetchInternational = async() => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(INTERNATIONAL_URL, {
      headers: { Accept: 'application/json' },
      signal: controller.signal
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (data?.result !== 'success') return null;

    const rates = {};
    for (const [code, value] of Object.entries(data.rates || {})) {
      const number = Number(value);
      if (Number.isFinite(number)) rates[code.toUpperCase()] = number;
    }
    if (!Object.keys(rates).length) return null;

    return {
      source: 'open.er-api.com',
      date: data.time_last_update_utc || null,
      rates,
      usdEur: rates.EUR || null
    };
  } finally {
    clearTimeout(timer);
  }
};

const fetchBccDirect = async() => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch('https://api.bc.gob.cu/v1/tasas-de-cambio/activas', {
      headers: { Accept: 'application/json' },
      signal: controller.signal
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return parseBcc(await response.json());
  } finally {
    clearTimeout(timer);
  }
};

const fetchBcc = async() => {
  try {
    // 1) Proxy del mismo origen (run.sh / servidor propio): evita el CORS del BCC.
    const data = await httpGet(BCC_URL, {
      headers: { Accept: 'application/json' },
      timeout: 15000
    });
    const parsed = parseBcc(data);
    if (parsed) return parsed;
    throw new Error('Respuesta BCC sin tasas');
  } catch (proxyError) {
    // 2) Sin proxy (app nativa): intento directo a la API oficial del BCC.
    //    Si el entorno bloquea CORS, el error sube y se usa la internacional.
    try {
      return await fetchBccDirect();
    } catch {
      throw proxyError;
    }
  }
};

export const loadCachedRates = () => {
  const cached = readCache();
  if (!cached?.rates) return null;
  return { rates: cached.rates, status: cached.status || 'cached' };
};

export const loadRates = async({ force = false } = {}) => {
  const cached = readCache();
  const cachedRates = cached?.rates || null;
  const cachedAt = cached?.loadedAt ? new Date(cached.loadedAt).getTime() : 0;
  const cacheFresh = cachedAt && Date.now() - cachedAt < CACHE_TTL;

  if (!force && cacheFresh && cachedRates?.bcc) {
    return { rates: cachedRates, status: 'live' };
  }

  const rates = {
    bcc: cachedRates?.bcc || null,
    international: cachedRates?.international || null,
    updatedAt: cachedRates?.updatedAt || null,
    source: cachedRates?.source || null
  };
  let status = 'offline';

  try {
    const bcc = await fetchBcc();
    if (bcc) {
      rates.bcc = bcc;
      rates.updatedAt = bcc.updatedAt || bcc.date;
      rates.source = bcc.source;
      status = 'live';
    }
  } catch {
    // Se conserva la caché; el aviso lo mostrará la UI.
    if (!rates.bcc) status = 'offline';
  }

  try {
    const international = await fetchInternational();
    if (international) {
      rates.international = international;
      if (status !== 'live') status = 'partial';
    }
  } catch {
    if (!rates.international) status = status === 'live' ? 'live' : 'offline';
  }

  if (!rates.bcc && !rates.international) {
    // No inventar tasas: si ni el BCC ni la referencia responden, la app
    // muestra que no hay datos y el usuario puede actualizar.
    rates.source = 'sin datos';
    status = 'offline';
  }

  const payload = { rates, status, loadedAt: new Date().toISOString() };
  writeCache(payload);
  return payload;
};

export const refreshRates = () => loadRates({ force: true });

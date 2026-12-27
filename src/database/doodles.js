// database/doodles.js - Doodle backgrounds (banks, money, wallets) per theme
// WhatsApp/Telegram-style light doodle on light theme, dark on dark theme.
// Each is a base64 data URI of an SVG pattern so there are no external image deps.

const svgToDataUri = (svg) => `data:image/svg+xml;base64,${btoa(svg)}`;

// Light theme doodle: subtle green/gray line drawings of banks, bills, wallets
const lightDoodleSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
  <rect width="400" height="400" fill="transparent"/>
  <!-- Bank building -->
  <path d="M 60 260 L 80 200 L 100 260 Z" stroke="#0b5ed6" stroke-width="2" fill="none"/>
  <rect x="55" y="260" width="50" height="100" stroke="#0b5ed6" stroke-width="2" fill="none"/>
  <rect x="65" y="310" width="12" height="24" stroke="#0b5ed6" stroke-width="2" fill="none"/>
  <rect x="83" y="310" width="12" height="24" stroke="#0b5ed6" stroke-width="2" fill="none"/>
  <!-- Money bill -->
  <rect x="200" y="120" width="70" height="100" stroke="#10b981" stroke-width="2" fill="none" rx="8"/>
  <circle cx="220" cy="140" r="4" fill="#10b981"/>
  <circle cx="245" cy="140" r="4" fill="#10b981"/>
  <circle cx="220" cy="190" r="4" fill="#10b981"/>
  <circle cx="245" cy="190" r="4" fill="#10b981"/>
  <!-- Wallet -->
  <path d="M 320 300 L 340 260 L 380 260 L 400 300 L 380 340 L 340 340 Z" stroke="#f59e0b" stroke-width="2" fill="none"/>
  <rect x="330" y="280" width="40" height="20" stroke="#f59e0b" stroke-width="2" fill="none" rx="4"/>
  <!-- Coin -->
  <circle cx="280" cy="320" r="18" stroke="#f59e0b" stroke-width="2" fill="none"/>
  <circle cx="280" cy="320" r="10" stroke="#f59e0b" stroke-width="1" fill="none"/>
  <!-- Repeating subtle instances -->
  <path d="M 140 60 L 160 20 L 180 60 Z" stroke="#0b5ed6" stroke-width="1.5" fill="none" opacity="0.4"/>
  <rect x="290" y="60" width="10" height="40" stroke="#10b981" stroke-width="1.5" fill="none" opacity="0.4"/>
  <circle cx="100" cy="360" r="12" stroke="#f59e0b" stroke-width="1.5" fill="none" opacity="0.4"/>
</svg>
`;

// Dark theme doodle: subtle blue/green/gold line drawings on dark surface
const darkDoodleSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
  <rect width="400" height="400" fill="transparent"/>
  <!-- Bank building -->
  <path d="M 60 260 L 80 200 L 100 260 Z" stroke="#3b82f6" stroke-width="2" fill="none"/>
  <rect x="55" y="260" width="50" height="100" stroke="#3b82f6" stroke-width="2" fill="none"/>
  <rect x="65" y="310" width="12" height="24" stroke="#3b82f6" stroke-width="2" fill="none"/>
  <rect x="83" y="310" width="12" height="24" stroke="#3b82f6" stroke-width="2" fill="none"/>
  <!-- Money bill -->
  <rect x="200" y="120" width="70" height="100" stroke="#34d399" stroke-width="2" fill="none" rx="8"/>
  <circle cx="220" cy="140" r="4" fill="#34d399"/>
  <circle cx="245" cy="140" r="4" fill="#34d399"/>
  <circle cx="220" cy="190" r="4" fill="#34d399"/>
  <circle cx="245" cy="190" r="4" fill="#34d399"/>
  <!-- Wallet -->
  <path d="M 320 300 L 340 260 L 380 260 L 400 300 L 380 340 L 340 340 Z" stroke="#fbbf24" stroke-width="2" fill="none"/>
  <rect x="330" y="280" width="40" height="20" stroke="#fbbf24" stroke-width="2" fill="none" rx="4"/>
  <!-- Coin -->
  <circle cx="280" cy="320" r="18" stroke="#fbbf24" stroke-width="2" fill="none"/>
  <circle cx="280" cy="320" r="10" stroke="#fbbf24" stroke-width="1" fill="none"/>
  <!-- Repeating subtle instances -->
  <path d="M 140 60 L 160 20 L 180 60 Z" stroke="#3b82f6" stroke-width="1.5" fill="none" opacity="0.35"/>
  <rect x="290" y="60" width="10" height="40" stroke="#34d399" stroke-width="1.5" fill="none" opacity="0.35"/>
  <circle cx="100" cy="360" r="12" stroke="#fbbf24" stroke-width="1.5" fill="none" opacity="0.35"/>
</svg>
`;

export const doodleBackgroundLight = svgToDataUri(lightDoodleSvg);
export const doodleBackgroundDark = svgToDataUri(darkDoodleSvg);

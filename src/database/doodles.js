// database/doodles.js - doodle backgrounds per theme (banks, money, scales...)
// Patron repetible de trazos finos (banco, billete, balanza, monedas, cartera
// y flechas de cambio) en SVG embebido como data URI. Se pinta muy tenue
// detras del contenido, asi el fondo tiene acabado sin competir con el texto.
// Se usa btoa(): solo caracteres ASCII dentro del SVG (entidades para simbolos).

const svgToDataUri = (svg) => `data:image/svg+xml;base64,${btoa(svg)}`;

const buildDoodleSvg = ({ line, gold, green, o, oGold, oGreen, oText }) => `
<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 480 480">
  <!-- Banco -->
  <g fill="none" stroke="${line}" stroke-opacity="${o}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
    <path d="M54 76 L112 44 L170 76 Z"/>
    <path d="M54 84 H170"/>
    <rect x="68" y="94" width="12" height="50" rx="3"/>
    <rect x="94" y="94" width="12" height="50" rx="3"/>
    <rect x="118" y="94" width="12" height="50" rx="3"/>
    <rect x="144" y="94" width="12" height="50" rx="3"/>
    <path d="M48 154 H176"/>
    <path d="M42 168 H182"/>
    <circle cx="112" cy="63" r="5"/>
  </g>

  <!-- Billete -->
  <g fill="none" stroke="${green}" stroke-opacity="${oGreen}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
    <rect x="176" y="64" width="92" height="56" rx="9"/>
    <circle cx="222" cy="92" r="14"/>
    <circle cx="222" cy="92" r="4.5"/>
    <circle cx="190" cy="78" r="3.5"/>
    <circle cx="254" cy="78" r="3.5"/>
    <circle cx="190" cy="106" r="3.5"/>
    <circle cx="254" cy="106" r="3.5"/>
  </g>

  <!-- Balanza -->
  <g fill="none" stroke="${gold}" stroke-opacity="${oGold}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
    <path d="M376 70 V176"/>
    <path d="M348 182 H404"/>
    <path d="M366 182 L376 166 L386 182"/>
    <circle cx="376" cy="62" r="6"/>
    <path d="M306 92 H446"/>
    <path d="M306 92 V116"/>
    <path d="M446 92 V116"/>
    <path d="M282 118 H330"/>
    <path d="M284 118 C288 136 298 144 306 144 C314 144 324 136 328 118"/>
    <path d="M422 118 H470"/>
    <path d="M424 118 C428 136 438 144 446 144 C454 144 464 136 468 118"/>
  </g>

  <!-- Flechas de cambio -->
  <g fill="none" stroke="${line}" stroke-opacity="${o}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
    <path d="M196 228 H272"/>
    <path d="M258 216 L274 228 L258 240"/>
    <path d="M284 254 H208"/>
    <path d="M222 242 L206 254 L222 266"/>
  </g>

  <!-- Moneda con euro -->
  <g fill="none" stroke="${green}" stroke-opacity="${oGreen}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="116" cy="248" r="26"/>
    <circle cx="116" cy="248" r="19" stroke-dasharray="4 5"/>
  </g>
  <text x="116" y="256" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="700" fill="${green}" fill-opacity="${oText}">&#8364;</text>

  <!-- Moneda con dolar -->
  <g fill="none" stroke="${gold}" stroke-opacity="${oGold}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="372" cy="248" r="26"/>
    <circle cx="372" cy="248" r="19" stroke-dasharray="4 5"/>
  </g>
  <text x="372" y="256" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="700" fill="${gold}" fill-opacity="${oText}">$</text>

  <!-- Cartera -->
  <g fill="none" stroke="${line}" stroke-opacity="${o}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
    <rect x="72" y="306" width="104" height="62" rx="12"/>
    <path d="M148 324 H178 A8 8 0 0 1 186 332 V346 A8 8 0 0 1 178 354 H148 Z"/>
    <circle cx="171" cy="339" r="3.5"/>
    <path d="M72 324 H112"/>
  </g>

  <!-- Mini billete -->
  <g fill="none" stroke="${green}" stroke-opacity="${oGreen}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
    <rect x="214" y="308" width="76" height="40" rx="7"/>
    <circle cx="252" cy="328" r="9"/>
  </g>

  <!-- Pila de monedas -->
  <g fill="none" stroke="${gold}" stroke-opacity="${oGold}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
    <ellipse cx="402" cy="314" rx="46" ry="14"/>
    <ellipse cx="402" cy="332" rx="46" ry="14"/>
    <ellipse cx="402" cy="350" rx="46" ry="14"/>
    <ellipse cx="402" cy="368" rx="46" ry="14"/>
    <ellipse cx="402" cy="314" rx="22" ry="6"/>
  </g>

  <!-- Detalles sueltos -->
  <g fill="none" stroke="${line}" stroke-opacity="${o}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="48" cy="396" r="8"/>
    <circle cx="208" cy="408" r="6"/>
    <path d="M300 416 V432 M292 424 H308"/>
    <path d="M448 208 V224 M440 216 H456"/>
  </g>
</svg>
`;

const lightDoodleSvg = buildDoodleSvg({
  line: '#1e3a8a',
  gold: '#b45309',
  green: '#047857',
  o: '0.07',
  oGold: '0.07',
  oGreen: '0.06',
  oText: '0.12'
});

const darkDoodleSvg = buildDoodleSvg({
  line: '#9aa0ff',
  gold: '#fbbf24',
  green: '#34d399',
  o: '0.12',
  oGold: '0.10',
  oGreen: '0.09',
  oText: '0.20'
});

export const doodleBackgroundLight = svgToDataUri(lightDoodleSvg);
export const doodleBackgroundDark = svgToDataUri(darkDoodleSvg);

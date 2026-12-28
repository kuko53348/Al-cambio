# Status

The handover file. Rewrite these lines as you work; do not append to them.
Whoever opens this next may be a different model with no memory of this
session, so "done" has to mean "verified" and "next" is a sentence, not a mood.

**Doing:** nothing. Dark redesign + doodle background + API wiring verified.

**Done and verified:**
- `src/database/themes.js`: dark palette tuned to the reference (background #0a0a0d, card/surface #16161c, border rgba(255,255,255,.08), text #fff, textSecondary #8e8e99, primary #5b5ff2). Added tokens `heroFrom/heroTo/onHero/onHeroSoft/heroChip/heroShadow`, `chipBg`, `successSoft`, `navActiveBg/navActiveIcon/navInactive`, `coinOrange/coinGreen/coinBlue`. App opens in `setTheme('dark')` when no `fletbox-theme` is stored; the reader's choice in Ajustes still wins.
- `src/screens/HomeScreen.js`: full redesign — avatar header, gradient hero card with result + 4 circular quick actions (Intercambiar, Tasas, Contador, Ajustes), quick-pair pill `Tabs` (USD/CUP, EUR/CUP, MLC/CUP, USD/EUR) + square rates button, Enviar/Recibir cards with swap circle, gradient "Actualizar tasas", manual rate card, 2-column rate cards (USD · BCC / Toque), "Actividad reciente" card. Rates modal (segment, CUP source, toque, refresh, help) kept. Quick pairs and swap update the conversion.
- `src/screens/CounterScreen.js`: same dark language — gradient total hero, labeled currency dropdown, dark denomination rows.
- `src/components/BottomNav.js`: custom dark rounded bar with white rounded-square active indicator (replaces framework Tabs); route highlight still driven by getCurrentPath.
- `src/screens/RootScreen.js`: rewritten without the non-existent `useBreakpoint` hook; dark landing with gradient icon tile and two CTA buttons.
- `src/screens/PreferencesScreen.js`: solid `colors.background` instead of the doodle/glass image.
- `src/app.js`: removed FAB on /cambio (the new HomeScreen carries its own rates actions).
- Gates: `npm run verify` ✅ 0 errors (syntax, lint, format, api, ui, structure, surface), `npm run build` ✅ 227 KB bundle in `www/`.

**Done and verified (landing):**
- `src/screens/RootScreen.js`: commercial landing in the dark reference style — brand bar with version pill, eyebrow chip "CAMBIO Y EFECTIVO PARA CUBA", hook "El cambio real, sin vueltas.", gradient example card ("100 USD al toque de 934 CUP"), CTAs "Empezar a cambiar" (/cambio) and "Contar mi efectivo" (/contador), 4 benefit cards, no-connection strip and disclaimer footer.
- `src/core/appInfo.js`: APP_VERSION bumped to 1.0.9 to match package.json.

**Done and verified (doodle + APIs):**
- `src/database/doodles.js`: tiled SVG pattern (banco, billete, balanza, monedas €/$, cartera, pila de monedas) with per-theme opacity; applied as `bgImage` + `bgRepeat` + `bgSize: '380px auto'` + `bgBlur: 3` on Root/Home/Counter/Preferences.
- BCC conversion bug fixed in HomeScreen: unified values as USD per unit (`valueInUsd`). Before, BCC USD→CUP gave 1/24 instead of ×24. Verified with live proxy: BCC Seg. I USD→CUP = 24,00 CUP.
- `rates.js`: BCC via same-origin proxy first, direct api.bc.gob.cu fallback (native), then international er-api (166 monedas, CORS *). Tested live: proxy /api/bc/tasas-de-cambio/activas returns 13 rows, run.sh SPA fallback and cache headers OK.

**Not done / half-done:**
- APP_REPO ya es kuko53348/Al-cambio; `fletbox.config.json` update.url: verificar si apunta a la URL real de GitHub Pages.
- Sidebar/desktop layout was not visually checked after the token change (only the 514px mobile view via :9090).
- Settings screen labels showed English in the browser (browser locale en-US); untested in Spanish/light theme.
- No test scripts declared.

**Next:** revisar la portada y el sidebar de escritorio en pantalla ancha con `npm run dev`.

**Blocked:** none.

**Updated:** 2026-12-27 · doodle background with blur + BCC API math fix + live API tested.

# Status

The handover file. Rewrite these lines as you work; do not append to them.
Whoever opens this next may be a different model with no memory of this
session, so "done" has to mean "verified" and "next" has to be a sentence,
not a mood.

**Doing:** nothing. All changes verified and committed locally.

**Done and verified:** 
- Fixed all TYPE_ERRORs in Sidebar.js (function shadowing `item` → `makeItem`, `navItem` property) and HomeScreen.js (width string → number, maxWidth removed).
- Created `src/database/doodles.js` with SVG doodle backgrounds (banks, money bills, wallets, coins) per theme — light doodle for light theme, dark doodle for dark theme.
- Updated `src/database/themes.js` with `doodleBackground` and `doodleOpacity` tokens per mode.
- Redesigned RootScreen (welcome/landing) with professional UI, doodle background, feature rows, hero card.
- Redesigned HomeScreen (currency converter) with hero result card, professional form layout, live rates card, doodle background.
- Redesigned CounterScreen (cash counting) with hero total card, denominations list, doodle background.
- All screens now use theme-aware doodle backgrounds instead of banknote image.
- All verification gates pass: `npm run verify` ✓ (syntax, lint, format, api, types, ui, structure, surface all clean).
- Bottom bar appears on mobile (< md) and sidebar on desktop (≥ lg), adjusting per screen size via Scaffold.

**Not done / half-done:** 
- `APP_REPO` in `appInfo.js` is still `OWNER/REPO` placeholder.
- `fletbox.config.json` update.url is still placeholder.
- No tests declared (app declares none by default).

**Next:** Set real APP_REPO and update.url for deployment; test on actual device via `npm run dev`.

**Blocked:** none.

**Updated:** 2026-12-27 · UI redesign + doodle backgrounds + error fixes.
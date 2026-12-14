# Fryup.UK (`fryup.uk`) — v2.2.0-gm Single-Pass Golden-Master Overhaul Report

- **Domain:** `https://fryup.uk` (`www.fryup.uk` -> `https://fryup.uk` 301; `/_aeo/attribution` HTTP `405`)
- **Repository:** `Oak-Main/Fryup` (`dom_fryup` / `action_queue.id = 29`)
- **Publisher:** Oak & Main Developers LLC (`contact@fryup.uk`)
- **Release Tag / Version:** `v2.2.0-gm` (`GOLDEN_MASTER_LOCKED`)
- **Reference Engine Ported:** `Oak-Main/cookbrazil@f78b148` ("British Caff & Cast-Iron Modernism" native adaptation)

## Verified Seven-Gate Production Telemetry

| Gate | Scope | Verified Result |
| --- | --- | --- |
| **Gate 1** | Zod Schema, Exact Timing Parity, UK FSA Safety, Anti-Slop & AAA Media | **PASS:** `84/84` recipes valid (`0` quarantined), `100%` `prep + cook + passive === total`, `48` UK FSA `75 °C / 30s` pork/pudding/reheat rules, `0` slop, `0` hotlinks, `0` `170368`/`2508470` leaks. `94` Branded `1200x630` OG cards (`max 57 KB <= 110 KB`), `75` bespoke Top-25 3-stage pan-sear plates (`max 16 KB AVIF / 26 KB WebP <= 40 KB`), min WCAG contrast **`8.03:1` (AAA >= 7.0:1)**, **`0` bounding-box violations**. |
| **Gate 2** | Legal, Privacy, FTC/ASA Disclosure & Pre-2027 Ad Hygiene | **PASS:** `Oak & Main Developers LLC`, `contact@fryup.uk`, registered corporate postal address only (`0` personal PII), all 9 policy routes resolved with `0` "outstanding review" stubs, FTC/ASA `rel="sponsored noopener noreferrer"` + visible disclosure on `/pantry/` & `/equipment/`, `PUBLIC_MONETIZATION_ADS="false"`. |
| **Unit Tests** | `tests/unit/safety-and-nutrition.test.mjs` | **PASS (4/4):** Exact timing parity on 84/84 recipes, UK FSA 75 °C pork/pudding core temp, strict bubble-and-squeak `<= 2 days` + `75 °C/30s` + `reheat once only`, audited USDA FDC `170457` (Tomato `18 kcal`) & `2707390` (Baked Beans `105 kcal`) with zero `170368`/`2508470` leaks. |
| **Gate 3** | Static Build & Master AEO / AX Mirror Linter | **PASS:** `141` public HTML pages paired 1:1 with `141` static `.md` AX mirrors, `5/5` CITABLE landmarks + `#synchronized-full-english-cook-schedule`, `84/84` `Recipe` JSON-LD (`100%` ISO timing parity), `1` `DefinedTermSet` (54 terms), `0` fake ratings, `0` telemetry, `0` `toolautosubmit`, `/llms.txt` = **`3,398 B`** (`< 4,096 B`), `8/8` WebMCP tools, explicit AI-crawler `robots.txt`, scoped `/sw.js`. |
| **Gate 4A** | Headless Chrome Desktop (`1440x900`) & Mobile (`390x844`) | **PASS:** **`CLS = 0.0000`** on every tested Desktop route and all 6 Mobile routes (`0` horizontal overflows, `0` broken images, `0` console/404 errors). Verified `68px` single-row desktop bar, Crown-Jewel Pan Synchroniser (`10` steps + live timer + FDC table), 4-Slot Plate 5-Aisle Grocery Aggregator + `Escape` scroll-lock cleanup, `2x` yield scaler, WCAG AAA Dark Cook Mode (`#161615`), Butcher Counter Modal, 18-chip Reverse-Fridge Matcher, 54-term Glossary search, Count-Backwards Hosting Clock (`10:05 AM`), and Offline Service Worker `/sw.js`. |
| **Gate 4B** | Jan 1, 2027 `PUBLIC_MONETIZATION_ADS="true"` Dry-Run | **PASS:** **`CLS = 0.0000`** across all 6 Desktop + Mobile routes with reserved `>= 110px` ad slot unhidden, strictly outside ingredients/steps, hidden in Cook Mode & `@media print`, then cleanly restored to `PUBLIC_MONETIZATION_ADS="false"`. |
| **Gate 5** | Git, Cross-Platform CI (`npm install --no-audit --no-fund`) & PR Merge | Pending PR verification & merge to `main`. |
| **Gate 6 & 7** | Cloudflare Pages (`fryup-uk`) Deploy, Live HTTPS, KV & D1 Lock | Pending production cutover & ledger sync. |

## Core Architectural Upgrades Shipped (`v2.2.0-gm`)
1. **Zero-CLS "British Caff & Cast-Iron Modernism" Shell:** Metric-matched `@font-face` fallbacks (`display=optional`), `scrollbar-gutter: stable`, locked `68px` single-row desktop header, Victorian Regency Tile hairline SVG dividers, 6 Regional Isles Stamp Seals (`Full English`, `Full Scottish`, `Full Welsh`, `Ulster Fry`, `West Country & Cornish`, `Vegetarian/Vegan & Modern Caff`), and 3 Editorial Reference SVGs (Isles 6-Region Map, British Back vs. US Streaky vs. Canadian Bacon Cut Diagram, Single-Skillet Thermal Zones).
2. **Crown-Jewel Multi-Item Pan & Oven Synchroniser (`/build-your-fry-up/` & `/`):** Deterministic count-backwards T-minus scheduler supporting 10 breakfast components, 3 hob/oven setups (`1 Skillet + 80 °C Oven`, `2 Pans`, `200 °C Sheet-Pan + Skillet`), custom serving time, clickable Web Audio countdown timers, and non-autonomous WebMCP `<form>` submission (`event.agentInvoked` / `event.respondWith`).
3. **Complete End-to-End Kitchen Utility Loop:** Inline SSR UK Metric + US Imperial dual units with `Both / UK Metric / US` toggle and `0.5x–3x` scaling, 4-Slot Plate Systems across 40 dishes, 5-Aisle Smart Grocery Aggregator (`localStorage`, Copy, `navigator.share`, `@media print`), 18-Chip Reverse-Fridge Breakfast Matcher, 8 Show-Your-Phone UK-to-US/Expat Butcher & Grocer Counter Spec Cards, 4 Count-Backwards Hosting Blueprints, 16 preserved technique guides, 54-term `/glossary/` (`DefinedTermSet`), and AEO-safe Offline PWA (`/manifest.webmanifest` + `/sw.js`).
4. **100% URL Preservation:** All 84 `/recipes/[slug]/`, 6 legacy `/recipes/[category]/`, 16 `/guides/[slug]/`, 9 policy routes, `/build-your-fry-up/`, `/fry-up-timer/`, `/pantry/`, `/glossary/`, `/regions/`, `/courses/`, `/sources/`, `/equipment/`, `/favourites/`, `/history/`, `/search/`, `/about/`, `/rss.xml`, and `/sitemap.xml` (`301` from `/sitemap-index.xml`) preserved intact.

## Jan 1, 2027 1-Minute Monetisation Activation Checklist
Because Gate 4B already proved **`CLS = 0.0000`** with display ad slots unhidden:
1. Update live affiliate merchant tags in `src/data/affiliate-map.ts` (or environment bindings) once partner accounts are active.
2. Set `PUBLIC_MONETIZATION_ADS="true"` in Cloudflare Pages (`fryup-uk`) production environment variables.
3. Run a single clean production deploy (`npm run build` + `wrangler pages deploy dist --project-name fryup-uk --branch main`) followed by `node scripts/verify-live-gate7.mjs`.

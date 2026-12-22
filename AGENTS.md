# AGENTS.md — Fryup.UK (`fryup.uk`) Golden-Master Governance (`v2.2.0-gm`)

## Operational Identity
- **Site:** `https://fryup.uk` (apex canonical; `www.fryup.uk` -> `https://fryup.uk` `301` and `/_aeo/attribution` `HTTP 405` via `functions/_middleware.js`)
- **Repository:** `Oak-Main/Fryup`
- **Owner / Entity:** Oak & Main Developers LLC (`contact@fryup.uk`)
- **Framework:** Zero-runtime-dependency Node ESM static site generator (`scripts/build.mjs` -> `dist/`), deployed to Cloudflare Pages (`fryup-uk`).
- **Portfolio State:** D1 `master-aeo-db` (`08051b3e-2423-4900-813b-774f368ec210`, `domains.id = 'dom_fryup'`, `action_queue.id = 29`), KV (`acdfe3e449874e9482758b647bac0559`, prefix `fryup.uk/`). Never collide `dom_fryup` with `elnino24.com`.

## Non-Negotiable Editorial, Safety & Build Gates
1. **Authentic British English (`en-GB`) & Metric-First Dual Units:**
   - Every published recipe (`001`–`084`) must pass `npm run validate:recipes` with British English spelling (`back bacon`, `brown sauce`, `bap`, `butty`, `frying pan`, `grill`, `tinned`, `savoury`, `caramelised`), UK Metric primary (`g`, `kg`, `ml`, `°C`, `Fan °C`) + US Imperial secondary (`oz`, `lb`, `cups`, `°F`) rendered inline in static HTML.
   - Concise `90–140` word anti-slop `headnote`, upfront 2–3 sentence `spoSummary`, `[en-GB]` `pronunciationEn`, 1-sentence `etymologyNote`, and a 3-row `troubleshooting` Rescue Table.
   - Zero banned AI food-blog clichés (`findBannedSlop`) and zero legacy USDA FDC `170368` / `2508470` leaks.
2. **Exact Deterministic Timing Math Parity (`prep + cook + passive === total`):**
   - Enforced across `src/schemas/recipe.ts`, `tests/unit/safety-and-nutrition.test.mjs`, DOM display, `.md` AX mirrors, and `Recipe` JSON-LD (`prepTime = prepMinutes + passiveMinutes`, `cookTime = cookMinutes`, `totalTime = totalMinutes`).
3. **UK Food Standards Agency (FSA) Safety & Audited USDA FDC Data:**
   - All pork sausages, Lorne square sausage, black/white/hog's puddings, and reheated bubble-and-squeak recipes MUST enforce **75 °C (167 °F) for 30 seconds** (or `70 °C / 158 °F` for `2 minutes` on fresh pork). Bubble-and-squeak leftovers must additionally enforce `<= 2 days` storage and `reheat once only`.
   - Egg recipes distinguish UK **British Lion Mark** eggs (FSA-safe runny) from non-Lion / US unpasteurised eggs.
   - Raw-ingredient nutrition cites verified USDA FoodData Central records only (`FDC 170457` Raw Tomato `18 kcal / 100 g`; `FDC 2707390` Baked Beans `105 kcal / 100 g`). Unverified ingredients remain blank rather than estimated.
4. **Media, Contrast & Bounding-Box Integrity:**
   - Local responsive `.avif` + `.webp` media (`Max Hero <= 120 KB`, `Max Card <= 55 KB`), 75 bespoke 3-stage pan-sear process plates (`480x360`, `< 40 KB`, `20px` safe zone, WCAG AAA `>= 7.0:1`), and 94 Branded `1200x630` OG Social Cards (`< 110 KB`, `48px` safe zone, WCAG AAA `>= 7.0:1`), all logged in `data/media-manifest.json` with zero third-party hotlinks.
5. **Every-Build AEO, AX Mirror & WebMCP Synchronization:**
   - Every build emits `141` public HTML pages paired 1:1 with `141` static `.md` AX mirrors, `/llms.txt` (`< 4,096 B`), `/llms-full.txt`, `/sitemap.xml`, `/rss.xml`, `/robots.txt` (explicit AI-crawler allowlist), `/manifest.webmanifest`, scoped `/sw.js` (bypassing `/llms.txt`, `/llms-full.txt`, `*.md`, `sitemap.xml`, `/_aeo/*`, analytics, ads), `/offline/`, `search-index.json`, `grocery-index.json`, and `glossary-index.json`.
   - Five mandatory CITABLE landmarks + `#synchronized-full-english-cook-schedule`: `#when-to-use-fryup-uk`, `#british-bacon-sausages-and-puddings-explained`, `#regional-isles-fry-up-plate-architecture`, `#single-skillet-timing-and-fsa-food-safety`, and `#british-breakfast-glossary-and-techniques` (`DefinedTermSet` JSON-LD for 54 terms).
   - Eight deterministic WebMCP tools (`navigator.modelContext`): `search_fryup_recipes`, `scale_fryup_recipe`, `synchronize_fryup_pan_timeline`, `lookup_british_butcher_or_expat_substitute`, `check_fsa_breakfast_core_temp`, `compare_regional_isles_fryups`, `match_fryup_by_fridge`, and `define_british_breakfast_term`. Declarative `<form>` annotations NEVER use `toolautosubmit`.
   - **Zero Fabricated Ratings:** Never emit `AggregateRating`, `ratingValue`, `reviewCount`, or `/_aeo/attribution` in HTML.
   - **Analytics and ads allowed, always named (Kevyn, Dec 22 2026):** the site runs analytics now (Cloudflare Web Analytics, added at Cloudflare's edge) and may show ads once it qualifies for an ad network. Name every tool on `/privacy/` the day it is turned on, and never write that the site sets no cookies or runs no tracking.
6. **Legal, Privacy & Pre-2027 Monetisation Hygiene:**
   - `legal/legal.config.json` resolves cleanly to `Oak & Main Developers LLC`, `contact@fryup.uk`, and corporate postal address only (`0` personal PII).
   - Display ad slots stay hidden behind `PUBLIC_MONETIZATION_ADS="false"` until Jan 1, 2027 (Zero-CLS verified via `verify-monetization-dryrun.mjs`); outbound affiliate links carry `rel="sponsored noopener noreferrer"` beneath visible FTC & UK ASA disclosure.
7. **URL Stability:** Preserve 100% of all 84 `/recipes/[slug]/`, 6 legacy `/recipes/[category]/`, 16 `/guides/[slug]/`, 9 policy pages, `/build-your-fry-up/`, `/fry-up-timer/`, `/pantry/`, `/glossary/`, `/regions/`, `/courses/`, `/sources/`, `/equipment/`, `/favourites/`, `/history/`, `/search/`, and `/about/`.

## Core Commands
- `npm run validate:recipes` — Gate 1: Zod schema, timing parity, UK FSA safety, anti-slop, media manifest, zero-hotlink audit.
- `npm test` — Unit & UK FSA food-safety + USDA FDC test suite (`node:test`).
- `npm run build` — Gate 2 legal check -> static HTML + JSON-LD + 141 AX `.md` mirrors + `/llms.txt` + indices -> legal verification.
- `npm run lint:aeo` — Gate 3: CITABLE landmarks, JSON-LD timing parity, 1:1 AX mirror sync, zero fake ratings, zero telemetry, 8 WebMCP tools.
- `npm run check` — Runs Gates 1, unit tests, build, and Gate 3 sequentially.

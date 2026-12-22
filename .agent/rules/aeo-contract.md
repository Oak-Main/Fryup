# Oak & Main Master AEO Contract — Fryup.UK (`v2.2.0-gm`)

This contract governs every Answer Engine Optimisation (AEO), Agent Experience (AX), WebMCP, and structured-data deliverable on `https://fryup.uk` (`Oak-Main/Fryup`).

## 1. Zero-Harm & Governance Invariants
- Preserve British English (`en-GB`), metric-first UK + inline US imperial measurements, UK Food Standards Agency (FSA) thermal rules (`75 °C / 30s` or `70 °C / 2 min` for pork sausages, puddings, and reheated bubble-and-squeak; British Lion Mark egg guidance), and audited USDA FoodData Central raw-ingredient records (`FDC 170457` Tomato `18 kcal`; `FDC 2707390` Baked Beans `105 kcal`; never `170368` or `2508470`).
- **Zero Fabricated Ratings / Reviews:** Never emit `AggregateRating`, `ratingValue`, `reviewCount`, or synthetic user reviews.
- **Zero Telemetry & Zero Personal PII:** Keep `/_aeo/attribution` returning `HTTP 405` via `functions/_middleware.js`; name every analytics or ad tool on `/privacy/` and never claim the site sets no cookies or runs no tracking (Kevyn, Dec 22 2026); only corporate entity (`Oak & Main Developers LLC`), `contact@fryup.uk`, and corporate postal address in legal files.
- **Pre-2027 Layout & Monetisation Lock:** Keep `PUBLIC_MONETIZATION_ADS="false"` until Jan 1, 2027.

## 2. Semantic CITABLE Landmarks & 1:1 AX Markdown Mirrors
- Every public HTML page (`141` pages) wraps primary content inside `<main id="main-content"><article>...</article></main>`, includes `[data-citable="spo-summary"]`, `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">`, and `<link rel="alternate" type="text/markdown" href="https://fryup.uk/<path>.md">`.
- Mandatory CITABLE sections:
  1. `#when-to-use-fryup-uk`
  2. `#british-bacon-sausages-and-puddings-explained`
  3. `#regional-isles-fry-up-plate-architecture`
  4. `#single-skillet-timing-and-fsa-food-safety` (including `#synchronized-full-english-cook-schedule`)
  5. `#british-breakfast-glossary-and-techniques` (`DefinedTermSet` JSON-LD for 54 terms)
- `/llms.txt` MUST remain strictly `< 4,096` bytes with zero `utm_` parameters.
- All `141` `.md` mirrors and `/llms.txt` are synchronised to Cloudflare KV (`acdfe3e449874e9482758b647bac0559`) under `fryup.uk/<path>.md` and `fryup.uk/aeo/<hyphenated>.md` and bypassed cleanly by `/sw.js`.

## 3. Non-Autonomous WebMCP Instrumentation (8 Tools)
- Declarative `<form>` on `/build-your-fry-up/` carries `toolname`, `tooldescription`, and `toolparamdescription` — **NEVER `toolautosubmit`**.
- `submit` handler checks `event.agentInvoked && typeof event.respondWith === "function"` to return deterministic schedule JSON matching visible DOM output.
- Imperative `navigator.modelContext` registers 8 deterministic tools: `search_fryup_recipes`, `scale_fryup_recipe`, `synchronize_fryup_pan_timeline`, `lookup_british_butcher_or_expat_substitute`, `check_fsa_breakfast_core_temp`, `compare_regional_isles_fryups`, `match_fryup_by_fridge`, and `define_british_breakfast_term`.

## 4. Synchronised JSON-LD Timing Parity
- All 84 `Recipe` JSON-LD blocks MUST satisfy `parseIso(prepTime) + parseIso(cookTime) === parseIso(totalTime)` to the exact minute, matching the visible DOM timings and Markdown AX mirror.

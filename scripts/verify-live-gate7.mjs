#!/usr/bin/env node
// Gate 7 Live HTTPS Verification Suite for https://fryup.uk (v2.2.0-gm)

const ORIGIN = 'https://fryup.uk';

async function fetchWithRetry(url, init = {}, tries = 4) {
  let lastErr;
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { redirect: 'manual', ...init });
      if (res.status >= 500 && i < tries - 1) {
        await new Promise((r) => setTimeout(r, 700 * (i + 1)));
        continue;
      }
      return res;
    } catch (e) {
      lastErr = e;
      await new Promise((r) => setTimeout(r, 700 * (i + 1)));
    }
  }
  throw lastErr;
}

const checks = [
  // Core HTML & v2.2-GM Hubs
  { path: '/', expect: 200, contains: ['Fryup.UK', 'when-to-use-fryup-uk', 'data-pan-synchronizer'] },
  { path: '/recipes/', expect: 200, contains: ['All 84 British'] },
  { path: '/regions/', expect: 200, contains: ['regional-isles-fry-up-plate-architecture'] },
  { path: '/regions/full-english/', expect: 200, contains: ['Full English'] },
  { path: '/regions/full-scottish/', expect: 200, contains: ['Full Scottish'] },
  { path: '/regions/full-welsh/', expect: 200, contains: ['Full Welsh'] },
  { path: '/regions/ulster-fry/', expect: 200, contains: ['Ulster Fry'] },
  { path: '/regions/west-country-and-cornish/', expect: 200, contains: ['West Country'] },
  { path: '/regions/vegetarian-vegan-and-modern-caff/', expect: 200, contains: ['Modern Caff'] },
  { path: '/build-your-fry-up/', expect: 200, contains: ['synchronized-full-english-cook-schedule', 'FDC 170457', 'FDC 2707390'] },
  { path: '/fry-up-timer/', expect: 200, contains: ['One-Tap Component Countdown Timers'] },
  { path: '/pantry/', expect: 200, contains: ['british-bacon-sausages-and-puddings-explained', 'rel="sponsored noopener noreferrer"'] },
  { path: '/guides/', expect: 200, contains: ['data-blueprint-time'] },
  { path: '/guides/how-to-time-a-full-english-so-everything-arrives-hot/', expect: 200, contains: ['How to Time a Full English'] },
  { path: '/glossary/', expect: 200, contains: ['british-breakfast-glossary-and-techniques', 'DefinedTermSet'] },
  { path: '/sources/', expect: 200, contains: ['FDC 170457', 'FDC 2707390', '75 °C'] },
  { path: '/equipment/', expect: 200, contains: ['Essential Pans'] },
  { path: '/favourites/', expect: 200, contains: ['fryup_favourites_v1'] },
  { path: '/history/', expect: 200, contains: ['Victorian'] },
  { path: '/search/', expect: 200, contains: ['data-pantry-matcher'] },
  { path: '/about/', expect: 200, contains: ['Oak &amp; Main Developers LLC'] },
  { path: '/privacy/', expect: 200, contains: ['Oak &amp; Main Developers LLC'] },
  { path: '/terms/', expect: 200, contains: ['Oak &amp; Main Developers LLC'] },
  { path: '/affiliate-disclosure/', expect: 200, contains: ['Oak &amp; Main Developers LLC', 'FTC and UK ASA'] },
  { path: '/contact/', expect: 200, contains: ['Oak &amp; Main Developers LLC', '1223 Cleveland Ave'] },
  { path: '/about.md', expect: 200, mime: 'text/markdown', contains: ['contact@fryup.uk'] },
  { path: '/privacy.md', expect: 200, mime: 'text/markdown', contains: ['contact@fryup.uk'] },
  { path: '/contact.md', expect: 200, mime: 'text/markdown', contains: ['contact@fryup.uk'] },

  // Sample Recipes & Preserved Legacy Categories
  { path: '/recipes/classic-full-english-breakfast/', expect: 200, contains: ['data-ponto-strip', 'data-plate-system', '75 °C'] },
  { path: '/recipes/bubble-and-squeak-cakes/', expect: 200, contains: ['75 °C'] },
  { path: '/recipes/pan-fried-british-back-bacon/', expect: 200, contains: ['data-butcher-spec'] },
  { path: '/recipes/proper-pan-fried-black-pudding/', expect: 200, contains: ['data-ponto-strip'] },
  { path: '/recipes/full-plates/', expect: 200, contains: ['Full Plates'] },
  { path: '/recipes/proteins/', expect: 200, contains: ['Proteins'] },
  { path: '/courses/sausages-bacon-and-puddings/', expect: 200, contains: ['Sausages, Bacon'] },

  // 1:1 AX Markdown Mirrors (served via KV Edge Worker or Pages)
  { path: '/index.md', expect: 200, mime: 'text/markdown' },
  { path: '/recipes.md', expect: 200, mime: 'text/markdown' },
  { path: '/build-your-fry-up.md', expect: 200, mime: 'text/markdown' },
  { path: '/pantry.md', expect: 200, mime: 'text/markdown' },
  { path: '/guides.md', expect: 200, mime: 'text/markdown' },
  { path: '/glossary.md', expect: 200, mime: 'text/markdown' },
  { path: '/recipes/classic-full-english-breakfast.md', expect: 200, mime: 'text/markdown' },

  // Feeds, PWA, AI Crawlers, Media & Edge Security
  { path: '/llms.txt', expect: 200, maxBytes: 4095, contains: ['Fryup.UK'] },
  { path: '/llms-full.txt', expect: 200 },
  { path: '/sitemap.xml', expect: 200, contains: ['https://fryup.uk/glossary/'] },
  { path: '/rss.xml', expect: 200, contains: ['<rss'] },
  { path: '/robots.txt', expect: 200, contains: ['GPTBot', 'ClaudeBot', 'PerplexityBot'] },
  { path: '/manifest.webmanifest', expect: 200, contains: ['Fryup.UK'] },
  { path: '/sw.js', expect: 200, contains: ['BYPASS_RE'] },
  { path: '/images/og/classic-full-english-breakfast.webp', expect: 200, immutable: true },
  { path: '/images/process/classic-full-english-breakfast/stage-1.webp', expect: 200, immutable: true },

  // Canonical 301s & Zero-Telemetry 405
  { fullUrl: 'https://www.fryup.uk/', expect: 301, locationStarts: 'https://fryup.uk/' },
  { path: '/sitemap-index.xml', expect: 301, locationStarts: '/sitemap.xml' },
  { path: '/_aeo/attribution', method: 'POST', expect: 405 },
];

async function main() {
  const failures = [];
  let passed = 0;

  for (const c of checks) {
    const url = c.fullUrl || `${ORIGIN}${c.path}`;
    try {
      const res = await fetchWithRetry(url, { method: c.method || 'GET' });
      const status = res.status;
      if (status !== c.expect) {
        failures.push(`${url} -> HTTP ${status} (expected ${c.expect})`);
        continue;
      }
      if (c.locationStarts) {
        const loc = res.headers.get('location') || '';
        if (!loc.startsWith(c.locationStarts) && !loc.endsWith(c.locationStarts)) {
          failures.push(`${url} -> Location "${loc}" (expected ${c.locationStarts})`);
          continue;
        }
      }
      if (c.mime) {
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        if (!ct.includes(c.mime)) {
          failures.push(`${url} -> Content-Type "${ct}" (expected ${c.mime})`);
          continue;
        }
      }
      if (c.immutable) {
        const cc = (res.headers.get('cache-control') || '').toLowerCase();
        if (!cc.includes('immutable')) {
          failures.push(`${url} -> Cache-Control "${cc}" missing immutable`);
          continue;
        }
      }
      if (c.contains || c.maxBytes) {
        const body = await res.text();
        if (c.maxBytes && Buffer.byteLength(body, 'utf8') > c.maxBytes) {
          failures.push(`${url} -> byte size ${Buffer.byteLength(body, 'utf8')} exceeds ${c.maxBytes}`);
          continue;
        }
        for (const needle of c.contains || []) {
          if (!body.includes(needle)) {
            failures.push(`${url} -> missing expected content "${needle}"`);
            break;
          }
        }
      }
      passed++;
    } catch (e) {
      failures.push(`${url} -> fetch error: ${e.message}`);
    }
  }

  console.log(`GATE 7 LIVE AUDIT: ${passed}/${checks.length} checks passed.`);
  if (failures.length) {
    console.error(`GATE 7 FAILED (${failures.length} failure(s)):`);
    for (const f of failures) console.error('  -', f);
    process.exit(1);
  }
  console.log('GATE 7 PASSED (100% live https://fryup.uk HTTPS, AX Markdown, 301s, 405 isolation & edge caching verified).');
}

main();

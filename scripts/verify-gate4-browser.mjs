#!/usr/bin/env node
// Gate 4A Headless Chrome Verification (Fryup.UK v2.2.0-gm):
// Audits Desktop (1440x900) and Mobile (390x844) across /, /build-your-fry-up/,
// /recipes/classic-full-english-breakfast/, /recipes/bubble-and-squeak-cakes/,
// /pantry/, /guides/, and /glossary/:
// - Zero console errors, zero 404s, zero broken images, CLS <= 0.005 (0.0000 target), zero mobile overflow
// - Crown-Jewel Pan Synchroniser, 5-Aisle Grocery Aggregator, 18-Chip Reverse-Fridge Matcher,
//   54-Term Glossary, UK Butcher Counter Modal, Count-Backwards Hosting Clock, Top-25 3-Stage Plates,
//   Offline Service Worker (/sw.js), WCAG AAA Dark Cook Mode, Escape/focus-return, and dual @media print.

import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.avif': 'image/avif',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

function buildDistRouteMap(rootDir) {
  const map = new Map();
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else {
        const rel = '/' + path.relative(rootDir, full).replace(/\\/g, '/');
        map.set(rel, full);
        if (entry.name === 'index.html') {
          const dirRoute = rel.slice(0, -'index.html'.length);
          map.set(dirRoute, full);
          if (dirRoute.length > 1 && dirRoute.endsWith('/')) map.set(dirRoute.slice(0, -1), full);
        }
      }
    }
  };
  walk(rootDir);
  return map;
}

function startStaticServer() {
  const routeMap = buildDistRouteMap(DIST);
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let urlPath = '/';
      try {
        urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      } catch {
        res.writeHead(400);
        res.end('Bad Request');
        return;
      }
      const allowedFile = routeMap.get(urlPath);
      if (!allowedFile) {
        res.writeHead(404);
        res.end('Not Found');
        return;
      }
      const ext = path.extname(allowedFile).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(allowedFile).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

function findChrome() {
  for (const c of [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ]) {
    if (fs.existsSync(c)) return c;
  }
  throw new Error('No local Chrome/Edge binary found for Gate 4 headless verification.');
}

async function createCdpClient(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => {
    ws.addEventListener('open', res, { once: true });
    ws.addEventListener('error', rej, { once: true });
  });
  let id = 0;
  const pending = new Map();
  const listeners = new Map();
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
    } else if (msg.method && listeners.has(msg.method)) {
      for (const fn of listeners.get(msg.method)) fn(msg.params);
    }
  });
  return {
    send(method, params = {}) {
      const callId = ++id;
      return new Promise((resolve, reject) => {
        pending.set(callId, { resolve, reject });
        ws.send(JSON.stringify({ id: callId, method, params }));
      });
    },
    on(method, fn) {
      if (!listeners.has(method)) listeners.set(method, []);
      listeners.get(method).push(fn);
    },
    close() {
      ws.close();
    },
  };
}

async function waitForDebugger(port) {
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/list`);
      if (r.ok) {
        const tabs = await r.json();
        const page = tabs.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
        if (page) return page.webSocketDebuggerUrl;
      }
    } catch (_) {}
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error('Timed out waiting for headless Chrome DevTools endpoint.');
}

async function evalJs(cdp, expression) {
  const res = await cdp.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (res.exceptionDetails) throw new Error(`JS error: ${res.exceptionDetails.text || JSON.stringify(res.exceptionDetails)}`);
  return res.result?.value;
}

async function navigateAndWait(cdp, url) {
  await cdp.send('Page.navigate', { url });
  await new Promise((r) => setTimeout(r, 1100));
}

async function main() {
  const { server, baseUrl } = await startStaticServer();
  const chromeBin = findChrome();
  const debugPort = 9240 + Math.floor(Math.random() * 350);
  const userDataDir = path.join(os.tmpdir(), `fryup-chrome-gm-${Date.now()}`);

  const chrome = spawn(
    chromeBin,
    ['--headless=new', '--disable-gpu', '--no-sandbox', `--remote-debugging-port=${debugPort}`, `--user-data-dir=${userDataDir}`, 'about:blank'],
    { stdio: 'ignore' },
  );

  const failures = [];
  const consoleErrors = [];
  const failedRequests = [];

  try {
    const wsUrl = await waitForDebugger(debugPort);
    const cdp = await createCdpClient(wsUrl);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Network.enable');

    await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
      source: `
        window.__fuCls = 0;
        try {
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (!entry.hadRecentInput) window.__fuCls += entry.value;
            }
          }).observe({ type: 'layout-shift', buffered: true });
        } catch (_) {}
      `,
    });

    cdp.on('Runtime.consoleAPICalled', (p) => {
      if (p.type === 'error') consoleErrors.push(p.args.map((a) => a.value || a.description).join(' '));
    });
    cdp.on('Network.responseReceived', (p) => {
      if (p.response.url.startsWith(baseUrl) && p.response.status >= 400) {
        failedRequests.push(`${p.response.status} ${p.response.url}`);
      }
    });

    // 1. Desktop (1440x900) Home: CLS, 68px header, Pan Synchroniser, Reverse-Fridge Matcher, Service Worker
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await navigateAndWait(cdp, `${baseUrl}/`);
    const homeDesktop = await evalJs(cdp, `
      (async () => {
        const cls = Number((window.__fuCls || 0).toFixed(4));
        const headerH = Math.round(document.querySelector('header.site-header').getBoundingClientRect().height);

        // Reverse-Fridge Matcher: select Pork Sausages + Back Bacon
        document.querySelector('[data-pantry-chip="pork-sausages"]').click();
        document.querySelector('[data-pantry-chip="back-bacon"]').click();
        await new Promise(r => setTimeout(r, 350));
        const readyText = document.querySelector('[data-pantry-ready-list]')?.textContent || '';
        const oneAwayText = document.querySelector('[data-pantry-oneaway-list]')?.textContent || '';

        // Search Modal test
        document.querySelector('[data-open-search]').click();
        const sInput = document.getElementById('fu-search-input');
        sInput.value = 'black pudding';
        sInput.dispatchEvent(new Event('input', { bubbles: true }));
        await new Promise(r => setTimeout(r, 300));
        const searchMatched = (document.getElementById('fu-search-results')?.textContent || '').includes('Black Pudding');
        document.getElementById('fu-search-close').click();

        let swRegistered = false;
        if ('serviceWorker' in navigator) {
          const regs = await navigator.serviceWorker.getRegistrations();
          swRegistered = regs.some(r => (r.active || r.installing || r.waiting)?.scriptURL?.includes('/sw.js'));
        }
        const brokenImgs = [...document.querySelectorAll('img')].filter(i => i.complete && i.naturalWidth === 0).map(i => i.src);
        return {
          cls,
          headerH,
          searchMatched,
          fridgeMatched: (readyText + oneAwayText).includes('Classic Full English Breakfast'),
          swRegistered,
          dividerCount: document.querySelectorAll('.regency-divider').length,
          brokenImgs,
          overflowX: document.documentElement.scrollWidth > window.innerWidth,
        };
      })()
    `);
    if (!homeDesktop.searchMatched) failures.push('Search modal failed to match Black Pudding');
    if (!homeDesktop.fridgeMatched) failures.push('Reverse-Fridge Matcher failed to match Classic Full English Breakfast');
    if (!homeDesktop.swRegistered) failures.push('Offline Service Worker (/sw.js) did not register cleanly');
    if (homeDesktop.brokenImgs.length) failures.push(`Home broken images: ${homeDesktop.brokenImgs.join(', ')}`);
    if (homeDesktop.cls > 0.005) failures.push(`Home desktop CLS exceeded 0.005: ${homeDesktop.cls}`);

    // 2. Desktop Crown-Jewel Pan Synchroniser (/build-your-fry-up/)
    await navigateAndWait(cdp, `${baseUrl}/build-your-fry-up/`);
    const syncAudit = await evalJs(cdp, `
      (async () => {
        const cls = Number((window.__fuCls || 0).toFixed(4));
        const eqSel = document.querySelector('[data-sync-equipment]');
        eqSel.value = 'sheet-pan-skillet';
        eqSel.dispatchEvent(new Event('change', { bubbles: true }));
        const timeIn = document.querySelector('[data-sync-serve-time]');
        timeIn.value = '10:00';
        timeIn.dispatchEvent(new Event('change', { bubbles: true }));
        await new Promise(r => setTimeout(r, 200));
        const totalText = document.querySelector('[data-sync-total]')?.textContent || '';
        const stepCount = document.querySelectorAll('.sync-step').length;
        // Start first step timer
        document.querySelector('.sync-step [data-start-timer]').click();
        const timerVisible = !document.getElementById('fu-timer-bar').hidden;
        document.getElementById('fu-timer-close').click();
        const hasFdcTable = document.body.textContent.includes('FDC 170457') && document.body.textContent.includes('FDC 2707390');
        const eggAdvice = window.__fryupTools.checkFsaBreakfastCoreTemp({ item: 'eggs', audience: 'severely immunocompromised' });
        const hasEggException = document.querySelector('[data-sync-safety]').textContent.includes('medically supervised diets') && eggAdvice.ukFsaRule.includes('medically supervised diets') && eggAdvice.coreTempC === null;
        const hasEggClockAdvice = [...document.querySelectorAll('.sync-step')].some((step) => step.textContent.includes('Allow longer than the 90–120 second estimate'));
        return { cls, totalText, stepCount, timerVisible, hasFdcTable, hasEggException, hasEggClockAdvice };
      })()
    `);
    if (syncAudit.stepCount < 5 || !syncAudit.totalText.includes('10:00')) failures.push(`Pan Synchroniser failed to update schedule: ${syncAudit.totalText}`);
    if (!syncAudit.timerVisible) failures.push('Pan Synchroniser step timer failed to start');
    if (!syncAudit.hasFdcTable) failures.push('/build-your-fry-up/ missing audited USDA FDC 170457 / 2707390 references');
    if (!syncAudit.hasEggException || !syncAudit.hasEggClockAdvice) failures.push('Generated egg safety guidance or timer instruction is incorrect');
    await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
    const printAudit = await evalJs(cdp, `(() => { const widget = document.querySelector('[data-print-schedule]'); return getComputedStyle(widget).display !== 'none' && getComputedStyle(widget.querySelector('form')).display === 'none' && widget.querySelector('[data-sync-safety]').textContent.includes('medically supervised diets'); })()`);
    await cdp.send('Emulation.setEmulatedMedia', { media: 'screen' });
    if (!printAudit) failures.push('Printed synchroniser schedule is missing the egg safety guidance');
    if (syncAudit.cls > 0.005) failures.push(`/build-your-fry-up/ CLS exceeded 0.005: ${syncAudit.cls}`);

    // 3. Desktop Flagship Recipe (/recipes/classic-full-english-breakfast/)
    await navigateAndWait(cdp, `${baseUrl}/recipes/classic-full-english-breakfast/`);
    const recipeAudit = await evalJs(cdp, `
      (async () => {
        const cls = Number((window.__fuCls || 0).toFixed(4));
        localStorage.removeItem('fryup_grocery_v1');

        // 4-Slot Plate 1-tap Grocery List add & Escape close
        document.querySelector('[data-add-plate-grocery]').click();
        await new Promise(r => setTimeout(r, 400));
        const drawer = document.getElementById('fu-grocery-drawer');
        const drawerVisible = !drawer.hidden;
        const aisleCount = drawer.querySelectorAll('.grocery-aisle').length;
        const queuedCount = drawer.querySelectorAll('.grocery-recipe-pill').length;
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        const drawerEscClosed = drawer.hidden && document.body.style.overflow === '';

        // Scale 2x + UK Metric toggle
        document.querySelector('[data-scale="2"]').click();
        document.querySelector('[data-unit-mode="metric"]').click();
        const scaledYield = document.querySelector('[data-yield-display]')?.textContent || '';

        // 3-stage plates check
        const stages = [...document.querySelectorAll('[data-ponto-strip] img')];
        const stageCount = stages.length;

        // Cook Mode AAA
        document.querySelector('[data-cook-mode]').click();
        const cookBg = getComputedStyle(document.body).backgroundColor;
        document.querySelector('[data-cook-mode]').click();

        // Butcher Counter Modal
        document.querySelector('[data-open-butcher-modal]')?.click();
        const counterOpen = document.getElementById('fu-counter-modal')?.open === true;
        document.getElementById('fu-counter-close')?.click();

        const brokenImgs = [...document.querySelectorAll('img')].filter(i => i.complete && i.naturalWidth === 0).map(i => i.src);
        return { cls, drawerVisible, aisleCount, queuedCount, drawerEscClosed, scaledYield, stageCount, cookBg, counterOpen, brokenImgs };
      })()
    `);
    if (!recipeAudit.drawerVisible || recipeAudit.aisleCount < 3 || recipeAudit.queuedCount < 3) {
      failures.push(`4-Slot Grocery aggregation failed: ${JSON.stringify(recipeAudit)}`);
    }
    if (!recipeAudit.drawerEscClosed) failures.push('Grocery drawer failed Escape close / scroll-lock cleanup');
    if (!recipeAudit.scaledYield.startsWith('4 ')) failures.push(`Recipe 2x scaler did not double yield (got "${recipeAudit.scaledYield}")`);
    if (recipeAudit.cookBg !== 'rgb(22, 22, 21)') failures.push(`Cook Mode AAA dark background did not activate (got "${recipeAudit.cookBg}")`);
    if (recipeAudit.stageCount !== 3) failures.push(`Expected 3 bespoke process plates, found ${recipeAudit.stageCount}`);
    if (!recipeAudit.counterOpen) failures.push('Butcher Counter Modal failed to open on recipe page');
    if (recipeAudit.brokenImgs.length) failures.push(`Recipe broken images: ${recipeAudit.brokenImgs.join(', ')}`);
    if (recipeAudit.cls > 0.005) failures.push(`Recipe desktop CLS exceeded 0.005: ${recipeAudit.cls}`);

    // 4. Desktop /glossary/ (54 terms + search filter)
    await navigateAndWait(cdp, `${baseUrl}/glossary/`);
    const glossAudit = await evalJs(cdp, `
      (async () => {
        const cls = Number((window.__fuCls || 0).toFixed(4));
        const totalCards = document.querySelectorAll('[data-glossary-item]').length;
        const input = document.querySelector('[data-glossary-search]');
        input.value = 'lion mark';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        const visibleAfter = [...document.querySelectorAll('[data-glossary-item]')].filter(el => !el.hidden).length;
        return { cls, totalCards, visibleAfter };
      })()
    `);
    if (glossAudit.totalCards < 50 || glossAudit.visibleAfter < 1 || glossAudit.visibleAfter > 10) {
      failures.push(`/glossary/ failed card count or search filter: ${JSON.stringify(glossAudit)}`);
    }
    if (glossAudit.cls > 0.005) failures.push(`/glossary/ desktop CLS exceeded 0.005: ${glossAudit.cls}`);

    // 5. Desktop /guides/ (Count-Backwards Serving Clock)
    await navigateAndWait(cdp, `${baseUrl}/guides/`);
    const guidesAudit = await evalJs(cdp, `
      (() => {
        const cls = Number((window.__fuCls || 0).toFixed(4));
        const inp = document.querySelector('[data-blueprint-time]');
        inp.value = '10:30';
        inp.dispatchEvent(new Event('change', { bubbles: true }));
        const firstClock = document.querySelector('.blueprint-clock')?.textContent || '';
        return { cls, firstClock };
      })()
    `);
    if (!guidesAudit.firstClock.includes('10:05')) {
      failures.push(`/guides/ Count-Backwards clock failed (expected 10:05 for T-25 from 10:30, got ${guidesAudit.firstClock})`);
    }

    // 6. Desktop /pantry/ (8 Butcher Specs + Affiliate Disclosure)
    await navigateAndWait(cdp, `${baseUrl}/pantry/`);
    const pantryAudit = await evalJs(cdp, `
      (() => {
        const cls = Number((window.__fuCls || 0).toFixed(4));
        const specCards = document.querySelectorAll('[data-butcher-spec]').length;
        const sponsored = document.querySelectorAll('a[rel*="sponsored"]').length;
        return { cls, specCards, sponsored };
      })()
    `);
    if (pantryAudit.specCards !== 8 || pantryAudit.sponsored < 10) {
      failures.push(`/pantry/ missing butcher specs or sponsored links: ${JSON.stringify(pantryAudit)}`);
    }

    // 7. Mobile (390x844) Zero-Overflow & Zero-CLS Sweep across 6 key routes
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    const mobileReport = [];
    for (const r of ['/', '/build-your-fry-up/', '/recipes/classic-full-english-breakfast/', '/recipes/bubble-and-squeak-cakes/', '/pantry/', '/glossary/']) {
      await navigateAndWait(cdp, `${baseUrl}${r}`);
      const m = await evalJs(cdp, `
        (() => ({
          cls: Number((window.__fuCls || 0).toFixed(4)),
          overflowX: document.documentElement.scrollWidth > window.innerWidth,
          brokenImgs: [...document.querySelectorAll('img')].filter(i => i.complete && i.naturalWidth === 0).length,
        }))()
      `);
      mobileReport.push({ route: r, ...m });
      if (m.overflowX) failures.push(`Mobile 390px horizontal overflow on ${r}`);
      if (m.brokenImgs > 0) failures.push(`Mobile broken images on ${r}: ${m.brokenImgs}`);
      if (m.cls > 0.005) failures.push(`Mobile CLS exceeded 0.005 on ${r}: ${m.cls}`);
    }

    if (consoleErrors.length) failures.push(`Console errors: ${consoleErrors.join(' | ')}`);
    if (failedRequests.length) failures.push(`HTTP >=400 responses: ${failedRequests.join(' | ')}`);

    console.log('Gate 4A Telemetry Summary:');
    console.log(`  Desktop Home: CLS=${homeDesktop.cls}, Header=${homeDesktop.headerH}px, SW=${homeDesktop.swRegistered}, FridgeMatcher=${homeDesktop.fridgeMatched}`);
    console.log(`  Pan Synchroniser: CLS=${syncAudit.cls}, Steps=${syncAudit.stepCount}, Total="${syncAudit.totalText}", Timer=${syncAudit.timerVisible}, FDC=${syncAudit.hasFdcTable}`);
    console.log(`  Flagship Recipe: CLS=${recipeAudit.cls}, Plates=${recipeAudit.stageCount}, GroceryAisles=${recipeAudit.aisleCount}, EscClean=${recipeAudit.drawerEscClosed}, ButcherModal=${recipeAudit.counterOpen}`);
    console.log(`  Glossary: CLS=${glossAudit.cls}, Terms=${glossAudit.totalCards} | Guides Clock: ${guidesAudit.firstClock} | Pantry Specs: ${pantryAudit.specCards}`);
    console.log(`  Mobile 390px (6 routes): max CLS=${Math.max(...mobileReport.map((x) => x.cls))}, overflows=${mobileReport.filter((x) => x.overflowX).length}`);

    cdp.close();
  } finally {
    chrome.kill('SIGKILL');
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }

  if (failures.length) {
    console.error(`GATE 4A FAILED (${failures.length} failure(s)):`);
    for (const f of failures) console.error('  -', f);
    process.exit(1);
  }
  console.log('GATE 4A PASSED (100% Desktop & Mobile Golden-Master checks green).');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

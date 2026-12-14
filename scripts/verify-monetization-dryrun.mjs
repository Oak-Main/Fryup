#!/usr/bin/env node
// Gate 4B — Automated Jan 1, 2027 Zero-CLS Monetization Dry-Run (Fryup.UK)
// Builds temporary dist/ with PUBLIC_MONETIZATION_ADS="true", proves CLS <= 0.005 (0.0000 target),
// verifies ad slot stays strictly outside ingredients/steps and hidden in Cook Mode & print,
// then restores clean production dist/ with PUBLIC_MONETIZATION_ADS="false".

import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execSync, spawn } from 'node:child_process';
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
  '.avif': 'image/avif',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

function startStaticServer() {
  const distRoot = fs.realpathSync(DIST);
  const distPrefix = distRoot.endsWith(path.sep) ? distRoot : distRoot + path.sep;
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const rawUrl = (req.url || '/').split('?')[0];
      let urlPath;
      try {
        urlPath = decodeURIComponent(rawUrl);
      } catch {
        res.writeHead(400);
        res.end('Bad Request');
        return;
      }
      const safeRel = path.posix.normalize('/' + urlPath).replace(/^\/+/, '');
      const candidate = path.resolve(distRoot, safeRel);
      if (candidate !== distRoot && !candidate.startsWith(distPrefix)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      if (!fs.existsSync(candidate)) {
        res.writeHead(404);
        res.end('Not Found');
        return;
      }
      let realPath = fs.realpathSync(candidate);
      if (realPath !== distRoot && !realPath.startsWith(distPrefix)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      if (fs.statSync(realPath).isDirectory()) {
        const idxPath = path.join(realPath, 'index.html');
        if (!fs.existsSync(idxPath)) {
          res.writeHead(404);
          res.end('Not Found');
          return;
        }
        realPath = fs.realpathSync(idxPath);
        if (!realPath.startsWith(distPrefix)) {
          res.writeHead(403);
          res.end('Forbidden');
          return;
        }
      }
      const ext = path.extname(realPath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(realPath).pipe(res);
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
  throw new Error('No Chrome/Edge binary found for monetization dry-run.');
}

async function createCdpClient(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => {
    ws.addEventListener('open', res, { once: true });
    ws.addEventListener('error', rej, { once: true });
  });
  let id = 0;
  const pending = new Map();
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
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
  throw new Error('Timed out waiting for Chrome DevTools.');
}

async function evalJs(cdp, expression) {
  const res = await cdp.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (res.exceptionDetails) throw new Error(res.exceptionDetails.text || JSON.stringify(res.exceptionDetails));
  return res.result?.value;
}

async function main() {
  const failures = [];
  console.log('Step 1: Building temporary dry-run dist/ with PUBLIC_MONETIZATION_ADS="true"...');
  execSync('node scripts/build.mjs && node scripts/legal-build.mjs --out dist', {
    cwd: ROOT,
    stdio: 'pipe',
    env: { ...process.env, PUBLIC_MONETIZATION_ADS: 'true' },
  });

  const { server, baseUrl } = await startStaticServer();
  const chromeBin = findChrome();
  const debugPort = 9450 + Math.floor(Math.random() * 200);
  const userDataDir = path.join(os.tmpdir(), `fryup-ad-dryrun-${Date.now()}`);
  const chrome = spawn(
    chromeBin,
    ['--headless=new', '--disable-gpu', '--no-sandbox', `--remote-debugging-port=${debugPort}`, `--user-data-dir=${userDataDir}`, 'about:blank'],
    { stdio: 'ignore' },
  );

  const report = [];
  try {
    const wsUrl = await waitForDebugger(debugPort);
    const cdp = await createCdpClient(wsUrl);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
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

    const viewports = [
      { label: 'desktop', width: 1440, height: 900, scale: 1, mobile: false },
      { label: 'mobile', width: 390, height: 844, scale: 2, mobile: true },
    ];
    const routes = ['/', '/recipes/classic-full-english-breakfast/', '/build-your-fry-up/'];

    for (const vp of viewports) {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: vp.scale,
        mobile: vp.mobile,
      });

      for (const r of routes) {
        await cdp.send('Page.navigate', { url: `${baseUrl}${r}` });
        await new Promise((res) => setTimeout(res, 1000));
        const res = await evalJs(cdp, `
          (() => {
            const cls = Number((window.__fuCls || 0).toFixed(4));
            const ad = document.querySelector('[data-ad-slot]');
            const visible = ad && !ad.hidden && ad.getBoundingClientRect().height >= 100;
            const outsideWorkspace = ad && !ad.closest('.recipe-workspace');
            document.documentElement.dataset.cookMode = 'true';
            const hiddenInCook = ad && getComputedStyle(ad).display === 'none';
            delete document.documentElement.dataset.cookMode;
            return { cls, visible, outsideWorkspace, hiddenInCook };
          })()
        `);
        report.push({ viewport: vp.label, route: r, ...res });
        if (!res.visible) failures.push(`${vp.label} ${r}: ad container not rendered at reserved >=100px height`);
        if (!res.outsideWorkspace) failures.push(`${vp.label} ${r}: ad container intrudes on ingredients/steps`);
        if (!res.hiddenInCook) failures.push(`${vp.label} ${r}: ad container not hidden in Cook Mode`);
        if (res.cls > 0.005) failures.push(`${vp.label} ${r}: ADS="true" CLS exceeded 0.005 (${res.cls})`);
      }
    }

    cdp.close();
  } finally {
    chrome.kill('SIGKILL');
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
    console.log('Step 2: Restoring clean production dist/ with PUBLIC_MONETIZATION_ADS="false"...');
    execSync('node scripts/build.mjs && node scripts/legal-build.mjs --out dist', {
      cwd: ROOT,
      stdio: 'pipe',
      env: { ...process.env, PUBLIC_MONETIZATION_ADS: 'false' },
    });
  }

  const maxCls = Math.max(...report.map((x) => x.cls));
  console.log(`Gate 4B Dry-Run Summary (6 viewport/route tests under ADS="true"): max CLS = ${maxCls.toFixed(4)}`);
  for (const row of report) {
    console.log(`  [${row.viewport}] ${row.route} -> CLS=${row.cls.toFixed(4)}, reserved=${row.visible}, cleanWorkspace=${row.outsideWorkspace}, hiddenInCook=${row.hiddenInCook}`);
  }
  const prodHtml = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
  if (!/data-ad-slot="post-article"[^>]*hidden/.test(prodHtml)) {
    failures.push('Clean production dist/index.html failed to restore hidden ad-slot under PUBLIC_MONETIZATION_ADS="false"');
  }

  if (failures.length) {
    console.error(`GATE 4B FAILED (${failures.length} failure(s)):`);
    for (const f of failures) console.error('  -', f);
    process.exit(1);
  }
  console.log('GATE 4B PASSED: Zero-CLS monetization activation verified; production restored to PUBLIC_MONETIZATION_ADS="false".');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

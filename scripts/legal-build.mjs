#!/usr/bin/env node
// legal-build.mjs — fails closed on any unresolved {{TOKEN}} in legal/legal.config.json,
// leaves already-rendered site policy pages intact, and guarantees inline FTC/ASA disclosure
// on any page containing sponsored affiliate links.
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const args = process.argv.slice(2);
const checkOnly = args.includes('--check-only');
const outIdx = args.indexOf('--out');
const out = outIdx >= 0 ? path.resolve(root, args[outIdx + 1]) : null;

const cfg = JSON.parse(readFileSync(path.join(root, 'legal/legal.config.json'), 'utf8'));
const TOKEN = /\{\{[A-Z_]+\}\}/;
const unresolved = Object.entries(cfg)
  .filter(([, v]) => typeof v === 'string' && TOKEN.test(v))
  .map(([k, v]) => `${k}=${v}`);
if (unresolved.length) {
  console.error(`legal-build: FAIL CLOSED — unresolved legal token(s): ${unresolved.join(', ')}`);
  process.exit(1);
}
console.log('legal-build: all legal tokens resolved');
if (checkOnly || !out) process.exit(0);

const titles = { privacy: 'Privacy Policy', terms: 'Terms of Use', 'affiliate-disclosure': 'Affiliate Disclosure' };
for (const page of cfg.pages) {
  const dest = path.join(out, page, 'index.html');
  if (existsSync(dest)) {
    console.log(`legal-build: ${page} already built by the site; left alone`);
    continue;
  }
  const tpl = readFileSync(path.join(root, 'legal/templates', `${page}.html`), 'utf8');
  const filled = tpl.replace(/\{\{([A-Z_]+)\}\}/g, (_, k) => String(cfg[k.toLowerCase()] ?? ''));
  mkdirSync(path.dirname(dest), { recursive: true });
  writeFileSync(dest, `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><title>${titles[page]} | ${cfg.site_name}</title></head><body><main><article>${filled}</article></main></body></html>`, 'utf8');
  console.log(`legal-build: wrote ${path.relative(root, dest)}`);
}

const AFF = /<a\b[^>]*(rel="[^"]*\bsponsored\b[^"]*"|href="[^"]*(amazon\.[a-z.]+\/[^"]*[?&]tag=|\/go\/)[^"]*")/i;
const NOTICE = `<p class="affiliate-disclosure-inline" style="font-size:.9em;opacity:.85">FTC &amp; ASA Disclosure: This page contains affiliate links. ${cfg.site_name} may earn a commission at no extra cost to you. <a href="${cfg.disclosure_url}">Affiliate disclosure</a>.</p>`;
let tagged = 0;
const walk = (d) => {
  for (const f of readdirSync(d)) {
    const p = path.join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (p.endsWith('.html')) {
      let h = readFileSync(p, 'utf8');
      if (!AFF.test(h) || h.includes('affiliate-disclosure-inline')) continue;
      const m = h.match(/<main\b[^>]*>/i) || h.match(/<body\b[^>]*>/i);
      if (!m) continue;
      h = h.replace(m[0], m[0] + NOTICE);
      writeFileSync(p, h, 'utf8');
      tagged++;
    }
  }
};
walk(out);
console.log(`legal-build: inline affiliate notice added to ${tagged} page(s) with affiliate links`);

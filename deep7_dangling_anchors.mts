// DEEP DIVE 7 — dangling in-page anchor inventory.
// The jump bar links to #rpc-method / #rpc-troubleshooting / #rpc-storage / #rpc-card.
// Which of those targets actually exist after the HEAD render, and on the live site?
import { readFileSync, readdirSync } from 'node:fs';
import { renderPacketArticle } from './src/lib/packet-render.ts';

const DIR = 'src/content/packets';
const files = readdirSync(DIR).filter((f) => f.endsWith('.json')).sort();

let packetsWithJumpBar = 0;
const missing = { 'rpc-method': 0, 'rpc-troubleshooting': 0, 'rpc-storage': 0, 'rpc-card': 0 };
const missingTargetsSeen = new Map();
let troubleBlockPresent = 0;

for (const f of files) {
  const p = JSON.parse(readFileSync(`${DIR}/${f}`, 'utf8'));
  const html = p.skeleton ?? '';
  if (!html) continue;
  const rendered = renderPacketArticle(p, { src: '/images/recipes/x.jpg', width: 1200, height: 900 });
  const jump = rendered.match(/<nav[^>]*data-block="jump-bar"[\s\S]*?<\/nav>/);
  if (!jump) continue;
  packetsWithJumpBar++;
  const hrefs = [...jump[0].matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
  const ids = new Set([...rendered.matchAll(/id="([^"]+)"/g)].map((m) => m[1]));
  if ((rendered.match(/data-block="troubleshooting"/g) ?? []).length) troubleBlockPresent++;
  for (const h of hrefs) {
    if (!ids.has(h)) {
      missing[h] = (missing[h] ?? 0) + 1;
      if (!missingTargetsSeen.has(h)) missingTargetsSeen.set(h, []);
      if (missingTargetsSeen.get(h).length < 3) missingTargetsSeen.get(h).push(f);
    }
  }
}

console.log(`packets with a jump bar: ${packetsWithJumpBar}`);
console.log(`packets that actually HAVE a troubleshooting block: ${troubleBlockPresent}`);
console.log('\n=== jump-bar targets that DO NOT EXIST after the HEAD render ===');
for (const [t, c] of Object.entries(missing)) {
  console.log(`  #${t.padEnd(22)} missing on ${c} of ${packetsWithJumpBar} packets`);
  if (c) (missingTargetsSeen.get(t) ?? []).forEach((f) => console.log(`      e.g. ${f}`));
}

// LIVE confirmation on a sample of pages
console.log('\n=== LIVE confirmation ===');
const UA = 'Mozilla/5.0';
const decodeXml = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const sm = await (await fetch('https://fryup.uk/sitemap-0.xml', { headers: { 'user-agent': UA } })).text();
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decodeXml(m[1]));
const recipes = locs.filter((l) => /\/recipes\//.test(l) && !l.endsWith('/recipes/')).slice(0, 12);

let livePages = 0;
const liveMissing = { 'rpc-method': 0, 'rpc-troubleshooting': 0, 'rpc-storage': 0, 'rpc-card': 0 };
const liveStars = [];
for (const u of recipes) {
  const body = await (await fetch(new URL(u).pathname, { headers: { 'user-agent': UA } })).text();  livePages++;
  const noScript = body.replace(/<script[\s\S]*?<\/script>/g, '');
  const jump = noScript.match(/<nav[^>]*data-block="jump-bar"[\s\S]*?<\/nav>/);
  const ids = new Set([...noScript.matchAll(/id="([^"]+)"/g)].map((m) => m[1]));
  if (jump) {
    for (const h of [...jump[0].matchAll(/href="#([^"]+)"/g)].map((m) => m[1])) {
      if (!ids.has(h)) liveMissing[h] = (liveMissing[h] ?? 0) + 1;
    }
  }
  liveStars.push((noScript.match(/\*\*[^*]+\*\*/g) ?? []).length);
}
console.log(`live pages sampled: ${livePages}`);
console.log('dangling jump targets on live pages:');
for (const [t, c] of Object.entries(liveMissing)) console.log(`  #${t.padEnd(22)} ${c} of ${livePages}`);
console.log(`raw ** markdown pairs per live page: ${liveStars.join(', ')}`);
console.log('\nchecked UTC:', new Date().toISOString());

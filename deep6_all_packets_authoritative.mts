// DEEP DIVE 6 — authoritative all-84 sweep using the REAL HEAD renderer.
// What does the cleanup regex actually destroy, per packet?
import { readFileSync, readdirSync } from 'node:fs';
import { renderPacketArticle } from './src/lib/packet-render.ts';

const DIR = 'src/content/packets';
const files = readdirSync(DIR).filter((f) => f.endsWith('.json')).sort();

const measure = (s) => ({
  stepFigures: (s.match(/data-block="step"/g) ?? []).length,
  stepLocks: (s.match(/data-lock="step-\d+"/g) ?? []).length,
  instructionsOl: (s.match(/<ol[^>]*data-lock="instructions"/g) ?? []).length,
  rpcMethod: (s.match(/id="rpc-method"/g) ?? []).length,
  rpcTrouble: (s.match(/id="rpc-troubleshooting"/g) ?? []).length,
  troubleBlock: (s.match(/data-block="troubleshooting"/g) ?? []).length,
  beforeYouCook: (s.match(/data-block="before-you-cook"/g) ?? []).length,
  doneness: (s.match(/data-block="doneness"/g) ?? []).length,
  finishPlate: (s.match(/data-block="finish-plate"/g) ?? []).length,
  storage: (s.match(/data-block="storage-variations"/g) ?? []).length,
  card: (s.match(/id="rpc-card"/g) ?? []).length,
  rawStars: (s.match(/\*\*[^*]+\*\*/g) ?? []).length,
});

let n = 0;
const lost = { stepFigures: 0, stepLocks: 0, rpcMethod: 0, rpcTrouble: 0, troubleBlock: 0, beforeYouCook: 0, doneness: 0, finishPlate: 0, storage: 0 };
const kept = { instructionsOl: 0, card: 0 };
const lostDetail = { troubleBlock: [], rpcMethod: [], beforeYouCook: [] };
let starsTotal = 0;

for (const f of files) {
  const p = JSON.parse(readFileSync(`${DIR}/${f}`, 'utf8'));
  const html = p.skeleton ?? '';
  if (!html) continue;
  n++;
  const before = measure(html);
  const after = measure(renderPacketArticle(p, { src: '/images/recipes/x.jpg', width: 1200, height: 900 }));
  for (const k of Object.keys(lost)) if (before[k] > 0 && after[k] === 0) lost[k]++;
  for (const k of Object.keys(kept)) if (after[k] > 0) kept[k]++;
  starsTotal += after.rawStars;
  if (before.troubleBlock > 0 && after.troubleBlock === 0) lostDetail.troubleBlock.push(f);
  if (before.rpcMethod > 0 && after.rpcMethod === 0) lostDetail.rpcMethod.push(f);
  if (before.beforeYouCook > 0 && after.beforeYouCook === 0) lostDetail.beforeYouCook.push(f);
}

console.log(`packets rendered with the REAL HEAD renderer: ${n}`);
console.log('\n=== blocks/anchors PRESENT before but GONE after render (count of packets affected) ===');
for (const [k, v] of Object.entries(lost)) console.log(`  ${k.padEnd(18)} ${v} of ${n} packets`);
console.log('\n=== survived the render ===');
for (const [k, v] of Object.entries(kept)) console.log(`  ${k.padEnd(18)} present on ${v} of ${n} packets`);
console.log(`\n=== raw ** markdown pairs leaking in rendered output: ${starsTotal} across ${n} packets ===`);
console.log(`  average ${(starsTotal / n).toFixed(1)} per page`);

console.log('\n=== sample packets that LOSE the troubleshooting block ===');
lostDetail.troubleBlock.slice(0, 5).forEach((f) => console.log('  ' + f));
console.log(`\n=== sample packets that lose the rpc-method anchor ===`);
lostDetail.rpcMethod.slice(0, 5).forEach((f) => console.log('  ' + f));
console.log(`\n=== sample packets that lose before-you-cook ===`);
lostDetail.beforeYouCook.slice(0, 5).forEach((f) => console.log('  ' + f));

// Which figure swallows the troubleshooting? Inspect one packet.
const sample = files.find((f) => lostDetail.troubleBlock.includes(f));
if (sample) {
  const p = JSON.parse(readFileSync(`${DIR}/${sample}`, 'utf8'));
  const s = p.skeleton;
  const iT = s.indexOf('data-block="troubleshooting"');
  const iG = s.indexOf('data-block="pre-card-glamour"');
  console.log(`\n=== WHY the troubleshooting block is swallowed (${sample}) ===`);
  console.log(`  pre-card-glamour figure at ${iG}, troubleshooting block at ${iT}`);
  console.log('  figure tags before troubleshooting:', (s.slice(0, iT).match(/<figure/g) ?? []).length);
  console.log('  last <figure ...> opener before troubleshooting:');
  const lastOpener = [...s.slice(0, iT).matchAll(/<figure[^>]*>/g)].pop();
  console.log('   ', lastOpener ? lastOpener[0].slice(0, 120) : 'none');
  console.log('  does that opener contain an <img>?', lastOpener ? /<img/.test(s.slice(lastOpener.index, s.indexOf('</figure>', lastOpener.index))) : 'n/a');
}

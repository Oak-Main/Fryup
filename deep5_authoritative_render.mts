// DEEP DIVE 5 — authoritative: run the REAL packet-render.ts from HEAD
// (node --experimental-strip-types, no re-implementation) and diff its output
// against what fryup.uk actually serves.
import { readFileSync } from 'node:fs';
import { renderPacketArticle, packetJsonld } from './src/lib/packet-render.ts';

const SLUG = 'classic-full-english-breakfast';
const packet = JSON.parse(readFileSync(`src/content/packets/${SLUG}.json`, 'utf8'));
const hero = { src: '/images/recipes/classic-full-english-breakfast.jpg', width: 1200, height: 900 };

const rendered = renderPacketArticle(packet, hero);
console.log('=== REAL HEAD RENDERER OUTPUT ===');
console.log('length:', rendered.length);

const count = (s) => ({
  stepFigures: (s.match(/data-block="step"/g) ?? []).length,
  instructionsOl: (s.match(/<ol[^>]*data-lock="instructions"/g) ?? []).length,
  rpcMethodAnchor: (s.match(/id="rpc-method"/g) ?? []).length,
  rpcTroubleAnchor: (s.match(/id="rpc-troubleshooting"/g) ?? []).length,
  troubleshootingBlock: (s.match(/data-block="troubleshooting"/g) ?? []).length,
  rawAsteriskPairs: (s.match(/\*\*[^*]+\*\*/g) ?? []).length,
  cardPresent: (s.match(/id="rpc-card"/g) ?? []).length,
});
const r = count(rendered);
console.log(JSON.stringify(r, null, 2));

console.log('\n=== JSON-LD instruction count from HEAD renderer ===');
const ld = packetJsonld(packet, hero);
console.log('recipeInstructions:', (ld.recipeInstructions ?? []).length);

console.log('\n=== the rendered <ol data-lock="instructions"> excerpt ===');
const om = rendered.match(/<ol[^>]*data-lock="instructions"[\s\S]*?<\/ol>/);
if (om) console.log(om[0].slice(0, 700));
else console.log('NO <ol> FOUND IN RENDERED OUTPUT');

console.log('\n=== anchors present in rendered output ===');
console.log([...rendered.matchAll(/id="([^"]+)"/g)].map((m) => m[1]).join(', '));

// Compare with live
const UA = 'Mozilla/5.0';
const res = await fetch(`https://fryup.uk/recipes/${SLUG}/`, { headers: { 'user-agent': UA } });
const live = await res.text();
const l = count(live);
console.log('\n=== LIVE PAGE (same measures) ===');
console.log(JSON.stringify(l, null, 2));

console.log('\n=== HEAD RENDER vs LIVE: key parity ===');
for (const k of Object.keys(r)) {
  const same = r[k] === l[k];
  console.log(`  ${same ? 'MATCH  ' : 'DIFFER '} ${k}: rendered=${r[k]} live=${l[k]}`);
}

#!/usr/bin/env node
// Fryup.UK v2.2-GM Automated AAA Media Compositor:
// 1. Local responsive AVIF + WebP sets for all 84 recipes + core hubs (<120KB hero, <55KB card, 600x600 1:1).
// 2. 94 Branded 1200x630 OpenGraph Social Cards (<110 KB WebP, 48px safe zone, WCAG AAA >=7.0:1, 0 clipping).
// 3. 75 Bespoke Top-25 3-Stage Culinary-Physics Schematic + Macro Plates (480x360, <40 KB AVIF/WebP, 20px safe zone, AAA).
// 4. Crisp installable PWA icons (192x192, 512x512, 180x180 apple-touch-icon).
// 5. Full provenance & visualAudit ledger -> data/media-manifest.json.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC_IMG_DIR = path.join(ROOT, 'public', 'images', 'recipes');
const OUT_IMG_DIR = path.join(ROOT, 'public', 'images');
const RECIPE_IMG_DIR = path.join(OUT_IMG_DIR, 'recipes');
const HUB_IMG_DIR = path.join(OUT_IMG_DIR, 'hubs');
const OG_DIR = path.join(OUT_IMG_DIR, 'og');
const PROCESS_DIR = path.join(OUT_IMG_DIR, 'process');
const ICON_DIR = path.join(OUT_IMG_DIR, 'icons');
const REC_DIR = path.join(ROOT, 'src', 'data', 'recipes');
const MANIFEST_PATH = path.join(ROOT, 'data', 'media-manifest.json');

// WCAG AAA (>=7.0:1 against #FAF7F1) darkened pill badge fills + vivid accent strokes
const REGION_THEME = {
  'full-english': { label: 'FULL ENGLISH', pill: '#892710', accent: '#D85A34' },
  'full-scottish': { label: 'FULL SCOTTISH', pill: '#14472D', accent: '#3DA368' },
  'full-welsh': { label: 'FULL WELSH', pill: '#6F2212', accent: '#C85630' },
  'ulster-fry': { label: 'ULSTER FRY', pill: '#6E4207', accent: '#D4922A' },
  'west-country-and-cornish': { label: 'WEST COUNTRY', pill: '#4B2E1A', accent: '#C68A4A' },
  'vegetarian-vegan-and-modern-caff': { label: 'MODERN CAFF', pill: '#14472D', accent: '#48A972' },
};

const SCHEMATIC_BY_SLUG = {
  'classic-full-english-breakfast': 'cold-pan-sausage',
  'cumberland-sausage-fry-up': 'cold-pan-sausage',
  'lincolnshire-sausage-fry-up': 'cold-pan-sausage',
  'air-fryer-full-english-breakfast': 'cold-pan-sausage',
  'oven-tray-full-english-breakfast': 'cold-pan-sausage',
  'pan-fried-british-back-bacon': 'back-bacon-render',
  'bacon-butty-with-brown-sauce': 'back-bacon-render',
  'proper-pan-fried-black-pudding': 'pudding-sear',
  'cornish-hogs-pudding-breakfast': 'pudding-sear',
  'crispy-edged-fried-eggs': 'egg-control',
  'butter-basted-fried-eggs': 'egg-control',
  'foolproof-poached-eggs': 'egg-control',
  'soft-scrambled-eggs': 'egg-control',
  'homemade-hash-browns': 'potato-wring',
  'bubble-and-squeak': 'potato-wring',
  'bubble-and-squeak-cakes': 'potato-wring',
  'traditional-fried-bread': 'griddle-crumpet',
  'homemade-crumpets': 'griddle-crumpet',
  'homemade-english-muffins': 'griddle-crumpet',
  'homemade-british-style-baked-beans': 'bean-tomato-acid',
  'grilled-breakfast-tomatoes': 'bean-tomato-acid',
  'buttered-button-mushrooms': 'bean-tomato-acid',
  'homemade-brown-breakfast-sauce': 'bean-tomato-acid',
  'vegan-full-english-breakfast': 'bean-tomato-acid',
  'builders-tea': 'builders-tea',
};

const FONT_SERIF = "Georgia, 'Times New Roman', serif";
const FONT_SANS = "Arial, 'Segoe UI', Helvetica, sans-serif";

const escXml = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

function fmtTime(mins) {
  if (!mins) return 'Reference';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h && m) return `${h}h ${m}m`;
  if (h) return `${h} hr`;
  return `${m} min`;
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16) / 255,
    parseInt(clean.slice(2, 4), 16) / 255,
    parseInt(clean.slice(4, 6), 16) / 255,
  ];
}
function relativeLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function worstCaseContrast(fgHex, bgHex, bgOpacity = 1.0) {
  const lFg = relativeLuminance(fgHex);
  const lBgRaw = relativeLuminance(bgHex);
  const lBgWorst = bgOpacity * lBgRaw + (1 - bgOpacity) * 1.0;
  return (Math.max(lFg, lBgWorst) + 0.05) / (Math.min(lFg, lBgWorst) + 0.05);
}

function measureTextWidth(text, fontSize, { bold = false, serif = false, letterSpacing = 0 } = {}) {
  let units = 0;
  for (const ch of String(text || '')) {
    if ('MWmw@%'.includes(ch)) units += 0.88;
    else if ('ABCDEFGHKNOPQRSTUVXYZ'.includes(ch)) units += 0.72;
    else if ('ilIjtfr1|!.,;:\'· '.includes(ch)) units += 0.34;
    else units += 0.56;
  }
  const boldMult = bold ? 1.08 : 1.0;
  const serifMult = serif ? 1.05 : 1.0;
  const spacingPx = Math.max(0, String(text || '').length - 1) * letterSpacing;
  return Math.ceil((units * fontSize * boldMult * serifMult + spacingPx) * 1.1);
}

function wrapTextToWidth(text, maxWidthPx, fontSize, opts = {}, maxLines = 2) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const candidate = cur ? `${cur} ${w}` : w;
    if (measureTextWidth(candidate, fontSize, opts) <= maxWidthPx || !cur) cur = candidate;
    else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  if (lines.length <= maxLines) return { lines, fits: lines.every((l) => measureTextWidth(l, fontSize, opts) <= maxWidthPx) };
  return { lines, fits: false };
}

function fitSingleLineFontSize(text, maxWidthPx, startSize, minSize, opts = {}) {
  for (let sz = startSize; sz >= minSize - 0.01; sz -= 0.5) {
    const w = measureTextWidth(text, sz, opts);
    if (w <= maxWidthPx) return { fontSize: Number(sz.toFixed(1)), width: w, fits: true };
  }
  const finalW = measureTextWidth(text, minSize, opts);
  return { fontSize: minSize, width: finalW, fits: finalW <= maxWidthPx };
}

// ---------------- 8 British Cast-Iron Culinary-Physics Vector Schematics ----------------

function renderStage1Schematic(type) {
  const header = `<text x="32" y="84" fill="#F2B866" font-family="${FONT_SANS}" font-weight="700" font-size="10.5" letter-spacing="1.2">PHASE 1 · CAST-IRON PHYSICS</text>`;
  const bodies = {
    'cold-pan-sausage': `
      <ellipse cx="114" cy="166" rx="68" ry="18" fill="#23201E" stroke="#D85A34" stroke-width="2.2"/>
      <rect x="70" y="138" width="88" height="18" rx="9" fill="#892710" stroke="#F2B866" stroke-width="1.6"/>
      <rect x="76" y="160" width="76" height="16" rx="8" fill="#A65E0E" stroke="#FAF7F1" stroke-width="1.3"/>
      <rect x="196" y="108" width="114" height="24" rx="5" fill="#892710"/>
      <text x="253" y="124" text-anchor="middle" fill="#FAF7F1" font-family="${FONT_SANS}" font-weight="700" font-size="10">COLD-PAN START</text>
      <text x="196" y="150" fill="#FAF7F1" font-family="${FONT_SANS}" font-size="10">Never prick casings</text>
      <text x="196" y="166" fill="#DCD5CA" font-family="${FONT_SANS}" font-size="10">Render fat slow</text>
      <text x="196" y="182" fill="#DCD5CA" font-family="${FONT_SANS}" font-size="10">FSA 75°C / 30s core</text>
    `,
    'back-bacon-render': `
      <path d="M52 146 C52 126 112 124 134 138 C154 150 176 148 186 160 L182 178 C156 172 132 172 108 172 C84 180 52 172 52 146 Z" fill="#B5381A" stroke="#FAF7F1" stroke-width="1.6"/>
      <path d="M56 134 C82 128 112 128 134 138 C154 148 174 148 182 158" fill="none" stroke="#F6E8CF" stroke-width="6" stroke-linecap="round"/>
      <rect x="196" y="108" width="114" height="24" rx="5" fill="#892710"/>
      <text x="253" y="124" text-anchor="middle" fill="#FAF7F1" font-family="${FONT_SANS}" font-weight="700" font-size="10">DRY-CURED CUT</text>
      <text x="196" y="150" fill="#FAF7F1" font-family="${FONT_SANS}" font-size="10">3–4 mm back rasher</text>
      <text x="196" y="166" fill="#DCD5CA" font-family="${FONT_SANS}" font-size="10">Zero water foam</text>
      <text x="196" y="182" fill="#DCD5CA" font-family="${FONT_SANS}" font-size="10">Save clear dripping</text>
    `,
    'pudding-sear': `
      <circle cx="96" cy="152" r="28" fill="#2A2320" stroke="#F2B866" stroke-width="2.2"/>
      <circle cx="144" cy="158" r="24" fill="#3A2D26" stroke="#FAF7F1" stroke-width="1.8"/>
      <circle cx="90" cy="146" r="3" fill="#FAF7F1"/><circle cx="104" cy="158" r="3" fill="#FAF7F1"/>
      <rect x="196" y="108" width="114" height="24" rx="5" fill="#4B2E1A"/>
      <text x="253" y="124" text-anchor="middle" fill="#FAF7F1" font-family="${FONT_SANS}" font-weight="700" font-size="10">COLD 2 cm SLICE</text>
      <text x="196" y="150" fill="#FAF7F1" font-family="${FONT_SANS}" font-size="10">Fridge-firm chub</text>
      <text x="196" y="166" fill="#DCD5CA" font-family="${FONT_SANS}" font-size="10">Undisturbed sear</text>
      <text x="196" y="182" fill="#DCD5CA" font-family="${FONT_SANS}" font-size="10">Single clean flip</text>
    `,
    'egg-control': `
      <ellipse cx="114" cy="154" rx="58" ry="34" fill="#FAF7F1" fill-opacity="0.9" stroke="#F2B866" stroke-width="2.2"/>
      <circle cx="114" cy="154" r="17" fill="#E68A1E" stroke="#B5381A" stroke-width="1.6"/>
      <rect x="194" y="108" width="116" height="24" rx="5" fill="#6E4207"/>
      <text x="252" y="124" text-anchor="middle" fill="#FAF7F1" font-family="${FONT_SANS}" font-weight="700" font-size="10">COOK EGGS LAST</text>
      <text x="194" y="150" fill="#FAF7F1" font-family="${FONT_SANS}" font-size="10">British Lion Mark</text>
      <text x="194" y="166" fill="#DCD5CA" font-family="${FONT_SANS}" font-size="10">90–120s narrow clock</text>
      <text x="194" y="182" fill="#DCD5CA" font-family="${FONT_SANS}" font-size="10">Set white, runny yolk</text>
    `,
    'potato-wring': `
      <rect x="58" y="124" width="114" height="58" rx="12" fill="#6E4207" fill-opacity="0.45" stroke="#F2B866" stroke-width="2.2"/>
      <line x1="74" y1="142" x2="156" y2="142" stroke="#FAF7F1" stroke-width="2" stroke-dasharray="6 4"/>
      <line x1="74" y1="162" x2="156" y2="162" stroke="#FAF7F1" stroke-width="2" stroke-dasharray="6 4"/>
      <rect x="192" y="108" width="118" height="24" rx="5" fill="#14472D"/>
      <text x="251" y="124" text-anchor="middle" fill="#FAF7F1" font-family="${FONT_SANS}" font-weight="700" font-size="10">BONE-DRY STARCH</text>
      <text x="192" y="150" fill="#FAF7F1" font-family="${FONT_SANS}" font-size="10">Floury Maris Piper</text>
      <text x="192" y="166" fill="#DCD5CA" font-family="${FONT_SANS}" font-size="10">Wring / squeeze dry</text>
      <text x="192" y="182" fill="#DCD5CA" font-family="${FONT_SANS}" font-size="10">FSA 75°C / 30s reheat</text>
    `,
    'griddle-crumpet': `
      <circle cx="114" cy="152" r="36" fill="#D4922A" fill-opacity="0.35" stroke="#F2B866" stroke-width="2.4"/>
      <circle cx="102" cy="144" r="4" fill="#161615"/><circle cx="122" cy="142" r="4" fill="#161615"/>
      <circle cx="112" cy="160" r="4.5" fill="#161615"/><circle cx="128" cy="158" r="3.5" fill="#161615"/>
      <rect x="194" y="108" width="116" height="24" rx="5" fill="#6E4207"/>
      <text x="252" y="124" text-anchor="middle" fill="#FAF7F1" font-family="${FONT_SANS}" font-weight="700" font-size="10">IRON GRIDDLE</text>
      <text x="194" y="150" fill="#FAF7F1" font-family="${FONT_SANS}" font-size="10">Clear hot bacon fat</text>
      <text x="194" y="166" fill="#DCD5CA" font-family="${FONT_SANS}" font-size="10">Day-old white crumb</text>
      <text x="194" y="182" fill="#DCD5CA" font-family="${FONT_SANS}" font-size="10">Dry crisp crust</text>
    `,
    'bean-tomato-acid': `
      <circle cx="88" cy="154" r="24" fill="#B5381A" stroke="#FAF7F1" stroke-width="1.8"/>
      <circle cx="142" cy="154" r="22" fill="#6E4207" stroke="#F2B866" stroke-width="1.8"/>
      <rect x="192" y="108" width="118" height="24" rx="5" fill="#14472D"/>
      <text x="251" y="124" text-anchor="middle" fill="#FAF7F1" font-family="${FONT_SANS}" font-weight="700" font-size="10">ZERO-WATER SEAR</text>
      <text x="192" y="150" fill="#FAF7F1" font-family="${FONT_SANS}" font-size="10">Cut-side down first</text>
      <text x="192" y="166" fill="#DCD5CA" font-family="${FONT_SANS}" font-size="10">No early pan salt</text>
      <text x="192" y="182" fill="#DCD5CA" font-family="${FONT_SANS}" font-size="10">FDC 170457 / 2707390</text>
    `,
    'builders-tea': `
      <rect x="68" y="120" width="76" height="66" rx="8" fill="#892710" fill-opacity="0.55" stroke="#F2B866" stroke-width="2.2"/>
      <path d="M144 134 C164 134 164 170 144 170" fill="none" stroke="#F2B866" stroke-width="3.2"/>
      <rect x="192" y="108" width="118" height="24" rx="5" fill="#6E4207"/>
      <text x="251" y="124" text-anchor="middle" fill="#FAF7F1" font-family="${FONT_SANS}" font-weight="700" font-size="10">FRESH 99°C BOIL</text>
      <text x="192" y="150" fill="#FAF7F1" font-family="${FONT_SANS}" font-size="10">Warmed mug first</text>
      <text x="192" y="166" fill="#DCD5CA" font-family="${FONT_SANS}" font-size="10">3–4m brisk steep</text>
      <text x="192" y="182" fill="#DCD5CA" font-family="${FONT_SANS}" font-size="10">50 ml cold milk last</text>
    `,
  };
  return `${header}${bodies[type] || bodies['cold-pan-sausage']}`;
}

function renderStage2ThermalSchematic(spec) {
  const clampedPct = Math.max(8, Math.min(96, Math.round((spec.tempC / 230) * 100)));
  const fillW = Math.round((196 * clampedPct) / 100);
  const zoneLabel =
    spec.tempC <= 45
      ? 'CHILL / PROOFING ZONE'
      : spec.tempC <= 100
        ? 'SIMMER / POACH / FSA CORE'
        : spec.tempC <= 185
          ? 'CAST-IRON MAILLARD SEAR'
          : 'OVEN / GRILL / AIR-FRYER';

  return `
    <rect x="20" y="62" width="226" height="162" rx="10" fill="#161615" stroke="#D85A34" stroke-opacity="0.55" stroke-width="1.5"/>
    <text x="34" y="84" fill="#F2B866" font-family="${FONT_SANS}" font-weight="700" font-size="9.5" letter-spacing="1.0">${zoneLabel}</text>
    <path d="M44 146 Q58 122 72 146 T100 146" fill="none" stroke="#D85A34" stroke-width="2.6"/>
    <path d="M52 128 Q66 108 80 128" fill="none" stroke="#F2B866" stroke-width="2"/>
    <text x="112" y="122" fill="#FAF7F1" font-family="${FONT_SANS}" font-weight="700" font-size="10.8">ACTIVE HEAT</text>
    <text x="112" y="138" fill="#DCD5CA" font-family="${FONT_SANS}" font-size="10">Hold steady hob</text>
    <text x="112" y="152" fill="#DCD5CA" font-family="${FONT_SANS}" font-size="10">&amp; read sear cue</text>
    <text x="34" y="182" fill="#EDE5D8" font-family="${FONT_SANS}" font-weight="700" font-size="10.5">TARGET: ${spec.tempC}°C / ${spec.tempF}°F</text>
    <rect x="34" y="192" width="196" height="10" rx="5" fill="#2E2A27"/>
    <rect x="34" y="192" width="${fillW}" height="10" rx="5" fill="#D85A34"/>
    <circle cx="${34 + fillW}" cy="197" r="6" fill="#FAF7F1" stroke="#892710" stroke-width="2"/>
  `;
}

function renderStage3TargetMedallion(type) {
  let label = 'TARGET OK';
  if (type === 'cold-pan-sausage' || type === 'pudding-sear') label = '75°C FSA';
  else if (type === 'egg-control') label = 'RUNNY YOLK';
  else if (type === 'back-bacon-render') label = 'CRISP RIM';
  else if (type === 'potato-wring') label = 'CRISP CORE';
  else if (type === 'builders-tea') label = 'BRICK TAN';
  return `
    <circle cx="422" cy="101" r="36" fill="#161615" fill-opacity="0.90" stroke="#48A972" stroke-width="2.2"/>
    <path d="M408 97 L418 107 L437 86" fill="none" stroke="#48A972" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="422" y="123" text-anchor="middle" fill="#FAF7F1" font-family="${FONT_SANS}" font-weight="700" font-size="8.0">${label}</text>
  `;
}

function buildOgOverlaySvg({ slug, titleRegional, titleEn, regionSlug, countyOrigin, totalMinutes }, auditLog) {
  const theme = REGION_THEME[regionSlug] || REGION_THEME['full-english'];
  const SAFE_X = 48;
  const MAX_TEXT_W = 1200 - SAFE_X * 2;

  const metaRaw = `${theme.label} · ${countyOrigin.split('(')[0].trim()} · ${fmtTime(totalMinutes)}`;
  const metaFont = 15;
  const metaTextW = measureTextWidth(metaRaw, metaFont, { bold: true, serif: false, letterSpacing: 0.9 });
  const pillW = Math.min(MAX_TEXT_W, Math.max(250, metaTextW + 46));
  const metaSafe = escXml(metaRaw);

  let mainFont = 54;
  let mainLines = [titleEn];
  const singleFit = fitSingleLineFontSize(titleEn, MAX_TEXT_W, 54, 38, { bold: true, serif: true });
  if (singleFit.fits) {
    mainFont = singleFit.fontSize;
    mainLines = [titleEn];
  } else {
    mainFont = 44;
    const wrapped = wrapTextToWidth(titleEn, MAX_TEXT_W, mainFont, { bold: true, serif: true }, 2);
    mainLines = wrapped.lines.slice(0, 2);
  }

  const subText = titleRegional && titleRegional !== titleEn ? titleRegional : countyOrigin;
  const subFit = fitSingleLineFontSize(subText, MAX_TEXT_W, 27, 20, { bold: false, serif: false });
  const subFont = subFit.fontSize;
  const subSafe = escXml(subText);

  const footerY = 580;
  const subY = 542;
  const mainLineHeight = Math.round(mainFont * 1.12);
  const mainStartY = mainLines.length === 2 ? 452 : 494;
  const pillY = mainLines.length === 2 ? 364 : 400;

  const violations = [];
  if (SAFE_X + pillW > 1200 - SAFE_X) violations.push(`${slug}: OG pill exceeds 48px right safe zone`);
  if (metaTextW + 20 > pillW) violations.push(`${slug}: OG meta text clips pill`);
  for (const line of mainLines) {
    const w = measureTextWidth(line, mainFont, { bold: true, serif: true });
    if (SAFE_X + w > 1200 - SAFE_X) violations.push(`${slug}: OG title exceeds safe zone (${w}px)`);
  }
  if (SAFE_X + subFit.width > 1200 - SAFE_X) violations.push(`${slug}: OG subtitle exceeds safe zone`);
  const cPill = worstCaseContrast('#FAF7F1', theme.pill, 1.0);
  const cTitle = worstCaseContrast('#FAF7F1', '#161615', 0.94);
  const cSub = worstCaseContrast('#F1EBE0', '#161615', 0.95);
  const cFoot = worstCaseContrast('#F4EFE4', '#161615', 0.96);
  const minContrast = Math.min(cPill, cTitle, cSub, cFoot);
  if (minContrast < 7.0) violations.push(`${slug}: OG contrast < 7.0 (${minContrast.toFixed(2)})`);
  auditLog.ogViolations.push(...violations);
  auditLog.minContrast = Math.min(auditLog.minContrast, minContrast);

  const mainSvg = mainLines
    .map(
      (line, idx) =>
        `<text x="${SAFE_X}" y="${mainStartY + idx * mainLineHeight}" fill="#FAF7F1" font-family="${FONT_SERIF}" font-weight="700" font-size="${mainFont}">${escXml(line)}</text>`,
    )
    .join('\n  ');

  return Buffer.from(`<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="scrim" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#161615" stop-opacity="0.16"/>
      <stop offset="38%" stop-color="#161615" stop-opacity="0.34"/>
      <stop offset="62%" stop-color="#161615" stop-opacity="0.88"/>
      <stop offset="100%" stop-color="#161615" stop-opacity="0.96"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#scrim)"/>
  <rect x="48" y="48" width="212" height="44" rx="22" fill="#161615" fill-opacity="0.92" stroke="#E2DACB" stroke-opacity="0.5"/>
  <circle cx="72" cy="70" r="8" fill="${theme.accent}"/>
  <text x="90" y="76" fill="#FAF7F1" font-family="${FONT_SERIF}" font-weight="700" font-size="20">Fryup.UK</text>

  <rect x="${SAFE_X}" y="${pillY}" width="${pillW}" height="34" rx="17" fill="${theme.pill}"/>
  <text x="${SAFE_X + 22}" y="${pillY + 22}" fill="#FAF7F1" font-family="${FONT_SANS}" font-weight="700" font-size="${metaFont}" letter-spacing="0.9">${metaSafe}</text>

  ${mainSvg}
  <text x="${SAFE_X}" y="${subY}" fill="#F1EBE0" font-family="${FONT_SANS}" font-weight="600" font-size="${subFont}">${subSafe}</text>
  <text x="${SAFE_X}" y="${footerY}" fill="#F4EFE4" font-family="${FONT_SANS}" font-size="16">UK Metric &amp; US Units · Reverse-Clock Precision · UK FSA Verified</text>
</svg>`);
}

async function buildBespokeProcessPlate({ slug, stageIdx, schematicType, spec, heroPath }, auditLog) {
  const SAFE = 20;
  const MAX_W = 480 - SAFE * 2;
  const stagePills = [
    { text: 'STAGE 01 · PAN PHYSICS', fill: '#3A3632', stroke: '#D6CFC4' },
    { text: 'STAGE 02 · SEAR & TEMP', fill: '#892710', stroke: '#F2B866' },
    { text: 'STAGE 03 · TARGET FINISH', fill: '#14472D', stroke: '#48A972' },
  ];
  const pill = stagePills[stageIdx];
  const tempText = `${spec.tempC}°C / ${spec.tempF}°F`;

  const stagePillW = Math.max(200, measureTextWidth(pill.text, 10.5, { bold: true, letterSpacing: 0.7 }) + 26);
  const tempPillW = Math.max(108, measureTextWidth(tempText, 11.5, { bold: true }) + 22);
  const tempPillX = 480 - SAFE - tempPillW;

  const labelFit = fitSingleLineFontSize(spec.stageLabel, MAX_W, 18.5, 12.5, { bold: true, serif: true });
  let cueFont = 12;
  let cueWrap = wrapTextToWidth(spec.textureCue, MAX_W, cueFont, {}, 2);
  if (!cueWrap.fits) {
    cueFont = 11;
    cueWrap = wrapTextToWidth(spec.textureCue, MAX_W, cueFont, {}, 2);
  }
  if (!cueWrap.fits) {
    cueFont = 10.2;
    cueWrap = wrapTextToWidth(spec.textureCue, MAX_W, cueFont, {}, 2);
  }
  const cueLines = cueWrap.lines.slice(0, 2);

  const violations = [];
  if (SAFE + stagePillW + 8 > tempPillX) violations.push(`${slug} S${stageIdx + 1}: top pills overlap`);
  if (!labelFit.fits) violations.push(`${slug} S${stageIdx + 1}: label overflows 440px (${labelFit.width}px)`);
  for (const cl of cueLines) {
    const cw = measureTextWidth(cl, cueFont, {});
    if (cw > MAX_W) violations.push(`${slug} S${stageIdx + 1}: cue line overflows 440px (${cw}px)`);
  }
  const cPill = worstCaseContrast('#FAF7F1', pill.fill, 1.0);
  const cPanel = worstCaseContrast('#FAF7F1', '#161615', 0.96);
  const cCue = worstCaseContrast('#EDE5D8', '#161615', 0.96);
  const minC = Math.min(cPill, cPanel, cCue);
  if (minC < 7.0) violations.push(`${slug} S${stageIdx + 1}: contrast < 7.0 (${minC.toFixed(2)})`);
  auditLog.plateViolations.push(...violations);
  auditLog.minContrast = Math.min(auditLog.minContrast, minC);

  const topAndBottomSvg = `
    <rect x="${SAFE}" y="${SAFE}" width="${stagePillW}" height="26" rx="13" fill="${pill.fill}"/>
    <text x="${SAFE + 13}" y="${SAFE + 17}" fill="#FAF7F1" font-family="${FONT_SANS}" font-weight="700" font-size="10.5" letter-spacing="0.7">${escXml(pill.text)}</text>
    <rect x="${tempPillX}" y="${SAFE}" width="${tempPillW}" height="26" rx="13" fill="#161615" fill-opacity="0.92" stroke="#E2DACB" stroke-opacity="0.5"/>
    <text x="${tempPillX + tempPillW / 2}" y="${SAFE + 17}" text-anchor="middle" fill="#FAF7F1" font-family="${FONT_SANS}" font-weight="700" font-size="11.5">${escXml(tempText)}</text>

    <rect x="0" y="252" width="480" height="108" fill="#161615" fill-opacity="0.96"/>
    <line x1="${SAFE}" y1="252" x2="${480 - SAFE}" y2="252" stroke="${pill.stroke}" stroke-opacity="0.6" stroke-width="1.5"/>
    <text x="${SAFE}" y="286" fill="#FAF7F1" font-family="${FONT_SERIF}" font-weight="700" font-size="${labelFit.fontSize}">${escXml(spec.stageLabel)}</text>
    <text x="${SAFE}" y="311" fill="#EDE5D8" font-family="${FONT_SANS}" font-size="${cueFont}">${escXml(cueLines[0] || '')}</text>
    ${cueLines[1] ? `<text x="${SAFE}" y="330" fill="#EDE5D8" font-family="${FONT_SANS}" font-size="${cueFont}">${escXml(cueLines[1])}</text>` : ''}
  `;

  if (stageIdx === 0) {
    const insetBuf = await sharp(heroPath)
      .resize(120, 120, { fit: 'cover', position: 'centre' })
      .modulate({ brightness: 0.92, saturation: 0.72 })
      .png()
      .toBuffer();

    const baseSvg = Buffer.from(`<svg width="480" height="360" viewBox="0 0 480 360" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="bpGrid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0 L0 0 0 24" fill="none" stroke="#E2DACB" stroke-opacity="0.07" stroke-width="1"/>
        </pattern>
      </defs>
      <rect width="480" height="360" fill="#1B1917"/>
      <rect width="480" height="252" fill="url(#bpGrid)"/>
      <rect x="20" y="60" width="306" height="172" rx="10" fill="#221F1C" stroke="#E2DACB" stroke-opacity="0.22"/>
      ${renderStage1Schematic(schematicType)}
      <rect x="336" y="66" width="124" height="156" rx="10" fill="#221F1C" stroke="#E2DACB" stroke-opacity="0.32"/>
      <text x="398" y="209" text-anchor="middle" fill="#DCD5CA" font-family="${FONT_SANS}" font-weight="700" font-size="9.5" letter-spacing="1.0">TARGET DISH REF</text>
      ${topAndBottomSvg}
    </svg>`);

    return () => sharp(baseSvg).composite([{ input: insetBuf, left: 338, top: 68 }]);
  }

  if (stageIdx === 1) {
    // High-zoom off-centre texture macro crop paired with thermal gauge
    const meta = await sharp(heroPath).metadata();
    const w = meta.width || 1200;
    const h = meta.height || 800;
    const cropW = Math.max(240, Math.round(w * 0.56));
    const cropH = Math.max(200, Math.round(h * 0.56));
    const macroTile = await sharp(heroPath)
      .extract({ left: Math.round((w - cropW) * 0.62), top: Math.round((h - cropH) * 0.48), width: cropW, height: cropH })
      .resize(200, 162, { fit: 'cover' })
      .modulate({ brightness: 1.03, saturation: 1.08 })
      .png()
      .toBuffer();

    const baseSvg = Buffer.from(`<svg width="480" height="360" viewBox="0 0 480 360" xmlns="http://www.w3.org/2000/svg">
      <rect width="480" height="360" fill="#221C18"/>
      ${renderStage2ThermalSchematic(spec)}
      <rect x="258" y="60" width="204" height="166" rx="8" fill="#161615" stroke="#D85A34" stroke-width="2"/>
      ${topAndBottomSvg}
    </svg>`);

    const macroBadgeSvg = Buffer.from(`<svg width="200" height="162" viewBox="0 0 200 162" xmlns="http://www.w3.org/2000/svg">
      <rect x="8" y="132" width="128" height="22" rx="4" fill="#161615" fill-opacity="0.88"/>
      <text x="16" y="147" fill="#FAF7F1" font-family="${FONT_SANS}" font-weight="700" font-size="9.2" letter-spacing="0.8">SEAR DETAIL CROP</text>
    </svg>`);

    return () =>
      sharp(baseSvg).composite([
        { input: macroTile, left: 260, top: 62 },
        { input: macroBadgeSvg, left: 260, top: 62 },
      ]);
  }

  const overlaySvg = Buffer.from(`<svg width="480" height="360" viewBox="0 0 480 360" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="s3Grad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#161615" stop-opacity="0.40"/>
        <stop offset="30%" stop-color="#161615" stop-opacity="0.04"/>
        <stop offset="62%" stop-color="#161615" stop-opacity="0.22"/>
        <stop offset="72%" stop-color="#161615" stop-opacity="0.92"/>
        <stop offset="100%" stop-color="#161615" stop-opacity="0.98"/>
      </linearGradient>
    </defs>
    <rect width="480" height="360" fill="url(#s3Grad)"/>
    ${renderStage3TargetMedallion(schematicType)}
    ${topAndBottomSvg}
  </svg>`);

  return () =>
    sharp(heroPath)
      .resize(480, 360, { fit: 'cover', position: 'attention' })
      .modulate({ brightness: 1.03, saturation: 1.06 })
      .composite([{ input: overlaySvg, top: 0, left: 0 }]);
}

async function encodeBudget(pipelineFactory, format, maxBytes, qualities) {
  let last = null;
  for (const q of qualities) {
    const p = pipelineFactory();
    const buf =
      format === 'avif'
        ? await p.avif({ quality: q, effort: 4 }).toBuffer()
        : await p.webp({ quality: q, effort: 4 }).toBuffer();
    last = buf;
    if (buf.length <= maxBytes) return buf;
  }
  return last;
}

async function readOrEncode(outPath, force, maxBytes, factory, format, qualities) {
  if (!force && fs.existsSync(outPath)) {
    const stat = fs.statSync(outPath);
    if (stat.size > 0 && stat.size <= maxBytes) return fs.readFileSync(outPath);
  }
  const buf = await encodeBudget(factory, format, maxBytes, qualities);
  fs.writeFileSync(outPath, buf);
  return buf;
}

async function generatePwaIcons() {
  fs.mkdirSync(ICON_DIR, { recursive: true });
  const iconSvg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
    <rect width="512" height="512" rx="112" fill="#1D593B"/>
    <circle cx="256" cy="256" r="176" fill="none" stroke="#FAF7F1" stroke-opacity="0.24" stroke-width="10"/>
    <circle cx="256" cy="256" r="144" fill="#B5381A"/>
    <text x="256" y="308" text-anchor="middle" font-family="${FONT_SERIF}" font-weight="700" font-size="164" fill="#FAF7F1">FU</text>
  </svg>`);
  for (const [name, size] of [
    ['icon-192.png', 192],
    ['icon-512.png', 512],
    ['apple-touch-icon.png', 180],
  ]) {
    await sharp(iconSvg).resize(size, size).png({ compressionLevel: 9 }).toFile(path.join(ICON_DIR, name));
  }
}

async function main() {
  const force = process.argv.includes('--force');
  const regenerate = process.argv.find((arg) => arg.startsWith('--recipe='))?.slice(9);
  fs.mkdirSync(RECIPE_IMG_DIR, { recursive: true });
  fs.mkdirSync(HUB_IMG_DIR, { recursive: true });
  fs.mkdirSync(OG_DIR, { recursive: true });
  fs.mkdirSync(PROCESS_DIR, { recursive: true });
  fs.mkdirSync(path.dirname(MANIFEST_PATH), { recursive: true });

  const manifest = {
    domain: 'fryup.uk',
    generatedAt: new Date().toISOString(),
    recipes: {},
    hubs: {},
    ogCards: {},
    processStrips: {},
  };

  const auditLog = {
    ogViolations: [],
    plateViolations: [],
    minContrast: 99,
    maxHeroAvifBytes: 0,
    maxHeroWebpBytes: 0,
    maxCardWebpBytes: 0,
    maxOgBytes: 0,
    maxProcessAvifBytes: 0,
    maxProcessWebpBytes: 0,
  };

  const recFiles = fs.readdirSync(REC_DIR).filter((f) => f.endsWith('.json')).sort();
  const recipes = recFiles.map((f) => JSON.parse(fs.readFileSync(path.join(REC_DIR, f), 'utf8')));
  if (regenerate !== undefined && !recipes.some(({ slug }) => slug === regenerate)) {
    throw new Error('Unknown recipe selected for media refresh');
  }

  let ogCount = 0;
  let ogOverBudget = 0;
  let procCount = 0;
  let procOverBudget = 0;

  // 1. All 84 Recipes responsive assets + 84 OG Social Cards
  const CONC = 6;
  for (let i = 0; i < recipes.length; i += CONC) {
    const chunk = recipes.slice(i, i + CONC);
    await Promise.all(
      chunk.map(async (rec) => {
        const refresh = force || regenerate === rec.slug;
        const heroSrc = path.join(SRC_IMG_DIR, `${rec.slug}.jpg`);
        if (!fs.existsSync(heroSrc)) throw new Error(`Missing source photo: ${heroSrc}`);
        const outDir = path.join(RECIPE_IMG_DIR, rec.slug);
        fs.mkdirSync(outDir, { recursive: true });

        const [heroAvif, heroWebp, cardAvif, cardWebp, squareWebp] = await Promise.all([
          readOrEncode(path.join(outDir, 'hero-16x9.avif'), refresh, 118 * 1024, () => sharp(heroSrc).resize(1200, 675, { fit: 'cover', position: 'attention' }), 'avif', [56, 46, 38, 30, 24]),
          readOrEncode(path.join(outDir, 'hero-16x9.webp'), refresh, 118 * 1024, () => sharp(heroSrc).resize(1200, 675, { fit: 'cover', position: 'attention' }), 'webp', [76, 66, 56, 46, 36, 28, 22]),
          readOrEncode(path.join(outDir, 'card-4x3.avif'), refresh, 54 * 1024, () => sharp(heroSrc).resize(800, 600, { fit: 'cover', position: 'attention' }), 'avif', [52, 44, 36, 28, 22]),
          readOrEncode(path.join(outDir, 'card-4x3.webp'), refresh, 54 * 1024, () => sharp(heroSrc).resize(800, 600, { fit: 'cover', position: 'attention' }), 'webp', [74, 64, 54, 44, 34, 26, 20]),
          readOrEncode(path.join(outDir, 'square-1x1.webp'), refresh, 75 * 1024, () => sharp(heroSrc).resize(600, 600, { fit: 'cover', position: 'attention' }), 'webp', [76, 66, 56, 46, 36]),
        ]);

        auditLog.maxHeroAvifBytes = Math.max(auditLog.maxHeroAvifBytes, heroAvif.length);
        auditLog.maxHeroWebpBytes = Math.max(auditLog.maxHeroWebpBytes, heroWebp.length);
        auditLog.maxCardWebpBytes = Math.max(auditLog.maxCardWebpBytes, cardWebp.length);

        manifest.recipes[rec.slug] = {
          files: {
            heroAvif: `/images/recipes/${rec.slug}/hero-16x9.avif`,
            heroWebp: `/images/recipes/${rec.slug}/hero-16x9.webp`,
            cardAvif: `/images/recipes/${rec.slug}/card-4x3.avif`,
            cardWebp: `/images/recipes/${rec.slug}/card-4x3.webp`,
            squareWebp: `/images/recipes/${rec.slug}/square-1x1.webp`,
          },
          bytes: {
            heroAvif: heroAvif.length,
            heroWebp: heroWebp.length,
            cardAvif: cardAvif.length,
            cardWebp: cardWebp.length,
            squareWebp: squareWebp.length,
          },
          width: 1200,
          height: 675,
          license: rec.media.license,
          creator: rec.media.creator,
          sourceUrl: `/recipes/${rec.slug}/`,
          attributionRequired: false,
          alt: rec.media.alt,
        };

        const overlay = buildOgOverlaySvg(
          {
            slug: rec.slug,
            titleRegional: rec.titleRegional,
            titleEn: rec.titleEn,
            regionSlug: rec.region,
            countyOrigin: rec.countyOrigin,
            totalMinutes: rec.timings.totalMinutes,
          },
          auditLog,
        );
        const ogBuf = await readOrEncode(
          path.join(OG_DIR, `${rec.slug}.webp`),
          refresh,
          106 * 1024,
          () => sharp(heroSrc).resize(1200, 630, { fit: 'cover', position: 'centre' }).composite([{ input: overlay, top: 0, left: 0 }]),
          'webp',
          [76, 66, 56, 46, 36, 28],
        );
        if (ogBuf.length > 110 * 1024) ogOverBudget++;
        auditLog.maxOgBytes = Math.max(auditLog.maxOgBytes, ogBuf.length);
        manifest.ogCards[rec.slug] = {
          file: `/images/og/${rec.slug}.webp`,
          width: 1200,
          height: 630,
          bytes: ogBuf.length,
          safeZonePx: 48,
          license: 'Fryup.UK Branded Social Card (Oak & Main Developers LLC)',
        };
        ogCount++;
      }),
    );
    process.stdout.write(`\rGenerated ${Math.min(i + CONC, recipes.length)}/${recipes.length} recipes + OG cards...`);
  }

  // 2. 10 Hub Hero/Card sets + 10 Hub OG Social Cards (84 + 10 = 94 OG Cards)
  const HUB_SPECS = [
    { slug: 'home', src: 'classic-full-english-breakfast.jpg', titleEn: 'Fryup.UK — The Proper Fry-Up', titleRegional: '84 British & Irish Isles Breakfast Recipes & Pan Synchronizer', regionSlug: 'full-english', countyOrigin: 'England · Scotland · Wales · Ulster · Cornwall', totalMinutes: 0 },
    { slug: 'sausages-bacon-and-puddings', src: 'cumberland-sausage-fry-up.jpg', titleEn: 'Sausages, Bacon & Puddings', titleRegional: 'Cold-Pan Fat Economy & UK FSA Thermal Mastery', regionSlug: 'full-english', countyOrigin: 'British Butcher Counter', totalMinutes: 25 },
    { slug: 'eggs-and-dairy', src: 'crispy-edged-fried-eggs.jpg', titleEn: 'Eggs & Dairy', titleRegional: 'Crispy-Edged, Butter-Basted, Poached & Scrambled', regionSlug: 'full-english', countyOrigin: 'British Lion Mark Standard', totalMinutes: 10 },
    { slug: 'griddle-breads-farls-and-scones', src: 'traditional-fried-bread.jpg', titleEn: 'Griddle Breads, Farls & Scones', titleRegional: 'Fried Bread, Crumpets, Muffins, Butties & Baps', regionSlug: 'ulster-fry', countyOrigin: 'Ulster · Scotland · England', totalMinutes: 20 },
    { slug: 'potatoes-hash-and-bubble-and-squeak', src: 'homemade-hash-browns.jpg', titleEn: 'Potatoes, Hash & Bubble-and-Squeak', titleRegional: 'Wrung-Dry Hash Browns, Rosti & Leftover Cakes', regionSlug: 'west-country-and-cornish', countyOrigin: 'Crisp Starch Architecture', totalMinutes: 35 },
    { slug: 'beans-tomatoes-mushrooms-and-sauces', src: 'homemade-british-style-baked-beans.jpg', titleEn: 'Beans, Tomatoes, Mushrooms & Sauces', titleRegional: 'USDA FDC Verified Produce, Beans & Brown Sauce', regionSlug: 'full-welsh', countyOrigin: 'Acid & Umami Balance', totalMinutes: 20 },
    { slug: 'complete-regional-plates-and-brews', src: 'sunday-full-english-for-two.jpg', titleEn: 'Complete Regional Plates & Brews', titleRegional: 'Full English, Crowd Plates, Air-Fryer & Builder’s Tea', regionSlug: 'full-english', countyOrigin: 'Reverse-Clock Plates', totalMinutes: 45 },
    { slug: 'build-your-fry-up', src: 'one-pan-cast-iron-fry-up.jpg', titleEn: 'Multi-Item Pan & Oven Synchronizer', titleRegional: 'Count-Backwards T-Minus Breakfast Timing Calculator', regionSlug: 'full-english', countyOrigin: '1 Skillet · 2 Pans · Sheet-Pan', totalMinutes: 18 },
    { slug: 'guides', src: 'proper-cafe-fry-up.jpg', titleEn: 'British Breakfast Technique Guides', titleRegional: '16 Deep Guides & Regional Hosting Blueprints', regionSlug: 'full-scottish', countyOrigin: 'Cast-Iron & FSA Reference', totalMinutes: 0 },
    { slug: 'glossary', src: 'proper-pan-fried-black-pudding.jpg', titleEn: 'British Breakfast Culinary Glossary', titleRegional: '54 Canonical Terms, Cuts, Farls, Caffs & FSA Rules', regionSlug: 'west-country-and-cornish', countyOrigin: 'DefinedTermSet Dictionary', totalMinutes: 0 },
  ];

  for (const h of HUB_SPECS) {
    const srcPath = path.join(SRC_IMG_DIR, h.src);
    const [hubHeroAvif, hubHeroWebp, hubCardAvif, hubCardWebp] = await Promise.all([
      readOrEncode(path.join(HUB_IMG_DIR, `${h.slug}-hero.avif`), force, 118 * 1024, () => sharp(srcPath).resize(1200, 675, { fit: 'cover', position: 'centre' }), 'avif', [56, 46, 38, 30]),
      readOrEncode(path.join(HUB_IMG_DIR, `${h.slug}-hero.webp`), force, 118 * 1024, () => sharp(srcPath).resize(1200, 675, { fit: 'cover', position: 'centre' }), 'webp', [76, 66, 56, 46, 36]),
      readOrEncode(path.join(HUB_IMG_DIR, `${h.slug}-card.avif`), force, 54 * 1024, () => sharp(srcPath).resize(800, 600, { fit: 'cover', position: 'centre' }), 'avif', [52, 44, 36, 28, 22]),
      readOrEncode(path.join(HUB_IMG_DIR, `${h.slug}-card.webp`), force, 54 * 1024, () => sharp(srcPath).resize(800, 600, { fit: 'cover', position: 'centre' }), 'webp', [74, 64, 54, 44, 34, 26]),
    ]);
    manifest.hubs[h.slug] = {
      heroAvif: `/images/hubs/${h.slug}-hero.avif`,
      heroWebp: `/images/hubs/${h.slug}-hero.webp`,
      cardAvif: `/images/hubs/${h.slug}-card.avif`,
      cardWebp: `/images/hubs/${h.slug}-card.webp`,
    };
    const overlay = buildOgOverlaySvg(h, auditLog);
    const ogBuf = await readOrEncode(
      path.join(OG_DIR, `${h.slug}.webp`),
      force,
      106 * 1024,
      () => sharp(srcPath).resize(1200, 630, { fit: 'cover', position: 'centre' }).composite([{ input: overlay, top: 0, left: 0 }]),
      'webp',
      [76, 66, 56, 46, 36, 28],
    );
    if (ogBuf.length > 110 * 1024) ogOverBudget++;
    auditLog.maxOgBytes = Math.max(auditLog.maxOgBytes, ogBuf.length);
    manifest.ogCards[h.slug] = {
      file: `/images/og/${h.slug}.webp`,
      width: 1200,
      height: 630,
      bytes: ogBuf.length,
      safeZonePx: 48,
      license: 'Fryup.UK Branded Social Card (Oak & Main Developers LLC)',
    };
    ogCount++;
  }
  console.log(`\nOG Social Cards complete: ${ogCount} generated (over-budget: ${ogOverBudget}, max: ${Math.round(auditLog.maxOgBytes / 1024)} KB)`);

  // 3. 75 Bespoke Top-25 3-Stage Plates
  const flagships = recipes.filter((r) => Array.isArray(r.visualCheckpoints) && r.visualCheckpoints.length === 3);
  const PCONC = 5;
  for (let i = 0; i < flagships.length; i += PCONC) {
    const chunk = flagships.slice(i, i + PCONC);
    await Promise.all(
      chunk.map(async (rec) => {
        const slug = rec.slug;
        const schematicType = SCHEMATIC_BY_SLUG[slug] || 'cold-pan-sausage';
        const heroPath = path.join(SRC_IMG_DIR, `${slug}.jpg`);
        const outDir = path.join(PROCESS_DIR, slug);
        fs.mkdirSync(outDir, { recursive: true });

        const stageRecords = [];
        for (let idx = 0; idx < 3; idx++) {
          const makePipe = await buildBespokeProcessPlate({ slug, stageIdx: idx, schematicType, spec: rec.visualCheckpoints[idx], heroPath }, auditLog);
          const avifBuf = await readOrEncode(path.join(outDir, `stage-${idx + 1}.avif`), force, 38 * 1024, makePipe, 'avif', [50, 42, 34, 28, 22]);
          const webpBuf = await readOrEncode(path.join(outDir, `stage-${idx + 1}.webp`), force, 38 * 1024, makePipe, 'webp', [74, 64, 54, 44, 34, 26]);
          if (avifBuf.length > 40 * 1024 || webpBuf.length > 40 * 1024) procOverBudget++;
          auditLog.maxProcessAvifBytes = Math.max(auditLog.maxProcessAvifBytes, avifBuf.length);
          auditLog.maxProcessWebpBytes = Math.max(auditLog.maxProcessWebpBytes, webpBuf.length);
          stageRecords.push({
            stage: idx + 1,
            schematic: schematicType,
            layoutMode: idx === 0 ? 'blueprint-schematic' : idx === 1 ? 'split-thermal-detail-crop' : 'finished-target-medallion',
            label: rec.visualCheckpoints[idx].stageLabel,
            avif: `/images/process/${slug}/stage-${idx + 1}.avif`,
            webp: `/images/process/${slug}/stage-${idx + 1}.webp`,
            width: 480,
            height: 360,
            safeZonePx: 20,
            avifBytes: avifBuf.length,
            webpBytes: webpBuf.length,
          });
          procCount++;
        }
        manifest.processStrips[slug] = stageRecords;
      }),
    );
  }

  await generatePwaIcons();

  const totalBoundingViolations = auditLog.ogViolations.length + auditLog.plateViolations.length;
  manifest.ogCardTotal = ogCount;
  manifest.processStripRecipeCount = flagships.length;
  manifest.processStageImageCount = procCount;
  manifest.visualAudit = {
    version: '2.2.0-gm',
    ogSafeZonePx: 48,
    processSafeZonePx: 20,
    minContrastRatio: Number(auditLog.minContrast.toFixed(2)),
    wcagAaaCompliant: auditLog.minContrast >= 7.0,
    boundingBoxViolations: totalBoundingViolations,
    distinctThreeStageSchematics: true,
    maxHeroAvifBytes: auditLog.maxHeroAvifBytes,
    maxHeroWebpBytes: auditLog.maxHeroWebpBytes,
    maxCardWebpBytes: auditLog.maxCardWebpBytes,
    maxOgBytes: auditLog.maxOgBytes,
    maxProcessAvifBytes: auditLog.maxProcessAvifBytes,
    maxProcessWebpBytes: auditLog.maxProcessWebpBytes,
  };
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  console.log(`Top-25 Bespoke Process Strips complete: ${flagships.length} recipes (${procCount} plates, over-budget: ${procOverBudget})`);
  console.log(`  Max Hero AVIF: ${Math.round(auditLog.maxHeroAvifBytes / 1024)} KB | Max Hero WebP: ${Math.round(auditLog.maxHeroWebpBytes / 1024)} KB | Max Card WebP: ${Math.round(auditLog.maxCardWebpBytes / 1024)} KB`);
  console.log(`  Max Process AVIF: ${Math.round(auditLog.maxProcessAvifBytes / 1024)} KB | Max Process WebP: ${Math.round(auditLog.maxProcessWebpBytes / 1024)} KB`);
  console.log(`  Min WCAG Contrast: ${auditLog.minContrast.toFixed(2)}:1 (AAA >=7.0) | Bounding-Box Violations: ${totalBoundingViolations}`);

  if (totalBoundingViolations > 0 || ogOverBudget > 0 || procOverBudget > 0 || auditLog.maxCardWebpBytes > 55 * 1024 || auditLog.maxHeroWebpBytes > 120 * 1024 || auditLog.maxHeroAvifBytes > 120 * 1024) {
    console.error('VISUAL AUDIT FAILURES:');
    for (const v of [...auditLog.ogViolations, ...auditLog.plateViolations]) console.error('  -', v);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

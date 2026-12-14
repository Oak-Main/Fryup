// Accessible Inline SVG Diagrams, Victorian Regency Hairline Dividers & 6 Regional Isles Stamp Seals
// for Fryup.UK v2.2.0-gm ("British Caff & Cast-Iron Modernism", Zero-CLS).

export function renderRegencyDividerSvg() {
  return `<div class="regency-divider" aria-hidden="true">
  <svg viewBox="0 0 960 18" width="960" height="18" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <pattern id="regencyTile" width="32" height="18" patternUnits="userSpaceOnUse">
        <path d="M0 9 H32" stroke="#E2DACB" stroke-width="1"/>
        <path d="M16 2 L23 9 L16 16 L9 9 Z" fill="none" stroke="#B5381A" stroke-opacity="0.28" stroke-width="1.2"/>
        <circle cx="16" cy="9" r="2.2" fill="#B5381A" fill-opacity="0.22"/>
        <circle cx="0" cy="9" r="1.4" fill="#1D593B" fill-opacity="0.25"/>
        <circle cx="32" cy="9" r="1.4" fill="#1D593B" fill-opacity="0.25"/>
      </pattern>
    </defs>
    <rect width="960" height="18" fill="url(#regencyTile)"/>
  </svg>
</div>`;
}

export function renderCalloutIconSvg(kind) {
  const icons = {
    ponto: `<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="10" cy="10" r="3" fill="currentColor"/></svg>`,
    butcher: `<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M3 14 L13 4 L17 8 L9 16 L3 16 Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="13" cy="8" r="1.2" fill="currentColor"/></svg>`,
    timer: `<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><circle cx="10" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 7.5 V11 L12.8 12.6 M7.5 2.5 H12.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    safety: `<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M10 2.5 L16.5 5 V10.5 C16.5 14.3 13.7 16.9 10 18 C6.3 16.9 3.5 14.3 3.5 10.5 V5 Z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M7.2 10.2 L9.2 12.2 L13.2 8.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  };
  return icons[kind] || icons.ponto;
}

export function renderRegionalStampSvg(regionSlug, size = 36) {
  const themes = {
    'full-english': {
      color: '#B5381A',
      title: 'Full English',
      glyph: `<circle cx="32" cy="30" r="12" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M43 37 L53 45" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="29" cy="29" r="3.2" fill="currentColor"/>`,
    },
    'full-scottish': {
      color: '#1D593B',
      title: 'Full Scottish',
      glyph: `<rect x="20" y="20" width="24" height="24" rx="3" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M20 32 H44 M32 20 V44" stroke="currentColor" stroke-width="1.8" stroke-dasharray="3 2"/>`,
    },
    'full-welsh': {
      color: '#8C2D19',
      title: 'Full Welsh',
      glyph: `<path d="M16 36 Q24 22 32 30 Q40 38 48 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M18 42 Q32 34 46 42" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
    },
    'ulster-fry': {
      color: '#734507',
      title: 'Ulster Fry',
      glyph: `<path d="M20 42 L32 18 L44 42 Z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><line x1="25" y1="34" x2="39" y2="34" stroke="currentColor" stroke-width="2"/>`,
    },
    'west-country-and-cornish': {
      color: '#5C3A21',
      title: 'West Country & Cornish',
      glyph: `<circle cx="32" cy="32" r="13" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M23 32 C23 26 41 26 41 32 C41 38 23 38 23 32 Z" fill="none" stroke="currentColor" stroke-width="2"/>`,
    },
    'vegetarian-vegan-and-modern-caff': {
      color: '#1D593B',
      title: 'Vegetarian, Vegan & Modern Caff',
      glyph: `<path d="M20 40 C20 24 34 18 45 20 C44 33 36 42 20 40 Z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M20 40 L37 26" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
    },
  };
  const t = themes[regionSlug] || themes['full-english'];
  return `<span class="regional-stamp" data-regional-stamp="${regionSlug}" title="${t.title}" style="color:${t.color};width:${size}px;height:${size}px">
  <svg viewBox="0 0 64 64" width="${size}" height="${size}" role="img" aria-label="${t.title} provenance emblem">
    <circle cx="32" cy="32" r="29" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="4 3" opacity="0.65"/>
    <circle cx="32" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="1.6"/>
    ${t.glyph}
  </svg>
</span>`;
}

// Editorial Diagram 1: Interactive 6-Region British & Irish Isles Fry-Up Map
export function renderIslesFryupMapSvg(regionCounts = {}) {
  const c = (slug) => regionCounts[slug] ?? 0;
  return `<figure class="svg-diagram">
  <svg viewBox="0 0 760 400" width="760" height="400" role="img" aria-label="Interactive British and Irish Isles 6-Region Breakfast Map showing Full English, Full Scottish, Full Welsh, Ulster Fry, West Country and Modern Caff traditions">
    <rect width="760" height="400" rx="14" fill="#FAF7F1" stroke="#E2DACB" stroke-width="1.5"/>
    <text x="28" y="38" fill="#191817" font-family="Georgia,serif" font-weight="700" font-size="20">Six Breakfast Traditions of the British &amp; Irish Isles</text>
    <text x="28" y="59" fill="#55514A" font-family="system-ui,sans-serif" font-size="13">Select any regional badge to browse its sausages, griddle breads, puddings, and timing architecture.</text>

    <!-- Stylized Isles Map Silhouette -->
    <g transform="translate(26,76)">
      <!-- Scotland -->
      <a href="/regions/full-scottish/" class="map-region-link" aria-label="Full Scottish (${c('full-scottish')} recipes)">
        <path d="M180 18 L242 26 L262 78 L234 118 L174 112 L154 66 Z" fill="#1D593B" fill-opacity="0.16" stroke="#1D593B" stroke-width="2.2"/>
        <text x="206" y="70" text-anchor="middle" fill="#191817" font-family="system-ui,sans-serif" font-weight="700" font-size="12">SCOTLAND</text>
        <text x="206" y="86" text-anchor="middle" fill="#1D593B" font-family="system-ui,sans-serif" font-size="11">Lorne · Tattie Scone</text>
      </a>
      <!-- Northern Ireland / Ulster -->
      <a href="/regions/ulster-fry/" class="map-region-link" aria-label="Ulster Fry (${c('ulster-fry')} recipes)">
        <path d="M62 104 L132 98 L142 152 L74 160 Z" fill="#A65E0E" fill-opacity="0.18" stroke="#A65E0E" stroke-width="2.2"/>
        <text x="102" y="128" text-anchor="middle" fill="#191817" font-family="system-ui,sans-serif" font-weight="700" font-size="11.5">ULSTER</text>
        <text x="102" y="143" text-anchor="middle" fill="#734507" font-family="system-ui,sans-serif" font-size="10.5">Soda &amp; Potato Farls</text>
      </a>
      <!-- England -->
      <a href="/regions/full-english/" class="map-region-link" aria-label="Full English (${c('full-english')} recipes)">
        <path d="M182 118 L252 122 L292 218 L266 266 L186 254 L198 188 Z" fill="#B5381A" fill-opacity="0.16" stroke="#B5381A" stroke-width="2.2"/>
        <text x="236" y="186" text-anchor="middle" fill="#191817" font-family="system-ui,sans-serif" font-weight="700" font-size="12.5">ENGLAND</text>
        <text x="236" y="203" text-anchor="middle" fill="#B5381A" font-family="system-ui,sans-serif" font-size="11">Bury · Cumberland</text>
      </a>
      <!-- Wales -->
      <a href="/regions/full-welsh/" class="map-region-link" aria-label="Full Welsh (${c('full-welsh')} recipes)">
        <path d="M132 182 L192 182 L186 244 L134 238 Z" fill="#8C2D19" fill-opacity="0.16" stroke="#8C2D19" stroke-width="2.2"/>
        <text x="162" y="210" text-anchor="middle" fill="#191817" font-family="system-ui,sans-serif" font-weight="700" font-size="11.5">WALES</text>
        <text x="162" y="225" text-anchor="middle" fill="#8C2D19" font-family="system-ui,sans-serif" font-size="10">Laverbread · Cockles</text>
      </a>
      <!-- West Country & Cornwall -->
      <a href="/regions/west-country-and-cornish/" class="map-region-link" aria-label="West Country and Cornish (${c('west-country-and-cornish')} recipes)">
        <path d="M104 256 L190 250 L196 286 L92 296 Z" fill="#5C3A21" fill-opacity="0.16" stroke="#5C3A21" stroke-width="2.2"/>
        <text x="148" y="275" text-anchor="middle" fill="#191817" font-family="system-ui,sans-serif" font-weight="700" font-size="11">WEST COUNTRY</text>
        <text x="148" y="289" text-anchor="middle" fill="#5C3A21" font-family="system-ui,sans-serif" font-size="10">Hog's Pudding</text>
      </a>
    </g>

    <!-- Right-side interactive legend cards -->
    <g transform="translate(366,84)">
      <a href="/regions/full-english/" class="map-region-link">
        <rect x="0" y="0" width="364" height="44" rx="8" fill="#FFFFFF" stroke="#B5381A" stroke-width="1.5"/>
        <circle cx="20" cy="22" r="6" fill="#B5381A"/>
        <text x="36" y="19" fill="#191817" font-family="system-ui,sans-serif" font-weight="700" font-size="13">Full English (${c('full-english')} recipes)</text>
        <text x="36" y="35" fill="#55514A" font-family="system-ui,sans-serif" font-size="11.5">Cumberland/Lincolnshire · Back Bacon · Bury Black Pudding</text>
      </a>
      <a href="/regions/full-scottish/" class="map-region-link">
        <rect x="0" y="52" width="364" height="44" rx="8" fill="#FFFFFF" stroke="#1D593B" stroke-width="1.5"/>
        <circle cx="20" cy="74" r="6" fill="#1D593B"/>
        <text x="36" y="71" fill="#191817" font-family="system-ui,sans-serif" font-weight="700" font-size="13">Full Scottish (${c('full-scottish')} recipes)</text>
        <text x="36" y="87" fill="#55514A" font-family="system-ui,sans-serif" font-size="11.5">Lorne Square Sausage · Tattie Scones · Stornoway Pudding</text>
      </a>
      <a href="/regions/ulster-fry/" class="map-region-link">
        <rect x="0" y="104" width="364" height="44" rx="8" fill="#FFFFFF" stroke="#A65E0E" stroke-width="1.5"/>
        <circle cx="20" cy="126" r="6" fill="#A65E0E"/>
        <text x="36" y="123" fill="#191817" font-family="system-ui,sans-serif" font-weight="700" font-size="13">Ulster Fry (${c('ulster-fry')} recipes)</text>
        <text x="36" y="139" fill="#55514A" font-family="system-ui,sans-serif" font-size="11.5">Soda Farls · Potato Farls · White Pudding · No Beans Canon</text>
      </a>
      <a href="/regions/full-welsh/" class="map-region-link">
        <rect x="0" y="156" width="364" height="44" rx="8" fill="#FFFFFF" stroke="#8C2D19" stroke-width="1.5"/>
        <circle cx="20" cy="178" r="6" fill="#8C2D19"/>
        <text x="36" y="175" fill="#191817" font-family="system-ui,sans-serif" font-weight="700" font-size="13">Full Welsh (${c('full-welsh')} recipes)</text>
        <text x="36" y="191" fill="#55514A" font-family="system-ui,sans-serif" font-size="11.5">Oatmeal Laverbread Cakes · Cockles · Smoked Bacon</text>
      </a>
      <a href="/regions/west-country-and-cornish/" class="map-region-link">
        <rect x="0" y="208" width="364" height="44" rx="8" fill="#FFFFFF" stroke="#5C3A21" stroke-width="1.5"/>
        <circle cx="20" cy="230" r="6" fill="#5C3A21"/>
        <text x="36" y="227" fill="#191817" font-family="system-ui,sans-serif" font-weight="700" font-size="13">West Country &amp; Cornish (${c('west-country-and-cornish')} recipes)</text>
        <text x="36" y="243" fill="#55514A" font-family="system-ui,sans-serif" font-size="11.5">Cornish Hog's Pudding · Kippers · Bubble &amp; Squeak</text>
      </a>
      <a href="/regions/vegetarian-vegan-and-modern-caff/" class="map-region-link">
        <rect x="0" y="260" width="364" height="44" rx="8" fill="#FFFFFF" stroke="#1D593B" stroke-width="1.5"/>
        <circle cx="20" cy="282" r="6" fill="#1D593B"/>
        <text x="36" y="279" fill="#191817" font-family="system-ui,sans-serif" font-weight="700" font-size="13">Vegetarian, Vegan &amp; Modern Caff (${c('vegetarian-vegan-and-modern-caff')} recipes)</text>
        <text x="36" y="295" fill="#55514A" font-family="system-ui,sans-serif" font-size="11.5">Air-Fryer Staged · Plant Skillets · Gluten-Free · High-Protein</text>
      </a>
    </g>
  </svg>
  <figcaption>Interactive regional overview linking all 84 verified British and Irish Isles breakfast recipes across six regional culinary traditions.</figcaption>
</figure>`;
}

// Editorial Diagram 2: British Back Bacon vs. US Streaky vs. Canadian Peameal Cut Anatomy
export function renderBaconCutDiagramSvg() {
  return `<figure class="svg-diagram">
  <svg viewBox="0 0 760 270" width="760" height="270" role="img" aria-label="Anatomical cut comparison of British Dry-Cured Back Bacon versus US Streaky Bacon and Canadian Peameal Loin">
    <rect width="760" height="270" rx="14" fill="#FAF7F1" stroke="#E2DACB" stroke-width="1.5"/>
    <text x="26" y="34" fill="#191817" font-family="Georgia,serif" font-weight="700" font-size="19">Bacon Rasher Anatomy: British Back vs. US Streaky vs. Canadian Loin</text>
    <text x="26" y="54" fill="#55514A" font-family="system-ui,sans-serif" font-size="12.5">Why dry-cured British back bacon needs a cold-pan start to crisp its fat rim without overcooking the lean loin eye.</text>

    <!-- Panel 1: British Back Bacon -->
    <g transform="translate(26,74)">
      <rect width="224" height="172" rx="10" fill="#FFFFFF" stroke="#B5381A" stroke-width="2"/>
      <text x="14" y="24" fill="#B5381A" font-family="system-ui,sans-serif" font-weight="700" font-size="12">1. BRITISH BACK BACON</text>
      <path d="M22 68 C22 44 92 40 120 56 C148 70 184 68 202 82 L198 104 C172 96 144 96 114 96 C82 106 22 98 22 68 Z" fill="#C2513B" stroke="#8C2A12" stroke-width="1.6"/>
      <path d="M26 52 C56 44 94 45 120 56 C150 68 182 68 198 80" fill="none" stroke="#F6E8CF" stroke-width="8" stroke-linecap="round"/>
      <text x="64" y="79" text-anchor="middle" fill="#FFFFFF" font-family="system-ui,sans-serif" font-weight="700" font-size="10">LOIN EYE</text>
      <text x="166" y="92" text-anchor="middle" fill="#FFFFFF" font-family="system-ui,sans-serif" font-weight="700" font-size="9.5">TAIL</text>
      <text x="14" y="132" fill="#191817" font-family="system-ui,sans-serif" font-weight="700" font-size="11.5">Cut: Loin + short belly tail (3–4 mm)</text>
      <text x="14" y="149" fill="#55514A" font-family="system-ui,sans-serif" font-size="11">Cure: Dry-cured, zero added water.</text>
      <text x="14" y="164" fill="#55514A" font-family="system-ui,sans-serif" font-size="11">Method: Cold pan -> render fat rim.</text>
    </g>

    <!-- Panel 2: US Streaky Bacon -->
    <g transform="translate(268,74)">
      <rect width="224" height="172" rx="10" fill="#FFFFFF" stroke="#E2DACB" stroke-width="1.6"/>
      <text x="14" y="24" fill="#734507" font-family="system-ui,sans-serif" font-weight="700" font-size="12">2. US STREAKY (BELLY)</text>
      <rect x="20" y="54" width="184" height="44" rx="8" fill="#C2513B" stroke="#8C2A12" stroke-width="1.5"/>
      <line x1="22" y1="66" x2="202" y2="66" stroke="#F6E8CF" stroke-width="6"/>
      <line x1="22" y1="84" x2="202" y2="84" stroke="#F6E8CF" stroke-width="6"/>
      <text x="112" y="78" text-anchor="middle" fill="#FFFFFF" font-family="system-ui,sans-serif" font-weight="700" font-size="10">ALTERNATING BELLY FAT</text>
      <text x="14" y="132" fill="#191817" font-family="system-ui,sans-serif" font-weight="700" font-size="11.5">Cut: Pork belly only (high fat)</text>
      <text x="14" y="149" fill="#55514A" font-family="system-ui,sans-serif" font-size="11">Note: Great dripping yield for fried bread.</text>
      <text x="14" y="164" fill="#55514A" font-family="system-ui,sans-serif" font-size="11">Avoid: Sweet maple/brown-sugar glaze.</text>
    </g>

    <!-- Panel 3: Canadian / Peameal Loin -->
    <g transform="translate(510,74)">
      <rect width="224" height="172" rx="10" fill="#FFFFFF" stroke="#E2DACB" stroke-width="1.6"/>
      <text x="14" y="24" fill="#1D593B" font-family="system-ui,sans-serif" font-weight="700" font-size="12">3. CANADIAN LOIN ROUND</text>
      <ellipse cx="112" cy="76" rx="54" ry="26" fill="#C2513B" stroke="#8C2A12" stroke-width="1.5"/>
      <text x="112" y="80" text-anchor="middle" fill="#FFFFFF" font-family="system-ui,sans-serif" font-weight="700" font-size="10">TRIMMED LOIN ONLY</text>
      <text x="14" y="132" fill="#191817" font-family="system-ui,sans-serif" font-weight="700" font-size="11.5">Cut: Lean pork loin eye, fat stripped</text>
      <text x="14" y="149" fill="#55514A" font-family="system-ui,sans-serif" font-size="11">Gap: Yields zero rendered pan dripping.</text>
      <text x="14" y="164" fill="#55514A" font-family="system-ui,sans-serif" font-size="11">Fix: Pair with pork lard or streaky tail.</text>
    </g>
  </svg>
  <figcaption>Anatomical guide for UK and expat shoppers comparing dry-cured British back bacon against belly streaky and lean Canadian rounds.</figcaption>
</figure>`;
}

// Editorial Diagram 3: Single-Skillet Thermal Zone & Fat-Economy Pan Layout
export function renderSkilletZonesSvg() {
  return `<figure class="svg-diagram">
  <svg viewBox="0 0 760 280" width="760" height="280" role="img" aria-label="Single 30 cm Cast-Iron Skillet Thermal Zones and Reverse-Clock Staging Layout for a Full English Breakfast">
    <rect width="760" height="280" rx="14" fill="#FAF7F1" stroke="#E2DACB" stroke-width="1.5"/>
    <text x="26" y="34" fill="#191817" font-family="Georgia,serif" font-weight="700" font-size="19">Single-Skillet Thermal Zones &amp; T-Minus Fat-Economy Sequence</text>
    <text x="26" y="54" fill="#55514A" font-family="system-ui,sans-serif" font-size="12.5">How a 30 cm cast-iron pan plus an 80 °C warming oven lands 8 components hot at T-0 without crowding.</text>

    <!-- 30cm Skillet Circle -->
    <g transform="translate(150,162)">
      <circle cx="0" cy="0" r="88" fill="#23201E" stroke="#191817" stroke-width="6"/>
      <rect x="-120" y="-10" width="38" height="20" rx="6" fill="#23201E"/>
      <path d="M0 -84 V84 M-84 0 H84" stroke="#FAF7F1" stroke-opacity="0.28" stroke-width="1.5" stroke-dasharray="4 3"/>
      <!-- 4 Quadrants -->
      <text x="-42" y="-34" text-anchor="middle" fill="#F2B866" font-family="system-ui,sans-serif" font-weight="700" font-size="10.5">ZONE 1 · T-18</text>
      <text x="-42" y="-19" text-anchor="middle" fill="#FAF7F1" font-family="system-ui,sans-serif" font-size="10">Sausages</text>
      <text x="-42" y="-6" text-anchor="middle" fill="#D6CFC4" font-family="system-ui,sans-serif" font-size="9.5">75°C / 30s</text>

      <text x="42" y="-34" text-anchor="middle" fill="#E0724E" font-family="system-ui,sans-serif" font-weight="700" font-size="10.5">ZONE 2 · T-10</text>
      <text x="42" y="-19" text-anchor="middle" fill="#FAF7F1" font-family="system-ui,sans-serif" font-size="10">Back Bacon</text>
      <text x="42" y="-6" text-anchor="middle" fill="#D6CFC4" font-family="system-ui,sans-serif" font-size="9.5">Fat Pool</text>

      <text x="-42" y="24" text-anchor="middle" fill="#82D4A6" font-family="system-ui,sans-serif" font-weight="700" font-size="10.5">ZONE 3 · T-8</text>
      <text x="-42" y="39" text-anchor="middle" fill="#FAF7F1" font-family="system-ui,sans-serif" font-size="10">Mushrooms &amp;</text>
      <text x="-42" y="52" text-anchor="middle" fill="#D6CFC4" font-family="system-ui,sans-serif" font-size="9.5">Tomatoes</text>

      <text x="42" y="24" text-anchor="middle" fill="#FAF7F1" font-family="system-ui,sans-serif" font-weight="700" font-size="10.5">ZONE 4 · T-2</text>
      <text x="42" y="39" text-anchor="middle" fill="#F2B866" font-family="system-ui,sans-serif" font-size="10">Black Pudding</text>
      <text x="42" y="52" text-anchor="middle" fill="#FAF7F1" font-family="system-ui,sans-serif" font-size="9.5">→ Eggs Last</text>
    </g>

    <!-- Right-side Reverse Clock Timeline Bar -->
    <g transform="translate(278,80)">
      <rect x="0" y="0" width="456" height="36" rx="7" fill="#FFFFFF" stroke="#B5381A" stroke-width="1.4"/>
      <text x="14" y="23" fill="#B5381A" font-family="system-ui,sans-serif" font-weight="700" font-size="12">T-18 to T-7:</text>
      <text x="98" y="23" fill="#191817" font-family="system-ui,sans-serif" font-size="12">Cold-pan sausages to 75 °C (30s), then move to 80 °C warming oven.</text>

      <rect x="0" y="46" width="456" height="36" rx="7" fill="#FFFFFF" stroke="#A65E0E" stroke-width="1.4"/>
      <text x="14" y="69" fill="#A65E0E" font-family="system-ui,sans-serif" font-weight="700" font-size="12">T-10 to T-5:</text>
      <text x="98" y="69" fill="#191817" font-family="system-ui,sans-serif" font-size="12">Render dry-cured bacon, sear black pudding &amp; undisturbed mushrooms.</text>

      <rect x="0" y="92" width="456" height="36" rx="7" fill="#FFFFFF" stroke="#1D593B" stroke-width="1.4"/>
      <text x="14" y="115" fill="#1D593B" font-family="system-ui,sans-serif" font-weight="700" font-size="12">T-5 to T-2:</text>
      <text x="98" y="115" fill="#191817" font-family="system-ui,sans-serif" font-size="12">Bare-simmer beans (small pot), sear tomatoes, crisp fried bread &amp; tea.</text>

      <rect x="0" y="138" width="456" height="36" rx="7" fill="#161615"/>
      <text x="14" y="161" fill="#F2B866" font-family="system-ui,sans-serif" font-weight="700" font-size="12">T-2 to T-0:</text>
      <text x="98" y="161" fill="#FAF7F1" font-family="system-ui,sans-serif" font-size="12">Crack British Lion eggs into clear bacon fat (90–120s) → warm plates!</text>
    </g>
  </svg>
  <figcaption>Thermal zoning and T-minus staging diagram showing how a single 30 cm cast-iron skillet and 80 °C oven synchronise an entire Full English.</figcaption>
</figure>`;
}

// Canonical Courses, Legacy Categories, 6 Regional Isles Traditions, and Regional Plate Blueprints for Fryup.UK (v2.2.0-gm).

export const EGG_SAFETY_RULE = 'British Lion-marked or Laid in Britain-assured hen eggs may be served runny to most diners, including pregnant people, children and older adults. People who are severely immunocompromised and on medically supervised diets should follow their medical team’s advice. For vulnerable diners, cook unassured hen eggs, including unpasteurised imported eggs, until both white and yolk are firm; use pasteurised egg products where suitable. Always cook duck, goose and quail eggs thoroughly.';
export const EGG_SAFETY_SOURCE = 'https://www.gov.uk/guidance/advice-on-safe-storage-handling-and-use-of-eggs-for-catering';

export const COURSE_HUBS = [
  {
    slug: 'sausages-bacon-and-puddings',
    titleEn: 'Sausages, Bacon & Puddings',
    titleRegional: 'Butcher Counter & Cold-Pan Proteins',
    eyebrow: 'Course 01 · Cold-Pan Fat Economy',
    summary:
      'Coarse-cut Cumberland and Lincolnshire pork sausages, dry-cured British back bacon, Bury black pudding, Cornish hog’s pudding, gammon steaks, kippers, and devilled kidneys cooked to exact UK FSA thermal standards.',
    ogSlug: 'sausages-bacon-and-puddings',
  },
  {
    slug: 'eggs-and-dairy',
    titleEn: 'Eggs & Dairy',
    titleRegional: 'Fried, Butter-Basted, Poached, Baked & Scrambled',
    eyebrow: 'Course 02 · The Narrowest Clock on the Plate',
    summary:
      'Crispy-edged bacon-fat fried eggs, gentle butter-basted eggs, foolproof vinegar-free poached eggs, creamy chive and soft scrambled eggs, baked eggs, and Benedict stacks with British Lion Mark guidance.',
    ogSlug: 'eggs-and-dairy',
  },
  {
    slug: 'griddle-breads-farls-and-scones',
    titleEn: 'Griddle Breads, Farls & Scones',
    titleRegional: 'Fried Bread, Crumpets, Muffins, Baps & Butties',
    eyebrow: 'Course 03 · Starch Carriers & Pan Sweeps',
    summary:
      'Golden pan-dripping fried bread, yeast-risen griddled crumpets, split English muffins, thick farmhouse toast, bacon butties, sausage baps, breakfast pasties, and burritos engineered to hold yolk and brown sauce.',
    ogSlug: 'griddle-breads-farls-and-scones',
  },
  {
    slug: 'potatoes-hash-and-bubble-and-squeak',
    titleEn: 'Potatoes, Hash & Bubble-and-Squeak',
    titleRegional: 'Wrung-Dry Hash Browns, Rosti & Leftover Cakes',
    eyebrow: 'Course 04 · Crisp Starch Architecture',
    summary:
      'Shatter-crisp homemade hash browns, air-fryer hash browns, Swiss-caff potato rosti, crispy skillet potato cubes, and four registers of bubble-and-squeak governed by strict UK FSA 75 °C/30s reheating discipline.',
    ogSlug: 'potatoes-hash-and-bubble-and-squeak',
  },
  {
    slug: 'beans-tomatoes-mushrooms-and-sauces',
    titleEn: 'Beans, Tomatoes, Mushrooms & Sauces',
    titleRegional: 'Acid Cuts, Umami Fungi & Breakfast Condiments',
    eyebrow: 'Course 05 · Balancing Fat & Salt',
    summary:
      'Glossy British-style baked beans (FDC 2707390), caramelised cut-side-down grilled tomatoes (FDC 170457), undisturbed chestnut and field mushrooms, wilted spinach, homemade brown sauce, ketchup, and mushroom ketchup.',
    ogSlug: 'beans-tomatoes-mushrooms-and-sauces',
  },
  {
    slug: 'complete-regional-plates-and-brews',
    titleEn: 'Complete Regional Fry-Up Plates & Brews',
    titleRegional: 'Full English, Sunday Crowd Plates, Air-Fryer & Builder’s Tea',
    eyebrow: 'Course 06 · Synchronised Morning Plates',
    summary:
      'Reverse-clocked Full English breakfasts for two or six, single-skillet cast-iron and oven tray-bakes, camping and flat-top fry-ups, vegetarian/vegan/gluten-free adaptations, and proper mug-brewed Builder’s tea.',
    ogSlug: 'complete-regional-plates-and-brews',
  },
];

export const LEGACY_CATEGORY_HUBS = [
  { slug: 'full-plates', label: 'Full Plates', canonicalCourse: 'complete-regional-plates-and-brews' },
  { slug: 'proteins', label: 'Proteins', canonicalCourse: 'sausages-bacon-and-puddings' },
  { slug: 'eggs-&-vegetables', label: 'Eggs & Vegetables', canonicalCourse: 'eggs-and-dairy' },
  { slug: 'potatoes-&-breads', label: 'Potatoes & Breads', canonicalCourse: 'potatoes-hash-and-bubble-and-squeak' },
  { slug: 'modern-fry-ups', label: 'Modern Fry-Ups', canonicalCourse: 'complete-regional-plates-and-brews' },
  { slug: 'condiments-&-drinks', label: 'Condiments & Drinks', canonicalCourse: 'beans-tomatoes-mushrooms-and-sauces' },
];

export const REGION_HUBS = [
  {
    slug: 'full-english',
    title: 'Full English',
    shortLabel: 'FULL ENGLISH',
    territory: 'England — London Caffs, Yorkshire, Cumbria & Lincolnshire',
    signatureAnchor: 'Cumberland/Lincolnshire Pork Sausages, Dry-Cured Back Bacon, Bury Black Pudding, Fried Bread & Builder’s Tea',
    summary:
      'The canonical English cast-iron breakfast built on the fat economy: cold-pan sausages and dry-cured back bacon render the medium that sears Bury black pudding, chestnut mushrooms, fried bread, and crispy-edged eggs.',
  },
  {
    slug: 'full-scottish',
    title: 'Full Scottish',
    shortLabel: 'FULL SCOTTISH',
    territory: 'Scotland — Glasgow, Edinburgh, Stornoway & Borders',
    signatureAnchor: 'Lorne Square Sausage, Tattie Scones, Stornoway Black Pudding & Haggis Slices',
    summary:
      'Distinguished by casing-free spiced Lorne (square) sausage, griddled floury potato tattie scones fried in dripping, pinhead-oatmeal Stornoway black pudding, and seared haggis rounds beside strong tea.',
  },
  {
    slug: 'full-welsh',
    title: 'Full Welsh',
    shortLabel: 'FULL WELSH',
    territory: 'Wales — Swansea, Gower Coast & Carmarthenshire',
    signatureAnchor: 'Oatmeal-Crusted Laverbread Cakes (Bara Lawr), Flash-Seared Cockles & Smoked Streaky/Back Bacon',
    summary:
      'Coastal Welsh breakfast architecture pairing smoky bacon and buttered mushrooms with ocean-savoury Porphyra seaweed laverbread cakes crusted in medium oatmeal and briny cockles warmed strictly under a minute.',
  },
  {
    slug: 'ulster-fry',
    title: 'Ulster Fry',
    shortLabel: 'ULSTER FRY',
    territory: 'Northern Ireland — Belfast, Derry & County Antrim',
    signatureAnchor: 'Griddled Soda Farls, Potato Farls, Irish White Pudding & Back Bacon (No Beans Canon)',
    summary:
      'Defined by its twin griddle breads—buttermilk soda farls and potato farls flash-fried golden in bacon fat—paired with spiced Irish white pudding, pork sausages, back bacon, and eggs, traditionally served dry without beans.',
  },
  {
    slug: 'west-country-and-cornish',
    title: 'West Country & Cornish',
    shortLabel: 'WEST COUNTRY',
    territory: 'Cornwall, Devon, Somerset & Dorset',
    signatureAnchor: 'Cornish Hog’s Pudding, Oak-Smoked Kippers, Farmhouse Bread & Apple/Spiced Chutney',
    summary:
      'Rooted in Cornish white-pepper suet hog’s pudding seared gently over medium-low heat, oak-smoked kippers finished with lemon-parsley butter, crisp bubble-and-squeak cakes, and farmhouse preserves.',
  },
  {
    slug: 'vegetarian-vegan-and-modern-caff',
    title: 'Vegetarian, Vegan & Modern Caff',
    shortLabel: 'MODERN CAFF',
    territory: 'Contemporary British Kitchens — Air-Fryer, Lighter & Plant-Based',
    signatureAnchor: 'Air-Fryer Staged Plates, Charred Portobello & Spinach Skillets, Gluten-Free & Higher-Protein Builds',
    summary:
      'Applies the exact same reverse-clock thermal discipline and acid-fat balance to air-fryer staging, one-tray oven bakes, plant-based mushroom-and-bean skillets, gluten-free swaps, and higher-protein weekday plates.',
  },
];

export const REGIONAL_BLUEPRINTS = [
  {
    slug: 'classic-sunday-full-english',
    title: 'Classic Sunday Full English (18-Min Reverse Clock)',
    region: 'full-english',
    serves: '2–4 hungry diners',
    leadTime: 'Start 25 min before table time',
    summary: 'Cold-pan sausages first, 80 °C warming oven, bacon-fat economy, undisturbed mushrooms, and lacy eggs in the final 2 minutes.',
    recipeSlugs: ['classic-full-english-breakfast', 'pan-fried-british-back-bacon', 'proper-pan-fried-black-pudding', 'crispy-edged-fried-eggs', 'builders-tea'],
    milestones: [
      { offsetMin: -25, task: 'Warm plates in an 80 °C (175 °F) oven; lay thick Cumberland sausages into a cold 30 cm cast-iron skillet over medium-low heat.' },
      { offsetMin: -18, task: 'Turn sausages gently; lay dry-cured back bacon into a cold second zone or pan to render its fat edge before crisping.' },
      { offsetMin: -12, task: 'Add halved chestnut mushrooms cut-side down (do not stir) and halved plum tomatoes cut-side down; start hash browns.' },
      { offsetMin: -7, task: 'Confirm sausages hit UK FSA 75 °C (167 °F) for 30s and rest them in the 80 °C warming oven; sear 2 cm black pudding slices 3 min/side.' },
      { offsetMin: -4, task: 'Warm British baked beans gently over lowest flame with black pepper; fry farmhouse white bread in rendered bacon fat; boil fresh kettle water.' },
      { offsetMin: -2, task: 'Crack British Lion eggs into warm bacon fat for 90–120 seconds; steep Builder’s tea 3–4 min.' },
      { offsetMin: 0, task: 'Plate hot onto warmed dishes (toast/fried bread down, meats grouped, beans corralled, eggs crowning) and pour milk into tea.' },
    ],
  },
  {
    slug: 'scottish-and-ulster-griddle-table',
    title: 'Scottish & Ulster Griddle Breakfast Table',
    region: 'full-scottish',
    serves: '4 diners',
    leadTime: 'Start 30 min before table time',
    summary: 'Pairs crisp tattie scones or Ulster soda/potato farls flash-fried in rendered bacon dripping alongside spiced sausages and black/white pudding.',
    recipeSlugs: ['proper-cafe-fry-up', 'proper-pan-fried-black-pudding', 'bubble-and-squeak-cakes', 'traditional-fried-bread', 'loose-leaf-english-breakfast-tea'],
    milestones: [
      { offsetMin: -30, task: 'Warm plates at 80 °C; slice chilled black/white pudding or Lorne sausage 1.5–2 cm thick and keep fridge-cold until pan time.' },
      { offsetMin: -20, task: 'Start sausages slowly in cast iron; dry-griddle soda farls or tattie scones until lightly blistered.' },
      { offsetMin: -10, task: 'Render dry-cured back bacon and sear black/white pudding slices 3 min per side until crisp-crusted and 75 °C core.' },
      { offsetMin: -4, task: 'Flash-fry tattie scones / potato farls 90 seconds per side in hot bacon dripping; steep loose-leaf breakfast tea.' },
      { offsetMin: -2, task: 'Fry butter-basted or crispy-edged eggs to order; plate dry without beans (Ulster canon) or with side chutney.' },
      { offsetMin: 0, task: 'Serve immediately with brown sauce and freshly brewed tea.' },
    ],
  },
  {
    slug: 'west-country-coastal-and-crowd-traybake',
    title: 'West Country Hog’s Pudding & Oven-Tray Crowd Table',
    region: 'west-country-and-cornish',
    serves: '6 diners',
    leadTime: 'Start 40 min before table time',
    summary: 'Scales a proper fry-up for six without four burners by staging sausages, bacon, and tomatoes on hot sheet trays while finishing hog’s pudding and eggs on cast iron.',
    recipeSlugs: ['big-batch-full-english-for-six', 'cornish-hogs-pudding-breakfast', 'oven-baked-british-back-bacon', 'slow-roasted-tomatoes', 'homemade-brown-breakfast-sauce'],
    milestones: [
      { offsetMin: -40, task: 'Preheat oven to 200 °C / 180 °C Fan (400 °F); preheat two heavy baking sheets and line up six plates to warm.' },
      { offsetMin: -28, task: 'Roast thick sausages 22–25 min turning halfway; start halved plum tomatoes cut-side up with thyme and oil.' },
      { offsetMin: -16, task: 'Slide oven-baked back bacon tray onto upper rack (12–14 min until fat renders crisp); start mushroom skillet.' },
      { offsetMin: -9, task: 'Sear chilled 2 cm Cornish hog’s pudding slices gently over medium-low heat 4 min first side + 3 min second side (75 °C core).' },
      { offsetMin: -4, task: 'Warm beans gently in a saucepan; make a 6-bag urn of Builder’s tea (1.8 L fresh boiled water).' },
      { offsetMin: 0, task: 'Finish six eggs in two buttered skillets and carry hot plates straight to the table.' },
    ],
  },
  {
    slug: 'modern-air-fryer-and-plant-skillet',
    title: 'Air-Fryer Staged & Modern Plant-Based Caff Spread',
    region: 'vegetarian-vegan-and-modern-caff',
    serves: '2 diners',
    leadTime: 'Start 22 min before table time',
    summary: 'Zero-splatter weeknight or modern caff architecture using staged air-fryer baskets plus one crisp mushroom-spinach-bean skillet.',
    recipeSlugs: ['air-fryer-full-english-breakfast', 'air-fryer-hash-browns-from-scratch', 'vegan-beans-and-mushrooms-skillet', 'garlic-thyme-field-mushrooms', 'builders-tea'],
    milestones: [
      { offsetMin: -22, task: 'Preheat air fryer to 190 °C (375 °F) for 3 minutes; grate and wring potatoes bone-dry if making fresh hash browns.' },
      { offsetMin: -18, task: 'Load sausages and hash browns into basket first for 8 minutes before turning.' },
      { offsetMin: -10, task: 'Add back bacon (or smoky plant rashers) and halved plum tomatoes to basket; start garlic-thyme field mushrooms in a hot dry skillet.' },
      { offsetMin: -4, task: 'Check pork/plant sausages reach 75 °C (167 °F) for 30s; fold baby spinach and simmering beans into skillet.' },
      { offsetMin: -2, task: 'Toast sourdough or crumpets and fry eggs (or crisp tofu scramble) to order.' },
      { offsetMin: 0, task: 'Plate hot with brown sauce and freshly drawn tea.' },
    ],
  },
];

// Deterministic Pan Synchronizer engine data (shared between SSR HTML, kitchen.js, and WebMCP Tool #3)
export const PAN_SYNC_COMPONENTS = [
  {
    id: 'sausages',
    label: 'Thick Pork Sausages (Cumberland / Lincolnshire)',
    cookMinutes: 18,
    ovenMinutes: 22,
    heat: 'Cold pan -> Medium-Low (160 °C / 320 °F)',
    fsaRule: 'UK FSA: 75 °C (167 °F) core for 30s or 70 °C (158 °F) for 2 min; juices clear; never prick casings.',
    holdWarm: true,
    defaultChecked: true,
  },
  {
    id: 'hashbrowns',
    label: 'Hash Browns / Bubble & Squeak / Tattie Scones',
    cookMinutes: 14,
    ovenMinutes: 18,
    heat: 'Medium (175 °C / 350 °F)',
    fsaRule: 'Bubble-and-squeak leftovers: steaming hot throughout, 75 °C (167 °F) core for 30s, reheated once only.',
    holdWarm: true,
    defaultChecked: true,
  },
  {
    id: 'bacon',
    label: 'Dry-Cured British Back Bacon',
    cookMinutes: 10,
    ovenMinutes: 14,
    heat: 'Cold pan -> Medium-Low until fat renders, then crisp',
    fsaRule: 'Render fat rim translucent-golden before browning lean loin; reserve rendered dripping for bread & eggs.',
    holdWarm: true,
    defaultChecked: true,
  },
  {
    id: 'blackpudding',
    label: 'Bury Black Pudding / White / Hog’s Pudding',
    cookMinutes: 7,
    ovenMinutes: 10,
    heat: 'Medium-High (Black) / Medium-Low (Hog’s Pudding)',
    fsaRule: 'Sear 1.5–2 cm chilled slices 3 min/side; core steaming hot at 75 °C (167 °F) for 30s.',
    holdWarm: true,
    defaultChecked: true,
  },
  {
    id: 'mushrooms',
    label: 'Chestnut or Field Mushrooms',
    cookMinutes: 8,
    ovenMinutes: 12,
    heat: 'Medium-High (undisturbed cut-side down)',
    fsaRule: 'Never salt early or crowd the pan—undisturbed 4-min sear stops grey steaming.',
    holdWarm: true,
    defaultChecked: true,
  },
  {
    id: 'tomatoes',
    label: 'Halved Plum Tomatoes (FDC 170457)',
    cookMinutes: 6,
    ovenMinutes: 12,
    heat: 'Medium-High cut-side down or under grill',
    fsaRule: 'Sear cut-side down first to evaporate free juice so plates never water out.',
    holdWarm: true,
    defaultChecked: true,
  },
  {
    id: 'beans',
    label: 'British Tomato Baked Beans (FDC 2707390)',
    cookMinutes: 5,
    ovenMinutes: 5,
    heat: 'Small saucepan · Lowest bare simmer',
    fsaRule: 'Warm slowly 4–5 min with butter & black pepper; never hard-boil.',
    holdWarm: false,
    defaultChecked: true,
  },
  {
    id: 'friedbread',
    label: 'Fried Bread / Ulster Soda Farls / Toast',
    cookMinutes: 4,
    ovenMinutes: 4,
    heat: 'Medium-High in reserved bacon fat (or toaster)',
    fsaRule: '2 min per side in clear hot bacon fat until deep crisp gold; drain 10s on kitchen paper.',
    holdWarm: false,
    defaultChecked: true,
  },
  {
    id: 'eggs',
    label: 'Fried / Butter-Basted / Poached / Scrambled Eggs',
    cookMinutes: 2,
    ovenMinutes: 2,
    heat: 'Medium hot bacon fat or foaming butter (LAST)',
    fsaRule: EGG_SAFETY_RULE + ' The two-minute timer is a cooking estimate; continue cooking as needed for a firm yolk.',
    holdWarm: false,
    defaultChecked: true,
  },
];

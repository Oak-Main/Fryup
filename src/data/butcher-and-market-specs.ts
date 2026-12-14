// UK-to-US / Expat Butcher & Grocer Show-Your-Phone Counter Spec Cards for Fryup.UK (v2.2.0-gm).

export const BUTCHER_AND_MARKET_SPECS = [
  {
    key: 'dry-cured-back-bacon',
    kind: 'Butcher Counter Spec',
    ukName: 'Dry-Cured British Back Bacon',
    specCode: 'UK Back Loin + Short Belly Tail · 3–4 mm Thick',
    counterRequestTitle: 'Dry-Cured Uninjected Pork Loin Back Bacon (With Streaky Tail)',
    criticalSpec:
      'Ask for dry-cured back bacon cut 3–4 mm thick keeping both the lean pork loin eye AND the short streaky belly tail attached. Never accept wet-pumped water-injected rashers.',
    weightOrPackTarget: '240–300 g (8.5–10.5 oz) · 6–8 thick rashers',
    prepAndThermalRule:
      'Start rashers in a COLD cast-iron pan over medium-low heat so the fat edge renders golden crisp before the lean loin dries out (no added oil needed).',
    avoidLabel: 'Avoid wet-cured supermarket bacon (weeps white albumin sludge), sweet maple-glazed US streaky, or lean trimmed Canadian peameal loin without the fat rim.',
    counterScript:
      'Could I have 6 to 8 rashers of dry-cured back bacon cut 3 to 4 mm thick, please — dry-cured rather than wet-brined, with the pork loin eye and fat tail left intact? (US/Expat counter: Irish or British rashers, or unsmoked dry-cured pork loin back bacon — not Canadian ham rounds or sweet maple streaky.)',
    relatedRecipeSlugs: ['pan-fried-british-back-bacon', 'oven-baked-british-back-bacon', 'bacon-butty-with-brown-sauce', 'classic-full-english-breakfast'],
  },
  {
    key: 'cumberland-lincolnshire-sausages',
    kind: 'Butcher Counter Spec',
    ukName: 'Cumberland & Lincolnshire Pork Sausages',
    specCode: '>=75–85% Coarse Pork Shoulder/Belly · Rusk Binder · Natural Hog Casing',
    counterRequestTitle: 'Coarse-Cut British Breakfast Pork Sausages (Natural Casings)',
    criticalSpec:
      'Specify 75–85% pork shoulder and belly (approx. 20% fat), coarse-minced with traditional biscuit rusk (holds juices), black pepper + mace/nutmeg (Cumberland) or rubbed sage (Lincolnshire), in natural hog casings.',
    weightOrPackTarget: '450–500 g (1 lb) · 6–8 thick butcher links or 1 Cumberland coil',
    prepAndThermalRule:
      'Start in a cold or barely warm pan over medium-low heat for 16–20 min turning often—never prick casings. UK FSA core target: 75 °C (167 °F) for 30s or 70 °C (158 °F) for 2 min.',
    avoidLabel: 'Avoid ultra-fine emulsified hot-dog texture, sugar-heavy American maple breakfast links, or artificial collagen skins that split on contact with cast iron.',
    counterScript:
      'I am looking for thick coarse-cut British breakfast pork sausages — Cumberland (cracked black pepper) or Lincolnshire (sage) — at least 75% pork shoulder and belly in natural hog casings with rusk binder, no sweet maple syrup.',
    relatedRecipeSlugs: ['cumberland-sausage-fry-up', 'lincolnshire-sausage-fry-up', 'homemade-cumberland-sausage-ring', 'homemade-lincolnshire-sausages'],
  },
  {
    key: 'bury-black-and-white-pudding',
    kind: 'Butcher & Deli Spec',
    ukName: 'Bury Black Pudding & Irish White Pudding',
    specCode: 'Coarse Pearl Barley / Pinhead Oats · Pre-Cooked Chub · 1.5–2 cm Slices',
    counterRequestTitle: 'Traditional Bury/Stornoway Black Pudding or Irish White Pudding Chub',
    criticalSpec:
      'Buy whole chubs or butcher slices cut a sturdy 1.5–2 cm thick (thin slices crumble in the pan). Bury uses pearl barley & pork fat cubes; Stornoway uses pinhead oatmeal; Irish white pudding omits blood for oats, pork, and warming spice.',
    weightOrPackTarget: '200–300 g (7–10.5 oz) chub · 4–6 thick rounds',
    prepAndThermalRule:
      'Fry chilled slices undisturbed 2.5–3 min per side in rendered bacon fat over medium-high heat until dark-crisp outside and steaming hot through (75 °C / 167 °F core for 30s).',
    avoidLabel: 'Avoid pre-sliced paper-thin supermarket discs (<8 mm) that turn leathery, or overly soft Spanish morcilla de arroz if seeking firm British oat bite.',
    counterScript:
      'Could I get a whole chub or four thick 1.5 to 2 cm slices of Bury or Stornoway black pudding (or Irish white pudding for an Ulster fry), please? Firm oat or pearl-barley texture that holds a slice in the frying pan.',
    relatedRecipeSlugs: ['proper-pan-fried-black-pudding', 'black-pudding-and-fried-egg-stack', 'black-pudding-eggs-benedict', 'black-pudding-with-caramelised-apple'],
  },
  {
    key: 'scottish-lorne-square-sausage',
    kind: 'Scottish Butcher Spec',
    ukName: 'Scottish Lorne (Square) Sausage',
    specCode: 'Casing-Free Minced Beef + Pork Loaf · Rusk · Ground Coriander & Nutmeg',
    counterRequestTitle: 'Scottish Square Slice / Lorne Sausage (1.5 cm Slices)',
    criticalSpec:
      'Casing-free seasoned block of minced beef and pork (typically 60/40 or beef-led) bound with rusk, ground coriander, white pepper, and nutmeg, pressed into a rectangular tin, chilled firm, and sliced 1.5 cm thick.',
    weightOrPackTarget: '360–450 g (12–16 oz) · 4–6 square slices',
    prepAndThermalRule:
      'Fry cold slices over medium heat 3.5–4 min per side until crusted mahogany; confirm core reaches UK FSA 75 °C (167 °F) for 30s or 70 °C (158 °F) for 2 min with clear juices.',
    avoidLabel: 'Avoid flat American burger patties (lacks rusk tenderness and coriander-nutmeg spicing) or unchilled slices that tear on the spatula.',
    counterScript:
      'Do you carry Scottish Lorne (square) sausage sliced 1.5 cm thick? If abroad, I need 60/40 minced beef and pork shoulder with fine rusk or dried breadcrumbs, ground coriander, and nutmeg to press into a loaf tin.',
    relatedRecipeSlugs: ['sage-and-onion-breakfast-sausages', 'sausage-sandwich-with-brown-sauce', 'proper-cafe-fry-up'],
  },
  {
    key: 'tattie-scones-and-ulster-farls',
    kind: 'Bakery & Griddle Spec',
    ukName: 'Tattie Scones, Ulster Soda Farls & Potato Farls',
    specCode: 'Floury Mash + Butter + Plain Flour · Dry Griddle-Baked Quarters',
    counterRequestTitle: 'Scottish Tattie Scones & Northern Irish Soda / Potato Farls',
    criticalSpec:
      'Farls (from Scots/Irish fardel, a quarter circle) are griddle-baked flatbreads: Soda Farls use buttermilk + bicarbonate of soda; Tattie Scones / Potato Farls use floury mashed potato, salted butter, and flour rolled 5 mm thin.',
    weightOrPackTarget: '4–6 farls or scones (250–360 g / 9–12 oz)',
    prepAndThermalRule:
      'Dry-griddle raw farls on medium cast iron, then flash-fry finished farls or tattie scones 90 seconds per side in bacon dripping right before plating.',
    avoidLabel: 'Avoid sweet American biscuits or dense bakery scones studded with sugar/raisins—griddle farls are savoury, flat, and lightly flour-dusted.',
    counterScript:
      'Do you stock Scottish tattie scones, Ulster soda farls, or Irish potato farls in the bakery or chilled British aisle? Plain unsweetened savoury griddle triangles for pan-frying.',
    relatedRecipeSlugs: ['traditional-fried-bread', 'homemade-crumpets', 'homemade-english-muffins', 'bubble-and-squeak-cakes'],
  },
  {
    key: 'welsh-laverbread-and-cockles',
    kind: 'Welsh Fishmonger Spec',
    ukName: 'Welsh Laverbread (Bara Lawr) & Cockles',
    specCode: 'Slow-Boiled Porphyra Seaweed Puree + Shelled Brined Cockles',
    counterRequestTitle: 'Ready-Cooked Welsh Laverbread & Shelled Cockles',
    criticalSpec:
      'Laverbread is not bread: it is Atlantic Porphyra seaweed washed and simmered 6+ hours into an umami-rich dark green puree, traditionally rolled in medium oatmeal into flat cakes and fried in bacon fat beside hot cockles.',
    weightOrPackTarget: '120–150 g tin/tub laverbread + 150 g shelled cockles',
    prepAndThermalRule:
      'Coat cold laverbread cakes in medium pinhead oatmeal and fry 2 min per side in bacon fat; toss drained cockles into hot pan for strictly 45–60 seconds so they stay plump, never rubbery.',
    avoidLabel: 'Avoid crispy dried sushi nori sheets unsoaked (wrong texture) or over-boiling cockles past 1 minute.',
    counterScript:
      'Do you have tinned or fresh Welsh laverbread (cooked Porphyra seaweed puree) and shelled cockles? (Expat fallback: rehydrated finely minced kombu/nori simmered soft with butter and rolled in Scottish medium oatmeal.)',
    relatedRecipeSlugs: ['kippers-with-lemon-parsley-butter', 'wilted-spinach-with-nutmeg', 'mushrooms-tomatoes-and-spinach-fry-up'],
  },
  {
    key: 'cornish-hogs-pudding',
    kind: 'West Country Butcher Spec',
    ukName: "Cornish Hog's Pudding",
    specCode: 'Coarse Pork + Suet + Pearl Barley/Bread + White Pepper & Mace',
    counterRequestTitle: "Cornish Butcher's Hog's Pudding Coil (2 cm Slices)",
    criticalSpec:
      "A traditional Devon & Cornwall pale white sausage made from coarse pork, suet, bread or pearl barley, white pepper, and mace. Softer than black pudding—must be sliced cold 2 cm thick.",
    weightOrPackTarget: '300 g (10.5 oz) coil or 6 thick slices',
    prepAndThermalRule:
      'Sear gently over medium-low heat 4 min undisturbed first side + 3–4 min second side so the crust locks before suet melts out; ensure centre hits UK FSA 75 °C (167 °F) for 30s.',
    avoidLabel: "Avoid high-heat pan searing (melts suet and collapses slices into loose crumb) or confusing hog's pudding with soft spreadable pâté.",
    counterScript:
      "Could I get a coil of traditional Cornish hog's pudding (coarse pork, suet, and white pepper)? If outside the West Country, firm Irish white pudding is the closest substitute.",
    relatedRecipeSlugs: ['cornish-hogs-pudding-breakfast', 'proper-pan-fried-black-pudding'],
  },
  {
    key: 'british-beans-and-brown-sauce',
    kind: 'British Grocer Spec',
    ukName: 'British Baked Beans & Tamarind Brown Sauce',
    specCode: 'Haricot Beans in Savoury Tomato Sauce + Malt-Vinegar Tamarind Sauce',
    counterRequestTitle: 'UK-Export British Baked Beans (Teal Tin) & HP-Style Brown Sauce',
    criticalSpec:
      'British breakfast beans are small haricot beans in a savoury, lightly tangy tomato purée—radically less sweet than American molasses-and-pork Boston baked beans. Brown sauce pairs dates, tamarind, and malt vinegar.',
    weightOrPackTarget: '415 g standard UK tin beans · 255 g bottle brown sauce',
    prepAndThermalRule:
      'Warm beans gently in a small saucepan 4–5 min over lowest heat with a knob of butter and black pepper—never hard-boil, which splits bean skins and turns the tomato sauce pasty.',
    avoidLabel: 'Avoid American brown-sugar / molasses / smoky barbecue baked beans (syrupy sweet clash against eggs and bacon) or steak sauce instead of fruity malt-vinegar brown sauce.',
    counterScript:
      'Where is the British / International grocery section for UK Heinz or Branston Baked Beans in tomato sauce (teal tin, not US brown-sugar pork & beans) and malt-vinegar brown sauce?',
    relatedRecipeSlugs: ['homemade-british-style-baked-beans', 'quick-stovetop-breakfast-beans', 'homemade-brown-breakfast-sauce', 'classic-beans-on-toast'],
  },
];

export const BUTCHER_SPEC_BY_KEY = new Map(BUTCHER_AND_MARKET_SPECS.map((s) => [s.key, s]));

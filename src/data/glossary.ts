// Canonical 54-Term British & Irish Isles Breakfast & Charcuterie Glossary (Fryup.UK v2.2.0-gm).
// Powers /glossary/, /glossary.md, DefinedTermSet JSON-LD, and WebMCP Tool #8 (define_british_breakfast_term).

export const GLOSSARY_CATEGORIES = [
  { id: 'techniques', label: 'Pan Physics & Timing' },
  { id: 'meats-and-puddings', label: 'Sausages, Bacon & Puddings' },
  { id: 'breads-and-sides', label: 'Breads, Potatoes & Condiments' },
  { id: 'caff-culture-and-safety', label: 'Caff Culture, Brews & UK FSA' },
];

export const GLOSSARY_TERMS = [
  // 1. Pan Physics & Timing (14)
  {
    slug: 'cold-pan-start',
    termEn: 'Cold-Pan Start',
    termLocal: 'Cold-Skillet Rendering',
    category: 'techniques',
    pronunciationEn: '[kohld pan start]',
    definition:
      'Laying thick pork sausages or dry-cured back bacon into an unheated cast-iron skillet before turning on medium-low heat. Gradual thermal rise melts intramuscular pork fat cleanly before casings tighten or lean bacon loin seizes dry.',
    expatTakeaway: 'Never drop thick natural-casing sausages onto smoking-hot metal—burst skins dump moisture and scorch outside before the core reaches UK FSA 75 °C.',
    relatedRecipeSlugs: ['classic-full-english-breakfast', 'pan-fried-british-back-bacon', 'cumberland-sausage-fry-up'],
  },
  {
    slug: 'fat-economy',
    termEn: 'The Fat Economy',
    termLocal: 'Sequential Dripping Reuse',
    category: 'techniques',
    pronunciationEn: '[thuh fat ih-KON-uh-mee]',
    definition:
      'The classical British caff rule of cooking fry-up components sequentially in one large pan so rendered sausage and back-bacon fat fries black pudding, mushrooms, fried bread, and finally crispy-edged eggs with layered savoury depth.',
    expatTakeaway: 'Wipe burnt herb specs between batches with folded kitchen paper without washing out the clear amber bacon dripping.',
    relatedRecipeSlugs: ['classic-full-english-breakfast', 'one-pan-cast-iron-fry-up', 'traditional-fried-bread'],
  },
  {
    slug: 'reverse-clock-timing',
    termEn: 'Reverse-Clock Timing (T-Minus)',
    termLocal: 'Synchronised Breakfast Staging',
    category: 'techniques',
    pronunciationEn: '[rih-VURS klok TY-ming]',
    definition:
      'Working backwards from T-0 table service so every fry-up component lands hot simultaneously: thick sausages at T-18 to T-25, hash browns at T-14, bacon at T-10, mushrooms and black pudding at T-8, beans at T-5, toast at T-3, and eggs at T-2.',
    expatTakeaway: 'Eggs have the narrowest 90-second window and always cook dead last while sausages rest gently in an 80 °C warming oven.',
    relatedRecipeSlugs: ['classic-full-english-breakfast', 'sunday-full-english-for-two', 'big-batch-full-english-for-six'],
  },
  {
    slug: 'warming-oven-hold',
    termEn: 'Warming Oven Hold (80–100 °C)',
    termLocal: 'Low-Oven Plate & Sausage Hold',
    category: 'techniques',
    pronunciationEn: '[WOR-ming UV-un hohld]',
    definition:
      'Holding dinner plates and completed sausages, black pudding, and hash browns in an 80–100 °C (175–210 °F) oven for 5–10 minutes while frying eggs and bread. Pre-warmed stoneware prevents rendered pork fat from congealing on contact.',
    expatTakeaway: 'Never hold eggs or buttered toast in a warming oven; keep the oven door cracked slightly if holding crisp fried bread.',
    relatedRecipeSlugs: ['classic-full-english-breakfast', 'big-batch-full-english-for-six', 'oven-tray-full-english-breakfast'],
  },
  {
    slug: 'undisturbed-mushroom-sear',
    termEn: 'Undisturbed Mushroom Sear',
    termLocal: 'Cut-Side-Down Dry Browning',
    category: 'techniques',
    pronunciationEn: '[un-dis-TURBD MUSH-room seer]',
    definition:
      'Placing halved chestnut or field mushrooms cut-side down in a single uncrowded layer without salt or stirring for 4 full minutes. Constant tossing draws out water prematurely and steams fungi limp and grey.',
    expatTakeaway: 'Season mushrooms with sea salt and thyme strictly after their cut faces develop a deep walnut-brown Maillard crust.',
    relatedRecipeSlugs: ['buttered-button-mushrooms', 'garlic-thyme-field-mushrooms', 'grilled-portobello-breakfast-mushrooms'],
  },
  {
    slug: 'cut-side-down-tomato-sear',
    termEn: 'Cut-Side-Down Tomato Sear',
    termLocal: 'Anti-Watery Plate Technique',
    category: 'techniques',
    pronunciationEn: '[kut syd down tuh-MAH-toh seer]',
    definition:
      'Searing halved plum or vine tomatoes flesh-side down first in hot cast iron (or caramelising under a high grill) to drive off loose surface water and blister the cut pulp before turning skin-side down.',
    expatTakeaway: 'Prevents watery red tomato juice from flooding crisp fried bread and diluting baked beans on the breakfast plate.',
    relatedRecipeSlugs: ['grilled-breakfast-tomatoes', 'pan-fried-breakfast-tomatoes', 'slow-roasted-tomatoes'],
  },
  {
    slug: 'butter-basting',
    termEn: 'Butter-Basting (Arrosé)',
    termLocal: 'Spoon-Basted Fried Egg',
    category: 'techniques',
    pronunciationEn: '[BUT-uh BAY-sting]',
    definition:
      'Tilting a pan of foaming salted butter or clear bacon fat and spooning hot fat continuously over an egg white until completely opaque while leaving the yolk glossy, liquid, and free of a tough brown underside.',
    expatTakeaway: 'Delivers spotless set whites without flipping the egg or covering with a steaming lid that turns yolks chalky pale.',
    relatedRecipeSlugs: ['butter-basted-fried-eggs', 'cornish-hogs-pudding-breakfast'],
  },
  {
    slug: 'lacy-crisp-edge',
    termEn: 'Lacy-Crisp Egg Edge',
    termLocal: 'Caff-Style Skillet Skirt',
    category: 'techniques',
    pronunciationEn: '[LAY-see krisp ej]',
    definition:
      'Cracking a fresh egg into a shimmering pool of hot rendered bacon fat at 175 °C (347 °F) so the thin outer albumen blisters instantly into a delicate, golden, shatter-crisp skirt around a tender centre and runny yolk.',
    expatTakeaway: 'Crack eggs into a small ramekin first so they glide into the deepest corner of hot bacon fat cleanly without breaking yolks.',
    relatedRecipeSlugs: ['crispy-edged-fried-eggs', 'fried-eggs-with-black-pudding-crumb', 'proper-cafe-fry-up'],
  },
  {
    slug: 'wringing-grated-potato',
    termEn: 'Wringing Grated Potato Bone-Dry',
    termLocal: 'Tea-Towel Starch Extraction',
    category: 'techniques',
    pronunciationEn: '[RING-ing GRAY-tid puh-TAY-toh]',
    definition:
      'Twisting coarsely grated floury Maris Piper or Russet potatoes inside a clean cotton tea towel until every drop of excess water drains off, letting the sediment starch settle back in for crisp, cohesive hash browns and rosti.',
    expatTakeaway: 'Wet grated potato steams grey and soggy in oil; dry shreds fry crisp golden-brown within 5 minutes per side.',
    relatedRecipeSlugs: ['homemade-hash-browns', 'air-fryer-hash-browns-from-scratch', 'breakfast-potato-rosti'],
  },
  {
    slug: 'no-prick-sausage-rule',
    termEn: 'The No-Prick Sausage Rule',
    termLocal: 'Intact Natural Casing Law',
    category: 'techniques',
    pronunciationEn: '[noh prik SOS-ij rool]',
    definition:
      'The strict butcher rule forbidding fork-pricking natural hog-casing sausages in the pan. Puncturing the skin drains savoury melted pork fat and rusk-held moisture, yielding a dry, shrivelled link.',
    expatTakeaway: 'Use slow cold-pan heat instead of pricking to keep skins intact and verify doneness cleanly with a single probe reading at the end.',
    relatedRecipeSlugs: ['cumberland-sausage-fry-up', 'lincolnshire-sausage-fry-up', 'homemade-cumberland-sausage-ring'],
  },
  {
    slug: 'fan-oven-conversion',
    termEn: 'UK Fan Oven Conversion',
    termLocal: 'Convection Offset (-20 °C)',
    category: 'techniques',
    pronunciationEn: '[fan UV-un kun-VUR-zhun]',
    definition:
      'British recipes distinguish conventional oven temperatures from Fan (convection) settings by subtracting 20 °C (e.g., 200 °C conventional = 180 °C Fan = Gas Mark 6 = 400 °F US conventional / 356 °F US convection).',
    expatTakeaway: 'US home cooks using non-convection ovens follow the higher conventional °C/°F figure; UK fan ovens use the lower Fan °C number.',
    relatedRecipeSlugs: ['oven-tray-full-english-breakfast', 'oven-baked-british-back-bacon', 'big-batch-full-english-for-six'],
  },
  {
    slug: 'shallow-simmer-beans',
    termEn: 'Gentle Bare-Simmer Beans',
    termLocal: 'Low-Pot Tomato Glaze',
    category: 'techniques',
    pronunciationEn: '[SHAL-oh SIM-uh beenz]',
    definition:
      'Warming British haricot baked beans slowly over the lowest hob setting for 4–6 minutes with a knob of salted butter and cracked black pepper until the tomato sauce thickens glossy without splitting bean skins.',
    expatTakeaway: 'Boiling beans rapidly turns them mushy and watery; slow reduction lets them stand proud beside bacon without needing a ramekin.',
    relatedRecipeSlugs: ['homemade-british-style-baked-beans', 'quick-stovetop-breakfast-beans', 'smoky-bacon-baked-beans'],
  },
  {
    slug: 'plate-barrier-architecture',
    termEn: 'Sausage Breakwater (Bean Dam)',
    termLocal: 'Caff Plate Geometry',
    category: 'techniques',
    pronunciationEn: '[SOS-ij BRAYK-waw-tuh]',
    definition:
      'The classic British plating geometry using thick pork sausages laid end-to-end as a physical barrier corralling warm tomato baked beans away from crisp fried bread, hash browns, and runny egg whites.',
    expatTakeaway: 'Preserves textural contrast across the entire meal without resorting to awkward ceramic ramekins.',
    relatedRecipeSlugs: ['classic-full-english-breakfast', 'builders-breakfast', 'proper-cafe-fry-up'],
  },
  {
    slug: 'air-fryer-staging',
    termEn: 'Staged Air-Fryer Loading',
    termLocal: 'Single-Basket Offset Cooking',
    category: 'techniques',
    pronunciationEn: '[air FRY-uh STAY-jing]',
    definition:
      'Loading thick sausages and raw hash browns into a 190 °C (375 °F) air fryer first for 8 minutes before introducing faster-cooking back bacon, black pudding, and tomato halves so every item finishes crisp together.',
    expatTakeaway: 'Delivers splatter-free weekday fry-ups while hitting full UK FSA 75 °C core pork temperatures.',
    relatedRecipeSlugs: ['air-fryer-full-english-breakfast', 'air-fryer-hash-browns-from-scratch'],
  },

  // 2. Sausages, Bacon & Puddings (14)
  {
    slug: 'dry-cured-back-bacon',
    termEn: 'Dry-Cured Back Bacon',
    termLocal: 'British Rashers',
    category: 'meats-and-puddings',
    pronunciationEn: '[dry kyoord bak BAY-kun]',
    definition:
      'Traditional British breakfast cut taken across both the lean pork loin eye and a short ribbon of streaky belly fat, hand-rubbed with dry salt cure and air-matured so it sears crisp with zero white water foam.',
    expatTakeaway: 'In North America, ask Irish/British specialty shops for Irish rashers or dry-cured loin back bacon—never sweet maple streaky.',
    relatedRecipeSlugs: ['pan-fried-british-back-bacon', 'oven-baked-british-back-bacon', 'bacon-butty-with-brown-sauce'],
  },
  {
    slug: 'cumberland-sausage',
    termEn: 'Cumberland Sausage (PGI)',
    termLocal: 'Cumbrian Pepper Coil',
    category: 'meats-and-puddings',
    pronunciationEn: '[KUM-buh-lund SOS-ij]',
    definition:
      'A coarse-chopped Cumbrian pork sausage (minimum 80% pork under PGI rules) seasoned boldly with cracked black and white pepper, mace, and nutmeg, traditionally sold in an unlinked continuous spiral coil.',
    expatTakeaway: 'Grill or cold-pan sear a continuous spiral pinned with two steel skewers so the coil flips cleanly in one piece.',
    relatedRecipeSlugs: ['cumberland-sausage-fry-up', 'homemade-cumberland-sausage-ring'],
  },
  {
    slug: 'lincolnshire-sausage',
    termEn: 'Lincolnshire Sausage',
    termLocal: 'Herb-Sage Pork Link',
    category: 'meats-and-puddings',
    pronunciationEn: '[LINK-un-shuh SOS-ij]',
    definition:
      'A coarse-cut eastern-English pork sausage defined by a dominant aromatic perfume of rubbed garden sage, light white pepper, and traditional biscuit rusk binder rather than the heavy black pepper of Cumberland links.',
    expatTakeaway: 'Sage-forward Lincolnshire sausages pair cleanly with sharp tomato chutney and buttered field mushrooms.',
    relatedRecipeSlugs: ['lincolnshire-sausage-fry-up', 'homemade-lincolnshire-sausages', 'sage-and-onion-breakfast-sausages'],
  },
  {
    slug: 'bury-black-pudding',
    termEn: 'Bury Black Pudding',
    termLocal: 'Lancashire Blood & Barley Pudding',
    category: 'meats-and-puddings',
    pronunciationEn: '[BEH-ree blak PUD-ing]',
    definition:
      'Iconic Lancashire black pudding crafted from pork blood, diced back fat, pearl barley, oatmeal, onion, and pennyroyal/pepper—already poached during manufacture and finished in thick 1.5–2 cm fried slices.',
    expatTakeaway: 'Slice cold and sear undisturbed 3 minutes per side in bacon fat for a dark crisp crust and creamy spiced centre.',
    relatedRecipeSlugs: ['proper-pan-fried-black-pudding', 'black-pudding-and-fried-egg-stack', 'black-pudding-eggs-benedict'],
  },
  {
    slug: 'stornoway-black-pudding',
    termEn: 'Stornoway Black Pudding (PGI)',
    termLocal: 'Hebridean Pinhead-Oat Pudding',
    category: 'meats-and-puddings',
    pronunciationEn: '[STOR-nuh-way blak PUD-ing]',
    definition:
      'Protected Geographical Indication black pudding from the Isle of Lewis in Scotland’s Outer Hebrides, prized for fine-textured Scottish pinhead oatmeal, beef suet, and balanced warming pepper with less visible fat chunking than Bury.',
    expatTakeaway: 'Anchor component of a Full Scottish breakfast alongside Lorne square sausage and tattie scones.',
    relatedRecipeSlugs: ['proper-pan-fried-black-pudding', 'black-pudding-with-caramelised-apple'],
  },
  {
    slug: 'irish-white-pudding',
    termEn: 'Irish White Pudding',
    termLocal: 'Oatmeal & Pork Breakfast Pudding',
    category: 'meats-and-puddings',
    pronunciationEn: '[EYE-rish wyt PUD-ing]',
    definition:
      'Traditional Irish and Scottish pork, suet, oatmeal, barley, and spice sausage identical in format to black pudding but made completely without blood, delivering a sweet-savoury nutty oat crunch.',
    expatTakeaway: 'Standard alongside black pudding on an Ulster Fry or Full Irish, and the closest expat stand-in for Cornish hog’s pudding.',
    relatedRecipeSlugs: ['cornish-hogs-pudding-breakfast', 'proper-pan-fried-black-pudding'],
  },
  {
    slug: 'cornish-hogs-pudding',
    termEn: 'Cornish Hog’s Pudding',
    termLocal: 'West Country Spiced Pork & Suet Coil',
    category: 'meats-and-puddings',
    pronunciationEn: '[KOR-nish hogz PUD-ing]',
    definition:
      'A coarse, pale Devon and Cornwall breakfast sausage built from pork, suet, bread or pearl barley, mace, and assertive white pepper. Softer than black pudding, demanding a gentle medium-low sear.',
    expatTakeaway: 'Always slice fridge-cold at 2 cm thickness so suet does not render out and collapse the slice in the frying pan.',
    relatedRecipeSlugs: ['cornish-hogs-pudding-breakfast'],
  },
  {
    slug: 'lorne-square-sausage',
    termEn: 'Lorne (Square) Sausage',
    termLocal: 'Scottish Slice',
    category: 'meats-and-puddings',
    pronunciationEn: '[lorn skwair SOS-ij]',
    definition:
      'Scotland’s beloved casing-free square breakfast sausage formed from seasoned minced beef and pork bound with fine rusk, ground coriander, and nutmeg, chilled in a rectangular mould and pan-fried in 1.5 cm slices.',
    expatTakeaway: 'Fits cleanly inside a morning roll (roll and square) or beside tattie scones on a Full Scottish plate.',
    relatedRecipeSlugs: ['sage-and-onion-breakfast-sausages', 'sausage-sandwich-with-brown-sauce'],
  },
  {
    slug: 'butchers-rusk',
    termEn: 'Butcher’s Pinhead Rusk',
    termLocal: 'Sausage Moisture Binder',
    category: 'meats-and-puddings',
    pronunciationEn: '[BUCH-uz PIN-hed rusk]',
    definition:
      'Dry, unleavened baked wheat crumb unique to British sausage making. Rusk absorbs rendered fat and cold water inside the casing, delivering the hallmark succulent, light, non-rubbery snap of English sausages.',
    expatTakeaway: 'If unavailable abroad, blitz bone-dry oven-toasted unsweetened white breadcrumbs fine and hydrate 1:1 with iced water.',
    relatedRecipeSlugs: ['homemade-cumberland-sausage-ring', 'homemade-lincolnshire-sausages', 'sage-and-onion-breakfast-sausages'],
  },
  {
    slug: 'gammon-steak',
    termEn: 'Gammon Steak',
    termLocal: 'Cured Pork Hind-Leg Cut',
    category: 'meats-and-puddings',
    pronunciationEn: '[GAM-un stayk]',
    definition:
      'Thick-cut cured hind-leg pork steak sold raw for grilling or pan-searing until caramelised outside and juicy inside, classically crowned with fried British Lion eggs on hearty country breakfast plates.',
    expatTakeaway: 'Snip the outer fat rind every 3 cm before searing so the steak stays completely flat against hot cast iron.',
    relatedRecipeSlugs: ['gammon-steak-with-fried-eggs'],
  },
  {
    slug: 'oak-smoked-kippers',
    termEn: 'Oak-Smoked Kippers',
    termLocal: 'Split Cold-Smoked Herring',
    category: 'meats-and-puddings',
    pronunciationEn: '[ohk smohkt KIP-uz]',
    definition:
      'Whole butterflied herring salted and cold-smoked over oak shavings (traditionally in Craster, Arbroath, or the Isle of Man), gently poached in a jug of boiling water or grilled under buttered lemon-parsley.',
    expatTakeaway: 'Choose undyed naturally smoked kippers over bright orange-dyed fillets for clean oak aroma.',
    relatedRecipeSlugs: ['kippers-with-lemon-parsley-butter'],
  },
  {
    slug: 'devilled-kidneys',
    termEn: 'Devilled Kidneys',
    termLocal: 'Edwardian Savoury Breakfast Offal',
    category: 'meats-and-puddings',
    pronunciationEn: '[DEV-uld KID-neez]',
    definition:
      'Trimmed lamb’s kidneys flashed quickly in foaming butter and finished in a piquant glaze of cayenne, English mustard, Worcestershire sauce, and mushroom ketchup spooned over crisp buttered toast.',
    expatTakeaway: 'Cook strictly 2–3 minutes hot and fast; overcooking turns tender lamb’s kidneys rubbery immediately.',
    relatedRecipeSlugs: ['devilled-kidneys-on-toast'],
  },
  {
    slug: 'breakfast-scotch-egg',
    termEn: 'Breakfast Scotch Egg',
    termLocal: 'Sausage-Wrapped Soft-Yolk Egg',
    category: 'meats-and-puddings',
    pronunciationEn: '[BREK-fust skoch eg]',
    definition:
      'A 6-minute soft-boiled egg wrapped evenly in seasoned Cumberland or sage sausage meat, breaded in golden crumbs, and fried until the pork shell hits 75 °C (167 °F) while the centre yolk remains jammy.',
    expatTakeaway: 'Ice-bath the soft-boiled egg completely cold before wrapping so residual heat does not overcook the yolk during frying.',
    relatedRecipeSlugs: ['breakfast-scotch-eggs'],
  },
  {
    slug: 'laverbread',
    termEn: 'Welsh Laverbread (Bara Lawr)',
    termLocal: 'Cooked Atlantic Seaweed Puree',
    category: 'meats-and-puddings',
    pronunciationEn: '[LAH-vuh-bred]',
    definition:
      'South Wales coastal delicacy made by slow-boiling Atlantic Porphyra seaweed into a velvety, mineral-rich dark paste, shaped with Scottish medium oatmeal into cakes and fried crisp in bacon fat beside hot cockles.',
    expatTakeaway: 'Pairs deeply with smoky cured back bacon and bright lemon squeeze on a traditional Full Welsh breakfast.',
    relatedRecipeSlugs: ['kippers-with-lemon-parsley-butter', 'wilted-spinach-with-nutmeg'],
  },

  // 3. Breads, Potatoes & Condiments (14)
  {
    slug: 'fried-bread',
    termEn: 'Traditional Fried Bread',
    termLocal: 'Dripping-Crisped Farmhouse Slice',
    category: 'breads-and-sides',
    pronunciationEn: '[fryd bred]',
    definition:
      'Day-old thick-sliced white bloomer or farmhouse tin loaf fried 2 minutes per side in clear, hot rendered bacon fat until shattering crisp outside yet barely tender at the centre—never limp or oil-logged.',
    expatTakeaway: 'Slightly stale 24-hour white bread absorbs half as much fat as soft fresh supermarket sandwich slices.',
    relatedRecipeSlugs: ['traditional-fried-bread', 'classic-full-english-breakfast'],
  },
  {
    slug: 'ulster-soda-farl',
    termEn: 'Ulster Soda Farl',
    termLocal: 'Buttermilk Griddle Quarter Bread',
    category: 'breads-and-sides',
    pronunciationEn: '[UL-stuh SOH-duh farl]',
    definition:
      'Northern Ireland’s yeast-free griddle bread leavened with buttermilk and bicarbonate of soda, cut into four quarters (farls), baked on dry cast iron, split, and fried golden in bacon dripping on an Ulster Fry.',
    expatTakeaway: 'From Scots/Irish fardel (a fourth part); split warm so the floury interior drinks up melted butter and runny egg yolk.',
    relatedRecipeSlugs: ['traditional-fried-bread', 'homemade-english-muffins'],
  },
  {
    slug: 'tattie-scone-and-potato-farl',
    termEn: 'Tattie Scone & Potato Farl',
    termLocal: 'Griddled Mashed-Potato Flatbread',
    category: 'breads-and-sides',
    pronunciationEn: '[TAT-ee skohn / puh-TAY-toh farl]',
    definition:
      'Soft savoury potato flatbread made by kneading warm riced floury potatoes with salted butter and plain flour, rolling 5 mm thin, pricking with a fork, dry-griddling, and flash-crisping in bacon fat.',
    expatTakeaway: 'Called tattie scones across Scotland and potato farls or fadge across Northern Ireland—both perform identically on the fry-up plate.',
    relatedRecipeSlugs: ['bubble-and-squeak-cakes', 'homemade-hash-browns'],
  },
  {
    slug: 'crumpets',
    termEn: 'British Griddle Crumpets',
    termLocal: 'Yeast-Risen Butter Wells',
    category: 'breads-and-sides',
    pronunciationEn: '[KRUM-pits]',
    definition:
      'Thick, chewy griddle-cooked yeast-and-bicarbonate batters poured into greased 9 cm metal rings so rising CO2 bubbles burst through the top face, forming signature vertical tunnels engineered to trap melted salted butter.',
    expatTakeaway: 'Cook strictly on one side until the top sets matte and cratered, then kiss the pale top briefly under the grill or toaster.',
    relatedRecipeSlugs: ['homemade-crumpets'],
  },
  {
    slug: 'english-muffin',
    termEn: 'Griddle English Muffin',
    termLocal: 'Fork-Split Yeast Round',
    category: 'breads-and-sides',
    pronunciationEn: '[ING-glish MUF-in]',
    definition:
      'A tender yeast-leavened dough round dusted in fine semolina, cooked gently on a dry cast-iron griddle rather than oven-baked, and split around its equator with a fork to preserve craggy nooks for butter and hollandaise.',
    expatTakeaway: 'Never slice an English muffin flat with a bread knife—fork-splitting doubles the crispy toasted surface area.',
    relatedRecipeSlugs: ['homemade-english-muffins', 'black-pudding-eggs-benedict', 'bubble-and-squeak-eggs-benedict'],
  },
  {
    slug: 'bubble-and-squeak',
    termEn: 'Bubble and Squeak',
    termLocal: 'Pan-Crusted Roast Leftover Cake',
    category: 'breads-and-sides',
    pronunciationEn: '[BUB-ul und skweek]',
    definition:
      'Traditional British Monday breakfast turning cold leftover Sunday-roast mash and squeezed-dry cabbage or Brussels sprouts into a crisp, golden-crusted skillet cake or palm-sized patties, named for the sound it makes frying.',
    expatTakeaway: 'Strict UK FSA leftover rule: refrigerate mash/cabbage <=2 days from cooking, heat steaming hot to 75 °C for 30s, and reheat once only.',
    relatedRecipeSlugs: ['bubble-and-squeak', 'bubble-and-squeak-cakes', 'bubble-and-squeak-with-fried-eggs', 'bubble-and-squeak-eggs-benedict'],
  },
  {
    slug: 'breakfast-bap-and-butty',
    termEn: 'Bacon Butty & Breakfast Bap',
    termLocal: 'British Soft-Roll Sandwich',
    category: 'breads-and-sides',
    pronunciationEn: '[BAY-kun BUT-ee / bap]',
    definition:
      'A thick-sliced buttered white bloomer sandwich (butty/sarnie) or soft floury morning roll (bap/cob/barm) stacked generously with dry-cured back bacon, butcher sausages, or a runny fried egg and brown sauce.',
    expatTakeaway: 'Butter both faces right to the crust to waterproof the bread against warm brown sauce and burst egg yolk.',
    relatedRecipeSlugs: ['bacon-butty-with-brown-sauce', 'sausage-sandwich-with-brown-sauce', 'bacon-sausage-and-egg-breakfast-bap', 'fried-egg-sandwich'],
  },
  {
    slug: 'brown-sauce',
    termEn: 'British Brown Sauce',
    termLocal: 'Tamarind, Date & Malt-Vinegar Condiment',
    category: 'breads-and-sides',
    pronunciationEn: '[brown saws]',
    definition:
      'Britain’s sharp, spiced dark condiment simmered from malt vinegar, dates, tamarind, tomatoes, molasses, cayenne, and warm baking spices—engineered specifically to cut fatty pork sausages, back bacon, and black pudding.',
    expatTakeaway: 'The tangy fruit-vinegar bite balances rich breakfast meats far more cleanly than sweet American barbecue sauce.',
    relatedRecipeSlugs: ['homemade-brown-breakfast-sauce', 'bacon-butty-with-brown-sauce', 'sausage-sandwich-with-brown-sauce'],
  },
  {
    slug: 'mushroom-ketchup',
    termEn: 'Traditional Mushroom Ketchup',
    termLocal: '18th-Century British Umami Essence',
    category: 'breads-and-sides',
    pronunciationEn: '[MUSH-room KECH-up]',
    definition:
      'A dark, thin, intensely savoury British condiment predating tomato ketchup by a century, brewed by salting crushed chestnut mushrooms overnight and simmering the extracted liquor with cider vinegar, shallots, mace, and cloves.',
    expatTakeaway: 'Dash half a teaspoon over pan-fried mushrooms, devilled kidneys, or baked beans for deep roast umami.',
    relatedRecipeSlugs: ['traditional-mushroom-ketchup', 'garlic-thyme-field-mushrooms', 'devilled-kidneys-on-toast'],
  },
  {
    slug: 'british-baked-beans',
    termEn: 'British Baked Beans (FDC 2707390)',
    termLocal: 'Haricot Beans in Savoury Tomato Sauce',
    category: 'breads-and-sides',
    pronunciationEn: '[BRIT-ish baykt beenz]',
    definition:
      'Small tender haricot (navy) beans simmered in a smooth, lightly tangy savoury tomato purée (USDA FDC 2707390: 105 kcal, 4.52 g protein per 100 g), sharply distinct from sweet molasses-heavy North American baked beans.',
    expatTakeaway: 'Always look for the UK-import teal tin abroad, or cook our 35-minute Homemade British-Style Baked Beans.',
    relatedRecipeSlugs: ['homemade-british-style-baked-beans', 'quick-stovetop-breakfast-beans', 'classic-beans-on-toast', 'cheesy-beans-on-toast'],
  },
  {
    slug: 'hash-browns',
    termEn: 'British Breakfast Hash Browns',
    termLocal: 'Crisp Grated-Potato Patties',
    category: 'breads-and-sides',
    pronunciationEn: '[hash brownz]',
    definition:
      'Triangular or oval patties of coarsely grated floury potato wrung bone-dry, lightly seasoned with onion and black pepper, and pan-fried or air-fried until rigid and audibly crisp outside with a fluffy interior.',
    expatTakeaway: 'Adopted enthusiastically onto modern UK caff plates since the 1980s alongside traditional fried bread and bubble-and-squeak.',
    relatedRecipeSlugs: ['homemade-hash-browns', 'air-fryer-hash-browns-from-scratch', 'breakfast-potato-rosti'],
  },
  {
    slug: 'cafe-fried-onions',
    termEn: 'Caff-Style Fried Onions',
    termLocal: 'Soft Caramelised Butty Onions',
    category: 'breads-and-sides',
    pronunciationEn: '[kaf styl fryd UN-yunz]',
    definition:
      'Thinly sliced brown onions sweated slowly in a flat pan with bacon dripping, a splash of malt vinegar, and a pinch of salt until jammy and deeply bronzed without burning crisp.',
    expatTakeaway: 'The classic upgrade tucked inside sausage baps, hog’s pudding rolls, and builder’s breakfasts.',
    relatedRecipeSlugs: ['cafe-style-fried-onions', 'sausage-sandwich-with-brown-sauce'],
  },
  {
    slug: 'spiced-breakfast-chutney',
    termEn: 'Spiced Breakfast Chutney',
    termLocal: 'Tomato, Apple & Cider Relish',
    category: 'breads-and-sides',
    pronunciationEn: '[spyst BREK-fust CHUT-nee]',
    definition:
      'A chunky, sharp-sweet British table preserve reduced from ripe plum tomatoes, Bramley apple, shallots, cider vinegar, and mustard seed—providing bright acid lift beside rich pork puddings and egg stacks.',
    expatTakeaway: 'Keeps cleanly refrigerated for weeks and transforms weekday cheese-on-toast or leftover bubble-and-squeak cakes.',
    relatedRecipeSlugs: ['spiced-breakfast-chutney', 'black-pudding-with-caramelised-apple', 'bubble-and-squeak-cakes'],
  },
  {
    slug: 'beans-on-toast',
    termEn: 'Beans on Toast',
    termLocal: 'British Kitchen Staple',
    category: 'breads-and-sides',
    pronunciationEn: '[beenz on tohst]',
    definition:
      'Thick toasted farmhouse white or granary bread buttered edge-to-edge and topped with gently thickened British tomato baked beans, cracked black pepper, and optional mature Cheddar melted under the grill.',
    expatTakeaway: 'Simmer the beans 4–5 minutes with 10 g butter before pouring so the sauce clings to the toast rather than soaking it soggy.',
    relatedRecipeSlugs: ['classic-beans-on-toast', 'cheesy-beans-on-toast'],
  },

  // 4. Caff Culture, Brews & UK FSA (12)
  {
    slug: 'greasy-spoon-caff',
    termEn: 'Traditional British Caff',
    termLocal: 'Working-Class Breakfast Café',
    category: 'caff-culture-and-safety',
    pronunciationEn: '[BRIT-ish kaf]',
    definition:
      'Britain’s iconic formica-table neighbourhood breakfast café (pronounced “caff” with a short a, distinct from coffee-bar “café”), serving numbered set fry-ups, bottomless mugs of Builder’s tea, and crisp fried bread from dawn.',
    expatTakeaway: 'Set-plate caff efficiency relies on flat-top griddles, cold-pan sausage prep, and pre-warmed heavy stoneware plates.',
    relatedRecipeSlugs: ['proper-cafe-fry-up', 'builders-breakfast', 'builders-tea'],
  },
  {
    slug: 'builders-tea',
    termEn: 'Builder’s Tea',
    termLocal: 'Strong Milky Mug Brew',
    category: 'caff-culture-and-safety',
    pronunciationEn: '[BIL-duz tee]',
    definition:
      'Britain’s brisk, tannic everyday breakfast mug brewed with 1 strong Assam/Kenyan tea bag and 300 ml freshly boiled water steeped 3–4 minutes, bag gently pressed and removed, finished with 50 ml cold whole milk.',
    expatTakeaway: 'The brisk tannin astringency acts architecturally alongside the fry-up, resetting the palate between rich salty mouthfuls.',
    relatedRecipeSlugs: ['builders-tea', 'loose-leaf-english-breakfast-tea'],
  },
  {
    slug: 'uk-fsa-pork-core-temp',
    termEn: 'UK FSA 75 °C / 70 °C Pork Rule',
    termLocal: 'Food Standards Agency Thermal Safety',
    category: 'caff-culture-and-safety',
    pronunciationEn: '[yoo-kay ef-es-ay pork rool]',
    definition:
      'Official UK Food Standards Agency thermal lethal-time standard for minced pork sausages, Lorne sausage, and reheated dishes: hold the thickest centre at 75 °C (167 °F) for 30 seconds or 70 °C (158 °F) for 2 full minutes with juices running clear.',
    expatTakeaway: 'Verifying with a digital instant-read probe eliminates guesswork without slicing sausages open or drying them out.',
    relatedRecipeSlugs: ['classic-full-english-breakfast', 'cumberland-sausage-fry-up', 'air-fryer-full-english-breakfast'],
  },
  {
    slug: 'british-lion-mark-eggs',
    termEn: 'British Lion Mark Eggs',
    termLocal: 'UK Hen Egg Assurance Scheme',
    category: 'caff-culture-and-safety',
    pronunciationEn: '[BRIT-ish LY-un mark egz]',
    definition:
      'The FSA permits runny hen eggs from the British Lion or Laid in Britain schemes for most diners, including pregnant people, children and older adults. People with severe immune suppression who need a medically supervised diet should follow their medical team’s advice.',
    expatTakeaway: 'If egg assurance is uncertain, cook whites and yolks firm for vulnerable diners; pasteurised egg products can be used in suitable lightly cooked dishes. Always cook non-hen eggs thoroughly.',
    relatedRecipeSlugs: ['crispy-edged-fried-eggs', 'foolproof-poached-eggs', 'soft-scrambled-eggs'],
  },
  {
    slug: 'leftover-reheat-once-rule',
    termEn: 'FSA 2-Day & Reheat-Once Rule',
    termLocal: 'Cooked Leftover Safety Discipline',
    category: 'caff-culture-and-safety',
    pronunciationEn: '[ree-HEET wuns rool]',
    definition:
      'UK Food Standards Agency rule governing cooked leftovers such as bubble-and-squeak mash, sausages, and cooked cabbage: chill promptly within 2 hours, refrigerate at <=5 °C, use within 2 days (48 hours), reheat steaming hot to 75 °C for 30s, and reheat once only.',
    expatTakeaway: 'Never re-warm previously reheated bubble-and-squeak cakes a second time—portion only what will be eaten right away.',
    relatedRecipeSlugs: ['bubble-and-squeak', 'bubble-and-squeak-cakes', 'bubble-and-squeak-with-fried-eggs'],
  },
  {
    slug: 'usda-fdc-170457-tomato',
    termEn: 'USDA FDC 170457 (Raw Tomato)',
    termLocal: 'Verified Raw-Ingredient Nutrition Binding',
    category: 'caff-culture-and-safety',
    pronunciationEn: '[ef-dee-see 170457]',
    definition:
      'Verified USDA FoodData Central SR Legacy reference for raw ripe red tomatoes (18 kcal, 0.88 g protein, 0.20 g fat, 3.89 g carbs per 100 g), explicitly audited on Fryup.UK to prevent mismatched restaurant entries.',
    expatTakeaway: 'Fryup.UK displays raw-ingredient nutrition strictly where verified in USDA FoodData Central and leaves unverified items blank rather than estimating.',
    relatedRecipeSlugs: ['grilled-breakfast-tomatoes', 'pan-fried-breakfast-tomatoes', 'slow-roasted-tomatoes'],
  },
  {
    slug: 'builders-breakfast',
    termEn: 'Builder’s Breakfast',
    termLocal: 'Double-Portion Working Plate',
    category: 'caff-culture-and-safety',
    pronunciationEn: '[BIL-duz BREK-fust]',
    definition:
      'The largest standard set plate on a British caff menuboard—typically doubling sausages, bacon, eggs, and both fried bread and buttered toast beside baked beans and a pint-sized mug of strong tea.',
    expatTakeaway: 'Requires a 30 cm skillet plus an 80 °C warming oven so the double volume stays crisp and hot.',
    relatedRecipeSlugs: ['builders-breakfast', 'big-batch-full-english-for-six'],
  },
  {
    slug: 'full-monty',
    termEn: 'The Full Monty',
    termLocal: 'Every Traditional Component Present',
    category: 'caff-culture-and-safety',
    pronunciationEn: '[thuh ful MON-tee]',
    definition:
      'Colloquial British phrase for a completely unstinted Full English containing every core item simultaneously: sausages, back bacon, black pudding, eggs, mushrooms, tomatoes, baked beans, hash browns or bubble-and-squeak, fried bread, and tea.',
    expatTakeaway: 'Use our Multi-Item Pan & Oven Synchronizer to orchestrate all nine components seamlessly.',
    relatedRecipeSlugs: ['classic-full-english-breakfast', 'sunday-full-english-for-two'],
  },
  {
    slug: 'grill-vs-broiler',
    termEn: 'UK Grill vs. US Broiler',
    termLocal: 'Top-Element Radiant Heat',
    category: 'caff-culture-and-safety',
    pronunciationEn: '[gril vur-sus BROY-luh]',
    definition:
      'In British kitchen English, “under the grill” always refers to the overhead radiant heating element inside an oven (called a broiler in North America), whereas an outdoor charcoal or gas grate is termed a barbecue.',
    expatTakeaway: 'When a British recipe says grill tomatoes or cheesy beans for 4 minutes, US kitchens switch on the overhead oven broiler.',
    relatedRecipeSlugs: ['grilled-breakfast-tomatoes', 'grilled-portobello-breakfast-mushrooms', 'cheesy-beans-on-toast'],
  },
  {
    slug: 'fish-slice',
    termEn: 'Metal Fish Slice',
    termLocal: 'Thin Slotted Spatula',
    category: 'caff-culture-and-safety',
    pronunciationEn: '[fish slys]',
    definition:
      'British term for a thin, bevelled, slotted stainless-steel spatula indispensable in fry-up cookery for sliding cleanly under delicate lacy egg edges, crisp hash browns, and soft Cornish hog’s pudding without tearing.',
    expatTakeaway: 'Drains excess rendered dripping automatically as each component lifts from pan to warmed plate.',
    relatedRecipeSlugs: ['crispy-edged-fried-eggs', 'cornish-hogs-pudding-breakfast', 'bubble-and-squeak-cakes'],
  },
  {
    slug: 'streaky-vs-back-bacon',
    termEn: 'Streaky vs. Back Bacon',
    termLocal: 'Pork Belly vs. Loin-and-Tail Cut',
    category: 'caff-culture-and-safety',
    pronunciationEn: '[STREE-kee vur-sus bak]',
    definition:
      'Streaky bacon is sliced exclusively from the fatty pork belly (identical in anatomy to American bacon), whereas British back bacon combines the meaty pork loin eye with a short tail of streaky belly.',
    expatTakeaway: 'Streaky bacon renders more fat for frying bread; dry-cured back bacon gives meatier bite beside runny yolks.',
    relatedRecipeSlugs: ['pan-fried-british-back-bacon', 'oven-baked-british-back-bacon', 'smoky-bacon-baked-beans'],
  },
  {
    slug: 'bonfire-night-fry-up',
    termEn: 'Bonfire Night & Outdoor Flat-Top Fry-Up',
    termLocal: 'November 5th Cast-Iron Plancha Breakfast',
    category: 'caff-culture-and-safety',
    pronunciationEn: '[BON-fy-uh nyt fry-up]',
    definition:
      'Autumnal British outdoor or campfire fry-up built around smoky pork sausages, spiced onions, black pudding, and hot mugs of tea cooked over a wide seasoned flat-top griddle or heavy cast-iron camping pan.',
    expatTakeaway: 'Pre-stage ingredients in sealed cool boxes <=5 °C and carry an instant-read thermometer for safe outdoor pork cooking.',
    relatedRecipeSlugs: ['outdoor-flat-top-fry-up', 'camping-fry-up'],
  },
];

/* ==========================================================================
   HAK Plus — Prototype catalogue for the product listing page (v2.13.0, D-216)

   REAL (from hakplus.com, 24–25 Nov 2026, as already used on the homepage):
     SKUs, product photos, homepage product names, the new-arrivals list.
   DESCRIPTIVE (written from the photo; confirm with the catalogue):
     names of products the homepage did not name yet; colours (only colours
     the photo shows); sizes only where the name states them.
   PROTOTYPE ONLY — not HAK Plus data, replace before launch:
     prices (the homepage's DUMMY design-review prices, D-98), stock and
     product type, gift level, festival and purpose tags, printing techniques
     (except HK91), materials not stated in the name, grammage, sustainability
     tags, badges (homepage selection, not confirmed), units in stock
     (SAMPLE_QTY below, D-269). Brand is not supplied,
     so the Brand filter stays hidden until real data exists.

   Shape: one object per product, every attribute optional. The listing page
   builds its filters from whatever attributes the products in view carry.
   ========================================================================== */
(function () {
  'use strict';

  // One colour map for the whole site: HK.colours in main.js (D-265)
  const colours = window.HK.colours;

  const categories = [
    { slug: 'drinkware', banner: 'assets/images/banners/hero-slide-1.webp', label: 'Drinkware', text: 'Bottles, tumblers and mugs for teams, clients and events, ready for your logo.', img: 'assets/images/categories/groups/bottles.webp?v=3', fit: 'contain',
      subs: { bottles: 'Bottles', tumblers: 'Tumblers', mugs: 'Mugs' } },
    { slug: 'bags', banner: 'assets/images/banners/hero-v2-2.webp', label: 'Bags', text: 'Everyday, travel and shopping bags in cotton, jute and recycled materials.', img: 'assets/images/categories/groups/bags.webp?v=3', fit: 'contain',
      subs: { backpacks: 'Backpacks', 'laptop-sleeves': 'Laptop sleeves', 'travel-pouches': 'Travel pouches', 'cooler-bags': 'Cooler bags', 'string-bags': 'String bags', cotton: 'Cotton bags', canvas: 'Canvas bags', jute: 'Jute bags', 'non-woven': 'Non-woven bags', paper: 'Paper bags' } },
    { slug: 'gadgets', banner: 'assets/images/gifts/1400/premium-gifts.webp', label: 'Gadgets', text: 'Chargers, power banks, speakers and desk tech that recipients use every day.', img: 'assets/images/categories/groups/power-banks.webp?v=3', fit: 'contain',
      subs: { 'wireless-chargers': 'Wireless chargers', 'power-banks': 'Power banks', speakers: 'Bluetooth speakers', 'mobile-holders': 'Mobile accessories', 'computer-accessories': 'Computer accessories', 'personal-gadgets': 'Personal gadgets', 'usb-cables': 'USB cables', 'mouse-pads': 'Mouse pads', 'travel-adapters': 'Travel adapters' } },
    { slug: 'stationery', banner: 'assets/images/banners/hero-desk-set.webp', label: 'Stationery', text: 'Notebooks, pens and organisers for meetings, onboarding and conferences.', img: 'assets/images/categories/groups/notebooks.webp?v=3', fit: 'contain',
      subs: { notebooks: 'Notebooks', organisers: 'Organisers', 'metal-pens': 'Metal pens', 'plastic-pens': 'Plastic pens', 'eco-pens': 'Eco-friendly pens', pencils: 'Pencils', 'pen-boxes': 'Pen boxes', 'desk-accessories': 'Desk accessories' } },
    { slug: 'apparel', banner: 'assets/images/printing/embroidery-cap.webp', label: 'Apparel', text: 'Caps for team days, events and campaigns in your company colours.', img: 'assets/images/categories/groups/caps.webp?v=3', fit: 'contain',
      subs: { caps: 'Caps' } },
    { slug: 'lanyards', banner: 'assets/images/gifts/1400/welcome-kits.webp', label: 'Lanyards and accessories', text: 'Lanyards and badge accessories for offices, events and conferences.', img: 'assets/images/categories/groups/lanyards.webp?v=3', fit: 'contain',
      subs: { lanyards: 'Lanyards', 'reel-badges': 'Reel badges', 'id-card-holders': 'ID card holders' } },
    { slug: 'gift-sets', banner: 'assets/images/gifts/1400/elite-gifts.webp', label: 'Gift sets', text: 'Ready and custom gift sets for clients, leadership and special occasions.', img: 'assets/images/categories/hk0511-astoria-gift-set.webp', fit: 'contain',
      subs: { ready: 'Ready gift sets', custom: 'Custom gift sets' } },
    { slug: 'promotional', banner: 'assets/images/gifts/1400/promotional-giveaways.webp', label: 'Promotional products', text: 'Keychains and giveaways for campaigns, exhibitions and events.', img: 'assets/images/categories/groups/keychains.webp?v=3', fit: 'contain',
      subs: { keychains: 'Keychains', 'sun-shades': 'Sun shades', 'mouse-pads': 'Mouse pads', 'stress-balls': 'Stress balls', wristbands: 'Wristbands', badges: 'Badges' } },
    { slug: 'kids', banner: 'assets/images/gifts/1400/promotional-giveaways.webp', label: 'Kids', text: 'School outreach, family-day and CSR giveaways.', img: 'assets/images/categories/groups/kids.webp?v=3', fit: 'contain', subs: {} },
  ];
  const all = { slug: '', banner: 'assets/images/banners/hero-v2-1.webp', label: 'All products', text: 'Corporate gifts and promotional merchandise, ready for your branding.', img: 'assets/images/gifts/1400/promotional-giveaways.webp', fit: 'cover' };

  // Value labels for every filterable attribute (order here = order in the filter list)
  const labels = {
    stock: { in: 'In stock', mto: 'Made to order', quote: 'Sourced on request', out: 'Out of stock' },
    level: { elite: 'Elite', premium: 'Premium', executive: 'Executive', promotional: 'Promotional' },
    festival: { ramadan: 'Ramadan', 'new-year': 'New Year', 'national-day': 'National Day', eid: 'Eid gifting', diwali: 'Diwali', christmas: 'Christmas', 'chinese-new-year': 'Chinese New Year', 'womens-day': 'Women’s Day', 'mothers-day': 'Mother’s Day', 'year-end': 'Year-end' },
    purpose: { onboarding: 'Onboarding', events: 'Corporate events', vip: 'VIP gifting', 'client-thanks': 'Client thank-you', recognition: 'Employee recognition', 'team-building': 'Team building', exhibitions: 'Exhibitions' },
    method: { laser: 'Laser engraving', pad: 'Pad printing', screen: 'Screen printing', uv: 'UV printing', uv360: '360° UV printing', embroidery: 'Embroidery', sublimation: 'Sublimation', deboss: 'Debossing', heat: 'Heat transfer' },
    material: { steel: 'Stainless steel', 'recycled-steel': 'Recycled stainless steel', ceramic: 'Ceramic', cork: 'Cork', bamboo: 'Bamboo', jute: 'Jute', cotton: 'Cotton', canvas: 'Canvas', rpet: 'RPET', polyester: 'Polyester', pu: 'PU leather', metal: 'Metal', plastic: 'Plastic', wood: 'Wood', pvc: 'PVC', paper: 'Paper' },
    size: { '500ml': '500 ml', '750ml': '750 ml', a5: 'A5', '20mm': '20 mm', '15mm': '15 mm' },
    gsm: { 80: '80 gsm', 140: '140 gsm', 280: '280 gsm' },
    badge: { 'best-seller': 'Best seller', 'new-arrival': 'New arrival', sale: 'Sale' },
    eco: { natural: 'Natural material', recycled: 'Recycled material' },
    brand: {},
  };

  // type: simple → Add to cart · variant → choose a colour first · custom → Customise product · quote → Request a quote
  const P = (o) => o;
  const products = [
    P({ sku: 'HK91', name: 'Matte thermal bottle 500 ml', cat: 'drinkware', sub: 'bottles', img: 'hk91-atsali-bottle.webp', colours: ['black', 'navy', 'red'], material: ['steel'], size: '500ml', method: ['laser', 'pad', 'screen', 'uv360'], level: 'promotional', festival: ['national-day'], purpose: ['onboarding', 'events'], badge: 'best-seller', stock: 'in', type: 'variant', price: 32 }),
    P({ sku: 'HK0432', name: 'Recycled stainless steel bullet bottle 750 ml', cat: 'drinkware', sub: 'bottles', img: 'hk0432-cruet-bottle.webp', colours: ['black'], material: ['recycled-steel'], size: '750ml', method: ['laser', 'uv'], level: 'executive', eco: ['recycled'], purpose: ['onboarding'], stock: 'in', type: 'simple' }),
    P({ sku: 'HK467', name: 'Stainless steel sports bottle with spout lid', cat: 'drinkware', sub: 'bottles', img: 'hk467-brawny-bottles.webp', colours: ['black', 'white'], material: ['steel'], method: ['laser', 'uv'], level: 'promotional', purpose: ['events'], stock: 'in', type: 'variant' }),
    P({ sku: 'HK296', name: 'Tumbler with cork bottom', cat: 'drinkware', sub: 'tumblers', img: 'hk296-dentro-tumblers.webp', colours: ['black', 'white'], material: ['steel', 'cork'], method: ['laser', 'uv'], level: 'premium', festival: ['ramadan'], purpose: ['onboarding'], eco: ['natural'], badge: 'best-seller', stock: 'in', type: 'variant', price: 28 }),
    P({ sku: 'HK0422', name: 'Reusable coffee cup with silicone band', cat: 'drinkware', sub: 'tumblers', img: 'hk0422-chalice-tumblers.webp', colours: ['black', 'red', 'blue'], method: ['pad'], level: 'promotional', purpose: ['events'], stock: 'quote', type: 'quote' }),
    P({ sku: 'HK295', name: 'Ceramic mug with cork base', cat: 'drinkware', sub: 'mugs', img: 'hk295-fysis-mugs.webp', colours: ['navy', 'white', 'black'], material: ['ceramic', 'cork'], method: ['laser', 'uv'], level: 'executive', festival: ['ramadan'], eco: ['natural'], stock: 'in', type: 'variant' }),

    P({ sku: 'HK0449', name: 'MagSafe power bank', cat: 'gadgets', sub: 'power-banks', img: 'hk0449-cogent-power-bank.webp', colours: ['black'], material: ['plastic'], method: ['uv', 'laser'], level: 'executive', purpose: ['vip'], badge: 'best-seller', stock: 'in', type: 'simple', price: 65 }),
    P({ sku: 'HK0406', name: 'Cork wireless charger', cat: 'gadgets', sub: 'wireless-chargers', img: 'hk0406-cosmo-charger.webp', colours: ['cork'], material: ['cork'], method: ['laser'], level: 'executive', eco: ['natural'], stock: 'in', type: 'simple' }),
    P({ sku: 'HK0443', name: 'Bamboo wireless charging pad', cat: 'gadgets', sub: 'wireless-chargers', img: 'hk0443-cozy-charger.webp', colours: ['black'], material: ['bamboo'], method: ['laser'], level: 'executive', festival: ['new-year'], eco: ['natural'], stock: 'in', type: 'simple' }),
    P({ sku: 'HK0447', name: 'Wireless charging stand with speaker', cat: 'gadgets', sub: 'speakers', img: 'hk0447-eloquent-speaker.webp', colours: ['white'], method: ['uv'], level: 'premium', purpose: ['vip'], stock: 'quote', type: 'quote' }),
    P({ sku: 'HK0506', name: 'Mini Bluetooth speaker with clip', cat: 'gadgets', sub: 'speakers', img: 'hk0506-retentir-speaker.webp', alt: 'hk0506-retentir-speakers.webp', colours: ['black', 'white', 'navy'], method: ['uv', 'pad'], level: 'promotional', purpose: ['events'], stock: 'in', type: 'variant' }),
    P({ sku: 'HK538', name: 'MagSafe card holder', cat: 'gadgets', sub: 'mobile-holders', img: 'hk538-iman-card-holder.png', colours: ['black'], material: ['pu'], method: ['deboss', 'uv'], level: 'executive', badge: 'new-arrival', stock: 'in', type: 'simple', price: 35 }),
    P({ sku: 'HK540', name: 'Wireless mouse', cat: 'gadgets', sub: 'computer-accessories', img: 'hk540-nezumi-mouse.png', colours: ['black'], material: ['plastic'], method: ['pad', 'uv'], level: 'executive', badge: 'new-arrival', stock: 'in', type: 'simple', price: 42 }),
    P({ sku: 'HK542', name: 'Mini portable fan', cat: 'gadgets', sub: 'personal-gadgets', img: 'hk542-vifte-fan.jpg', colours: ['white'], material: ['plastic'], method: ['pad', 'uv'], level: 'promotional', purpose: ['events'], badge: 'new-arrival', stock: 'out', type: 'simple', price: 22 }),

    P({ sku: 'HK494', name: 'MagSafe wireless charging notebook', cat: 'stationery', sub: 'notebooks', img: 'hk494-arduous-notebook.webp', colours: ['navy', 'black'], material: ['pu'], method: ['deboss', 'uv'], gsm: 80, level: 'premium', festival: ['new-year'], purpose: ['vip'], badge: 'best-seller', stock: 'quote', type: 'quote', price: 85 }),
    P({ sku: 'HK0107', name: 'A5 custom cork notebook', cat: 'stationery', sub: 'notebooks', img: 'hk0107-lidsky-cork-notebook.webp', colours: ['cork'], material: ['cork'], size: 'a5', method: ['laser', 'uv'], gsm: 80, level: 'executive', festival: ['new-year'], purpose: ['onboarding'], eco: ['natural'], badge: 'best-seller', stock: 'in', type: 'simple', price: 18 }),
    P({ sku: 'HK0446', name: 'Fabric cover notebook with pen loop', cat: 'stationery', sub: 'notebooks', img: 'hk0446-ecoflex-notebook.webp', colours: ['grey'], material: ['polyester'], method: ['screen', 'uv'], gsm: 80, level: 'executive', festival: ['new-year'], stock: 'in', type: 'simple' }),
    P({ sku: 'HK0471', name: 'Bamboo cover notebook with sticky notes', cat: 'stationery', sub: 'notebooks', img: 'hk0471-affiche-bamboo-notebook.webp', colours: ['natural'], material: ['bamboo'], method: ['laser'], gsm: 80, level: 'promotional', festival: ['new-year'], eco: ['natural'], stock: 'in', type: 'simple' }),
    P({ sku: 'HK0472', name: 'Organiser in a gift box', cat: 'stationery', sub: 'organisers', img: 'hk0472-vigor-organiser.webp', colours: ['navy'], material: ['pu'], method: ['deboss'], level: 'elite', festival: ['new-year', 'eid'], purpose: ['vip'], stock: 'in', type: 'simple' }),
    P({ sku: 'HK0459', name: 'Chrome top metal ball pen', cat: 'stationery', sub: 'metal-pens', img: 'hk0459-biro-pen.webp', colours: ['black'], material: ['metal'], method: ['laser'], level: 'executive', purpose: ['onboarding'], badge: 'sale', stock: 'in', type: 'simple', price: 4.5 }),
    P({ sku: 'HK394', name: 'Soft-touch metal pen', cat: 'stationery', sub: 'metal-pens', img: 'hk394-bonnie-pens.webp', colours: ['black', 'navy', 'green', 'natural'], material: ['metal'], method: ['laser', 'pad'], level: 'executive', purpose: ['events'], stock: 'in', type: 'variant' }),
    P({ sku: 'HK0356', name: 'Colour pencils', cat: 'stationery', sub: 'pencils', img: 'hk0356-llapis-pencils.webp', colours: ['natural'], material: ['wood', 'paper'], method: ['pad', 'screen'], level: 'promotional', purpose: ['events'], badge: 'sale', stock: 'in', type: 'simple', price: 9 }),
    P({ sku: 'HK466', name: 'Pen stand', cat: 'stationery', sub: 'desk-accessories', img: 'hk466-trencher-pen-stand.webp', colours: ['black'], material: ['bamboo'], method: ['laser', 'uv'], level: 'executive', festival: ['new-year'], eco: ['natural'], badge: 'sale', stock: 'in', type: 'simple', price: 22 }),

    P({ sku: 'HK0052', name: 'Jute base cotton bag', cat: 'bags', sub: 'cotton', img: 'hk0052-geina-cotton-bag.webp', colours: ['natural'], material: ['cotton', 'jute'], method: ['screen', 'heat'], gsm: 140, level: 'promotional', purpose: ['onboarding', 'events'], eco: ['natural'], badge: 'best-seller', stock: 'in', type: 'simple', price: 9.5 }),
    P({ sku: 'HK0047', name: 'Jute canvas bag', cat: 'bags', sub: 'jute', img: 'hk0047-aiofe-jute-bag.webp', colours: ['natural'], material: ['jute', 'canvas'], method: ['screen'], gsm: 280, level: 'promotional', purpose: ['events'], eco: ['natural'], badge: 'sale', stock: 'quote', type: 'quote', price: 11 }),
    P({ sku: 'HK0049', name: 'Jute bag with canvas pocket', cat: 'bags', sub: 'jute', img: 'hk0049-trucs-jute-bags.webp', colours: ['red', 'natural', 'green', 'black', 'navy'], material: ['jute', 'canvas'], method: ['screen'], gsm: 280, level: 'promotional', festival: ['national-day'], purpose: ['events'], eco: ['natural'], badge: 'sale', stock: 'in', type: 'variant', price: 12 }),
    P({ sku: 'HK0426', name: 'Hardcover backpack', cat: 'bags', sub: 'backpacks', img: 'hk0426-batoh-backpack.webp', colours: ['black'], method: ['uv', 'heat'], level: 'premium', purpose: ['onboarding'], badge: 'best-seller', stock: 'in', type: 'simple', price: 120 }),
    P({ sku: 'HK530', name: 'RPET laptop sleeve', cat: 'bags', sub: 'laptop-sleeves', img: 'hk530-corex-laptop-sleeve.jpg', colours: ['black'], material: ['rpet'], method: ['screen', 'heat'], level: 'executive', purpose: ['onboarding'], eco: ['recycled'], badge: 'new-arrival', stock: 'in', type: 'simple', price: 48 }),
    P({ sku: 'HK0514', name: 'Laptop sleeve with handles', cat: 'bags', sub: 'laptop-sleeves', img: 'hk0514-pioneer-laptop-sleeve.jpg', colours: ['black'], material: ['polyester'], method: ['screen', 'heat'], level: 'executive', badge: 'new-arrival', stock: 'in', type: 'simple', price: 55 }),
    P({ sku: 'HK539', name: 'PVC cooler bag', cat: 'bags', sub: 'cooler-bags', img: 'hk539-pranzo-cooler-bag.jpg', colours: ['black'], material: ['pvc'], method: ['screen'], level: 'promotional', purpose: ['events'], badge: 'new-arrival', stock: 'in', type: 'simple', price: 30 }),

    P({ sku: 'HK317', name: 'Brush cotton cap', cat: 'apparel', sub: 'caps', img: 'hk317-cyrus-cap.webp', colours: ['purple', 'orange', 'navy', 'grey', 'yellow', 'green', 'maroon', 'white', 'black', 'pink', 'red', 'sky'], material: ['cotton'], method: ['embroidery', 'heat'], level: 'promotional', festival: ['national-day'], purpose: ['events'], badge: 'sale', stock: 'in', type: 'variant', price: 13.5 }),

    P({ sku: 'HK182', name: 'Lanyard 20 mm 3 in 1', cat: 'lanyards', sub: 'lanyards', img: 'hk182-garrett-lanyards.webp', colours: ['black', 'navy', 'blue', 'yellow', 'white', 'purple', 'red', 'sky', 'orange', 'green'], material: ['polyester'], size: '20mm', method: ['sublimation', 'screen'], level: 'promotional', festival: ['national-day'], purpose: ['onboarding', 'events'], badge: 'sale', stock: 'mto', type: 'custom', price: 5 }),
    P({ sku: 'HK183', name: 'Lanyard 15 mm single hook', cat: 'lanyards', sub: 'lanyards', img: 'hk183-gertrude-lanyards.webp', colours: ['black', 'green', 'blue', 'grey', 'navy', 'red'], material: ['polyester'], size: '15mm', method: ['sublimation', 'screen'], level: 'promotional', purpose: ['events'], badge: 'sale', stock: 'mto', type: 'custom', price: 4 }),

    P({ sku: 'HK0516', name: 'Keychain with bottle opener', cat: 'promotional', sub: 'keychains', img: 'hk0516-grippy-keychain.webp', colours: ['black', 'navy'], colourImg: { navy: 'hk0516-grippy-keychain-navy.webp' }, material: ['pu', 'metal'], method: ['laser', 'deboss'], level: 'promotional', festival: ['national-day'], purpose: ['events'], stock: 'in', type: 'variant' }),

    P({ sku: 'HK474', name: 'Cork notebook and pen gift set', cat: 'gift-sets', sub: 'ready', img: 'hk474-almanac-gift-set.webp', colours: ['cork'], material: ['cork', 'paper'], method: ['laser'], level: 'premium', festival: ['ramadan', 'eid', 'diwali'], purpose: ['onboarding'], eco: ['natural'], badge: 'best-seller', stock: 'in', type: 'custom', price: 75 }),
    P({ sku: 'HK0511', name: 'Notebook, card holder and keychain gift set', cat: 'gift-sets', sub: 'ready', img: 'hk0511-astoria-gift-set.webp', colours: ['black'], material: ['pu', 'metal'], method: ['deboss', 'laser'], level: 'elite', festival: ['ramadan', 'eid', 'diwali'], purpose: ['vip'], stock: 'in', type: 'custom' }),
    P({ sku: 'HK533', name: 'Executive gift box', cat: 'gift-sets', sub: 'custom', img: 'hk533-prestige-gift-box.jpg', colours: ['black'], method: ['laser', 'uv'], level: 'elite', festival: ['ramadan', 'eid', 'diwali'], purpose: ['vip'], badge: 'new-arrival', stock: 'mto', type: 'custom', price: 140 }),
    P({ sku: 'HK534', name: 'Twin cup gift set', cat: 'gift-sets', sub: 'ready', img: 'hk534-barakah-gift-set.webp', colours: ['black'], material: ['steel'], method: ['laser'], level: 'premium', festival: ['ramadan', 'eid', 'diwali'], purpose: ['vip'], stock: 'quote', type: 'quote' }),

    P({ sku: 'HK536', name: 'Pouch drawing kit', cat: 'kids', img: 'hk536-bloom-drawing-kit.jpg', colours: ['white'], material: ['polyester'], method: ['screen', 'heat'], level: 'promotional', purpose: ['events'], badge: 'new-arrival', stock: 'in', type: 'simple', price: 18 }),
  ];
  // Newest order: the hakplus.com new-products list (25 Nov 2026); the rest keep catalogue order
  const newest = ['HK538', 'HK540', 'HK530', 'HK542', 'HK539', 'HK533', 'HK536', 'HK0514'];
  products.forEach((p, i) => { p.order = i; p.newRank = newest.includes(p.sku) ? newest.indexOf(p.sku) : 99; });

  // PROTOTYPE units in stock (D-269) for the "Units available" slider: not HAK Plus data.
  // Only in-stock products carry a count; out of stock counts as 0; made-to-order and
  // sourced products have none (the listing hides them while a units range is set).
  const SAMPLE_QTY = {
    HK91: 1250, HK0432: 340, HK467: 820, HK296: 2400, HK295: 560, HK0449: 180, HK0406: 95, HK0443: 410,
    HK0506: 1500, HK538: 650, HK540: 300, HK0107: 3200, HK0446: 720, HK0471: 260, HK0472: 120, HK0459: 5000,
    HK394: 2750, HK0356: 1800, HK466: 230, HK0052: 4200, HK0049: 900, HK0426: 150, HK530: 480, HK0514: 210,
    HK539: 640, HK317: 3600, HK0516: 2100, HK474: 75, HK0511: 60, HK536: 380,
  };
  products.forEach((p) => { if (p.stock === 'out') p.qty = 0; else if (p.stock === 'in' && SAMPLE_QTY[p.sku] != null) p.qty = SAMPLE_QTY[p.sku]; });

  // Occasion pills (configurable): each maps to one festival or purpose value
  const occasions = [
    // icon: Material Symbols name; tone: homepage category colour 1–6 (D-220)
    { key: 'festival', value: 'ramadan', icon: 'dark_mode', tone: 2 }, { key: 'festival', value: 'new-year', icon: 'celebration', tone: 3 },
    { key: 'festival', value: 'national-day', icon: 'flag', tone: 4 }, { key: 'festival', value: 'eid', icon: 'mosque', tone: 6 },
    { key: 'festival', value: 'diwali', icon: 'auto_awesome', tone: 1 }, { key: 'purpose', value: 'onboarding', icon: 'waving_hand', tone: 5 },
    { key: 'purpose', value: 'events', icon: 'event', tone: 2 }, { key: 'purpose', value: 'vip', icon: 'workspace_premium', tone: 6 },
    // More sample occasions (D-229, prototype tags) so the row has more than fit and shows its arrows
    { key: 'festival', value: 'christmas', icon: 'park', tone: 4 }, { key: 'festival', value: 'chinese-new-year', icon: 'local_florist', tone: 1 },
    { key: 'festival', value: 'womens-day', icon: 'woman', tone: 5 }, { key: 'festival', value: 'mothers-day', icon: 'favorite', tone: 1 },
    { key: 'festival', value: 'year-end', icon: 'calendar_month', tone: 3 }, { key: 'purpose', value: 'client-thanks', icon: 'handshake', tone: 2 },
    { key: 'purpose', value: 'recognition', icon: 'military_tech', tone: 6 }, { key: 'purpose', value: 'team-building', icon: 'groups', tone: 4 },
    { key: 'purpose', value: 'exhibitions', icon: 'storefront', tone: 3 },
  ];
  // Prototype tags for the sample occasions above (not client data; replace with the real catalogue)
  const SAMPLE_TAGS = {
    festival: { christmas: ['HK0511', 'HK533', 'HK534', 'HK296', 'HK0472'], 'chinese-new-year': ['HK533', 'HK0449', 'HK0472'], 'womens-day': ['HK474', 'HK295', 'HK0107', 'HK534'],
      'mothers-day': ['HK474', 'HK295', 'HK534'], 'year-end': ['HK0511', 'HK533', 'HK494', 'HK0443', 'HK296', 'HK0449'] },
    purpose: { 'client-thanks': ['HK533', 'HK0472', 'HK494', 'HK0449', 'HK0511'], recognition: ['HK533', 'HK0459', 'HK0406', 'HK0472'],
      'team-building': ['HK317', 'HK91', 'HK0052', 'HK182', 'HK0516', 'HK542'], exhibitions: ['HK0052', 'HK0047', 'HK0516', 'HK182', 'HK183', 'HK0459', 'HK0356'] },
  };
  Object.entries(SAMPLE_TAGS).forEach(([key, map]) => Object.entries(map).forEach(([value, skus]) => skus.forEach((sku) => {
    const prod = products.find((x) => x.sku === sku);
    if (prod && !(prod[key] || []).includes(value)) prod[key] = [...(prod[key] || []), value];
  })));

  window.HK_CATALOGUE = { colours, categories, all, labels, products, occasions, imagePath: 'assets/images/products/', pageSize: 24, demoPrices: true };
})();

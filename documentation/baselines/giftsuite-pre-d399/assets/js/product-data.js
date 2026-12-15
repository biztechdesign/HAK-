/* ==========================================================================
   HAK Plus — Product detail model (v2.14.0, D-217)

   One reusable model drives both product detail variants:
     kind: 'standard'      catalogue product: colour, quantity, optional branding
     kind: 'configurable'  made-to-order product: four-stage configurator

   Any catalogue SKU (window.HK_CATALOGUE) renders with the standard template.
   An entry in HK_PRODUCTS.details adds or overrides detail fields for that
   SKU; an entry with kind 'configurable' switches to the configurator.

   Every value carries a source, listed in `sources` per product:
     site        hakplus.com (product photo, SKU, name)
     photo       read from the real product photo (colours, crops of it)
     doc12       HAK's Document 12 (Website and E-commerce BRD)
     client-ref  HAK's mock-up "T-Shirt Product Page — Editable Redesign 2026"
     proto       PROTOTYPE ONLY: illustrative, replace before launch
   Open ?review=1 on the product page to outline every illustrative value.
   ========================================================================== */
(function () {
  'use strict';

  /* Shared business rules ------------------------------------------------ */
  const rules = {
    currency: 'AED',
    // Doc 12 §3.1, §10.8: guest list prices include 5% VAT
    vat: { rate: 0.05, included: true, src: 'doc12' },
    // Client reference, stage 3: "Supported file types: AI, EPS, PDF, PNG, JPG (Max 10MB)"
    artwork: {
      formats: ['ai', 'eps', 'pdf', 'png', 'jpg', 'jpeg'],
      label: 'AI, EPS, PDF, PNG or JPG',
      maxMB: 10,
      src: 'client-ref',
      // Doc 12 §10 lists "hire a designer"; the exact service and its price are not confirmed,
      // so design help routes to a quotation, never to checkout (D-221).
      designHelp: { offered: true, route: 'quote', src: 'doc12' },
    },
    delivery: {
      // Client reference, stage 4 drop-down
      emirates: ['Abu Dhabi', 'Al Ain', 'Dubai', 'Sharjah', 'Ras Al Khaimah', 'Fujairah', 'Ajman', 'Umm Al Quwain'],
      methods: [
        { id: 'courier', label: 'Courier delivery', icon: 'local_shipping', lead: '2–4 working days after production', charge: null, src: 'client-ref' },
        { id: 'collect', label: 'Collect from HAK Plus', icon: 'storefront', lead: 'Ready when production is complete', charge: 0, src: 'client-ref' },
      ],
      // The HAK Plus collection point: the footer headquarters address (site). Never a customer address.
      collection: { name: 'HAK Plus headquarters', lines: ['Warehouse 1, 2, 3, Wadi Al Rafesa St', 'Opposite Alma Supermarket, Industrial Area 17', 'Sharjah, United Arab Emirates'], hours: 'Working hours: 9 AM to 6 PM', src: 'site' },
      // Courier charges by zone are in HAK's Document 5 but not yet supplied
      chargeNote: 'Calculated at checkout',
      // Emirates the courier cannot serve right now (none known). ?demo=delivery-unavailable fills it with every emirate.
      courierUnavailable: [],
      // The full delivery address and contact are collected once, at checkout (not on the product page)
      addressAt: 'checkout',
    },
    // Standard products (D-312, PROTOTYPE until HAK confirms): stocked items are processed, not produced;
    // branded items are produced after artwork approval. Working days are Monday to Friday.
    // bulkQuoteFrom: from this quantity a short "Planning a bulk order?" line sits under Request a quote.
    // A product may override any of these with its own `fulfilment` object.
    fulfilment: { processingDays: 1, brandedProduction: '5–7 days', bulkQuoteFrom: 50, src: 'proto' },
    // Catalogue download in the top bar (site)
    downloads: [{ label: 'HAK Plus catalogue 2025–26', meta: 'PDF', route: 'catalogue', icon: 'menu_book', src: 'site' }],
  };

  /* Printing methods: labels, short guidance and the one icon used for the method everywhere (D-338) */
  const methods = {
    laser: { label: 'Laser engraving', icon: 'stylus_laser_pointer', note: 'Permanent, tone-on-tone mark on metal.', img: 'assets/images/printing/method-laser-engraving.webp' },
    pad: { label: 'Pad printing', icon: 'approval', note: 'Small logos in one or two colours.', img: 'assets/images/printing/method-pad-printing.webp' },
    screen: { label: 'Screen printing', icon: 'format_paint', note: 'Solid colours for larger runs.', img: 'assets/images/printing/method-screen-printing.webp' },
    uv: { label: 'UV printing', icon: 'print', note: 'Full-colour print on flat areas.', img: 'assets/images/printing/method-uv-printing.webp' },
    uv360: { label: '360° UV printing', icon: '360', note: 'Full-colour print that wraps around the product.', img: 'assets/images/printing/method-uv-printing.webp' },
    embroidery: { label: 'Embroidery', icon: 'gesture', note: 'Stitched logo with a premium finish.', img: 'assets/images/printing/method-embroidery.webp' },
    heat: { label: 'Heat transfer', icon: 'iron', note: 'Detailed full-colour transfers.', img: 'assets/images/printing/method-heat-transfer.webp' },
    dtf: { label: 'DTF printing', icon: 'imagesmode', note: 'Full-colour film transfer, good for detailed artwork.', img: 'assets/images/printing/method-heat-transfer.webp' },
    deboss: { label: 'Debossing', icon: 'texture', note: 'Pressed, ink-free mark into the material.', img: null },
    sublimation: { label: 'Sublimation', icon: 'water_drop', note: 'Dye printed into polyester fabric.', img: null },
  };

  /* Product details ------------------------------------------------------ */
  const details = {
    /* Standard catalogue product ------------------------------------- */
    HK91: {
      kind: 'standard',
      summary: 'A matte-finish 500 ml thermal bottle in three colours, ready for your logo. A dependable choice for onboarding kits, events and everyday team gifting.',
      description: [
        'A slim 500 ml bottle with a soft matte finish, offered in black, navy and red so you can match your brand colours.',
        'Order it plain, or add your logo with one of four printing methods. Our team checks every artwork file before production.',
      ],
      highlights: ['500 ml capacity', 'Matte finish', 'Four branding methods'],
      gallery: [
        { src: 'assets/images/products/hk91-atsali-bottle.webp', alt: 'Matte thermal bottle 500 ml in black, navy and red', w: 413, h: 488, colour: null, label: 'All colours' },
        { src: 'assets/images/products/variants/hk91-black.webp', alt: 'Matte thermal bottle 500 ml, black', w: 413, h: 488, colour: 'black' },
        { src: 'assets/images/products/variants/hk91-navy.webp', alt: 'Matte thermal bottle 500 ml, navy', w: 413, h: 488, colour: 'navy' },
        { src: 'assets/images/products/variants/hk91-red.webp', alt: 'Matte thermal bottle 500 ml, red', w: 413, h: 488, colour: 'red' },
      ],
      specs: [
        ['SKU', 'HK91'], ['Capacity', '500 ml'], ['Finish', 'Matte'], ['Colours', 'Black, navy, red'],
        ['Material', 'Stainless steel', 'proto'], ['Branding methods', 'Laser engraving, pad printing, screen printing, 360° UV printing'],
      ],
      // Variant inventory (D-390, PROTOTYPE values standing in for Odoo): available = free to sell now, reserved = held
      // for confirmed orders. Odoo reports both; the site never adds or subtracts them. Red shows the out-of-stock state.
      variantStock: { black: { available: 820, reserved: 160 }, navy: { available: 430, reserved: 45 }, red: { available: 0, reserved: 0 } },
      // Purchase permissions (Odoo, per product): which paths this product offers. Prototype controls can override them.
      allow: { cart: true, quote: true },
      // Price per Odoo price list. Only the list price is known (homepage prototype price); corporate and reseller
      // lists are not supplied, so those accounts see the list price and a note (never an invented discount).
      prices: { public: 32 },
      // Product-level packaging (D-390): standard is included; the others are quoted (cart.js uses the same list)
      packaging: ['standard', 'gift-wrap', 'special'],
      moq: { unbranded: 1, branded: 25, src: 'proto' },
      branding: {
        optional: true,
        // Positions per method (PROTOTYPE): 360° UV wraps the bottle, so it has one position only
        positions: { front: 'Front', back: 'Back', both: 'Front and back', wrap: 'Wrap-around' },
        methodPositions: { laser: ['front', 'back', 'both'], pad: ['front', 'back', 'both'], screen: ['front', 'back', 'both'], uv360: ['wrap'] },
        // D-390: a combined position is printed as separate positions, each with its own artwork
        split: { both: ['front', 'back'] },
        // D-393: print areas, each with its own methods (from methodPositions above, PROTOTYPE). The standard product page
        // configures every area on its own (method, artwork); "Front and back" is no longer a choice. `pic` names the
        // area pictogram (product.js AREA_PIC). `exclusive`: a wrap-around print covers the whole bottle, so it replaces
        // the front and back prints (PROTOTYPE assumption, to confirm with HAK). `sizes` only where the size can be chosen
        // (none here: print areas have a fixed size). `pricing: 'quoted'` = charged after artwork review.
        areas: [
          { id: 'front', label: 'Front', pic: 'bottle-front', methods: ['laser', 'pad', 'screen'], pricing: 'quoted' },
          { id: 'back', label: 'Back', pic: 'bottle-back', methods: ['laser', 'pad', 'screen'], pricing: 'quoted' },
          { id: 'wrap', label: 'Wrap-around', pic: 'bottle-wrap', methods: ['uv360'], pricing: 'quoted', exclusive: true },
        ],
        // D-393: artwork routes this product offers, per print area. Upload artwork and Hire a designer are confirmed
        // routes (tech scope V1.0.4 p38-39); Design it (PrintXpand) and Skip for now are NOT shown for Ready Stock
        // products until HAK confirms them: add 'design' or 'skip' here to enable them. designFee: the single design
        // service charge set by the administrator (tech scope p39); not supplied yet, so it shows as to be confirmed.
        artwork: { routes: ['upload', 'designer'], designFee: null },
        // Methods for which "Design it" (the PrintXpand online designer) is offered (PROTOTYPE: not for the 360° wrap)
        designIt: ['laser', 'pad', 'screen'],
        pricing: null, // printing and setup charges are not published: quoted after artwork review
      },
      sources: { photo: 'site', colours: 'photo', price: 'proto (homepage DUMMY prices, D-98)', stock: 'proto', moq: 'proto', methods: 'site (catalogue note)', material: 'proto' },
    },

    /* Gift set (GiftSuite, Doc 12 §9.1, D-321) ------------------------------
       Each item of the set is branded separately (position, technique, artwork); the number of sets
       available is limited by the item with the lowest stock. HAK has not supplied the contents of this
       set, so the items, positions and stock below are PROTOTYPE values (catalogue photos of similar
       items); the set price is the catalogue prototype price. */
    HK474: {
      kind: 'giftset',
      summary: 'A cork notebook and a metal pen, packed together and ready for your logo on each item. A practical set for onboarding, events and client thank-yous.',
      description: [
        'Two everyday items in one set. Order it plain, or brand each item with its own print position and technique.',
        'Our team checks every artwork file before production and can prepare a mock-up for your approval.',
      ],
      kit: {
        unit: ['set', 'sets'],
        items: [
          { id: 'notebook', sku: 'HK0107', name: 'A5 cork notebook', shape: 'notebook', qty: 1, img: 'assets/images/products/hk0107-lidsky-cork-notebook.webp', methods: ['laser', 'uv', 'deboss', 'screen'], positions: { front: 'Front cover', back: 'Back cover' }, available: 75 },
          { id: 'pen', sku: 'HK0459', name: 'Metal ball pen', shape: 'pen', qty: 1, img: 'assets/images/products/hk0459-biro-pen.webp', methods: ['laser', 'pad', 'uv'], positions: { barrel: 'Barrel', clip: 'Clip' }, available: 1200 },
        ],
        // Techniques per item: the catalogue lists laser and UV (notebook) and laser (pen); debossing, screen printing,
        // pad printing and UV on the pen are sample options until HAK confirms them (D-341, data-proto)
        // Product-level add-ons for gift sets (Doc 12 §10.5): charges quoted, never priced here
        addons: [
          { id: 'giftWrap', label: 'Gift wrap', text: 'Each set wrapped by our packing team.', icon: 'redeem' },
          { id: 'specialPack', label: 'Special packaging', text: 'A branded sleeve or box chosen with your salesperson.', icon: 'inventory_2' },
        ],
        src: 'proto',
      },
      moq: { unbranded: 1, branded: 25, src: 'proto' },
      specs: [['SKU', 'HK474'], ['Items in the set', 'A5 cork notebook, metal ball pen', 'proto'], ['Branding methods', 'Laser engraving, UV printing', 'proto']],
      sources: { photo: 'site', price: 'proto (catalogue prototype price)', items: 'proto', positions: 'proto', stock: 'proto', moq: 'proto' },
    },

    /* Configurable made-to-order product ---------------------------- */
    'HAK-TS001': {
      kind: 'configurable',
      sku: 'HAK-TS001',
      name: 'Custom T-shirt',
      cat: 'apparel',
      stock: 'mto',
      summary: 'Made-to-order T-shirts for corporate wear, events, teams and campaigns. Choose the style, fabric, colour and sizes, then add your artwork.',
      description: [
        'Custom T-shirts made to your specification, for corporate events, promotional campaigns and team uniforms.',
        'Configure the garment, choose a quantity, upload your artwork and choose delivery. You can share an estimate with your team before you order.',
      ],
      highlights: ['Sizes S to XXL', 'DTF, screen print or embroidery'],
      gallery: [
        { src: 'assets/images/printing/screen-printing-tshirt.webp', alt: 'Black crew-neck T-shirt with a small chest print', w: 1000, h: 1000, colour: 'black', fit: 'cover' },
        // Shared view (no colour): print close-up. Sample photography until HAK supplies front, back and detail shots per colour
        { src: 'assets/images/printing/method-heat-transfer.webp', alt: 'Close-up of a full-colour print on T-shirt fabric', label: 'Print detail', w: 504, h: 504, fit: 'cover' },
      ],
      // Option groups, in display order. type: single | multi | colour
      options: [
        { id: 'style', label: 'T-shirt style', type: 'single', values: [
          { id: 'round', label: 'Round neck' }, { id: 'vneck', label: 'V-neck', src: 'proto' } ], def: 'round' },
        { id: 'fabric', label: 'Fabric type', type: 'single', values: [
          { id: 'cotton', label: 'Cotton', hint: '100% cotton' }, { id: 'poly', label: 'Polyester', hint: 'Quick-dry', src: 'proto' } ], def: 'cotton' },
        { id: 'weight', label: 'Fabric weight', type: 'single', values: [
          { id: '160', label: '160 GSM', hint: 'Lightweight' }, { id: '180', label: '180 GSM', hint: 'Midweight' } ], def: '180' },
        { id: 'colour', label: 'T-shirt colour', type: 'colour', missing: 'Choose a T-shirt colour.', values: [
          { id: 'black', label: 'Black', hex: '#1F2228' }, { id: 'white', label: 'White', hex: '#FFFFFF' }, { id: 'navy', label: 'Navy', hex: '#1E2A4A' },
          { id: 'blue', label: 'Royal blue', hex: '#2F55B5' }, { id: 'red', label: 'Red', hex: '#B3261E' }, { id: 'grey', label: 'Grey', hex: '#8A8F98', src: 'proto' } ] },
        { id: 'sizes', label: 'Available sizes', type: 'multi', missing: 'Choose at least one size.', help: 'Choose every size you need. You can split the quantity by size in step 2.', values: [
          { id: 'S', label: 'S' }, { id: 'M', label: 'M' }, { id: 'L', label: 'L' }, { id: 'XL', label: 'XL' }, { id: 'XXL', label: 'XXL' } ] },
        // Printing methods offered on this product (labels only; each print area lists the ones it takes)
        { id: 'method', label: 'Printing method', type: 'single', values: [
          { id: 'dtf', label: 'DTF printing' }, { id: 'screen', label: 'Screen printing' }, { id: 'embroidery', label: 'Embroidery' } ], def: 'dtf' },
        // Print areas (D-346): each area has its own printing method and setup; the customer turns areas on or off.
        // methods per area, screen colours and print sizes are PROTOTYPE until HAK confirms its production matrix.
        { id: 'position', label: 'Print areas', type: 'areas', missing: 'Choose at least one print area.', help: 'One print area is included in the unit price. Extra areas are quoted.', values: [
          { id: 'front', label: 'Front', methods: ['dtf', 'screen'] }, { id: 'back', label: 'Back', methods: ['dtf', 'screen'] },
          { id: 'chest', label: 'Left chest', methods: ['dtf', 'screen', 'embroidery'] }, { id: 'sleeve', label: 'Sleeve', methods: ['dtf', 'embroidery'], src: 'proto' } ],
          def: ['front'], setup: { front: { method: 'dtf', colours: 1, size: 'small' } },
          colours: { screen: [1, 2, 3, 4] }, sizes: [{ id: 'small', label: 'Small' }, { id: 'large', label: 'Large' }], src: 'proto' },
        { id: 'extras', label: 'Additional options', type: 'multi', optional: true, values: [
          { id: 'polybag', label: 'Individual polybag', src: 'proto' }, { id: 'label', label: 'Custom neck label', src: 'proto' } ] },
      ],
      // Step 1 subgroups (D-347): [heading, option ids, { heading: true } to show the heading over a single option (D-351)].
      groups: [['Style', ['style']], ['Fabric', ['fabric', 'weight']], ['Colour and size', ['colour', 'sizes']], ['Print setup', ['position'], { heading: true }], ['Additional options', ['extras']]],
      // Compatibility rules (PROTOTYPE, to be replaced by HAK's confirmed matrix).
      // when: the selection that triggers the rule; block: option values it rules out; why: shown to the customer.
      constraints: [
        { when: { fabric: 'poly' }, block: { weight: ['180'] }, why: 'Polyester is available in 160 GSM only.' },
        { when: { fabric: 'poly' }, block: { colour: ['grey', 'red'] }, why: 'Polyester comes in black, white, navy and royal blue.' },
        { when: { style: 'vneck' }, block: { sizes: ['XXL'] }, why: 'The V-neck is made in sizes S to XL.' },
        { when: { method: 'embroidery' }, block: { weight: ['160'] }, why: 'Embroidery needs 180 GSM fabric.' },
      ],
      // Quantity tiers from the client reference (illustrative prices, not HAK's price list)
      quantity: {
        moq: 10,
        tiers: [
          { min: 10, unit: 12.0, production: '3–5 days', delivery: '1–2 days' },
          { min: 50, unit: 10.0, production: '3–5 days', delivery: '1–2 days' },
          { min: 100, unit: 8.5, production: '5–7 days', delivery: '1–2 days' },
          { min: 250, unit: 7.5, production: '5–7 days', delivery: '2–3 days' },
          { min: 500, unit: 6.5, production: '7–10 days', delivery: '2–3 days' },
          { min: 1000, unit: 5.5, production: '7–10 days', delivery: '2–3 days' },
        ],
        def: 100,
        custom: true,
        // How a custom quantity between tiers is priced: 'tier' (price of the tier it falls in) or 'quote'.
        // Not confirmed by HAK, so custom quantities are priced in the quotation; a quantity equal to a tier keeps that price.
        customPricing: 'quote',
        // true = no published prices at all (quantities, production and delivery still show). ?demo=price-request sets it.
        priceOnRequest: false,
        // Minimum per method (PROTOTYPE)
        methodMin: { screen: 50 },
        includes: { vat: true, printing: 'one print area', delivery: false },
        // Size split is a prototype: production must confirm it supports mixed-size runs (D-220)
        sizeSplit: { offered: true, confirmed: false }, // proposed enhancement: allocation must equal the order quantity
      },
      // Charges that apply but have no published price: shown as "quoted", never as a number
      quotedCharges: {
        extraPositions: 'Each extra print area is quoted after artwork review.',
        screenSetup: 'Screen printing has a setup charge per colour, quoted after artwork review.',
        extras: 'Additional options are quoted.',
      },
      // Mock-up approval before production (PROTOTYPE): false = optional (offered), true = required. ?demo=mockup-required sets it.
      mockup: { required: false, src: 'proto' },
      specs: [
        ['SKU', 'HAK-TS001'], ['Styles', 'Round neck, V-neck'], ['Fabric', '100% cotton or polyester'], ['Fabric weight', '160 or 180 GSM'],
        ['Sizes', 'S, M, L, XL, XXL'], ['Printing methods', 'DTF printing, screen printing, embroidery'], ['Minimum order', '10 pieces'],
      ],
      sizeGuide: null, // no measurements supplied yet: the size guide link stays hidden
      sources: { all: 'client-ref', vneck: 'proto', polyester: 'proto', constraints: 'proto', prices: 'client-ref (illustrative)', photo: 'site (printing page photo)' },
    },
  };

  // The configurable T-shirt is not in the listing catalogue yet; describe it for cards and search
  const extra = [
    { sku: 'HAK-TS001', name: 'Custom T-shirt', cat: 'apparel', sub: 'tshirts', img: '../printing/screen-printing-tshirt.webp', colours: ['black', 'white', 'navy', 'blue', 'red'], stock: 'mto', type: 'custom' },
  ];

  window.HK_PRODUCTS = { rules, methods, details, extra, version: '2.14.0' };
})();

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
    // D-468: personalisation per print area (client brief "Unified product detail and branding journey", 14 Dec 2026).
    // The four modes and their meaning are confirmed; the default, limits and prices are NOT (PROTOTYPE).
    //   same      one artwork on every piece
    //   multiple  several artworks printed together on every piece in the area (the quantity is never split)
    //   colour    one artwork per selected colour
    //   piece     one artwork per individual piece
    // maxFiles: limit on artworks per area for "multiple" (null = not confirmed, no limit enforced).
    // bulk: per-piece bulk selection and automatic matching are a PROPOSAL until HAK's upload service supports them.
    personalisation: { modes: ['same', 'multiple', 'colour', 'piece'], default: 'same', maxFiles: null, bulk: 'proposed', src: 'client-ref' },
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
    // D-488: lanyard logo patches (the patch is a print area of the lanyard popup; its "method" is the patch type)
    woven: { label: 'Woven patch', icon: 'grid_4x4', note: 'Your logo woven on a patch fixed to the strap.', img: null },
    pvc: { label: 'PVC patch', icon: 'interests', note: 'Your logo on a soft rubber patch fixed to the strap.', img: null },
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
      moq: { unbranded: 25, branded: 25, src: 'proto' },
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
          // D-403 (client): print size for the front and back, as on the T-shirt page. PROTOTYPE sizes, to confirm with HAK.
          { id: 'front', label: 'Front', pic: 'bottle-front', methods: ['laser', 'pad', 'screen'], pricing: 'quoted', sizes: [{ id: 'small', label: 'Small' }, { id: 'large', label: 'Large' }], src: 'proto' },
          { id: 'back', label: 'Back', pic: 'bottle-back', methods: ['laser', 'pad', 'screen'], pricing: 'quoted', sizes: [{ id: 'small', label: 'Small' }, { id: 'large', label: 'Large' }], src: 'proto' },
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

    /* D-468: Ready Stock T-shirt sold by colour and size (PROTOTYPE family HAK-TS002). Inventory is per
       colour and size, as Odoo holds it per variant: variantStock[colour][size] = { available, reserved }.
       All figures are PROTOTYPE. Print areas follow the apparel positions of the configurator (PROTOTYPE). */
    'HAK-TS002': {
      kind: 'standard',
      variantStock: {
        black: { xs: { available: 40, reserved: 0 }, s: { available: 180, reserved: 20 }, m: { available: 260, reserved: 40 }, l: { available: 240, reserved: 30 }, xl: { available: 150, reserved: 10 }, xxl: { available: 60, reserved: 0 }, '3xl': { available: 0, reserved: 0 } },
        white: { xs: { available: 30, reserved: 0 }, s: { available: 160, reserved: 10 }, m: { available: 210, reserved: 25 }, l: { available: 200, reserved: 20 }, xl: { available: 90, reserved: 0 }, xxl: { available: 35, reserved: 0 }, '3xl': { available: 12, reserved: 0 } },
        navy: { xs: { available: 0, reserved: 0 }, s: { available: 70, reserved: 5 }, m: { available: 120, reserved: 15 }, l: { available: 110, reserved: 10 }, xl: { available: 60, reserved: 0 }, xxl: { available: 20, reserved: 0 }, '3xl': { available: 0, reserved: 0 } },
        grey: { xs: { available: 15, reserved: 0 }, s: { available: 55, reserved: 0 }, m: { available: 90, reserved: 10 }, l: { available: 85, reserved: 5 }, xl: { available: 40, reserved: 0 }, xxl: { available: 10, reserved: 0 }, '3xl': { available: 0, reserved: 0 } },
      },
      allow: { cart: true, quote: true },
      prices: { public: 18 },
      packaging: ['standard', 'gift-wrap'],
      moq: { unbranded: 25, branded: 25, src: 'proto' },
      branding: {
        optional: true,
        areas: [
          { id: 'front', label: 'Front', pic: 'tee-front', methods: ['dtf', 'screen', 'heat'], pricing: 'quoted', sizes: [{ id: 'small', label: 'Small' }, { id: 'large', label: 'Large' }], src: 'proto' },
          { id: 'back', label: 'Back', pic: 'tee-back', methods: ['dtf', 'screen', 'heat'], pricing: 'quoted', sizes: [{ id: 'small', label: 'Small' }, { id: 'large', label: 'Large' }], src: 'proto' },
          { id: 'chest', label: 'Left chest', pic: 'tee-chest', methods: ['embroidery', 'dtf', 'heat'], pricing: 'quoted', src: 'proto' },
          { id: 'sleeve', label: 'Sleeve', pic: 'tee-sleeve', methods: ['embroidery', 'heat'], pricing: 'quoted', src: 'proto' },
        ],
        artwork: { routes: ['upload', 'designer'], designFee: null },
        designIt: ['dtf', 'screen', 'heat'],
        pricing: null,
      },
      sources: { stock: 'proto', moq: 'proto', areas: 'proto', price: 'proto (catalogue)' },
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
      moq: { unbranded: 25, branded: 25, src: 'proto' }, // D-553: one minimum
      specs: [['SKU', 'HK474'], ['Items in the set', 'A5 cork notebook, metal ball pen', 'proto'], ['Branding methods', 'Laser engraving, UV printing', 'proto']],
      sources: { photo: 'site', price: 'proto (catalogue prototype price)', items: 'proto', positions: 'proto', stock: 'proto', moq: 'proto' },
    },

    /* CraftLine Type A: guided enquiry (D-413) ---------------------------
       Tech scope V1.0.4 p46-48 "Made-to-order products such as Lanyard Product Flow": the customer picks the physical
       build from predefined options, adds the requirements in their own words, and sends everything as a Request for
       Quote. No price is calculated or shown, for any customer. One printing method and one position apply.
       Sources: width and attachment from the catalogue lanyards (HK182 "20 mm 3 in 1", HK183 "15 mm single hook");
       colours from their photos; material and methods from the catalogue entries (prototype tags); add-ons are the
       tech scope's examples (not yet confirmed as HAK options, so marked proto). The brief asks for a quantity field
       with real MOQ and increments: none is published, so the field takes any whole number and the quotation confirms
       the minimum (the tech scope puts quantity in the free text: open question, D-413). */
    'HAK-LY001': {
      kind: 'enquiry',
      summary: 'Lanyards made to order in your colours, with your logo. Choose the strap, attachment and add-ons, tell us what you need, and our sales team prices your request.',
      description: [
        'Custom lanyards for staff, visitors, events and conferences, made to your specification.',
        'Choose the width, attachment, colour and any add-ons, then describe your printing, quantities and deadline. There is no online price: your salesperson prices the request and sends a quotation with a proof.',
      ],
      gallery: [
        { src: 'assets/images/products/hk182-garrett-lanyards.webp', alt: '20 mm polyester lanyards with a 3-in-1 attachment, in several colours', w: 413, h: 488, colour: null, label: '20 mm, 3-in-1 attachment' },
        { src: 'assets/images/products/hk183-gertrude-lanyards.webp', alt: '15 mm polyester lanyards with a single hook, in several colours', w: 413, h: 488, colour: null, label: '15 mm, single hook' },
      ],
      // Request for Quote for every customer, signed in or not (tech scope p48). No cart path.
      allow: { cart: false, quote: true },
      // Physical build only (tech scope p46): material, width, hook or attachment, add-ons. type: fixed | single | colour | multi
      // needs: { option: [values] } = only offered with those choices (tech scope p47: each selection narrows the next). The two
      // rules below (3-in-1 and buckle release only on 20 mm straps) are PROTOTYPE until HAK confirms its lanyard matrix (D-445).
      rulesSrc: 'proto',
      build: [
        { id: 'material', label: 'Material', type: 'fixed', values: [{ id: 'polyester', label: 'Polyester' }], def: 'polyester' },
        { id: 'width', label: 'Width', type: 'single', values: [{ id: '15mm', label: '15 mm' }, { id: '20mm', label: '20 mm' }] },
        // D-457: groups from HAK's lanyard option list (screenshot, 12 Dec 2026). Values and defaults are PROTOTYPE until HAK
        // confirms them. row: own line in Your request; stage 3: shown with the printing in Branding.
        { id: 'length', label: 'Length', type: 'single', src: 'proto', def: 'standard', values: [{ id: 'standard', label: 'Standard length', hint: 'About 90 cm around the neck' }, { id: 'custom', label: 'Custom length', hint: 'Tell us the length in your requirements below' }] },
        // photos: picture tiles (tech scope p47 image swatches; Doc 12 option pictures, D-459). img: the photo; none: the "no" choice;
        // a value without img shows a labelled placeholder. imgSrc 'proto': representative drawing (assets/images/placeholders) until HAK supplies the photo (D-461).
        { id: 'attachment', label: 'Hook or attachment', type: 'single', photos: true, values: [{ id: 'single-hook', label: 'Single hook', img: 'assets/images/placeholders/lanyard-single-hook.svg?v=2', imgSrc: 'proto', hint: 'Metal hook for an ID card or badge' }, { id: '3in1', label: '3-in-1 attachment', img: 'assets/images/placeholders/lanyard-3in1.svg?v=2', imgSrc: 'proto', hint: 'Hook, key ring and phone loop', needs: { width: ['20mm'] } }] },
        { id: 'colour', label: 'Strap colour', type: 'colour', values: ['black', 'navy', 'blue', 'sky', 'purple', 'red', 'orange', 'yellow', 'green', 'grey', 'white'] },
        { id: 'safety', label: 'Safety breakaway and ID holders', short: 'Safety and ID', type: 'multi', photos: true, optional: true, src: 'proto', values: [
          { id: 'breakaway', label: 'Safety breakaway', img: 'assets/images/placeholders/lanyard-breakaway.svg?v=2', imgSrc: 'proto', hint: 'Releases when pulled' }, { id: 'holder', label: 'ID card holder', img: 'assets/images/placeholders/lanyard-id-holder.svg?v=2', imgSrc: 'proto', hint: 'Clear holder for an ID card or badge' } ] },
        { id: 'accessories', label: 'Additional accessories', short: 'Accessories', type: 'multi', photos: true, optional: true, src: 'proto', values: [
          { id: 'buckle', label: 'Detachable buckle', img: 'assets/images/placeholders/lanyard-buckle.svg?v=2', imgSrc: 'proto', hint: 'Releases the lower section with the card', needs: { width: ['20mm'] } } ] },
        { id: 'packaging', label: 'Packaging', type: 'single', row: true, src: 'proto', def: 'bulk', values: [{ id: 'bulk', label: 'Bulk packed', hint: 'Packed together in polybags' }, { id: 'box', label: 'Individual box', hint: 'Each lanyard in its own box' }] },
        { id: 'sample', label: 'Sample before production', short: 'Sample', type: 'single', row: true, src: 'proto', def: 'none', values: [{ id: 'none', label: 'No sample' }, { id: 'pre', label: 'Pre-production sample', hint: 'A finished sample for your approval before the full run, priced and timed in your quotation' }] },
        { id: 'sides', label: 'Print sides', type: 'single', row: true, stage: 3, src: 'proto', def: 'one', values: [{ id: 'one', label: 'One side' }, { id: 'both', label: 'Both sides', hint: 'Front and back; say in your requirements if the back has different artwork' }] },
        { id: 'patch', label: 'Logo on patch', type: 'single', row: true, stage: 3, src: 'proto', def: 'none', photos: true, values: [{ id: 'none', label: 'No patch', none: true }, { id: 'woven', label: 'Woven patch', img: 'assets/images/placeholders/lanyard-woven-patch.svg?v=2', imgSrc: 'proto', hint: 'Your logo woven on a patch fixed to the strap' }, { id: 'pvc', label: 'PVC patch', img: 'assets/images/placeholders/lanyard-pvc-patch.svg?v=2', imgSrc: 'proto', hint: 'Your logo on a soft rubber patch fixed to the strap' }] },
      ],
      // No MOQ or increment is published for lanyards: moq null = any whole number, confirmed in the quotation
      quantity: { moq: null, step: 1, max: 1000000, src: 'proto' },
      // One position and one method per item (tech scope p47); the method may be left to our team
      printing: { area: { id: 'strap', label: 'Lanyard strap', methods: ['sublimation', 'screen'] }, optional: true, src: 'proto' },
      artwork: { routes: ['upload', 'designer'], designFee: null },
      // Free-text requirements, carried exactly as entered (tech scope p47-48); the length is agreed at configuration
      notes: { max: 1000, src: 'proto' },
      specs: [['SKU', 'HAK-LY001'], ['Material', 'Polyester', 'proto'], ['Widths', '15 mm, 20 mm'], ['Attachments', 'Single hook, 3-in-1 attachment'], ['Length', 'Standard (about 90 cm) or custom', 'proto'], ['Packaging', 'Bulk or individual box', 'proto'], ['Printing methods', 'Sublimation, screen printing', 'proto'], ['Price', 'On request: quoted by our sales team']],
      sources: { photo: 'site (HK182, HK183)', width: 'site (product names)', attachment: 'site (product names)', colours: 'photo', addons: 'tech scope p46 examples (proto)', material: 'proto', methods: 'proto', stock: 'proto' },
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
        'Choose the garment, colours, sizes and quantities, then add your logo and artwork with Add branding. Delivery is chosen at checkout.',
      ],
      highlights: ['Sizes XXS to 6XL', 'DTF, screen print or embroidery'],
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
        // multiple: several colour variants in one configuration (tech scope p50, D-447); quantities split by colour and size
        { id: 'colour', label: 'T-shirt colours', type: 'colour', multiple: true, missing: 'Choose at least one T-shirt colour.', help: 'Choose one or more colours. With several colours, you split the quantity by colour and size in step 2.', values: [
          { id: 'black', label: 'Black', hex: '#1F2228' }, { id: 'white', label: 'White', hex: '#FFFFFF' }, { id: 'navy', label: 'Navy', hex: '#1E2A4A' },
          { id: 'blue', label: 'Royal blue', hex: '#2F55B5' }, { id: 'red', label: 'Red', hex: '#B3261E' }, { id: 'grey', label: 'Grey', hex: '#8A8F98', src: 'proto' } ] },
        { id: 'sizes', label: 'Available sizes', type: 'multi', missing: 'Choose at least one size.', help: 'Choose every size you need. You can split the quantity by size in step 2.', values: [
          // XXS to 6XL (tech scope p50, D-446); sizes outside S–XXL are PROTOTYPE until HAK confirms the garment range
          { id: 'XXS', label: 'XXS', src: 'proto' }, { id: 'XS', label: 'XS', src: 'proto' }, { id: 'S', label: 'S' }, { id: 'M', label: 'M' }, { id: 'L', label: 'L' }, { id: 'XL', label: 'XL' }, { id: 'XXL', label: 'XXL' },
          { id: '3XL', label: '3XL', src: 'proto' }, { id: '4XL', label: '4XL', src: 'proto' }, { id: '5XL', label: '5XL', src: 'proto' }, { id: '6XL', label: '6XL', src: 'proto' } ] },
        // Printing methods offered on this product (labels only; each print area lists the ones it takes)
        { id: 'method', label: 'Printing method', type: 'single', values: [
          { id: 'dtf', label: 'DTF printing' }, { id: 'screen', label: 'Screen printing' }, { id: 'embroidery', label: 'Embroidery' } ], def: 'dtf' },
        // Print areas (D-346): each area has its own printing method and setup; the customer turns areas on or off.
        // methods per area, screen colours and print sizes are PROTOTYPE until HAK confirms its production matrix.
        { id: 'position', label: 'Print areas', type: 'areas', missing: 'Choose at least one print area.', help: 'Each print area is priced by its printing method.', values: [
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
        // How a custom quantity between tiers is priced: 'tier' (price of the band it falls in) or 'quote'.
        // D-492: 'tier', per Doc 1 §8 (line price = product price for the quantity band; the price updates live by band).
        customPricing: 'tier',
        // true = no published prices at all (quantities, production and delivery still show). ?demo=price-request sets it.
        priceOnRequest: false,
        // Minimum per method (PROTOTYPE)
        methodMin: { screen: 50 },
        includes: { vat: true, printing: false, delivery: false }, // D-492: every printed area is priced (Doc 1 §8.3)
        // Size split is a prototype: production must confirm it supports mixed-size runs (D-220)
        sizeSplit: { offered: true, confirmed: false }, // proposed enhancement: allocation must equal the order quantity
      },
      // Charges that apply but have no published price: shown as "quoted", never as a number
      quotedCharges: {
        extras: 'Additional options are quoted.',
      },
      // Handling fee (tech scope p51, D-448): shown separately at method selection, then part of the printing price.
      // No amount is published: amount null = included with the printing price (included area) or quoted with the area.
      handling: { amount: null, src: 'proto' },
      // D-492 (PROTOTYPE, replace with HAK's printing codes): printing price per piece by method and a one-time setup, from the
      // example rates in Doc 1 §8.2–8.3 (DTF A4 AED 4.00, embroidery AED 3.50, screen 1 colour AED 1.20, screen setup AED 150).
      // Doc 1 prices printing per side for each quantity band; until HAK sends its rates the same rate applies in every band
      // and to both print sizes. Screen: rate and setup are per colour (assumption). Methods without a setup entry have none.
      printPricing: { src: 'proto', perPiece: { dtf: 4.0, embroidery: 3.5, screen: 1.2 }, perColour: ['screen'], setup: { screen: 150 }, setupPerColour: ['screen'] },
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

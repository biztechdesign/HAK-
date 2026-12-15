# HAK Plus website — project instructions

This file only points to the source of truth. The rules themselves live in `documentation/` and in `design-system.html`; do not copy them here.

## Before every task (mandatory)
1. Read `documentation/design-system.md` section 0 (current approved rules; it wins over older notes) and `documentation/component-guidelines.md`, above all "Commerce components".
2. Open `design-system.html` (preview: `.claude/launch.json` → `hak-plus-static`) and find the components the task needs.
3. Reuse approved components: `.hk-*` classes, tokens in `assets/css/tokens.css`, and the `HK.*` functions in `assets/js/main.js`. Product cards, colour swatches, badges, prices, stock and product actions are built only by `HK.productCard`, `HK.swatchesHTML`, `HK.swatchDot`, `HK.badgesHTML`, `HK.priceHTML`, `HK.stockHTML` and `HK.actionHTML`. Never write that markup in a page script.
4. Check `documentation/accessibility-guidelines.md` and `documentation/responsive-guidelines.md`; test from 320 px to 2560 px.
5. Compare the result with the approved pages (index, products, product, about, contact, careers).
6. A genuinely new reusable component goes into the showcase and the guidelines first. Log every change in `documentation/design-decisions.md`. Other sessions edit it at the same time, so re-check the latest D-number and version just before you log.

## Fixed rules
- Stack: HTML5, Tailwind CSS v3 (Play CDN, preflight off, `tailwind.config.js`), vanilla JavaScript.
- Type: Gabarito (headings), Inter (everything else), IBM Plex Sans Arabic.
- Icons: Material Symbols Rounded, fill 0, grade 0, weight 300. The client chose 300 (D-158), although some briefs say 200.
- Hexagon (`--hk-hex`) is used only for category and occasion tiles, colour swatches and brand graphics. Checkboxes, radios, inputs, dropdowns, switches, buttons, pagination and quantity selectors keep their familiar shapes. One client-approved exception: the listing's Category filter uses the hexagon checkbox `.hk-check--hex` (D-362); no other control.
- Do not reintroduce retired styles: circular colour swatches, `.hk-product`, `.hk-shop-card--v3/--v4` and page-specific card or swatch rules.
- `components.css` is layered by version, so later blocks win. Fix the source rule instead of adding another override.
- Bump the `?v=` query on changed CSS and JS in every HTML page.
- Strictly B2B. Never invent prices, stock, ratings, statistics or testimonials.
- Product detail pages: the H1 spans the full information column and wraps naturally (never truncated or resized). Wishlist, Compare and Share exist only as the global Product utility actions (`toolsHTML()` in product.js, `.hk-pdp-utils`), once, after the price and before the order section; never beside the title or the purchase buttons (D-272).
- The pricing summary on every product page is “Your estimate” (`.hk-order-sum--estimate`), standard or configurable variant; never rebuild an “Order summary” with thumbnail, SKU or status (D-273). Rules in component-guidelines.md.
- Corporate pages (About us, Contact us, Careers) follow design-system.md §0 "Corporate pages and storytelling" (D-286): shared page banner, global container, white / cool grey / navy (`.hk-on-dark`) sections, no eyebrows (D-288), storytelling components from component-guidelines.md, no product-selling sections, and labelled placeholders (`.hk-co-slot`, `.hk-co-tbc`) instead of invented founder text, statements, years, roadmap dates or photos.

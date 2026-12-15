# CraftLine Type B journey — implementation report (D-407, 11 Dec 2026)

Journey: Homepage "Shop by category" T-shirts tile → `products.html?category=apparel&sub=t-shirts` → Custom T-shirt (`product.html?sku=HAK-TS001` / `product-configurableB.html`) → 4-stage configurator → `checkout.html` → `order-confirmation.html`.

## Pages and components updated
- **product.js** (configurator, `renderConfigurable`): row/stage status rules, artwork sales line, printing inclusion read from the data, Design help as a Quoted estimate row, account context (HK.commerce prototype controls, price-list note), structured cart line (`config.v = 2`) written through `HK.commerce.cart`.
- **cart.js**: configured line rendered with the Ready Stock row pattern (chips, artwork pill, expandable details, Edit configuration in the checkout review); quoted setup/add-ons in totals; checkout preselects the configurator's delivery preference.
- **checkout.css**: `.hk-cart-line__cfg-edit`. **product.css**: prototype controls lifted above the mobile estimate bar.
- Versions: product.js, cart.js, checkout.css, product.css `?v=3.11.5` on every page.

## Components reused (unchanged)
Style tiles `.hk-opt--tile`, fabric/weight chips `.hk-opts`, hexagon swatches + size guide, print-area component `.hk-areas` with method tiles and print size, add-on checkbox cards `.hk-addons`, quantity table `.hk-tiers` (selected row, custom quantity), size split `.hk-size-split`, shared uploader (`Upload`: drag and drop, progress, Preview/Replace/Remove, error + retry), `.hk-rcard` delivery cards, `.hk-facts` (production separate from delivery), "Your estimate" `.hk-order-sum--estimate`, sticky step tabs with live price, Mr Giftmate `HK.assistHTML`, cart `.hk-cart-chips` / `.hk-cart-status` / `.hk-cart-line__details--rs` (D-405), shared checkout and confirmation outcomes (D-390).

## Functional validation (Playwright, 1440 / 375 / 320 px)
- Homepage tile → listing card → PDP links resolve.
- Required rows show only Required / Needs attention; stage 1 shows "2 selections remaining"; stages turn Complete after real input.
- Upload → Design complete; courier + Dubai → Delivery complete; Continue to checkout enabled only when all four are valid.
- Extra print area + polybag → estimate "1 included, 1 quoted" and "Customisation: Quoted"; total note "excluding shipping and quoted charges".
- Ready Stock line already in the cart is kept; the configured line is added, then updated in place on Edit.
- Checkout opens with courier + Dubai preselected (collection preselected when chosen); submit → "Order request submitted" (charges pending), confirmation lists the configured line with chips and details.
- Corporate account: "List price shown: your corporate price list is applied by Odoo". Guest: no shipping cost anywhere.
- No console errors, no horizontal overflow on PDP, listing, cart, checkout, confirmation, HK91, gift set at 375; journey pages also at 320.

## Visual refinements
- Status noise removed (rows and neutral stage states), sales line under design help, prototype controls no longer cover the mobile "View estimate" bar.
- Compared with baseline v2.85.0 at 1440 px: layout, components and spacing match; current page adds the approved later changes (group headings, Inquire on WhatsApp, live price row, 13 rem area column).

## Image sourcing and licensing
No properly licensed T-shirt photography was obtained in this task, so none was added. The existing assets stay (`printing/screen-printing-tshirt.webp`, `printing/method-heat-transfer.webp`, site sample photography). HAK should supply front, back and detail shots per colour (see photography-brief.md).

## Backend integration requirements (Odoo / PrintXpand)
- Customer price lists per account for configurator tiers (prototype shows list prices only).
- Product configurator matrix: methods per area, screen colour counts, print sizes, compatibility rules, method minimums.
- Pricing for extra print areas, screen setup, add-ons (polybag, neck label) and design help.
- Artwork storage, file validation and review workflow (upload is simulated in the browser).
- Courier charges by zone and emirate coverage; collection scheduling.
- Order request vs confirmed order creation, payment and references (all simulated).

## Unresolved business rules (shown as neutral states only)
- Mixed cart (configured + Ready Stock) — D-390 note kept, no rule invented.
- Custom quantity between tiers (priced in quotation), size split support in production, mock-up approval requirement.
- Delivery preference vs checkout: checkout wins if changed; the line keeps the original preference as "Delivery preference".
- Al Ain is a configurator emirate but not a checkout option: not prefilled there (needs one emirate list).
- Choosing an already-selected method on an unprinted area does not add the area (the "Print on the …" checkbox does); existing D-346 behaviour, worth a client decision.
- Icons stay weight 300 (D-158) although the brief prefers 200.

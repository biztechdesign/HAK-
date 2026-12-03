# Product detail pages (v2.14.0, D-217; refined in v2.15.0, D-227; unified architecture in v2.16.0, D-232, 3 Dec 2026)

Prototype page: [`product.html`](../product.html) (`?sku=…`). Code: [`assets/css/product.css`](../assets/css/product.css), [`assets/js/product.js`](../assets/js/product.js), detail data in [`assets/js/product-data.js`](../assets/js/product-data.js), catalogue records from [`assets/js/catalogue.js`](../assets/js/catalogue.js). Showcase: design system → **Product detail**. Screenshots: [`screenshots/product-detail-v2160/`](screenshots/product-detail-v2160/) (current, with side-by-side and before/after comparisons), [`screenshots/product-detail-v2150/`](screenshots/product-detail-v2150/) (before the unified architecture) and [`screenshots/product-detail-v2140/`](screenshots/product-detail-v2140/) (first version).

One page, one renderer and one layout. The product's `kind` chooses only the purchase module:

| Variant | Example | Use for |
|---|---|---|
| Standard | [`product.html?sku=HK91`](../product.html?sku=HK91) (matte thermal bottle) | Catalogue products: pick colour and quantity, optionally add a logo, then add to cart or request a quote. No step flow. |
| Configurable | [`product.html?sku=HAK-TS001`](../product.html?sku=HAK-TS001) (custom T-shirt, from the client's "T-Shirt Product Page — Editable Redesign 2026") | Made-to-order products with options that depend on each other, tiered quantities, artwork and delivery: four stages. |

Saved copies for direct opening (D-261): [`product-standard.html`](../product-standard.html) and [`product-configurable.html`](../product-configurable.html). They are `product.html` with `data-pdp-sku` on the body; re-copy them whenever `product.html` changes.

Every product in `catalogue.js` opens on the standard page; products without detail data fall back to what the catalogue holds (name, photo, colours, methods, price or "Price on request"). Listing cards now link here (`product.html?sku=…&colour=…`).

## Shared parts

| Part | What it does |
|---|---|
| Header, newsletter, footer, dialogs | Copied from `products.html` without changes. |
| Breadcrumb and identity | Home › Products › Category › Product. Identity in the right column on desktop, in this order: subcategory link, H1, SKU and availability, summary, highlights, shared price block. |
| Secondary actions | Save to wishlist, Compare (shared with the listing, up to 4) and Share (system share sheet or copy link), once per page, under the gallery thumbnails. |
| Gallery | Scroll-snap track, previous/next, thumbnails (`aria-current`), arrow keys (reversed in RTL), swipe, hover zoom on fine pointers, full-screen lightbox (`#pdp-lightbox`) with swipe and Escape. Choosing a colour moves to that colour's photo; if none exists, a caption says which colour the photo shows. HK91 colour photos are crops of the real group photo. |
| Product information | Full width under the product area. Description and specifications open, side by side on desktop; supplementary disclosures (approved `.hk-accordion`): branding and printing (printing instructions on configurable products), size guide (products sold in sizes), care information (only when supplied), delivery and returns, documents and downloads. No reviews section: no verified reviews exist. |
| Related products | Same subcategory, then same category; when fewer than four, products that take the same branding methods (textiles first). Up to four cards in the listing grid; omitted when empty. Best sellers exclude the current product and anything already shown. Listing card v5 markup. |
| Page states | Loading skeleton, product unavailable (unknown SKU), could not load. |

## Standard variant

- **Colour** swatches with per-colour stock: in stock, limited (shows the number available), out of stock.
- **Quantity** stepper with MOQ (unbranded 1, branded 25) and stock checks. Errors appear on the action, each with a one-click fix ("Set to 25").
- **Branding:** Unbranded or Add your logo (radio cards). Then printing method (two-column cards with notes), position (depends on the method: 360° UV only allows wrap), compact artwork upload and instructions. If a method change rules out the chosen position, the choice is kept and the conflict explained.
- **Estimate:** product subtotal; printing and setup shown as "Quoted"; delivery "Calculated at checkout"; VAT 5% included.
- **Actions** (D-164 roles): unbranded with a published price → **Add to cart** (indigo) + **Request a quote** (outlined). Branded, price on request or out of stock → **Request a quote** (orange) only, with a line saying why. Plus Book an online meeting.
- State is kept per product for the browser session; `?colour=` preselects a colour.

## Configurable variant

- **Accordion (v2.16):** four stages, one open at a time. Each header shows number, title, a one-line summary and status (In progress, Complete, Needs attention, Review, Not started). Completed stages collapse with Edit. Each panel ends with Continue, which validates the stage and opens the next incomplete one. A stage is complete only when valid and confirmed by the customer (Continue or a change made in it). The separate progress stepper was removed; the header shows “x of 4 steps complete”.
- **Configure:** style, fabric, weight, colour, sizes, method, position, optional extras as `.hk-opt` pills. Compatibility rules mark ruled-out options as blocked (dashed, struck through, disabled, with the reason). A later choice that conflicts with an earlier one keeps both, marks the conflict in red and blocks checkout until resolved.
- **Quantity:** tier table (soft indigo selected row) with unit price, product subtotal, production and delivery days in separate columns. Tiers below a method minimum (screen printing 50) are disabled. Custom quantities are quoted unless they equal a listed quantity. Size allocation (proposal). "What's included" list.
- **Design:** artwork upload (empty, uploading with cancel, uploaded, replace, remove, error; an invalid replacement keeps the previous file), "I need help with my artwork" (continues as a quotation), special instructions.
- **Delivery:** courier (customer address: emirate, area, street, phone) or collection from HAK Plus headquarters (address and hours shown separately, never as the customer's address). Courier unavailable state with a callback link.
- **Order summary:** one line per stage (configuration, artwork, delivery), then quantity, unit price, subtotal, printing, setup, delivery, VAT, estimated total. **Request mock-up** (outlined indigo) and **Continue to checkout** (orange). Checkout is `aria-disabled` until every stage is complete, with a hint saying how many items remain; pressing it lists what is missing, each link opening its stage. Generate shareable quotation and Request a formal quote are text links under the actions (once each).
- **Mobile:** sticky bar with the estimated total and the next step; it hides when the summary is on screen.
- State is kept for the session and in the share link (`?cfg=`).

## Demo states

Add to the URL: `demo=loading`, `demo=error`, `demo=unavailable`, `demo=price-request`, `demo=out-of-stock`, `demo=upload-error`, `demo=delivery-unavailable`. `review=1` outlines every illustrative value (`[data-proto]`). Unknown SKU → product unavailable.

## Data: where each value comes from

- **Real (hakplus.com and the client's documents):** SKUs, names, photos, HK91 printing methods, VAT 5% (Document 12), HAK Plus headquarters address and working hours, the eight emirates.
- **From the client's T-shirt reference (not confirmed as business rules):** T-shirt options, sizes S–XXL, tier quantities and unit prices (AED 12.00 → 5.50), production and delivery days, file types and 10 MB limit, courier 2–4 working days, "Request mockup" and "Continue to checkout".
- **Prototype only (`data-proto`, outlined in review mode):** HK91 material, per-colour stock (red: 120), MOQ (branded 25, T-shirt 10, screen printing 50), compatibility rules, catalogue prices (dummy, D-98), size-split behaviour.
- **Not shown, because no data exists:** reviews and ratings, certifications, delivery charges, printing and setup prices, size guide, T-shirt photos in other colours.

## v2.15.0: configurable variant refinements (D-227)

What changed after the second brief, and why:

| Area | Change | Reason |
|---|---|---|
| Identity | H1 now uses the approved `.hk-h1` token (deep navy, Gabarito). A starting price shows under the summary: "From AED 5.50 per piece at 1,000+ pieces", with the minimum order and what the price includes. With no published prices it reads "Price on request". | Buyers see indicative pricing before configuring. No rating: no verified reviews (the client reference shows 4.8 / 120 reviews, which cannot be verified). |
| Highlights | "Mixed sizes" replaced by "Sizes S to XXL". | Mixed-size production is not confirmed. |
| Quantity table | "Total price" renamed "Product subtotal". In narrow containers (container query, 30 rem) production and delivery move under the quantity, so prices never scroll out of view. | Readable on phones without sideways scrolling. |
| Custom quantity | A custom quantity equal to a listed quantity keeps that price. Any other custom quantity is **not priced**: the table note, summary and total say it is confirmed in the quotation, and checkout is replaced by Request a quote. Controlled by `quantity.customPricing` (`'quote'` now; `'tier'` once HAK confirms tier pricing for in-between quantities). Non-whole numbers show an "invalid quantity" error. | The brief forbids calculating unsupported custom pricing. |
| Size split | Now an **allocation** of the order quantity: "Allocated 70 of 100 pieces · 30 left", with a progress bar, over-allocation error, unavailable sizes disabled, and sizes removed in step 1 flagged. The quantity still comes from the table or the custom field. Labelled as confirmed by production before production. | Matches the brief's mixed-size rules; stays a proposal until confirmed. |
| Shareable quotation | The button became a discovery link, "Generate shareable quotation". The dialog is titled "Shareable quotation (estimate)", states it is not a confirmed quotation, and now includes the product thumbnail and production, delivery and charge facts. | Client requirement kept; estimate clearly separated from a commercial quotation. |
| Delivery | Courier asks only for the destination emirate; the address and contact are taken once, at checkout (`delivery.addressAt`). The collection point says "This is our address, not yours" and that the collection date is confirmed with the order. Courier-unavailable is data-driven per emirate (`delivery.courierUnavailable`). | Avoids collecting shipping details twice; keeps the HAK Plus address distinct. |
| Order summary | Neutral panel with product thumbnail, name and SKU, size split, unit price source ("Price for 100 pieces"). Unknown charges read "Quoted", "Calculated at checkout" or "Confirmed in quotation"; the total label says what it leaves out. | Unknown charges are never shown as zero. |
| Actions | When the order cannot be priced (custom quantity, price on request, design help) checkout is replaced by an orange **Request a quote** with the reason. Mock-up, quote and checkout outcomes show in a status line under the buttons, worded as prototype actions ("the request was not sent"). | Quotation path instead of misleading checkout pricing; no claim of backend success. |
| Price on request | The configurable variant now supports it (`quantity.priceOnRequest` or `?demo=price-request`): quantities and lead times stay, prices read "On request". | State required by the brief. |
| Information tabs | Configurable products use the client's names: Description, Specifications, Printing instructions, Delivery, Attachments. | Client reference. |
| Customer assistance | New section above the newsletter reusing the listing help panel: Request a callback, Book an online meeting, Branding and printing options, Ask about this product on WhatsApp (message includes the product and SKU). No second footer or form. | Client's "Are you looking for something else?" intent, using existing components. |
| Messages | Missing-item messages per option (`options[].missing`), e.g. "Choose a T-shirt colour." | Clearer recovery guidance. |

Checked in the browser: no horizontal overflow and no console errors at 320, 375, 768, 1024, 1280, 1440, 1920 and 2560 px on both variants, all demo states and the listing; buttons, H1 and stage headings match the homepage tokens (orange with dark text, outlined indigo, 8 px radius, Gabarito deep navy).

Not changed, on purpose:
- Icons stay at weight 300 (client decision, D-158), although the brief asks for 200.
- The T-shirt gallery has one photo (from the HAK Plus printing page). The client reference shows front, back, detail and lifestyle shots, but they are not HAK Plus assets, so they are not used; the photo uses `cover` because it is a lifestyle shot, not a cut-out.
- No size guide (no measurements supplied); no product benefit icons (the reference's "Premium quality", "Fast delivery" are unverified claims).
- Related products shows only the products that share the category (one other apparel item in the prototype data); no recommendation logic was invented.

## v2.16.0: unified product detail architecture (D-232)

Third brief: one reusable architecture for the thermal bottle and the T-shirt, instead of two page designs.

### What changed

| Area | Before (v2.15) | Now (v2.16) |
|---|---|---|
| Layout | Standard: gallery left, identity and purchase right. Configurable: identity and price above the gallery on the left, configurator on the right, info tabs under the gallery, large empty left column. | One shell for both: gallery column left (about 48:52), identity, price and the purchase module right. On phones: identity, gallery, purchase. |
| Gallery | Sticky only on the standard page. | Sticky on both at 1024 px and wider, below the sticky header, inside the product area only (releases at the end of the purchase column, no nested scrolling). Static on short viewports (under 760 px tall) and on phones. |
| Secondary actions | Under the buttons (standard) or under the identity (configurable). | Once, under the gallery thumbnails, on both. |
| Price | `.hk-buy__price` (standard) and `.hk-pdp-from` (configurable), different type. | One price block `.hk-pdp-price` in the identity: amount, unit and conditions in the same type. Configurable adds a live line with the current configuration's unit price and subtotal (polite live region). Standard announces subtotal changes. |
| Availability | Made to order shown in green like In stock. | Made to order in indigo (`.hk-stock--mto`); labels always carry text. |
| Configurator | Four fully expanded stage cards plus a separate progress stepper. | Progressive accordion (see Configurable variant); stepper removed; short option groups pair in two columns; no dividers between every group; stage 2 facts removed (the table and stage 4 carry lead times). The default page at 1440 is 5,964 px tall instead of 6,612 px, although product information now runs full width. |
| Stage completion | Valid = complete, so the pre-selected 100 pieces marked step 2 complete on arrival. | Complete = valid and confirmed (Continue or a change). Valid defaults show “Review”. |
| Order summary | Configurable repeated every field. | One line per stage, then the itemised charges. Standard keeps the compact summary, now titled “Order summary” on both. |
| Shareable quotation | Card inside stage 2. | One text link under the summary actions. |
| Product information | Horizontal tabs (under the gallery on the T-shirt). | Full width under the product area on both: description and specifications open in two columns; supplementary disclosures. Size guide and printing information also open from the sizes and method fields. |
| Related products | One card in a five-column grid on the T-shirt page. | Topped up with products that take the same branding methods (data-based), four columns like the listing, omitted when empty. Best sellers limited to four, no duplicates. |
| Assistance | Unstyled after the listing help panel styles were removed in a parallel listing change. | Own compact component `.hk-pdp-assist` on the neutral surface, with spacing before the newsletter. |
| Help line | Standard page repeated “Book an online meeting” under the actions. | Removed (it is in the assistance panel); the line now appears only to explain a quotation path. |

### Shared components reused or extended

- **Reused unchanged:** header, newsletter (`.hk-newsletter--dark`, identical to the homepage), footer, breadcrumb, `.hk-h1`/`.hk-h3`/`.hk-h4`, buttons (`hk-btn`, `--secondary`, `--accent`, `--lg`), `.hk-swatch`, `.hk-stepper`, `.hk-input`, `.hk-select`, `.hk-textarea`, `.hk-check`, `.hk-switch`, `.hk-alert`, `.hk-accordion` (product information), `.hk-stock`, listing card v5 and `.hk-plp-grid`, dialogs, toasts.
- **Extended in `product.css`:** `.hk-pdp__grid`/`.hk-pdp__media` (shared shell), `.hk-pdp-price`, `.hk-stock--mto` colour, `.hk-cfg__stages` / `.hk-cfg-stage__toggle` / `__panel` / `__foot` (accordion), `.hk-opt-group--half`, `.hk-order-sum`, `.hk-cost--compact` / `--flat`, `.hk-pdp-actions` (shared action group), `.hk-order__links`, `.hk-order__hint`, `.hk-pdp-info__main` / `__more`, `.hk-pdp-assist`, `.hk-link--btn`.
- No global token changed. No other page changed.

### Tested (actually run)

- Widths: 320, 375, 768, 1024, 1280, 1440, 1920 and 2560 px (Playwright), on both products, all demo states, an unknown SKU, products.html and index.html: no horizontal overflow, no console errors.
- Accordion flow (Playwright, 1440): Continue with nothing chosen lists “Choose a T-shirt colour” and “Choose at least one size” and focuses the colour; each Continue opens the next stage and moves focus to its header; collapsed stages show their summaries; after all four, “4 of 4 steps complete” and focus moves to the summary; editing stage 1 keeps later stages; checkout then shows the prototype confirmation.
- Sticky gallery: at 1440 × 900 it stays 144 px from the top (below the sticky header) while scrolling the configurator.
- Showcase: no console errors, no duplicate ids, no overflow at 1440.
- Not tested: real screen readers (VoiceOver, NVDA), real touch devices, RTL rendering of the new accordion.

### Screenshots (`screenshots/product-detail-v2160/`)

- Pages: `standard-*`, `configurable-default-*`, `configurable-complete-*` at 1440, 768 and 390.
- Side by side at identical widths: `compare-side-by-side-desktop-1440.png` (first screen), `…-desktop-1440-full.png`, `…-tablet-768.png`, `…-mobile-390.png`.
- Before and after: `before-after-configurable-1440.png`, `before-after-configurable-390.png`, `before-after-standard-1440.png`.
- States: stage validation, incompatible option, minimum order, custom quantity quotation, pricing recalculation, size allocation incomplete, collapsed summaries, incomplete checkout, quotation request, mock-up request, shareable quotation, upload error, delivery unavailable, price on request (both), branding selected, limited stock, out of stock, cart addition, loading, unavailable, data failure.

### Decisions kept, and open questions

- Icons stay at weight 300 (client decision, D-158), although this brief again asks for 200.
- No ratings or reviews (no verified source). No care information (none supplied). Size guide says the measurements are not published yet.
- The T-shirt has one photo, so it shows no thumbnails; no extra angles were invented.
- The newsletter on the product page is the homepage component, unchanged. The brief describes it as an older gradient; the subtle glows are part of the approved homepage version, so it was not altered here.
- No sticky purchase bar on the standard page: its purchase controls sit near the top on phones. The configurable page keeps its sticky estimate bar.
- Restored artwork after a reload is a file name only (no file is kept in the browser), so stage 3 asks for the file again.
- “Do not mark stages complete merely because opened”: defaults now need confirmation. If HAK prefers defaults to count, change `allStages()` in product.js.

## v2.16.1: client changes after review (D-233)

| Change | Detail |
|---|---|
| Product information under the gallery | The full-width section is replaced by an accordion in the left column, under the gallery and Save to wishlist / Compare / Share (client reference). Approved `.hk-accordion`, H4 headings in deep navy (Gabarito), plus / minus marker at 24 px in the secondary text colour. Items: Description (open, with “Product details” from the highlights), Specifications, Branding and printing / Printing instructions, Size guide (sized products), Materials and care (only when supplied), Delivery and returns, Downloads / Attachments. No reviews (the client mock-up shows “Reviews (2)”; there is no verified source). On screens under 1024 px the same accordion moves after the order summary (one element, moved by `placeInfo()`). |
| Gallery no longer sticky | The left column now holds the information accordion, so it scrolls with the page. |
| Five recommendations | Related products and Best sellers show five cards each, five columns from 1280 px (four at 1024, three at 768, two on phones). Related products are still topped up by shared branding method when the category has fewer than five. |
| “Need help with this order?” removed | Removed from both pages (markup, script and styles). Callback, online meeting and WhatsApp stay available in the header, footer and floating WhatsApp button. |
| Link fix | “Generate shareable quotation”, “Request a formal quote”, “Size guide” and “About printing methods” had leading icons inside underlined links. They now use the approved editorial link (D-106): text, trailing 18 px arrow, royal indigo, underline only on hover. `.hk-link--btn` is now only a button reset. |

Tested after these changes: 320–2560 px sweep (no overflow, no console errors); the Size guide link opens and focuses its accordion item at 1440 (left column) and 390 (after the summary); five cards in each recommendation row; no “Need help” section on either page; computed link styles have no underline at rest.

## v2.17.0: back to the brief (D-234)

The client asked to follow the brief. The D-233 layout changes are reverted to the brief's versions; five recommendations and the link fix stay (the brief sets no card count, and the link fix follows D-106).

| Change | Detail |
|---|---|
| Product information full width again | Under the product area, the same on every product. Description and Specifications are always open, side by side from 1024 px and stacked below, with H2 headings. Supplementary content is in the approved `.hk-accordion` with a chevron: Branding and printing / Printing instructions, Size guide (sized products), Materials and care (only when supplied), Delivery and returns, Attachments and downloads. “Size guide” and “About printing methods” open and focus the matching item. The D-233 plus / minus accordion (`.hk-pdp-acc`) is removed. |
| Sticky gallery | On desktop the gallery and Save to wishlist / Compare / Share stay in view while the purchase column scrolls (not on viewports under 760 px high). |
| Contextual assistance back | The compact panel after Best sellers returns on both pages: one line of help text, Request a callback and Book an online meeting (secondary buttons), and two editorial links with trailing arrows: “Ask about branding and printing” and “Ask about this product on WhatsApp” (the message carries the product name and SKU). |
| Kept from D-233 | Five cards in Related products and Best sellers; editorial links (text then trailing arrow, no underline at rest) for every link with an icon. |

Tested: 320–2560 px sweep on both pages (no overflow, no console errors); configuration flow; the gallery stays 144 px from the top while scrolling at 1440; Size guide link opens its item; assistance panel visible and WhatsApp link set at 1440 and 390; five cards per row; no underlined editorial link. Screenshots in `screenshots/product-detail-v2160/` were regenerated for this version; the design system “Product detail” group was rebuilt (Product information and Contextual assistance sections).

## v2.18.0: configurator with step tabs and option rows (D-235)

Client request with a mock-up and a reference (the midocean “yourChoice” configurator): show the order steps as tabs and the product options as an accordion. Configurable products only; the catalogue product's compact panel is unchanged.

| Change | Detail |
|---|---|
| Step tabs | `.hk-cfg-steps`: Product, Quantity, Design, Delivery, in the approved underline-tab look (indigo underline, number in a circle). Sticky under the header while the configurator is on screen. A tab jumps to its stage and the tab of the stage in view is marked (`aria-current="step"`). Number → check when complete, “!” when the stage needs attention; screen readers hear the status. Below 480 px the number sits above the label. |
| Stages always open | The four stages are stacked cards with a title (“1. Configure your product”), a one-line lead and a status (Not started, In progress, Complete, Needs attention). The one-open accordion, Edit links and per-stage Continue buttons are removed: everything is visible, as in the mock-up and the reference. A stage is complete as soon as it is valid. |
| Option rows | Stage 1 lists each option as a row (`.hk-cfg-opt`): name, current choice and a status (Default, Selected, Required, Optional, Not available), with a chevron button (`aria-expanded`) that opens the choices. One row open at a time; the first required option (colour) opens on arrival. A conflict marks its row in red and the stage as “Needs attention”, with the reason under the stage. |
| Validation | Pressing Continue to checkout, Request a quote or Request mock-up before the order is ready lists what is missing; each item opens the right row (or stage) and focuses the field. |
| Scroll offsets | The page already reserves space for the sticky header (`scroll-padding` on the root). Stage, option, order summary and information scroll margins now add only the step-tab height, so jumps land just under the tabs (they landed about 135 px low before). |

Tested: 320–2560 px on both pages (no overflow, no console errors); rows open and close, statuses update, step tabs land each stage under the bar and mark the current one (1440 and 390); the missing-items list opens and focuses the option; the size guide link still works. The design system's configurator section and all screenshots in `screenshots/product-detail-v2160/` were regenerated (`state-step-tabs.png` replaces the collapsed-summaries state).

Not changed: the product information stays full width under the product area (brief, D-234). The client mock-up shows it as tabs under the gallery; that is open for the client to confirm.

## v2.18.1: “Need help with this order?” removed (D-236)

Client request. The contextual assistance panel (after Best sellers) is removed from both product pages: markup, script (WhatsApp enquiry link) and styles. Callback, online meeting and WhatsApp stay available in the header, footer and floating WhatsApp button. Best sellers now leads straight into the newsletter, with the same spacing as between the two recommendation rows. This overrides the brief's assistance panel (§22) and the D-234 restoration.

Tested: 320–2560 px on both pages (no overflow, no console errors); the panel text no longer appears. The design system (its Contextual assistance section is removed) and the screenshots were regenerated.

## v2.19.0: product information in horizontal tabs (D-237)

Client request: the full-width information section uses horizontal tabs instead of open blocks plus disclosures. Built with the approved underline tabs (`.hk-tabs`, `.hk-tab`, `.hk-tabpanel`); keyboard behaviour (arrow keys, Home, End, roving focus) comes from main.js. Same position (full width under the product area) and the same tabs for every product: Description, Specifications, Printing instructions / Branding and printing, Size guide (sized products), Care information (when supplied), Delivery and returns, Attachments and downloads (one label on every product now). A visually hidden H2 “Product information” names the section and labels the tab list; sub-headings inside panels are H3. On phones the tab row scrolls sideways, as the component does elsewhere. “Size guide” and “About printing methods” in the configurator select their tab, scroll to the section and focus the tab. No reviews tab (no verified source). The client mock-up places these tabs under the gallery; they stay full width (brief, D-234) unless the client asks otherwise.

Tested: 320–2560 px on both pages (no overflow, no console errors); arrow keys and End move between tabs and show the matching panel; Tab moves into the panel; the configurator links open their tab. The design system section and the screenshots were regenerated.

## v2.19.1: wishlist, compare and share row removed (D-238)

Client request. The “Save to wishlist / Compare / Share” row under the gallery is removed from both product pages (markup, script and the `.hk-buy__tool*` styles). It was not in the client mock-up or the midocean reference; it came from the brief. Wishlist and Compare stay in the header. The gallery now ends at its thumbnails.

Tested: 320–2560 px on both pages (no overflow, no console errors); configurator flow unchanged. The design system gallery section and the screenshots were regenerated.

## v2.20.0: layout and identity refinements (D-239)

Client review of v2.19.1.

| Change | Detail |
|---|---|
| Product actions back, new place | D-238 is undone: Save to wishlist, Compare and Share return, now as three 40 px ghost icon buttons on the right of the category line, beside the title (approved `.hk-btn--ghost.hk-btn--icon.hk-btn--sm`). Each has an `aria-label` and a tooltip; wishlist and compare use `aria-pressed` and a filled icon when on. They are no longer under the gallery. |
| Simpler identity | Highlight chips, the divider above the price and the live “Your configuration …” line are removed (the order summary and the mobile bar carry the running total). Conditions read as one line, e.g. “Minimum order 10 pieces · printing in one position and 5% VAT included.” |
| Narrower gallery column | From 1024 px the columns are 2fr : 3fr (about 40:60, was 48:52), following the midocean reference, so the configurator has more room. Mobile order unchanged. |
| Other images under the main image | Thumbnails show whenever a product has more than one image. The T-shirt now has a second, shared image (print close-up, sample photography) until HAK supplies front, back and detail shots per colour. |
| No border above the information tabs | The rule above the full-width information section is removed; the tab underline is the only line. |
| Tighter stage cards | Configurator stage padding 20 px on desktop (was 24), 16/20 px on tablet and 16/12 px on phones; 12 px between title, lead and body; option rows 44 px high (touch target). |

Tested: 320–2560 px on both pages (no overflow, no console errors); wishlist, compare and share update their labels and pressed state, share copies the link; thumbnails switch the image; the configurator flow is unchanged. The design system and screenshots were regenerated.

## v2.21.1: product actions beside the main buttons (D-241)

Client choice. Save to wishlist, Compare and Share move from the category line to the purchase actions: three 48 px outlined icon buttons (`.hk-btn--secondary.hk-btn--icon.hk-btn--lg`, matching the main buttons' height) on the same row as Add to cart / Request a quote (catalogue product) or Request mock-up / Continue to checkout (configurable product). Each keeps its `aria-label`, tooltip and `aria-pressed` state. When the column is narrow (phones) they wrap onto their own row under the main buttons. Wrapper `.hk-pdp-cta`, group `.hk-pdp-acts`.

Tested: 320–2560 px on both pages (no overflow, no console errors); wishlist, compare and share work at 1440, 768 and 390; the configurator flow is unchanged. The design system and screenshots were regenerated.

## v2.23.0: catalogue product in the configurator pattern (D-243)

Client request: bring the Matte thermal bottle page as close as possible to the T-shirt page, although it has fewer options.

| Area | Change |
|---|---|
| Head | “Choose and order” with “x of 3 steps complete”, as on the T-shirt (“Configure and order”). |
| Step tabs | Sticky tabs Product, Quantity, Branding; a product that cannot be branded shows two. Clicking a tab scrolls to and focuses its stage; the stage in view is marked as current. |
| 1. Choose your product | Colour as an option row (value, status Default / Selected / Limited stock / Out of stock); swatches and the stock note inside. A product with one version says so. |
| 2. Choose quantity | Stepper, minimum beside it, inline message with the fix link. Below the minimum: Needs attention; over the available stock: Check stock (a warning, still quotable). |
| 3. Branding | Rows for Branding (Unbranded / Add your logo), Printing method and Printing position. Add your logo opens the method row; a method opens the position row. Artwork and instructions follow under the rows. |
| Order summary | The T-shirt's summary card: thumbnail, name, SKU, chosen colour and branding, compact costs, alert, actions with wishlist / compare / share, help line, and a status (“Ready to order”, “Ready for a quotation”, “n items to check”). |
| Validation | Unchanged rules. The first problem's row opens and its field takes focus; an open alert drops fixed items and closes when nothing is left. |

Tested: 320–2560 px on both pages (no overflow, no console errors); bottle flow at 1440 and 390 (rows, branded method and position, quote only when branded, cart when unbranded, step tabs), out of stock, limited stock and price on request (HK0432); the T-shirt flow is unchanged. The design system and screenshots were regenerated.

## Backend and business-rule dependencies

1. **Product API** with detail fields (description, specs, gallery per colour, downloads) per SKU.
2. **Prices:** verified unit prices, tier breaks per product and method, whether prices include VAT, currency rules.
3. **Stock and MOQ** per product, colour and branding; lead times when stock is short.
4. **Compatibility matrix** for configurable products (fabric × weight × colour × size × method × position), and method minimums.
5. **Printing and setup pricing:** per method, position, colours and quantity. Until then they show as "Quoted".
6. **Delivery:** courier coverage and charges per emirate (Document 5), lead times, collection rules and instructions; checkout must collect the delivery address and contact (not collected on the product page).
7. **Size split:** confirm mixed-size runs are offered, per-size stock and any per-size minimum (today: allocation must equal the order quantity; prototype).
7a. **Custom quantity pricing:** confirm whether in-between quantities use the lower tier price (`customPricing: 'tier'`) or are quoted.
8. **Artwork:** real upload storage, virus scan, file rules, "upload later" and design-help policy and charges.
9. **Shareable estimate and official quotation:** saved estimates, reference numbers, quotation workflow (account or contact details).
10. **Cart and checkout** (not built; actions show a confirmation toast), wishlist persistence, compare page.
11. **Reviews:** only with a verified review source.
12. **Size guide** and T-shirt photography for every colour (front, back, detail).
13. **Care information** per product, if HAK wants it shown.
14. **Product statuses** from the product system (in stock, made to order, sourced on request, out of stock) instead of prototype values.
15. **Recommendations:** confirm whether “same branding method” is an acceptable related-products rule, or supply curated related products.
16. **Checkout and cart integration** to decide whether configured products can be paid directly or always continue as a quotation.

## Notes

- Icons stay at weight 300 (client decision, D-158), although the brief asked for 200.
- Global tokens are unchanged; all new styles are in `product.css`.
- Mock-up request, quotation and checkout are front-end only in this prototype.

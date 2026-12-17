# HAK Plus — Component guidelines

**v0.1.0, commerce components v2.31.0 (D-265).** Every component below is live in [`design-system.html`](../design-system.html), which also shows copyable HTML for each one. Styles live in `assets/css/components.css`; behaviour lives in `assets/js/main.js`, attached through data attributes.
Common to all components:
- Logical CSS properties
- Sentence-case labels
- Visible focus
- No hover-only information
- Semantic tokens only

---

## Buttons — `.hk-btn`
- **Anatomy:** optional leading or trailing icon (20 px) and a label.
- **Variants:**
  - default (primary, indigo)
  - `--secondary` (outlined)
  - `--accent` (orange, **ink text**)
  - `--neutral`, `--ghost`, `--link`, `--danger`
  - `--inverse` and `--inverse-outline` (on dark surfaces)
  - `--icon`
- **Sizes:** `--sm` 36, default 44, `--lg` 52 px. `--block` and `--block-mobile` make them full width.
- **States:** hover, focus-visible, active, `:disabled` / `aria-disabled`, `.is-loading` (keeps its width, blocks repeat clicks, `aria-busy`), `aria-pressed="true"` for selected.
- **Rules:** one primary per view. Use `<a>` for navigation and `<button>` for actions. Labels are verbs (“Request a quote”, “View collection”). Don’t create a style per label.

## Links — `.hk-link`, `--quiet`, `--nav`, `--editorial`, `--external`, `--footer`
- Always underlined or positioned as navigation.
- The editorial link carries a `.icon-dir` arrow. Use it only for “next step” links.
- External links: `target="_blank" rel="noopener"` plus an `open_in_new` icon and screen-reader text saying “opens in a new tab”.
- An unavailable destination uses `aria-disabled="true"` with no `href`.

## Form fields — `.hk-field`, `.hk-label`, `.hk-input`, `.hk-select`, `.hk-textarea`, `.hk-input-group`
- **Anatomy:** label (persistent), control, help text (`.hk-help`), and a message (`.hk-field-msg--error` / `--success`) with icon and text.
- **Input group parts:**
  - `__icon` (leading icon)
  - `__addon` (prefix or suffix such as AED or “pieces”)
  - `__action` (trailing button such as clear or show password)
  - `__select` (country code)
- **States:** hover, focus (indigo ring), filled, disabled, read-only (dashed), `aria-invalid="true"`, `.is-valid`, loading (spinner in the group).
- **Rules:**
  - Required fields are marked with `*` plus screen-reader text.
  - Use the correct `type`, `autocomplete` and `inputmode`.
  - Phone, email and SKU fields are `dir="ltr"`.
  - One column below 640 px (`.hk-form-grid`).
  - Values are kept on error.
- **Validation:** add `form[data-hk-validate]`.
  - Errors show on blur once a field has content, and on every field at submit.
  - The error summary (`[data-hk-form-summary]`) takes focus and links to each field.
  - **It never fakes a submission.**
- **File upload:** `.hk-file`, with a native input stretched over the drop zone. `data-max-mb`, `data-hk-file-list` and `data-hk-file-error` set the size limit, file list and error target.

## Selection controls — `.hk-check`, `.hk-switch`
- Native checkbox and radio inputs, styled. Indeterminate is supported.
- Group them with `fieldset` and `legend`.
- The switch is `button[role=switch][aria-checked]`. Use it only for settings that take effect immediately.

## Quantity stepper — `.hk-stepper[data-hk-stepper]`
- The input’s `min` is the MOQ; `step` and `max` are respected.
- A value below the MOQ snaps to the minimum and announces why through `role=status`.
- *Provisional: ordering rules are unconfirmed.*

## Tabs — `.hk-tabs`
- `role=tablist` (with an `aria-label`), `role=tab` (with `aria-controls`) and `role=tabpanel` (with `aria-labelledby`).
- Automatic activation, arrow keys (mirrored in RTL), Home and End, roving tabindex.
- Variants: default (16 px) and `--compact` (14 px). The list scrolls horizontally on narrow screens.
- Hide a tab whose panel would be empty.

## Badges — `.hk-badge` (`--brand`, `--accent`, `--eco`, `--solid`, `--offer`)
- General-purpose labels outside product cards (content tags, counters).
- **Product badges, attribute tags and stock** follow "Commerce components" below (`HK.badgesHTML`, `.hk-tag`, `HK.stockHTML`).

## Accordion — `.hk-accordion` (`--compact`)
- Structure: heading, then `button.hk-accordion__trigger[aria-expanded][aria-controls]`, then `.hk-accordion__panel[role=region]`.
- Closed panels are `inert`.
- `data-hk-accordion-single` allows only one panel open at a time.
- `expand_more` rotates on open.
- The mobile footer uses the same pattern (`.hk-footer__acc-trigger`).

## Dropdown and popover — `[data-hk-dropdown]` containing `.hk-menu` or `.hk-popover`
- **Menu:** `aria-haspopup="menu"`, `role=menu`, `menuitem` or `menuitemradio`.
- **Keys:** Arrow Down opens; arrows move; Home and End jump; Escape closes and returns focus; Tab closes. Outside click closes.
- `hk:select` fires with `{ value, label }` for radio menus.
- `--end` aligns the menu to the inline end.

## Tooltip — `.hk-tooltip-wrap` containing `.hk-tooltip[role=tooltip]`
- Supplementary text only, linked with `aria-describedby`.
- Shows on hover and focus after 300 ms, stays while hovered, and Escape dismisses it.

## Search — `.hk-search[data-hk-search]`
- Combobox (`role=combobox`, `aria-expanded`, `aria-activedescendant`) with a listbox panel.
- **Panel content:** recent searches (localStorage, safely wrapped), popular searches, grouped categories and products, a dedicated SKU-match heading, a loading state, a no-results state with suggestions, a clear button and a live-region result count.
- Data comes from `window.HK.searchData`. **Demo data only; no catalogue integration.**
- Below 1024 px the header shows a search button that opens a search sheet.

## Category card — `.hk-cat-card` (homepage `.hk-cat-cards`, D-86)
- **Anatomy:** a 1:1 `.hk-cat-card__media` tile on `--hk-warm-50`, with no border or shadow, holding a trimmed product photo (`assets/images/categories/`) at 12% padding with a multiply blend. It is followed by a centred name link (Inter 14/500, primary text) with a stretched `::after`.
- **States:** hover (`--hk-warm-100` tile, product scaled to 1.04), focus (ring on the tile), long names wrap. The last tile is `--all` (indigo, same size and radius).
- `--round` is an explored alternative and is **not approved for production**.

## Commerce components (D-265, v2.31.0) — the only product card, swatch, badge, price and stock

These are **global**. Every existing and future interface that shows a product uses them: homepage rows, the listing, product detail recommendations and best sellers, and later the cart, wishlist, comparison, quick view, reseller portal, product customisation and catalogue creation. A page passes data in; it never writes this markup itself.

- **Markup:** `HK.productCard()`, `HK.swatchesHTML()`, `HK.swatchDot()`, `HK.badgesHTML()`, `HK.priceHTML()`, `HK.stockHTML()`, `HK.actionHTML()` in `assets/js/main.js` (section "Commerce components"). Colour names and hex values: `HK.colours` (the catalogue reads the same map).
- **Styles:** swatches at the "Colour swatches — hexagonal" rule in `components.css`; card, badges, price and stock in the last "v2.31.0 — Commerce components" block of `components.css`. Tokens in `tokens.css` (`--hk-hex`, `--hk-swatch-*`, `--hk-badge-*`).
- **Showcase:** `design-system.html` → Hexagonal identity, Product card, Product badges, Colour swatches, Pricing and stock. Those demos call the functions above, so they always match the site.
- **Retired** (do not use for new work): `.hk-product` (design-system demo card), `.hk-shop-card--v3` / `--v4`, `.hk-shop-card__dot(s)`, circular `.hk-swatch` dots, per-page swatch sizes (`.hk-plp-card__swatches .hk-swatch`, `.hk-pdp-page .hk-opt-group .hk-swatch`), the `.hk-plp-card__img/__media/__attr/__cta/__fallback/__actions` card parts, and page copies of the price, stock, badge and action markup in home.js, listing.js and product.js. Their old CSS still sits in the layered file; remove it only in a planned clean-up.

### Product card — `HK.productCard(product, options)`
- **Anatomy, in this order:**
  1. product image (`.hk-shop-card__media` with `.hk-shop-card__img`, optional second photo `--alt`, `.hk-shop-card__fallback`)
  2. badges (`.hk-shop-card__badges`, top left)
  3. wishlist, compare (and quick view where it exists) (`.hk-shop-card__actions`, top right)
  4. product code and optional brand (`.hk-shop-card__code`, `.hk-shop-card__brand`)
  5. product name (`.hk-shop-card__name`, stretched link)
  6. specifications and capacity (`.hk-shop-card__specs`, one line from real attributes)
  7. hexagonal colour swatches (`.hk-shop-card__swatches`, small size)
  8. price (`.hk-price`)
  9. stock (`.hk-stock`)
  10. context-sensitive action (`.hk-shop-card__cta-wrap` with one `.hk-shop-card__cta`)
- **Variants** (`options.variant`), same structure, type and styling; a variant only hides parts:
  - `compact` — recommendations, best sellers, cross-sell: no specifications, 4 swatches.
  - `standard` — homepage rows: 5 swatches, specifications when the data has them, quick view.
  - `expanded` — the listing: specifications, 6 swatches, second photo on hover or focus, compare, list view (`listing.css`).
- **Do not** force every attribute into every variant, add a part, reorder parts, or restyle the card per page. A genuinely new part is a design-system change: document it here first.
- **Sizes and type:** card 1 px `--hk-color-border`, 12 px radius, 8 px padding, white. Image 1:1, 8 px radius. Code Inter 12/500 secondary; name Inter 16/500, two lines reserved in grids; specs Inter 14 secondary; price Inter 20/600 (18 below 640 px); stock 13 px; action 44 px, 8 px radius, Inter 14/600.
- **Product data:** `{ sku, brand, name, href, img, alt, badges[], specs, colours[], selected, price{}, stock, action{} , actionName }`. Options: `{ variant, id, cls, attrs, swatchMax, swatchAttrs, nameAttrs, ctaAttrs, wishlist{pressed, attrs} | false, compare{pressed, attrs}, quickview }`.
- **Product action** (client, 15 Dec 2026): every product card has one action, **View details** (the product page, with the chosen colour). `HK.productCard` enforces it: any other `action.kind` a page passes becomes `details`. No card adds to the cart or asks for a quote. One exception:
  - `sample` — Add sample (D-375, D-376): only on the Sample Kit page. Two states. Not in the kit: an outlined "Add sample" button, `aria-disabled` until a valid colour is chosen (label "Unavailable" for an unavailable product or colour; the page never picks a colour for the customer). In the kit: the shared `.hk-stepper` fills the action row (`qty`, `max`, `atMax` disables increase; at 1 the decrease shows a delete icon and removes the line). A caption under the action (`note`, `noteId`, `noteAlert` for the amber limit message) carries the colour, "Maximum N per product" and the units in the kit, and is linked with `aria-describedby`. The page re-renders only the card's action area and puts focus back on the same control. Never on other pages: elsewhere samples are not sold from a card.
- **Accessibility:** list item labelled by the name; the stretched name link covers the card, and swatches, actions and the button sit above it (z-index 2); the code reads "Product code HK91"; promotional prices read "Now … Was …".

### Product image
- Surface `--hk-neutral-50` (#F5F6FA) for the image; the information area is white.
- Square 1:1 in every card variant. Other proportions only through a documented variant (none today).
- Transparent PNG/WebP or white-background cut-outs; `mix-blend-mode: multiply` removes white backgrounds.
- `object-fit: contain`, 12 % padding (10 % on phones and in compact cards), so tall and wide products look optically the same size; centred.
- Hover (fine pointers): 1.04 zoom, or the second photo where one exists; keyboard focus shows the second photo too; nothing with reduced motion.
- A broken photo shows "Image unavailable" (handled once in main.js for every card).
- Photography rules: `photography-brief.md`.

### Product badges — `HK.badgesHTML(keys)`
- **Product card tags (D-484, client decision; supersedes the D-358 options).** Every `HK.productCard()` shows commercial tags as a **folded ribbon** (`.hk-shop-card--tags-ribbon`, the default) and material tags as **round icons** (`HK.attrTagsHTML`, placement `media`, the default; pass `attrTags: false` to hide).
  - **Product page (D-509):** the gallery image shows the same ribbon and the same material icons (D-512). There is one tag style for a product; never use the old rounded badge.
  - Ribbon: wraps over the image's start edge (6 px overhang into the card padding, D-486), 12 px from the top (8 px below 480 px); slanted end; a darker 6 px fold under the overhang, as if it folds behind the image; Inter 12/700 (11 px below 480 px), one line; two at most, 8 px apart; mirrors in RTL; forced-colours mode shows a bordered box.
  - Ribbon colours (client reference): New arrival gold `#E8AE32` with navy text (8.4:1); Best seller indigo 500 (10.8:1); Clearance orange 700 (5.6:1); Outlet teal `#0F6E5F` (6.1:1); white text on the dark ribbons. Only these four tags exist (D-485); Sale, Limited stock and Exclusive are retired and ignored if data still carries them. Tokens `--hk-badge-{new,bestseller,clearance,outlet}-ribbon`, `-ribbon-text`, `-ribbon-fold`.
  - Material icons: Eco-friendly, Recycled material, Natural material, Organic material; green icon in a white circle at the bottom start of the image (D-361), focusable, with tooltip; only from verified product data (`attrs`, from catalogue `eco`).
- **Commercial badges** (on the image), in priority order: `clearance` (Clearance) · `outlet` (Outlet) · `new-arrival` (New arrival) · `best-seller` (Best seller). Stock (limited, out of stock) shows only in the stock line. `out-of-stock` exists as a token pair but cards show out of stock in the stock line.
- **Two visible badges at most**; the function keeps the two highest priorities. Other applicable tags reach people through filters and product details.
- **Colours** — dark semantic fills, white text, all ≥ 4.5:1: sale amber 600 (5.0:1), limited amber 800 (7.1:1), new green 800 (7.1:1), best seller indigo 500 (10.8:1), exclusive indigo 800 (16.8:1), out of stock neutral 700 (10.2:1). Tokens `--hk-badge-*-bg/-text` in tokens.css. No page-specific badge colours, no pastels.
- **Type and size:** Inter 12/600, line height 1.4, sentence case; padding 4 × 10 px (2 × 8 below 480 px); 6 px radius; 12 px from the image's top and start edges; stacked 4 px apart; never wider than the image minus the action column.
- **Product attribute tags** as text (made in the UAE, customisable): `.hk-tag`, outlined, neutral text, 24 px tall, in filters, product details and comparison rows. On card images, material attributes appear only as the round icons above (D-361, D-484).
- Badges come from product data only.

### Colour swatches — hexagonal — `HK.swatchesHTML(colours, options)`, `HK.swatchDot(colour)`
- **The only colour control.** It replaces every circular product-colour swatch. It is not used for non-colour options.
- **Geometry:** regular hexagon, pointy top, width = height × 0.866, softly rounded corners — the `--hk-hex` mask shared with category and occasion tiles. Never stretched, rotated or re-rounded.
- **Sizes** (visible height / hit area): `xs` 14 px indicator only (`HK.swatchDot`, `.hk-swatch__dot--xs`); `sm` 20 / 28 px (`.hk-swatches--sm`, cards); `md` 24 / 32 px (default: quick view, comparison, wishlist, cart editing); `lg` 36 / 44 px (`.hk-swatches--lg`, product detail and customisation).
- **Border:** 1 px inner edge `--hk-swatch-edge` on every colour, so white and light colours stay visible on white.
- **Spacing:** hit areas touch on cards (sm, 0 gap), 4 px apart at md, 8 px at lg. On cards the visible hexagon lines up with the text edge.
- **Colour:** the real product colour from `HK.colours` (or the product data's own hex). Never adjusted to fit the brand palette.
- **Label:** the chosen name is always text — "Colour Black" in the product-page row heading, in the add-to-cart name on cards, beside the hexagon in filter chips and cart lines. `xs` indicators are `aria-hidden` and always sit next to the name.
- **States:** selected `aria-checked="true"` (2 px surface gap + indigo hexagon ring; a shape change, not colour alone; forced-colours outline) · hover, fine pointers only (neutral ring) · focus (standard 2 px focus ring on the hit area) · unavailable `data-stock="out"` (diagonal strike, colour still readable, still selectable, name reads "(out of stock)") · disabled `aria-disabled="true"` (40 % opacity + strike, skipped by arrow keys, name reads "(unavailable)").
- **Behaviour:** radiogroup with roving tabindex (main.js `initSwatches`, or the page's own handler with `data-hk-bound`). Arrow keys move and select, mirrored in RTL.
- **Responsive:** sizes do not change with the viewport; rows wrap; "+n" (with screen-reader text) after the variant's limit.
- **Colour filter chips** (`.hk-filter__colour`): an 8 px rounded chip with an `xs` hexagon, the name and a count; `aria-pressed`. Active-filter chips (`.hk-chip`) show the same hexagon before "Colour: Navy".

### Price — `HK.priceHTML({ type, value, was, unit, note })`
- `fixed` "AED 32" · `from` "From AED 24.50" · `promo` "AED 27.50 ~~AED 32~~" · `tiered` (quantity-based) "From AED 5.50 per piece" plus a note such as "at 1,000+ pieces" · `request` "Price on request" · `configure` "Configure for price".
- AED before the number, decimals only when needed, tabular figures, never "AED 0".
- The homepage keeps plain prices (D-103) until the client approves "from" and promotional prices there.

### Stock — `HK.stockHTML(key | { key, detail, qty })`
- On cards, price and stock share one line from 640 px; in a narrow row "Sourced to order" shortens to "Sourced" (D-267).
- Keys: `in` In stock (green) · `low` Limited stock (amber) · `mto` Made to order (indigo) · `sourced` Sourced to order (outlined dot, secondary text) · `out` Out of stock (red). Words always carry the meaning.
- **Product listing and cards:** product-family sellable stock by default. With exactly one colour filter on, the listing names the matching variant ("Black: in stock") when the data has `colourStock`; otherwise it stays at family level.
- **Product detail:** colour- or variant-level stock from the product data (`variantStock`), with pieces available when known.

## Filters and catalogue controls
- `.hk-filter` groups inside a compact accordion. Group types:
  - checkboxes with counts
  - single-choice pill chips: `label.hk-filter-chip > input[type=radio]` (input visually hidden) share the chip's selected state (`:has(> input:checked)`, D-270); use them for a required one-of choice in a form, such as the contact topic
  - category search
  - `.hk-filter__colour` toggle buttons (`aria-pressed`) with swatch and name
  - availability and MOQ
  - range slider (`.hk-plp-range`: two-handle `.hk-plp-slider` plus Min/Max number boxes, kept in step): price (only if pricing is approved, D-223) only (the units slider of D-269 is retired). One `RANGES` entry in listing.js per range; products with no figure are hidden while that range is set, and the help text says so.
  - **Quantity needed** (`.hk-plp-need`, client, 15 Dec 2026): one number box. In stock = enough pieces; made to order and sourced = the quantity reaches the minimum; out of stock = hidden. Cards then show the price for that quantity.
- `.hk-toolbar`: result count, sort menu, `.hk-viewtoggle` (grid or list, `aria-pressed`).
- `.hk-active-filters`: removable `.hk-chip`s and “Clear all”. Focus moves sensibly after a chip is removed.
- Below 1024 px the **same form element** moves into a drawer dialog, so there is no duplicated markup.
- Empty state with a clear action and a contact action.
- **Listing intro (D-518, current):** under the banner, three lines ending in "Read more"; open it is about five lines on a desktop screen, as one paragraph. Every category, subcategory and All products has text (catalogue.js `COPY` and `moreText`). There is no hexagon category row; ignore it in the next item.
- **Category and subcategory pages (D-371):** `products.html?category=<slug>` shows every product in the category; `&sub=<slug>` (one subcategory chosen) is the subcategory page. The breadcrumb is Home > Products > Category > Subcategory (category linked), the H1 and banner line follow the subcategory (`subInfo` in catalogue.js), and the tab title is "Subcategory – Category | HAK Plus". Under the banner, `.hk-plp-about` holds the category text (SEO): two lines, then a `.hk-link` button "Read more" / "Read less" (`aria-expanded`); hidden when the category has no text. On a category page with two or more subcategories, the hexagon row (`.hk-plp-occ`) lists "All <category>" (default) and its subcategories with counts, one at a time, in step with the sidebar Category filter; everywhere else the row is hidden (D-513).

## Pagination and navigation aids — `.hk-pagination`, `.hk-breadcrumb`, `.hk-steps-ind`, `.hk-backtop`
- **Pagination:** previous, numbers, ellipsis, next, `aria-current="page"`. Far pages and labels collapse below 480 px.
- **Load more:** a secondary button plus a progress bar.
- **Breadcrumb:** CSS-masked chevron separators (mirrored in RTL). `--collapse` shows only the last two levels on mobile.
- **Step indicator:** `aria-current="step"`; only the current label shows on mobile.
- **Back to top:** appears after scrolling 800 px.

## Editorial and promotional
- **`.hk-promo`** (base warm). Variants:
  - `--split` (two columns from 768 px; `--media-start` reverses the order)
  - `--brand`, `--sand`, `--full`
  - `--overlay` (scrim gradient, text always HTML)
- **`.hk-strip`:** a compact one-line promotion.
- **`.hk-bento`:** a 12-column asymmetric grid. Tiles: `--hero` (7 columns × 2 rows), `--tall` or `--wide` (5), `--third` (4); surfaces `--sand`, `--brand`, `--alt`. 2 columns on tablet and 1 on mobile. Each tile is one stretched link.
- **`.hk-solution`:** event and recipient card, 4:3, title, one-line text, optional tags.
- **`.hk-occasion`:** 4:5 sand card with a date line. `--current` marks the in-season card. Occasions need start, end and priority data, and expired ones never render.

## Printing and process
- **`.hk-service`:** editorial split. Media 5 of 12 columns, text 7 of 12. `--media-end` swaps them.
- **`.hk-print-card`:** icon tile, method name (stretched link), one-line description, and “Best for”. Works on light and `.hk-surface-brand`.
- **`.hk-process`:** an `<ol>` with zero-padded counters and an orange first-step rule.
  - `--h`: 4 columns from 1024 px.
  - default: 2 columns from 768 px.
  - `--v`: vertical.

## Benefits and trust
- **`.hk-usp`** item and **`.hk-usp-strip`** (supporting text hidden below 1024 px).
- **`.hk-stat`:** verified figures only.
- **`.hk-logos`:** approved client logos only. They show in greyscale and turn to colour on hover; the hover is decorative only.
- **`.hk-testimonial`:** approved quotes only.
- The whole trust section is hidden when there is no approved content.

## Conversion — `.hk-cta-split` containing `.hk-cta-card` (`--brand`)
Separate pathways for corporate bulk buyers (primary) and resellers (accent button).

## Announcement — `.hk-announce[data-hk-announce]` (`--warm`)
- Dismissed with `[data-hk-announce-close]`.
- Long text wraps; it is start-aligned on mobile.
- Hidden when nothing is active.

## Header — `.hk-utility`, `.hk-header`, `.hk-nav`, `.hk-mega`
- **Utility bar:** contact, WhatsApp, resellers, catalogue. Hidden below 1024 px.
- **Header bar:** logo, SKU-aware search, “Request a quote”, account, wishlist and cart (provisional).
- **Below 1024 px:** menu, logo, search button, cart.
- **Mega menu:** a trigger button (`aria-expanded`, `aria-controls`, `data-hk-mega-trigger`).
  - Opens on click, Enter or Arrow Down; hover is an enhancement on mouse devices only.
  - Escape closes it and returns focus; focus leaving closes it.
  - Parent categories form a vertical tablist. Subgroups are link lists. Each panel ends with one `.hk-mega__media` image (`--end`: keep the right of a wide banner; `--contain`: cut-out); the right-most column is `.hk-mega__quick` (D-499).
  - **Selected category (D-522):** same look as the current page in the account menu (`.hk-acct-nav__link`): soft indigo fill, square, edge to edge, 4 px indigo bar on the start edge. Change both together.
  - **Tiles (D-508):** subcategories always use the plain `.hk-mega__tiles` list: compact row, one fixed height, however many there are. Never add a larger tile or stretch tiles to fill the panel.
- **Do not redesign the header per page.**

## Mobile navigation — `.hk-mnav` inside `dialog.hk-dialog--drawer-start`
- Nested panels (`data-hk-mnav-target` / `data-hk-mnav-back`). Focus moves to each new panel and returns to the trigger on back.
- Quick actions (quote, WhatsApp) are pinned at the bottom.
- The panel stack resets on close.

## Footer — `.hk-footer`
- Contact block plus 4 link columns. Below 640 px the columns become accordions.
- Legal row and official social marks.
- **Use verified contact details only** (currently placeholders).

## Overlays — native `dialog.hk-dialog`
- **Variants:**
  - default modal (560 px), `--lg` (800 px)
  - `--drawer` (end side) and `--drawer-start`
  - `--sheet` (bottom on mobile, centred from 768 px)
  - `--lightbox`
- **Open and close:** `data-hk-dialog-open="id"` / `HK.openDialog(id)`.
  - Focus moves to `[autofocus]` or the close button.
  - The body is scroll-locked.
  - Escape, backdrop click and `[data-hk-dialog-close]` close it, and focus returns to the trigger.
  - Cleanup runs through a MutationObserver on `open`, so it works for every closing route.
- **Confirmation:** `role=alertdialog` with `form method="dialog"`; the safe choice is autofocused.

## Feedback
- **`.hk-alert`:** `--success`, `--warning`, `--error`, `--neutral`. Icon, title and text.
- **`HK.toast(msg, { type })`:** polite live region. Auto-dismisses after 5 s, pauses on hover or focus, and has a close button. Not for errors that need action.
- **Loading:** `.hk-spinner`, `.hk-progress` (determinate with ARIA values, or `--indeterminate`), `.hk-skeleton` (`--text`, `--media`).
- **Empty state:** `.hk-empty` with icon, title, text and actions.
- **Media fallback:** `.hk-media.is-broken` is added automatically when an image fails to load.

## Adding a component
1. Check that nothing existing fits.
2. Build it from semantic tokens.
3. Add it to `components.css` and the showcase.
4. Document it here.
5. Log it in `design-decisions.md`.
6. Re-validate responsiveness, accessibility and RTL.


---

## v0.2.0 — Homepage components

- **Hero banner — `.hk-promo--hero`** (extends `.hk-promo--split`). 5/7 split at ≥1024 px, 1/1 from 768 px, stacked with a 16:10 image below. Hero image eager + `fetchpriority="high"`. One H1, two actions; below 640 px buttons use medium size to sit in one row.
- **Supporting banners — `.hk-banner-row` > `.hk-banner-card`** (Option B). Background image (`__media`, cover, bottom-anchored), heading (`__title`) and one stretched link (`__link`) at the top. Card focus ring on `:has(:focus-visible)`. Configurable with `data-order`, `data-start`, `data-end` (`data-hk-campaign`). 4 columns ≥1024 px, 2 columns, 1 column <360 px. Art direction: keep the top-left area of photos clear for text.
- **Hexagonal category — `.hk-hex-grid` > `.hk-hex`**. `__frame` (SVG-masked hexagon via `--hk-hex-mask`; `::before` outline/focus ring, `::after` focus gap), `__shape` (fill), `__img` (cutout), `__name.hk-hex__link` (stretched link — the whole tile is the target). Variants `--brand`, `--accent` for rare emphasis only. Extra tiles carry `data-hk-more hidden` and a `[data-hk-show-more]` button (aria-expanded) reveals them.
- **Occasion grid — `.hk-occasion-grid`** with `.hk-occasion--scene` cards (image + body below). First in-season card gets `--current` (indigo, 2 columns); `.hk-occasion-grid--tall` (2 rows) only when ≥5 cards are visible.
- **Explorer — `.hk-explorer`**: `__list[role=tablist][data-hk-orientation]`, `__tab[role=tab]`, `__panel[role=tabpanel]` with media + `__body` + `__tags`. Orientation attribute is switched by JS at 1024 px.
- **Assistance — `.hk-assist`**: superseded by the D-280 Giftmate assistance blocks (`HK.assistHTML`, below). Never place mascots elsewhere.
- **Resources — `.hk-resources` > `.hk-resource`**: leading icon, `__text` (`__title` stretched link/button + `__meta` access note), `__trail` icon (download / lock / arrow).
- **B2B newsletter — `.hk-newsletter`**: `__intro` + form (`.hk-form-grid`, `__footer` with consent + submit). Use `data-hk-validate data-hk-custom-success`; listen for `hk:valid` to show loading and the prototype message.
- **External commerce link — `[data-hk-commerce-link]`** on `.hk-btn--secondary.hk-btn--sm.hk-header__shop` (desktop), mobile menu footer and footer list. `open_in_new` icon + screen-reader text. Destination from config only.
- **Shared helpers**: `.hk-utility__btn` (button styled as utility link), `.hk-footer__cols--5`, `.hk-surface-soft` (indigo-50 band).
- **Future-route links**: `a[data-route]` on the homepage show a notice naming the planned path until the page exists (home.js).

- **Header v0.5.0:** `.hk-topbar` (with `.hk-ticker`: `[data-hk-ticker]`, `[data-hk-ticker-item]`, prev/next buttons; expired items skipped, single item hides arrows, empty hides the ticker), `.hk-topbar__links` (`.is-accent` for the registration link), `.hk-search__filter` + menu (sets `data-scope` on the search; `main.js` filters results), `.hk-header__tools` / `.hk-tool` (icon + label; `.hk-tool__badge`; labels visually hidden and desktop-only tools hidden below 1024 px), `.hk-nav--bar` with `.hk-nav__cat-btn` (mega trigger) and `.hk-nav__callback`.

## v2.14.0 — Product detail components (`assets/css/product.css`, D-217)

Details: `documentation/product-detail.md`. Showcase: design system → Product detail.

- **Gallery — `.hk-gallery`:** scroll-snap track, thumbnails with `aria-current`, arrow keys (RTL aware), swipe, hover zoom on fine pointers, lightbox `dialog#pdp-lightbox`. Give every image an alt text naming the colour.
- **Option pill — `.hk-opt`:** global since D-270 (components.css v2.33.0; was product.css), so any page can use it, for example the Contact us "How can we help you?" choice (icon, label, `check_circle` at the end). A native radio or checkbox inside a `fieldset` whose `legend.hk-opt-group__head` shows the current value. `is-blocked` = ruled out by another choice (disabled, reason in `.hk-opt-group__note`). A checked option that becomes blocked stays checked and turns red; never change the customer's choice silently.
- **Option tile — `.hk-opts--tiles` + `.hk-opt--tile` (D-266):** the same `.hk-opt` control stacked as a tile (pictogram above the label, `check_circle` in the top corner when checked; checked, blocked and focus states unchanged). Use it only when every choice of an option has a picture: necklines and print positions as 48-grid line drawings (1.5 stroke, print area as a dashed `--hk-indigo-100` zone), other choices as Material Symbols. Pictures live in `OPT_ICON` (product.js), keyed `option:value`; options without pictures stay pills.
- **Radio card — `.hk-rcard`:** for choices that need a line of explanation (branding, printing method, delivery method).
- **Quantity — `.hk-qty`:** stepper with MOQ and stock messages below; each error offers a one-click fix.
- **Tier table — `.hk-tiers`:** native radios in rows; selected row soft indigo; rows below a minimum disabled with the reason; keep price, production and delivery in separate columns; the caption sits outside the scroll area.
- **Progress — `.hk-cfg-progress`:** reflects real completion (`is-complete`, `is-error`, `aria-current="step"`), each item links to its stage. Not a wizard: all stages stay open.
- **Upload — `.hk-upload`:** states empty, uploading, uploaded, error; compact variant for side panels. Container query wraps the actions below 26 rem. Announce changes through the built-in polite status.
- **Delivery — `.hk-delivery`, `.hk-collect`:** keep the customer's address and the HAK Plus collection point in separate blocks.
- **Estimate and summary — `.hk-cost`, `.hk-order`:** unknown charges read "Quoted" or "Calculated at checkout", never a guessed number. The conversion action stays `aria-disabled` until valid, and pressing it lists what is missing (`.hk-missing`).
- **Single-column grids** in `product.css` use `grid-template-columns: minmax(0, 1fr)` so wide content (tables, long words) never widens the page at 320 px.

### v2.15.0 additions (D-227)

- **Starting price — `.hk-pdp-from`:** lowest published tier price with its conditions; "Price on request" when no prices are published.
- **Size allocation — `.hk-size-split`:** allocates the order quantity; `__total` carries `is-complete` / `is-over` and a meter. Never sets the quantity itself.
  - **Several colours (D-447):** a colour option with `multiple: true` renders checkbox swatches; with two or more colours the split is always on and shows one `.hk-size-split__colour` row (swatch + name, then the size fields) per colour. Option values may carry `needs: { optionId: [valueIds] }` (D-445): values that do not fit are disabled (dashed `.hk-opt`) and a cleared choice is announced in a `role=status` note. Delivery choices with three options use `.hk-rcards--3` (D-449); estimate actions sit in `.hk-estimate__actions` (D-450).
  - **Photo tiles (D-459):** for choices the customer needs to see (hooks, clips, patches, holders), set `photos: true` on the option group: single groups render `.hk-opts--photos` tiles with a 4:3 picture and the label below; multi groups use the same tiles with checkboxes and the description inside the tile (D-460). Use real product photos (`img`), never icons; `none: true` for the "no" choice; without a photo a dashed "Photo to follow" placeholder shows. Keep text-only for choices that read clearly as words (width, length, packaging, sample).
- **Quotation path — `.hk-order__reason`, `[data-quote-primary]`:** when an order cannot be priced, replace checkout with an orange Request a quote and state why.
- **Action outcome — `.hk-order__done`:** role=status line under the actions; prototype outcomes must say nothing was sent.
- **Summary panel — `.hk-cfg-stage--summary`:** neutral background; product thumbnail via `.hk-order__product`.
- **Tier table:** container query (30 rem) hides the production and delivery columns and shows `.hk-tiers__lead` under the quantity.

## v2.16.0 — Unified product detail architecture (D-232)

- **Shell — `.hk-pdp__grid`:** areas `id`, `media`, `buy`. Mobile order: identity, gallery, purchase. Desktop (1024+): `media` column (2fr, about 40%) beside `id` and `buy` (3fr); `.hk-pdp__media` is sticky inside the grid and shows thumbnails when there is more than one image. On short desktop screens the gallery narrows to fit under the header (D-271) and only goes static below 560 px of height; never sticky under 1024 px. Build every product page with `shellHTML()` in product.js; only the purchase module differs.
- **Identity — `.hk-pdp__id` (D-239):** category link, H1, meta (SKU, availability), summary, price. No highlight chips or divider. The SKU (`.hk-pdp-id__sku`) is semibold deep navy at body-sm, so it is easy to find and quote (D-547); no box around it.
- **Product utility actions — `ul.hk-pdp-utils > li > button.hk-pdp-util` (D-272, global; replaces the D-241 icon buttons beside the purchase buttons and the D-271 icons beside the title):**
  - One component for every product detail page and variant: `toolsHTML()` builds it, `shellHTML()` puts it first in `.hk-pdp__buy` (after the identity and price, before the order section), `bindTools()` listens on it. Styles in components.css v2.35.0. Never write another wishlist / compare / share control on a product page.
  - Markup: `ul[role=list][aria-label="Product actions"]`; each button has `.hk-pdp-util__icon` (Material Symbols `favorite`, `compare_arrows`, `share`; weight 300 per D-158) and `.hk-pdp-util__label` (“Wishlist”, “Compare”, “Share”). Wishlist and Compare are toggles with `aria-pressed`; their visible name never changes.
  - Look: brand indigo (`--hk-color-text-link`), Inter body-sm medium, 8 px icon gap, 24 px between actions, no border, background or shadow, 44 px targets, a subtle `--hk-color-border-subtle` divider below. Hover: link-hover colour and underlined label. Focus: the standard focus ring. Active: indigo-800.
  - Selected: Wishlist shows a filled heart, Compare swaps to `check`; both labels turn semibold (shape and weight, never colour alone). Wishlist and Compare toast on add and remove; Compare keeps its limit of 4; Share uses the system share sheet or copies the link and confirms.
  - Responsive: one row where it fits, natural wrapping on narrow screens; sizes never shrink. Never beside the H1 or the purchase buttons at any breakpoint.
- **Product name — `.hk-pdp-id__title`:** full width of the information column, natural wrapping at the approved H1 size; no truncation, line clamp, size-by-length or manual breaks.
- **Order pattern for every product (D-243):** both purchase modules use `.hk-cfg-steps` (column count from `--steps`), `.hk-cfg-stage` cards, `.hk-cfg-opt` option rows (one open at a time) and the `.hk-order-sum` summary card. Build them with the shared helpers in `product.js` (`stepsNavHTML`, `stageHTML`, `rowHTML`, `setRow`, `setStage`, `Rows`, `initSteps`) rather than new markup. Catalogue products: Product, Quantity, Branding; branded rows (`method`, `position`) sit in `.hk-buy__brand-rows`, artwork and notes in `.hk-buy__brand-extra`.
- **Price — `.hk-pdp-price`:** `__line` (`__from`, `__amount` with `<small>AED</small>`, `__unit`), `__cond` for conditions (never smaller than body-sm), `__live` for the current configuration. Always pair a starting price with the quantity it needs. The amount is deep navy, semibold, at the h2 size with AED the same size as the figure, always smaller than the H1 (D-547); no panel behind it. “Price on request” stays at the h4 size.
- **Availability — `.hk-stock--in | --low | --mto | --sourced | --out`:** only from product data; made to order is indigo.
- **Configurator — step tabs `.hk-cfg-steps` (D-235):** `nav` with an `ol` of four links (`.hk-cfg-steps__tab[href="#stage-n"]`, number `__num`, label, sr-only status). Sticky under the header; the stage in view gets `aria-current="step"`; `is-complete` / `is-error` change the number. Stages `.hk-cfg__stages > .hk-cfg-stage` are always-open cards: `__head` (h3 `__title`, `__status`), `__lead`, `__body`, `[data-stage-errors]`.
- **Option rows — `.hk-cfg-opt` (D-235):** `h4 > button.hk-cfg-opt__trigger[aria-expanded][aria-controls]` with `__text` (`__label`, `__value`), `__status` (`is-selected | is-required | is-error`) and `__chev`; panel `.hk-cfg-opt__panel[role=region][hidden]` holding the `fieldset.hk-opt-group` (legend visually hidden). Configurable products (D-274): every row in step 1 starts open and each opens and closes on its own; nothing closes a row automatically. Catalogue products keep one row open at a time. Scroll margins add only the step-tab height; the root `scroll-padding` already clears the header.
- **Summary — “Your estimate” `.hk-order-sum.hk-order-sum--estimate` (D-271, D-273):** the one global pricing summary for every product page, two variants of the same markup and CSS (heading `h3.hk-cost__title`, `.hk-cost.hk-cost--flat` rows, `.hk-cost__total`, `.hk-order__reason`, `.hk-pdp-actions`). `.hk-cost--compact` and the “Order summary” card with `.hk-order__product`, `.hk-order__config` and a status are retired from product pages.
  - **Standard variant (catalogue products, `renderStandard`, D-312):** rows Quantity; Unit price (“On request” without a price; “Price for 100+ pieces” when `priceTiers` apply); Printing only when the customer adds a logo (method · position; an amount only when product data gives `branding.printPrice[method]`, otherwise “Quoted”); Processing time for stocked items or Production time when branded (`rules.fulfilment`, product `fulfilment` overrides); Estimated dispatch as a date in Monday-to-Friday working days; both “Confirmed in your quotation” when stock, sourcing or price must be confirmed; Shipping (“Calculated at checkout”). Collapsed **View price breakdown** (compact accordion, hidden without an amount): Product price (quantity × unit price), Printing when branded, VAT included, Estimated total; never zero rows. Bulk line (`.hk-order__hint`, “Planning a bulk order?”) under the actions from `fulfilment.bulkQuoteFrom` pieces, only while Add to cart is the main path. Total: “Estimated total” with the amount and “Including 5% VAT, excluding shipping”; “On request” when the price or printing is quoted; “—” with “Choose at least n pieces to see the total” below the minimum. Actions: Add to cart (primary indigo, `hk-btn`) and Request a quote (`hk-btn--secondary`) in two columns from 480 px; quote-only orders (branded, price on request, sourced, out of stock) show one orange Request a quote with the reason in `.hk-order__reason`. No configuration review: the few selections stay visible above. Stock and minimum problems show in `.hk-alert` inside the estimate when an action is pressed.
  - **Configurable variant:** see “Your estimate” below.
  - **States (both):** loading (`aria-busy`, skeleton lines), could not update (`.hk-alert--error` with Try again), price unavailable (“On request”), validation (alert or missing list naming each item). Responsive: labels and values wrap, amounts never truncate, buttons stay 48 px.
- **Your estimate, configurable variant — `.hk-order-sum--estimate` (D-271):** H3 “Your estimate”, then `.hk-cost.hk-cost--flat` with, in this order (D-311): Quantity; Unit price (“Estimated price for 100 pieces”); Printing or Embroidery with method and positions as helper (“Included, 1 position”, “1 included, 2 quoted”); Customisation only when chosen (“Quoted”); Production time (from the quantity tier, working days); Estimated dispatch or Ready for collection (a date: the longest production time in Monday-to-Friday working days from today, “If you order today”; “Confirmed in your quotation” on the quotation path); Shipping (“Calculated at checkout”, “No charge” for collection, an amount once known). Each value states its basis; unknown charges are never counted as zero. The total (`.hk-cost__total`, amount at h3 size; `dd.is-request` at h5 when there is no amount) is labelled “Estimated total” with one line such as “Including 5% VAT, excluding shipping” (“and quoted charges” when any apply). **View price breakdown** (D-311): the first `.hk-accordion__item` of the review accordion, collapsed, present only when there is an amount; `dl.hk-cost__rows.hk-cost__breakdown` with Product price (quantity × unit price), Printing “Included in unit price”, Additional print positions / Setup / Customisation as “Quoted”, VAT (included amount), Shipping only when known, and `.hk-cost__row--total`. Never a zero-value row. A required mock-up (`mockup.required`) adds an `.hk-order__hint` note under the actions. No thumbnail, name, SKU, status or explanatory paragraph in the summary. Loading: `aria-busy="true"` with `.hk-skeleton--text` lines and an sr-only status; error: `.hk-alert--error` with “Try again”, choices kept, checkout stays `aria-disabled` (shown in the showcase; used once prices come from a service).
- **Review your configuration — `.hk-accordion.hk-accordion--compact.hk-cfg-review` (D-271):** only for products with many interdependent selections (configurable products); never on the standard variant (D-273). Collapsed by default (panel `inert`). The trigger carries `.hk-cfg-review__count` (“2 to complete”, or `.is-complete` with a check and “Complete”, D-311). The panel holds `dl.hk-cfg-review__list` of `.hk-cfg-review__row` (`dt`, `dd.hk-cfg-review__value`, `dd.hk-cfg-review__edit` with an `.hk-link` “Edit” plus sr-only “<item>, step n”); `is-missing` / `is-error` rows add an icon and words, never colour alone. Below 480 px the value moves under the label. The shareable estimate dialog reuses the rows without Edit.
- **Collapsible step — `.hk-cfg-stage.is-collapsed` (D-271):** stages 2 onward hold `.hk-cfg-stage__recap` (`__summary`, `button.hk-cfg-stage__edit`) and `.hk-cfg-stage__main` (lead, body, errors). A stage collapses only when it is complete, the customer has changed something in it, and they then move to another stage or the summary (after the click finishes, or on keyboard focus); scroll position is held so nothing moves under the pointer. It opens again when it becomes incomplete, from Edit, or from any link to a field inside it. Stage 1 never collapses.
- **Step tab states (D-271):** current (`aria-current="step"`: underline and bold label), `is-complete` (check), `is-error` (“!”), `is-incomplete` (dashed warning ring, after the customer tried to continue) and upcoming (number). The sr-only text names each state.
- **Actions — `.hk-pdp-actions`:** two equal buttons or one full-width; on the configurable page the conversion button comes first (Continue to checkout or Request a quote, orange, D-164) and Request mock-up (outlined) second. Text links for shareable quotation and formal quote in `.hk-order__links`. `.hk-order__hint` says how many items remain and links to the first one (“Next: step 1, choose a T-shirt colour”); pressing a blocked action lists every missing item (`.hk-missing`) and marks those steps incomplete. Never show success for an action that did not happen.
- **Information — `.hk-pdp-info.hk-tabs` (D-237):** full width under the product area, rendered by `placeInfo()`. Sr-only H2 `#pi-title` labels `.hk-tabs__list[role=tablist]`; tabs `#pi-<key>-tab`, panels `.hk-tabpanel.hk-pdp-info__panel#pi-<key>` (H3 inside). Keys: `description | specs | branding | size-guide | care | delivery | downloads`. Select one from a control with `data-open-info="<key>"`. Never use an accordion or open blocks for this section.
- **Links:** a link with an icon is `.hk-link--editorial` (text, then a trailing 18 px `arrow_forward` with `icon-dir`; no underline at rest). Plain `.hk-link` is text only: never put an icon inside an underlined link. Add `.hk-link--btn` to either class when the element is a `<button>` (reset only).

## v2.38.0 — Giftmate brand characters (D-280)
Registered artwork only (`assets/images/giftmates/*.webp`, cropped from the client sheets). Never redraw, recolour, restyle, rotate into a new pose or generate artwork; ask the client for missing poses. One primary placement per page.

- **Image — `HK.giftmateHTML(pose, size, {alt})` → `img.hk-giftmate.hk-giftmate--{size}`.** Sizes: `avatar` (56 px circle on warm ivory), `empty` (88 px circle, white), `sidebar` (112 px tall), `story` (13–18 rem). Poses: `mrs-portrait`, `mr-portrait`, `mrs-waist`, `mrs-standing`, `mr-standing`, `mr-computer`, `mr-phone`, `couple-standing`, `mr-question`, `couple-hands` (both registered D-378), `mr-phone-portrait` (D-382). Decorative by default (`alt=""`); intrinsic width and height prevent layout shift; lazy loading.
- **Assistance block — `HK.assistHTML({variant, pose, title, text, cta, href, cls, titleAttrs, textAttrs})` → `.hk-assist.hk-assist--inline | --sidebar`** (`role="group"`, labelled by its title). One global component for every product assistance context (D-294): cool neutral surface `--hk-color-bg-alt` (the "Your estimate" surface), no border, shadow or gradient, card radius, padding 16 px block / 20 px inline. Inline: the registered portrait at 64 px in a white circle, vertically centred on the text; title in Gabarito h6 semibold, one line of Inter body-sm secondary, and a `.hk-link--editorial` link in brand indigo with a trailing arrow. Copy and mascot change by context (standard product: Mrs Giftmate, "Need help with branding?" / "Need help choosing?", "Chat with our team"; configurable product: Mr Giftmate, "Talk to our team"); the styling never does. The link defaults to WhatsApp with the sr-only text “on WhatsApp (opens in a new tab)”. Inline: product pages under “Your estimate”. Sidebar: listing page, below the filters, desktop only (the WhatsApp button and the empty state cover phones).
- **Giftmate Assist floating card — `.hk-gm-assist` (D-430).** One shared, non-modal card built only by `assets/js/giftmate-assist.js` from its central campaign list (six campaigns: homepage, listing, sample kit, branding, cart, quote). One Giftmate per card (`mrs-waist` for discovery, listings and samples; `mr-phone` for branding, cart and quotes), title, one line of text, optional eligibility note, one indigo `hk-btn--sm` action, optional `.hk-link` text action, close icon. Beside the WhatsApp button (above it on phones); no overlay, no focus move, at most one automatic card per tab session, never over purchase actions, summaries, sticky bars or the field in use. Never hand-write the card or add page-level timers: add or change a campaign in the configuration. Full rules, triggers and test switches: `documentation/giftmate-assist.md`. Showcase: design-system.html#giftmates.
- **Configurable product context:** the Mr Giftmate block names the first unfinished step (options → quantities → artwork → event date), then “Need a quotation for internal approval?”; text only changes, focus never moves.
- **Empty state:** `.hk-empty` with `hk-giftmate--empty hk-empty__giftmate` above the title. Listing: “Couldn’t find the right gift?” with Clear all filters and “Get gifting assistance” (WhatsApp); a search keeps “No results for …”. Future empty wishlist (Mrs) and empty cart (Mr) reuse it.
- **WhatsApp label:** `.hk-whatsapp__label` (Mrs avatar and “Chat with our team”) appears on hover or keyboard focus of the floating WhatsApp button, `aria-hidden` because the button keeps its own name; hidden below 640 px. The button still opens WhatsApp directly: no panel, no automatic opening.
- **Homepage bulk card:** keeps its original animated Giftmate pair with gifts (`brand/giftmate-animated.webp`, still image for reduced motion) in `.hk-bulk-card--mascot`; client instruction (D-292): do not change the homepage mascot. `.hk-bulk-card--giftmate` (Mr standing) is unused.
- **About composition — `.hk-giftmates`:** “Meet your Giftmates”, Mrs (Discover and personalise) and Mr (Configure and order) either side of the couple artwork from 768 px; stacked, art first, on phones.
- **Checkout and confirmation use D-507 (end of this file), which replaces the next line.**
- **Future patterns (documentation only):** checkout (one inline Mr block beside the order summary, never in payment or address fields, no money pose); order confirmation (both Giftmates in a thank-you composition only after the order system confirms; order details first; needs client artwork).
- **Prominence levels (D-378):** `HK.giftmateHTML(pose, size, {hideSm})` adds three half- or full-body sizes. Level 0: none (cards, steppers, checkout and payment fields, populated cart and kit lists). Level 1 `compact` (4.5 rem tall): beside a short intro, never among fields. In transactional dialogs use `mini` instead (D-382): a 40 px portrait in a cool-grey circle, centred on one line of text; Sample Kit request dialog = `mr-phone-portrait` (cropped from the approved phone pose). Level 2 `support` (6.5–8 rem): empty states and guidance; empty sample kit, Mrs half-body with “Let’s build your sample kit”, bottom-aligned on a hairline. Level 3 `feature` (8.5–11 rem): successful outcomes; sample request sent, Mr at his computer (says Sales will review, never ordered or dispatched). Access states and empty carts keep the `empty` portrait. Static art only, no animation on quantity changes; one prominent placement per viewport (the Sample Kit banner has none because the empty kit is beside it). **Missing artwork (ask the client, never draw):** a Giftmate holding or looking into an empty sample box, holding an open box of unbranded merchandise, packing a sample box, holding a packed sample box, and celebrating a placed order; until they exist the nearest approved pose is used and order confirmation shows no Giftmate.
- **Do not:** use Giftmates in product cards, navigation, filters, form fields (a level 1 figure beside a form's intro is allowed), payment, tables or beside prices; show two primary placements on one page; animate them; present them as AI chatbots.

## v2.40.0 — Corporate storytelling (D-286)

Styles in `assets/css/corporate.css` (block "D-286"); live at `design-system.html#co-story`; used on `about.html`. Every component sits on the global container and uses tokens only.

| Component | Classes | Rules |
|---|---|---|
| Photo slot | `.hk-co-slot`, `.hk-co-slot--dark` | Plain placeholder panel in the image's final ratio: a soft indigo wash, no graphic or label (D-289). `aria-hidden="true"`, `data-photo-needed="key"`. Replace with the real `<img>`; never a stock or generated stand-in for HAK Plus places or people. |
| Photo with caption chip | `.hk-co-photo`, `__caption` | Figure with a white caption chip (caption size, medium, shadow 1) at the bottom start naming the subject: showroom, founder portrait, printing, team (D-293, D-295). Not used on About us since D-299: the client removed every label above its images. A real photo goes straight into the figure as `img` and fills the slot ratio (`object-fit: cover`, media radius; D-303). |
| Text placeholder | `.hk-co-tbc` | An unstyled marker on copy HAK Plus must still supply or confirm (D-290). The founder message, vision, mission and milestone years are dummy copy (`data-proto`), listed in corporate-pages.md. |
| Section head row | `.hk-co-head`, `__text` | H2 at the start and a short text (with an optional `.hk-link--editorial`) at the end, bottom-aligned, from 1024 px; stacked below. Used by history, team and roadmap (D-295). |
| Who we are | `.hk-co-intro`, `__lead`, `.hk-co-story`, `__media`, `__body`, `__certs`, `__certs-title` | Centred H2 and lead (Inter h5 size, medium, primary, max 48 rem); then one 4:3 photo beside the supporting text (1 : 1 from 1024 px), with "Certified and accredited" and the homepage marks (56 px) in one row under a hairline (D-295). Since D-307 on About: `.hk-co-story--split`, H2 with the certification row beneath on the start side, heading-font intro and body-size text filling the end side (5 : 7, D-308), no photo. |
| Figures card | `.hk-co-figures.hk-on-dark` + `.hk-co-stats` | Contained navy card (banner radius) under the story: white Gabarito values, units (+, %) in indigo 200 (D-298), labels in indigo 100. 2 columns, 4 from 768 px (D-295). |
| Founder | `.hk-section.hk-co-founder`, `__grid`, `__portrait`, `__body`, `__statement`, `__text`, `__sign`, `__name`, `__role` | White band (D-300) after the story: a 1 px container-width hairline sits midway between the two sections (section top padding moves inside the container, above the grid). Portrait 4:5 beside the text (2 : 3 from 768 px, 4 : 6 from 1280 px). Message in Inter body-lg medium primary, supporting text secondary, signature with a 24 px indigo rule before the name. No pattern, quotation marks or CTAs (D-295). Portrait frame on indigo 100 (D-305; cool grey in D-304); a white-backdrop portrait multiplies onto it (D-304). Signature: name and role under a hairline the width of the text column, no dash or mark (D-305). |
| History timeline | `.hk-section.hk-surface-alt.hk-co-history` + the shared carousel (`.hk-carousel[data-hk-carousel]`, `.hk-carousel__track--4`, `__controls`, `__btn`), `.hk-co-timeline`, `.hk-co-milestone`, `__year`, `__title`, `__text` | Horizontal carousel, one milestone per slide (1.3 / 2 / 3 / 4 per view), arrows in the head row under the intro text, scroll-snap and swipe. Each slide starts with an indigo ring; a hairline runs on to the next ring. Year Gabarito h3 bold primary, title h6, text body-sm (D-296). Head (D-298, `.hk-co-head--nav`): H2 with its lead stacked on the start side, arrows on the end side bottom-aligned; below 560 px the arrows sit beside the H2 and the lead runs full width. Rings in royal indigo. On cool grey (D-300). |
| Vision and mission | `.hk-co-purpose__card`, `__item`, `__label`, `__statement` | One card (card radius) on cool grey, two halves with a hairline between from 768 px. Label: H2 in Inter body-sm semibold brand indigo with a 20 px line icon (visibility, flag); statement in Gabarito h5 primary (D-295). Since D-301 the band is white and the card is cool grey (`--hk-color-bg-alt`). |
| Values | `.hk-co-purpose__values`, `.hk-co-value-list`, `.hk-co-value-item`, `__icon` | H2 beside the list from 1024 px (3 : 9). Items: 28 px brand-indigo line icon, title Gabarito h6, text body-sm; 1 / 2 / 4 columns (4 from 1280 px). No cards (D-295). Icons (D-301): 24 px royal indigo glyph centred in a 56 px pointy-top hexagon in neutral 100 (`--hk-hex` mask). Title above the list; four in one row from 1024 px, 2 x 2 from 560 px (D-306). |
| Expertise | `.hk-co-expertise`, `__media`, `__body`, `__lead`, `__list`, `__item`, `__num`, `__title`, `__text` | On white. One photo (4:5 from 1024 px, 4:3 below) beside H2, lead and a numbered list (01–04 indigo caption, hairlines), then "Explore our services" (`.hk-btn-soft`). Rules between items and under the last, none above the first (D-299). |
| Team | `.hk-co-people`, `.hk-co-head`, `.hk-co-people__media` | Head row with text and "Explore careers", then the team photo across the container (16:9, 21:8 from 1024 px, banner radius) (D-295). |
| Roadmap | `.hk-co-ahead.hk-on-dark`, `.hk-co-roadmap`, `.hk-co-priority`, `__num`, `__title`, `__text` | Full-width navy band (padding = section gap). Four proposed themes, each under a white 16 % hairline: 01–04 in Gabarito h3 indigo, white title, indigo 100 text. No dates (D-295). The homepage catalogue honeycomb sits behind it (D-302: the same `::before` rules in components.css, selector shared with `main > .hk-co-ahead`; fades in towards the end side, bottom on phones). Pattern at half strength on this band (`::before` opacity 0.5, D-303). |
| Giftmates in grey hexagons | `.hk-co-gm`, `__intro`, `__lead`, `__text-intro`, `__list`, `__item`, `__hex`, `__art`, `__name`, `__role`, `__text` | Heading, a body-large lead and two short body-small paragraphs (5 columns, D-302) beside the two characters (7 columns), which sit in a centred 42 rem pair with a 40 px gap (D-303). Each character stands on the lower edge of a pointy-top hexagon in neutral 100, cut with the `--hk-hex` mask (no coloured hexagons); Mrs waist-up, Mr on the phone, never mirrored. Name (h5, Gabarito), role in brand indigo (D-298), text body small secondary, all centred. Two columns from 560 px; the second figure sits 4 rem lower from 768 px; heading beside from 1024 px. No CTAs (D-297). |
| Closing call to action | `.hk-co-cta` (retired) | Removed again at the client's request (D-296); About us ends with Giftmates and the newsletter. |

Since D-295 the team section is a head row with a wide team photo below (the D-288 contained panel with a card is retired).

## v2.57.0 — Cart and checkout (D-313)

Files: `cart.html`, `checkout.html`, `assets/css/checkout.css`, `assets/js/cart.js`. Scope: HAK Document 12 §10.4–10.9 (platform-agnostic). HAK's Figma cart and "Review & Checkout" frames are a layout reference, adapted to this system (brand orange for conversion, not their green; no table on phones). Showcase: `design-system.html#cart-checkout`.

- **Page frame — `.hk-flow`:** global container, breadcrumb, navy H1 (`.hk-h2.hk-flow__title`) with the item count, one supporting line, then `.hk-flow__grid`: main column plus a summary aside (`.hk-flow__aside`, sticky below the header from 1024 px). No page banner and no eyebrow.
- **Cart line — `.hk-cart-line` in `.hk-cart-lines`:** image, code, name (link to the product), `dl.hk-cart-line__meta` (colour with `HK.swatchDot` beside the name, branding method and position), `HK.stockHTML` with units, the shared stepper (`data-hk-stepper`, min = MOQ: 1 unbranded, 25 branded in the prototype), packaging select (product-level add-ons: standard included; gift wrap, special packaging and mug box quoted), unit price, line total and a "Printing: Quoted" figure for branded lines. Actions are text buttons: Edit (product page), Save for later, Remove. Container query: stacked below 44 rem, four columns above. `--static` is the read-only variant for the checkout review.
- **Quote basket — `.hk-cart-quote` (revised D-315):** sourced and quote-only items (Doc 12 §4.3, §7.1) stay out of the order total and checkout. Same section pattern as "Products to order": `.hk-flow__section-title` heading and one line, then one white card (`__box`) holding the lines and a footer (`__foot`, sunken) with the note "Price, minimum quantity and lead time are confirmed in the quotation" and the secondary Request a quotation. Quote lines show a single neutral figure "Price: In your quotation" (`dd.is-quoted`), no unit price and no warning colour; the quantity help reads "Minimum confirmed in the quotation". No dashed panel. One secondary "Request a quotation" opens a dialog with contact details, delivery emirate, needed-by date, instructions and reference photos or videos (`.hk-file`); the prototype outcome says nothing was sent.
- **Order summary:** `.hk-order-sum` + `.hk-cost.hk-cost--flat`. Rows: Items (products · pieces), Products subtotal, Printing and branding "Quoted" (only with branding), Packaging add-ons "Quoted" (only when chosen), Shipping "Calculated at checkout". Total "Estimated total", note "Including 5% VAT, excluding shipping (and quoted charges)". Never show an invented discount or charge.
- **Promo code — `.hk-promo-code`:** floating-label input with a secondary Apply; the message (`role=status`) says the order system validates codes; no discount appears in the prototype.
- **Cart actions:** orange "Continue to checkout" (the only conversion button), ghost "Save cart as draft" (Doc 12 §10.3), and text buttons for the proforma invoice and preliminary packing list (Doc 12 §10.4). Benefits strip and the Recommended and Best sellers rows reuse the homepage markup unchanged; cards come from `HK.productCard` compact.
- **Checkout section — `.hk-ck-step`:** card with a round number (`__num`, indigo when the section's required fields are valid), H2 in navy and an optional `__text`. One scrollable page (Doc 12 §10.6): 1 Customer type (sign in, create an account, guest), 2 Your details (buying as: company, reseller or distributor, myself; name, company, designation, email, mobile, PO reference, TRN), 3 Delivery, 4 Packaging and add-ons, 5 Payment, 6 Review and place order. Steps indicator — `.hk-steps-ind--nav` (D-314, checkout only): one step per numbered section (Account · Details · Delivery · Add-ons · Payment · Review). Each step is a link (`.hk-steps-ind__link`, 44 px target) to its section, with `aria-current="step"` on the current link. The mark (`__mark`) shows the section number, or an indigo tick with "(completed)" for screen readers once the section is valid and the customer has reached it, so optional sections are not ticked before they are seen. The current step keeps its number. Below 640 px the labels are hidden visually and `.hk-flow__steps-status` reads "Step n of 6: Name". No icons above the steps: the labels and section numbers carry the meaning.
- **Choices:** `.hk-rcard` everywhere (customer type, buyer type, delivery method, payment method). `.hk-rcard__price` states the charge (Free, Quoted, Live DHL rate at review); `.hk-rcard__reason` explains why an option is disabled. Cash or card on collection needs Collect; credit terms need a signed-in approved account.
- **Delivery (Doc 12 §10.7):** HAK Plus courier in the UAE (quoted by cartons and zone), Collect from HAK Plus (free, `.hk-collect` with the headquarters address), DHL Express international (live rate at review), your own courier. Address fields appear only for courier and DHL (emirate for the UAE, country for DHL); "Use this address for this order only"; several addresses by Excel or CSV upload with a template link; needed-by date and delivery instructions.
- **Order add-ons — `.hk-addon` in `.hk-addons`:** checkbox card with an indented `__detail` (greeting card message, stickers per carton 1–4 with the charge formula, re-packing formula, express production) and `__charge` "Quoted". White-label delivery is for resellers; re-packing for resellers and corporate buyers; otherwise disabled with `__note`.
- **Payment (Doc 12 §10.8):** card or online payment, payment link by email, bank transfer (optional slip upload, processed after finance approval), cheque, cash or card on collection, credit terms. A neutral alert states the cash-customer terms: with printing 50% advance and 50% on delivery; without printing 100% in advance. NCND is not shown until HAK defines it.
- **Review — `.hk-ck-review`:** customer, contact, delivery, add-ons and payment with a Change link to each section, then the read-only cart lines, the terms checkbox and the orange "Place order". The outcome (`.hk-order__done`) says no order was placed, no payment was taken and nothing was sent, and describes the live confirmation (order number such as WEB-10452 by email, salesperson confirms).
- **Validation:** `form[data-hk-validate][data-hk-custom-success]` with `[data-hk-form-summary]`. Fields inside hidden blocks are disabled so they are skipped. Since v2.57.0 the shared validator checks a radio group once (its first radio, which carries the `id` and `data-hk-name`) and shows one message after the group; required selects and radios read "Choose …".
- **Giftmates:** one Mr Giftmate `HK.assistHTML` block under the summary (cart: "Ordering for a large team?"; checkout: "Questions about your order?"); the empty cart uses `.hk-empty` with Mr Giftmate. Never in lines, forms, payment or prices. The order confirmation page (both Giftmates) waits for the real order system.
- **Header cart link:** `a.hk-tool[data-hk-cart-link]` → `cart.html` on every page (was a `data-route` placeholder). The prototype cart lives in `sessionStorage` for the tab; `cart.html?state=empty` previews the empty state.

## v2.60.0 — Sign in and registration (D-316)

Files: `login.html`, `register.html`, `assets/css/account.css`, `assets/js/account.js`; loads `checkout.css` for the shared frame. Scope: HAK Document 12 §3.1–3.6 and Appendix B (B.1 corporate form, B.2 reseller form, B.3 UAE delivery zones). HAK's Figma "Login Page", "Customer Account Application Type" and account form frames are a layout reference only.

- **Sign-in layout — `.hk-auth`:** form card (`__card`, navy H1, one line, form, `__alt` with Create an account and Register as a reseller) beside a navy panel (`__panel`, `.hk-checklist` on dark, `__panel-foot` for the guest limits). Stacks below 1024 px. The Sign in button is the primary indigo button, full width; orange is not used on this page.
- **Password field — `.hk-field--reveal` + `.hk-field__reveal`:** floating-label input with a 44 px show/hide button at the inline end, wired by `data-hk-password-toggle` (main.js). `autocomplete="current-password"`.
- **Forgot password:** `dialog#forgot-dialog` with one email field; the result says no email was sent.
- **Floating select and date (components.css v2.60.0):** `.hk-field--float` now also takes `.hk-select` and `input[type=date]`; put the label after the control. Empty (the `value=""` option, or no date) they rest like an empty input, label inside; focused or filled the label floats (D-322). Every floating select needs a first `<option value="">`. Use it in long forms so text, select and date fields in one row line up.
- **Registration frame:** `.hk-flow` + `.hk-flow__grid`, sections are `.hk-ck-step[data-rg-step]` with the navigable steps indicator (D-314). Account type first (`.hk-rcards--3.hk-rg-types`, three across from 1280 px, stacked below). Sections and fields that depend on the account type carry `data-rg-types="personal reseller corporate"`; fields that depend on an answer carry `data-rg-when="key=value|value"`. Hidden blocks disable their fields; section numbers and step marks are renumbered for the visible sections.
- **Conditional wrapper — `.hk-rg-if`:** `display: contents`, so the wrapped fields stay in the parent `.hk-form-grid`.
- **Repeatable group — `.hk-repeat`:** `__list` of bordered `__item`s (title + Remove, hidden when only one is left) built from a `<template>`; `__add` is a small secondary button. Used for websites, owners, contacts, delivery addresses and colleague logins. The first contact is "Main contact".
- **Checkbox — `.hk-check` (D-493):** every checkbox is the brand hexagon (SVG background on the native input; states: default, hover, checked tick, indeterminate dash, error, disabled; dark newsletter variant). No modifier needed; radios stay circles.
- **Checkbox group — `.hk-check-grid`:** multi-select options in auto-fill columns (13 rem); `--inline` for Yes/No radio rows. Legends show "(optional) · choose any".
- **What happens next — `.hk-next-steps`:** numbered list (indigo-outlined circles, D-322) in an `.hk-order-sum` aside; the steps differ for personal and company accounts.
- **Outcomes:** sign in, reset link and registration all end with a `role=status` message that says nothing was sent and no account was created, then what would happen on the live site.
- **Giftmates:** one Mrs Giftmate `HK.assistHTML` block per page (help), never inside a form.
- **Every page has one Giftmate placement (D-364).** Careers: Mrs block in the apply column (Contact us). Saved concepts: Mrs block under the list; Your choice concepts: Mr block under the list; both hide while the list's empty state (Mr Giftmate) shows.

## v2.61.0 — Cart refinement (D-317)
- **Cart title row — `.hk-flow__head--split` (was `--cart`, renamed in D-318):** H1 and Continue shopping (`.hk-flow__head-link`) on one row; `.hk-flow__count` (orderable products · quote items) and the intro below.
- **Cart line columns:** from 44 rem the grid is `6rem | info | 14rem | 9.5rem`, fixed, so controls and prices never shift; the stepper fills the control column (minus | value | plus, equal buttons) and matches the packaging select.
- **Status values:** "Quoted" is `.hk-badge.hk-badge--brand` in cart lines and `.hk-cost` rows (`dd.is-quoted`); amber `is-pending` is only for real warnings.
- **Row actions — `.hk-cart-line__action`:** one neutral style for Edit, Save for later and Remove; Remove is never louder, error colour on hover only.
- **Promo — `.hk-promo-code__row`:** joined control, input and Apply share one border, height and radius. Never `.hk-promo` (that is the promo banner; its radius and clipping cut the field's corners).
- **Utility buttons — `.hk-cart-util`:** bordered, 44 px, icon + label, equal width in `.hk-order-sum__links` (two across, stacked when narrow). For document downloads in a summary, not for primary actions.
- **Quote basket:** `.hk-tag` "Quote only" beside the heading (`.hk-flow__bar--start`).

## v2.62.0 — Checkout refinement (D-318)
- **Split title row — `.hk-flow__head--split`:** H1 plus one secondary link or small ghost button on the same row (cart: Continue shopping; checkout: Back to cart). Replaces `.hk-flow__head--cart`.
- **Section states — `.hk-ck-step`:** `.is-current` (solid indigo number), `.is-complete` (indigo tick), `.hk-ck-step__state` with `.is-complete` ("Complete") or `.is-attention` ("Needs attention"). Never show both; nothing while untouched.
- **Compact section — `.is-collapsed` + `.hk-ck-step__summary`:** after Continue on a complete section; summary lines (first line semibold) and a small secondary Edit button. Fields stay in the form. Use for sections the customer has finished, never for the final review.
- **Section foot — `.hk-ck-step__foot`:** one secondary "Continue to {next step}" button, end-aligned, full width on phones. Calls `HK.checkFields(section)` when incomplete.
- **`HK.checkFields(container)`** (main.js): runs the shared field messages for part of a `data-hk-validate` form and returns the invalid fields.
- **Option card status — `.hk-rcard__price`:** one neutral brand status for every option (Quoted, Free, Live rate, No HAK Plus charge); `.hk-rcard__reason` gives the reason an option is unavailable, with a lock icon.
- **Add-on row — `.hk-addon` + `.hk-addon__status`:** checkbox and title, status badge at the end; unavailable rows grey with the reason under the title.
- **Sticky summary — `.hk-flow__sticky`:** wraps `.hk-order-sum` in `.hk-flow__aside`; only the summary sticks (from 1024 px), capped to the viewport.
- **Info notices in forms:** `.hk-alert--info`, not `.hk-alert--neutral` (neutral reads as a disabled field).

## v2.63.0 — Sign-in refinement (D-319)
- **Agent and account notices on auth forms:** `.hk-alert--info` (with `.hk-auth__note` for spacing), never loose help text or `--neutral`.
- **New-account block — `.hk-auth__alt`:** one secondary button (Create an account) plus one `.hk-link--editorial` text link (Register as a reseller); never two equal buttons.
- **Benefit list on navy — `.hk-auth__list`:** with `.hk-checklist`; thin `check` icon, 18 px, light indigo, regular-weight labels. The orange `check_circle` checklist stays for marketing panels only.
- **Panel foot — `.hk-auth__panel-foot`:** divider, info icon and text; for the guest note.

## v2.64.0 — Registration refinement (D-320)
- **Progressive sections (long forms on one page):** only the current `.hk-ck-step` is open; others get `.is-collapsed` and show `.hk-ck-step__summary` with Edit (Open when not started). Never fold with `[hidden]`: fields inside it are disabled and skip validation. The final review section never folds.
- **Section states:** `.hk-ck-step__state` with `.is-complete` (green), `.is-attention` (amber, after Continue or a failed submit) or `.is-incomplete` (secondary text, left unfinished).
- **Continue:** `.hk-ck-step__foot` button named after the next section ("Continue to contacts"). Complete → fold and open the next; incomplete → `HK.checkFields(section)` and focus the first invalid field.
- **Failed submit:** open the first section with an invalid field and focus that field; error-summary links open the section before focusing.
- **Long steps indicator — `.hk-steps-ind--long`:** more than six steps; marks plus `.hk-flow__steps-status` below 1280 px.
- **Subgroup headings:** `.hk-ck-step__sub` before each group; split form grids only between direct-child fields, never inside `.hk-rg-if`.
- **Uploaded file — `.hk-file.has-file`:** set by main.js; the drop zone folds to a compact "Replace file" row and the file list names the file. Show required or optional, formats and size on every upload.

## v2.65.0 — Gift sets, customisation and quote request (D-321)
- **Gift set model:** `kind: 'giftset'` with `kit { unit, items[{ id, sku, name, qty, img, methods, positions, available }], addons[] }` in product-data.js. product.js renders the gift set template; sets available = the item with the lowest stock. Never price branding, personalisation or packaging: they read Quoted.
- **Set contents — `.hk-kit-list` / `.hk-kit-item`:** thumbnail, name, "1 per set" and techniques. Read-only.
- **Item branding card — `.hk-gs-item`:** one per item on the customise page: head (image, name, SKU, "Brand this item" checkbox), body with print position (`.hk-opt`) and technique (`.hk-rcard`). The body is hidden and its fields disabled when the item is not branded.
- **Customise page:** progressive sections (v2.64.0 rules), "Your estimate" aside with a "View price breakdown" accordion, one row per print position. A total that is not a figure yet uses `dd.is-request`.
- **Quote request page:** quote lines use cart.js `lineHTML(l, { quote: true })`; a gift set line (`l.kit`) lists its items. "What happens next" sits inside the sticky summary card as `.hk-order-sum__next`, never as a second sticky card.

## v2.68.0 — Sign-in hero (D-324)
- **`.hk-auth-hero`:** navy panel with a decorative mosaic of five high-resolution HAK Plus lifestyle photos (`.hk-auth-hero__media`, aria-hidden, `object-fit: cover`; D-326) under a navy wash; intro (`__title` display line, `__text`, `__note`) and the `.hk-auth__card` on top. Put the card first in the markup; it moves to the end column from 1024 px.
- **Account benefits — `.hk-auth-perks`:** two solid navy cards on the hero; the reseller and corporate card has an orange top edge and plus marks (D-325). No labels above the card titles.
- **Company agents — `.hk-auth__agent`:** one line with an info icon under Sign in (Doc 12 §3.4). No account-type selector on sign-in (D-325).
- **Paired secondary actions — `.hk-auth__alt-actions--pair`:** two equal buttons, stacked below 480 px.

## v2.71.0 — Page-ending section (D-327)
- **`.hk-section--page-end`:** add to a section that is the last child of `main` and sits straight on the light footer (for example the trust strip on sign-in). It removes the section padding and the footer's top margin; the footer's own padding is the gap. Do not use it when more sections follow.

## v2.74.0 — Registration pickers (D-331)
- **Contact picker with "Add a new contact":** a `select` with `data-rg-contacts data-rg-contacts-new` and a `data-rg-key`; a `data-rg-when="key=new"` block holds the new contact fields.
- **Several contacts:** `fieldset[data-rg-contact-checks]` renders one checkbox per contact entered.
- **Map pin:** `.hk-rg-locate` button `[data-rg-locate]` fills the delivery map link from the browser location, with a polite status line.
- **Guest link on sign-in:** `.hk-auth__guest` holds one `.hk-link--editorial` link under the account buttons.

## v2.75.0 — Gift set approval, quote table (D-332)
- **Approval type:** radio cards (`.hk-rcards--2`) named `approval`; "Match a previous order" reveals a required order-number field.
- **Quote items table:** `.hk-qr-table` with `.hk-tiers.hk-tiers--static` (no row selection); first column ticks rows for the PDF; `[data-qr-pdf]` prints only ticked rows (`body.hk-printing-quote`).
- **Floating-label select and textarea** (`.hk-field--float-select`, `.hk-field--float-textarea`) are now global in components.css; use them on any form.

## v2.76.0 — Item thumbnails, add-on description (D-334)
- **Item thumbnails:** wrap the photo in `div.hk-media.hk-media--contain` plus `.hk-gs-item__media` or `.hk-kit-item__media`; never give the `img` its own background.
- **Add-on description:** `p.hk-addon__desc` for a plain description; `p.hk-addon__note` only for why an add-on is unavailable (it shows a lock).
- **Stepper:** `.hk-stepper` keeps its own width inside a flex-column field; do not stretch it.

## v2.77.0 — My Account area (D-336; tables refined in v2.84.0, D-344)
- **Shell:** `.hk-acct` (sidebar plus main column); `.hk-acct-nav` holds the Doc 12 section groups, mark the current link with `aria-current="page"`. Stack main-column blocks in `.hk-acct-stack`.
- **Cards and sections:** `.hk-acct-card` with `.hk-acct-sec` heading rows; `.hk-acct-hero` for the welcome block; `.hk-acct-quick` for quick actions; `.hk-acct-stats` for counts; `.hk-acct-benefits` (check icons on light backgrounds; `.hk-checklist` is for dark panels only).
- **Lists and tables:** `.hk-acct-table` on `.hk-tiers.hk-tiers--static`; `.hk-acct-item`, `.hk-acct-thumb`, `.hk-acct-mini`, `.hk-acct-dl`, `.hk-acct-addr`; filter chips `.hk-acct-filter` with `.hk-acct-filter__count`; bulk bar `.hk-acct-bulk`.
- **Concept lines:** `.hk-concept-lines` is a container (three columns from 40rem); the selling price uses `.hk-input-group` with an `AED` icon slot. The summary reuses `.hk-order-sum`; its actions sit in `.hk-acct-sum-actions`, where long labels wrap.
- **Print:** `.hk-concept-print` is shown only with `body.hk-printing-concept`; never print the reseller's cost.

## v2.78.0 — Option pictures, Design it online (D-337)
- **Print position tiles:** give a kit item a `shape` and add its drawings to `POS_PIC` (gift-set.js, 48 grid, `.hk-opt__line` plus a dashed `.hk-opt__zone`); tiles show only when every position has one.
- ~~Radio card with photo (`.hk-rcard--media`)~~ retired in D-338: printing techniques are method tiles everywhere (see v2.79.0).
- **Design it online:** an artwork route that opens the PrintXpand design tool; the step is complete only when a design reference (`designRef`) comes back.
## v2.79.0 — Printing method tiles everywhere (D-338)
- **One look for printing methods:** every printing method or technique choice (standard product, configurable product, customise gift set) is the option tile `.hk-opts--tiles` + `.hk-opt--tile` with the method's Material Symbol in `.hk-opt__pic`, as on the configurable product page (D-266).
- **One icon per method:** the icon lives with the method in product-data.js (`D.methods[k].icon`): laser `stylus_laser_pointer`, pad `approval`, screen `format_paint`, UV `print`, 360° UV `360`, embroidery `gesture`, heat transfer `iron`, DTF `imagesmode`, debossing `texture`, sublimation `water_drop`. product.js builds its `method:` pictograms from it; never hard-code a method icon in a page script.
- **Short description:** the chosen method's note shows under the tiles in `.hk-opt-group__help` (`aria-live="polite"`); hidden until a method is chosen.
## v2.80.0 — Option headings and tile size (D-340)
- **Option heading with the choice beside it:** every option group with tiles (configurable product rows, gift set Print position and Technique) shows the label (`.hk-cfg-opt__label`, Inter 14/600) and the chosen value right after it (`.hk-cfg-opt__value`, Inter 14/400, link colour, 8 px gap; under the label below 480 px). No choice yet: "Not selected" in muted text (`.hk-cfg-opt__value.is-missing`). Outside an accordion row the heading is a `legend.hk-cfg-opt__text`.
- **One tile size:** `.hk-opts--tiles` uses fixed 108 px (6.75rem) columns on every page, so tiles, icons (48 px box, 32 px Material Symbol) and labels (Inter 14/500) are the same everywhere; below 380 px two equal columns fill the width.

## v2.82.0 — One step indicator style (D-342)

- `.hk-steps-ind--nav` (checkout, quote request, registration, gift set customisation) matches the product page `.hk-cfg-steps`: centred mark + label tabs on a single bottom rule, 24 px mark, 14 px medium label, current = semibold + navy mark + 2 px indigo underline, complete = green tick mark.
- Phones (< 480 px): mark above a 12 px label; long labels wrap. Five or more steps: marks only below 640 px (1280 px with `--long`), and `.hk-flow__steps-status` names the step.
- The segment bars (`.hk-steps-ind__bar`) are hidden in the nav variant; the plain `.hk-steps-ind` keeps them.

## v2.84.0 — Account tables, statuses and states (D-344)
- **Table:** `.hk-tiers.hk-tiers--static.hk-acct-table` plus `--concepts` or `--choices` inside `.hk-tiers-wrap.hk-acct-table-wrap`. Give numbers `.is-num`, dates `.is-date`, every body cell a `data-label` (used when rows stack), and the last column a visible "Actions" heading (`.hk-acct-table__act`).
- **Row actions:** wrap them in `.hk-acct-acts`: the primary action first (View, Edit, Order again), then `.hk-btn--icon.hk-btn--ghost.hk-acct-acts__delete` with an `aria-label` naming the item. Delete keeps its confirmation.
- **Status badges:** neutral `.hk-badge` = still with you (Open, Saved); `--brand` = with HAK Plus (Quote requested); `--eco` = done (Ordered, Delivered). Never warning colours for information.
- **Selectable rows:** the checkbox is an `.hk-check.hk-acct-pick` in `.hk-acct-table__pick`; a row that cannot be selected is disabled with `aria-describedby` giving the reason.
- **States:** skeleton rows (`tr.hk-acct-skel`) in the markup until data renders; `.hk-empty.hk-acct-noresults` with a reset action; `.hk-alert--error.hk-acct-error` with Try again; `.hk-empty` with the next action when there is nothing saved. Notes: `.hk-alert--neutral.hk-acct-note` inside the card.
- **Summary cards:** `.hk-acct-stats` (dt then dd in the source; the number shows first).
- **Disabled buttons:** use the disabled tokens only; do not add opacity.
- **Quick action icon tiles (v2.85.0, D-345):** `.hk-acct-quick__item` icons sit in the brand hexagon (`--hk-hex` mask, width = height × `--hk-hex-ratio`), brand-soft fill.

## v2.86.0 — Print areas on configurable products (D-346)
- **Data:** an option `{ id: 'position', type: 'areas', values: [{ id, label, methods: [...] }], def, setup, colours: { screen: [1, 2, 3, 4] }, sizes }`. The `method` option stays as the list of method labels; the row is not shown when an areas option exists.
- **Markup:** `.hk-areas` > `.hk-areas__nav[role=tablist]` (`.hk-areas__tab[role=tab]`, `.is-on` when printed) + `.hk-areas__panel[role=tabpanel]` (`.hk-areas__head`, `.hk-areas__group` fieldsets with `.hk-areas__label` legends, `.hk-areas__foot` checkbox). Method choices reuse `.hk-opt--tile` with the method icon; other choices reuse `.hk-opt` chips.
- **Behaviour:** choosing a setting adds the area; the checkbox removes it. The first area on is included in the unit price, others are quoted; never show an amount per area without data. Arrow keys, Home and End move between tabs.
- **Configurator steps:** Product, Quantity, Design. Delivery is chosen at checkout.

## v2.87.0 — Configurator form refinement (D-347)
- **Option row status:** one of Complete, Required, Optional, Needs attention, always in the row's status slot. Do not show Default.
- **Subgroups:** list `groups: [[heading, [option ids]]]` on the product; headings only for groups of two or more options.
- **Step status:** "N selections remaining" (step 1) or "N items remaining" from the step's missing list; never a vague "In progress" when the count is known.
- **Add-on cards** (`.hk-addons` > `.hk-addon`) are a shared component in components.css: checkbox + name, `.hk-addon__status` badge, `.hk-addon__desc`. Use them for optional extras anywhere.
- **Even buttons:** `.hk-opts--even` for sets of short equal choices (sizes).
- **Disabled buttons:** use `disabled` when a click should do nothing; use `aria-disabled="true"` when a click should explain what is missing (it stays clickable).

## v2.89.0 — Configurator: honest progress and configuration at a glance (D-349)
- **Preselected:** a required option with a pre-filled value shows Preselected (no check) until the customer chooses; a step valid only through defaults is Preselected, not Complete. Never show a check for something the customer did not do.
- **Several sizes without a split:** say that the quantity per size is agreed before production; do not assume an even split.
- ~~Configuration at a glance (`.hk-cfg-glance`)~~ removed in v2.90.0 (D-350).
- **Made-to-order products:** utility row is Wishlist and Share only; reviews appear only when real ones exist.

## v3.0.3 — Option tiles (D-363)
- Every picture option (`.hk-opt--tile`) is the same square: 120 px, 96 px on phones under 380 px. Icon at a fixed height, label below, up to two lines. Never let a tile grow to fit its label.

## v3.1.1 — Inquire on WhatsApp in the product utility row (D-374)

- The product utility row is Wishlist · Compare · Inquire on WhatsApp · Share. The WhatsApp item is a link (`a.hk-pdp-util.hk-pdp-util--wa`, from `waInquireHTML()` in product.js), not a toggle: it opens WhatsApp in a new tab with the product name, SKU and page link (`HK.waHref()`). Its icon is the WhatsApp mark in `--hk-color-whatsapp`; the label keeps the utility link colour. No other enquiry button sits under the order buttons.

## v3.1.8 — Inquire on WhatsApp at the end of the utility row (D-381)

- The product utility row is Wishlist · Compare · Share at the start, then Inquire on WhatsApp at the end (`li.hk-pdp-utils__end`). Replaces the v3.1.1 order.
- The WhatsApp item is a soft green button (`a.hk-pdp-util.hk-pdp-util--wa`): 40 px high, `--hk-radius-lg`, `--hk-green-50` fill, 1 px `--hk-green-200` border, semibold label and WhatsApp mark in `--hk-green-800`; hover border `--hk-green-600` and a deeper fill. The three text links keep their link style.
- Below 640 px the pill wraps to its own line, aligned to the start.

## v3.2.0 — No underline under icons (D-383)

- A link or text button with an icon never underlines the icon. Write the markup as before (icon span + text); `HK.init` wraps the text in `span.hk-link__text` and only that span draws the link's underline. Don't add `text-decoration` to icons, and don't build a separate underline for icon links. If text must be changed by script, set `.hk-link__text` (or the whole link with its icon), not a bare text node.

## v3.7.0 — Contextual listing pages and the T-shirts journey (D-389)
- **Homepage product-type shortcuts.** Shop by category tiles may point at a subcategory listing (product type) instead of a parent category: the first tile is now **T-shirts** → `products.html?category=apparel&sub=t-shirts`. Same `.hk-cat-card` markup, size, icon, arrow and states; only image, name and link change. No intermediate Apparel page; Apparel stays in the hierarchy (breadcrumb, mega menu, sidebar).
- **Hierarchy.** Category (Apparel) → subcategory (T-shirts) → product family. Breadcrumbs follow the catalogue, not the click path: listing `Home / Products / Apparel / T-shirts`; product page `Home / Products / Apparel / T-shirts / Custom T-shirt` (every product page with a subcategory now shows it).
- **One listing template, data-driven page config.** `products.html` + `listing.js` serve all products, a category and a subcategory. A category or `subInfo[sub]` entry in `catalogue.js` may carry: `banner`, `text`, `seo`, `collections { key, all, items[{ value, icon, tone }] }`, `facets` (filter groups in order), `open` (groups expanded at first; the rest start collapsed), `titles` (group names for this page), `cardSpecs` (attributes on the card spec line) and `marketing { title, paras, link }`. A subcategory with `facets` is scoped to itself: counts, chips, empty-state tips and Clear all keep the subcategory; there is no Category filter on it. Pages without a config keep the defaults (every group open, D-225). No per-category CSS.
- **Purchasing uses.** Uses such as Corporate uniforms are the sidebar filter “Application” (`purpose`, D-406), not a hexagon row (D-513).
- **Apparel metadata.** `style`, `material` (fabric), `gsm`, `sizes`, `fit`, `method`, `eco` (verified values only). Filter labels: T-shirt style, Fabric type, Fabric weight, Size, Fit, Printing method, Product tags, Environmental attributes. Style, Size and Fit appear only on Apparel pages.
- **Product family vs colour variant.** One card per family; colours are swatches on it, never separate cards. Card spec line for T-shirts: fabric · weight (“Cotton · 160 GSM”); `specs` overrides where weight is not the point (“Moisture-wicking polyester”).
- **Card actions.** Configure product (configurable), Select options (sizes always need the product page), Add to cart, Request a quote, View alternatives (`HK.actionHTML` kinds `customise`, `select` with `href`, `cart`, `quote`, `alternatives`). Starting prices that need a bulk quantity use the tiered price note (“From AED 5.50 at 1,000+ pieces”). Price sort uses the starting price; price on request sorts last.
- **Standard product page with sizes.** A Size row (`.hk-opts--even`, radio options) in step 1; never preselected; Add to cart asks for it, a quote does not (sizes are listed in the quote).
- **Subcategory marketing content** (`.hk-plp-story`): under the grid and pagination, before the newsletter; H2, short paragraphs, one editorial link. No carousel, no banner.
- **Browsing context.** Filters, collection, sort, view and page are URL parameters; Back restores them and the scroll position (existing `hk-plp-return`). Direct links work.
- **States.** Empty (Mrs Giftmate, Clear all filters, “Remove …” tips), loading skeleton, error, out of stock, price on request: unchanged listing states.
- **Prototype data.** HAK-TS002–018 are illustrative families with prototype illustrations (`proto: true`, alt text says “prototype illustration”); replace with HAK’s catalogue and photography.

## v3.8.0 — Ready Stock purchase journey (D-390)
Homepage → listing → standard product page → cart → checkout → order confirmation, for ready-stock (variant) products. The quotation path stays separate throughout. Configurators, the Sample Kit, the reseller account, the account architecture and the global navigation are unchanged.

- **Layers.** These are kept apart:
  - UI: `product.js` `renderStandard`; `cart.js` for the cart, checkout and confirmation.
  - State and rules: `commerce.js` (`HK.commerce`).
  - Data: `product-data.js` and `catalogue.js`.

  Odoo is the source of truth for all of it. Every value is a PROTOTYPE stand-in, and every submission is simulated (`simulated: true`). Nothing is connected.
- **`HK.commerce` (commerce.js).** It provides:
  - `account()`: guest, personal, corporate, reseller, plus business pending approval. It shares the `hk-proto-account` key with the Sample Kit and sign-in.
  - `priceFor(m)`: the price for the account's Odoo price list. `m.prices[list]` is used where supplied; otherwise the list price applies. No discount is ever calculated.
  - `permissions(m)`: `m.allow { cart, quote }`.
  - `stock(m, colour)`: `available` and `reserved` exactly as Odoo reports them, never added together.
  - `cart`: `add`, `update` (same id, never duplicated), `addQuote` and `find`, on the shared `hk-cart-v1` store.
  - `artStatus`.
  - `outcome` / `submit` / `lastTx`.
  - `protoPanel`: the reviewer controls.
  - `syncBadge`.
- **Product data for a ready-stock product.** These fields are optional and HK91 has all of them:
  - `variantStock { colour: { available, reserved } }`
  - `allow { cart, quote }`
  - `prices { public, corporate?, reseller? }`
  - `packaging [ 'standard', 'gift-wrap', 'special' ]`
  - `branding.split` (a combined position = several print positions)
  - `branding.designIt` (methods that offer the online designer)
- **Listing cards** show only *In stock* or *Out of stock*: no quantities, and limited stock reads In stock. Exact availability is on the product page.
- **Product page (standard template).**
  - Variant selection updates the image, stock label, available/reserved note, quantity help, price and eligibility.
  - A quantity above what is available warns, offers "Set to n" and blocks Add to cart; a quote is still possible.
  - Packaging sits with the quantity. Standard is included; the others are quoted.
  - Branding is optional, revealed step by step: method → position → artwork.
  - Each print position gets its own artwork route: **Upload artwork** / **Design it** (PrintXpand designer, only for methods that support it; the prototype says it is not connected and never claims a file was created) / **Hire a designer** (fee confirmed by the team, never priced) / **Skip for now** (artwork pending, carried to the cart and order).
  - "Different artwork for each colour, or more than one design in a position?" → Contact our sales team.
  - Actions follow the permissions:
    - Add to cart (indigo) and/or Request a quote. The quote button is orange when it is the only path.
    - Neither → a "chat with our team" message.
    - Unavailable actions are not shown.
  - Branded items can go to the cart, with printing pending.
  - Your estimate never shows an unconfirmed charge as zero. Printing, packaging and the design fee read *Quoted*, and the artwork count is shown. Shipping is hidden from guests (meeting item 3.3). When anything is quoted, the total line is **Products subtotal**.
  - Added to cart / Updated → a success panel with **View cart** and **Continue shopping**, which goes back to the listing the customer came from, with its filters.
  - Editing a cart line: `product.html?sku=…&line=id` restores every selection and the button becomes **Update cart item**.
- **Cart.**
  - Ready Stock lines show colour, size, branding, an **Artwork pending** badge and an expandable **Configuration details** section (code and variant, method, artwork per position, instructions, packaging, price list).
  - Lines are re-checked against current Odoo data:
    - stock changed → blocking, with Set quantity / Move to quote basket;
    - price changed → Accept new price;
    - no longer orderable online → blocking, with Move to quote basket.
  - Blocking issues disable Continue to checkout, with the reason stated.
  - The summary splits **confirmed amounts** from **To be confirmed** (printing, design, packaging, artwork, shipping).
  - Cart notes: items need attention; mixed configured + ready-stock cart (a validation note, not a decision); artwork pending.
  - Loading and load-error states, with Try again.
  - The cart and the quote basket stay separate.
- **Checkout.**
  - A signed-in account checks out as registered.
  - Credit terms only for an approved credit account.
  - Guests never see a delivery cost.
  - Collection reads "You collect", never "Free".
  - The 50% advance text was removed. When charges are still to be confirmed, the order is an **order request**.
  - The submit label follows the state: **Submit order request** (any quoted charge, or courier/DHL delivery not yet priced) / **Pay now** (card) / **Place order**.
  - One submission at a time: the button is busy and disabled.
  - The cart is cleared only once an order or order request exists; a failed payment keeps it.
  - No card or bank details are stored.
- **Order confirmation (`order-confirmation.html`, new).** States: Order confirmed / Order request submitted / Quotation request submitted / Payment pending / Payment not completed.
  - Each state has its own status tag, title, lead, reference, "What happens next" and only the actions that apply. A failed payment shows Try payment again and Back to cart, and no Continue shopping.
  - Both Giftmates (registered pose `couple-standing`) with an outcome-matched message; no celebration when pending or failed.
  - Items as submitted, a summary, and a simulated-data note.
  - Without a recent transaction: an empty state with Mrs Giftmate.
- **Giftmates.**
  - Mr Giftmate on the product page assist, the cart and checkout. The standard product page assist moved from Mrs to Mr.
  - Both on the confirmation.
  - Mrs on the confirmation empty state.
  - The cart's empty state keeps Mr Giftmate (D-280), confirmed by the client on 11 Dec 2026, although the brief asked for Mrs on empty states.
- **Prototype controls** (`.hk-proto`, now in components.css):
  - account;
  - product actions (both, cart only, quote only, neither);
  - cart simulations (stock change, price change, slow loading, load error);
  - card payment result (paid, pending, failed).
- **Not decided by HAK (shown as validation or neutral states, never as rules):**
  - mixed cart;
  - direct checkout for configurable products;
  - guest checkout eligibility;
  - payment timing for printed orders;
  - advance percentage;
  - document eligibility (proforma, packing list);
  - mixed delivery;
  - how unconfirmed charges are paid;
  - quote-to-order conversion.

## v3.8.1 — Sample kit journey (D-391)

- **Data:** the Sample kit reads rules, access, the sample catalogue, requests and the cart check only from `window.HK_SAMPLE` (`assets/js/sample-kit-data.js`). Never put sample limits, discounts or mock values in a page script. Unconfirmed rules (variant maximum, kit maximum, order maximum, mixed carts) stay configurable there.
- **Card action** (`HK.actionHTML` kind `sample`, labels only): Choose colour (before a colour is chosen) · Add sample · quantity stepper · Unavailable · maximum reached. Products with sizes say **Choose options**, then **Edit selection**, and open the options dialog.
- **Options dialog** (`#sk-opt-dialog`, `.hk-sk-opt`): product row, shared swatches, one row per size with the shared stepper, unavailable sizes marked in text, the remaining allowance and a subtotal; Confirm selection writes to the kit, Cancel keeps the kit as it was. Bottom sheet below 640 px. No branding, artwork or packaging in it.
- **Kit counts** read “N products · N samples”. Delivery shows “Calculated at checkout” until a confirmed figure exists; discount rows appear only when the pricing data has a discount.
- **Request confirmation** shows a reference only when Odoo returns one; never an order number, tracking or payment status.

## v3.9.0 — Ready Stock product page: print areas and artwork per area (D-393)
- **Print areas** on standard products come from `branding.areas` (`id, label, pic, methods, pricing: included|calculated|quoted, price?, sizes?, exclusive?`). Without it they are derived from `positions` / `methodPositions`, dropping combined positions listed in `split`. Never offer a combined "Front and back" choice.
- Layout adapts to the data: one area with one method → a fixed "Printing method: X" line; one area with several methods → method tiles; several areas → the `.hk-areas` tabs and panel (D-346), inside `.hk-buy-brand` (a size container). Choosing a method activates the area; **Remove printing** deactivates it and keeps its artwork.
- **Artwork** (`.hk-art-group`): one expandable group per printed area only, never shared between areas, with route cards `.hk-art-route` (icon, label, short description). Routes come from `branding.artwork.routes`; Ready Stock shows Upload artwork and Hire a designer only. Design it and Skip for now need explicit product config. One route → its interaction directly.
- **Upload** (`Upload()` in product.js): empty, drag-over, uploading with progress and cancel, uploaded (thumbnail or file icon, name, type, size, "not reviewed yet", Preview for images, Replace, Remove), failed with Try again, unsupported type, too large, restored after reload ("Attach this file again"). A failed or rejected replacement keeps the previous file.
- **Your estimate** keeps money, artwork status (`.hk-buy-est__list`) and production and delivery as separate blocks. Pending charges read Quoted / To be confirmed; while any is pending the figure is labelled "Products subtotal", never a total.
- **Quantity** is never raised silently: show the minimum with a "Set to N" link; red styling only after the customer changes the quantity or mode, or tries to order.

## v3.9.1 — Variant product page: one artwork, configurator components (D-394)
- Replaces the D-393 artwork rules: a Ready Stock / Variant product has **one artwork upload for the configuration**, not one per print area. Use the configurator's uploader directly (no route cards), then "I need help with my artwork" as a checkbox when the product enables design help. Design it / Send later appear only when `branding.artwork.routes` includes 'design' / 'skip'.
- Print areas sit in a configurator option row ("Print areas" with the per-area summary and status) under a "Print setup" group heading; the area tabs, method tiles and Remove printing are unchanged.
- Order: branding cards → Print setup → Artwork (after an area is printed) → Branding instructions (configurator Special instructions field).

## v3.9.4 — Print-area component, Variant product page (D-397)
- `.hk-pa` (renderAreas in renderStandard): since D-400 the area list is the configurator's `.hk-areas__nav` / `.hk-areas__tab` (accent bar, row dividers, `.hk-areas__mark` check when printed), under a "Print areas" heading; `.hk-pa__panel` with `.hk-pa__head` (title "Printing on X" + `.hk-pa__price` pill), method tiles `.hk-opts--tiles` / `.hk-opt--tile` (unchanged approved tiles, no descriptions), `.hk-pa__foot` with `.hk-pa__remove` and a Next button.
- Only the Variant page uses it. The configurator keeps `.hk-areas`; aligning the configurator to `.hk-pa` needs a separate decision.

## v3.10.4 — GiftSuite product page, configurator and cart line (D-399)
- **Source of truth:** `assets/js/giftsuite-data.js` (`window.HK_GIFTSUITE`). Set composition, stock, positions, techniques, rules and eligibility come only from there; page scripts never hard-code a component, a price or a stock figure. Every sample value is PROTOTYPE (`data-proto`).
- **Availability:** always in complete sets: the lowest component stock divided by its quantity per set. Cards say In stock / Out of stock; the product page and configurator say "N sets can be assembled now" and name the component that sets the limit.
- **What's included** (`.hk-gs-incl`, product page): one expandable row per component (`details.hk-gs-incl__det`): thumbnail, name, SKU, spec, "N per set", and in the body its print positions and techniques. Components with colour variants show `HK.swatchesHTML` under the row (`.hk-gs-incl__variant`); one colour per component on the product page, mixed colours only in the configurator.
- **Branding entry point** (`.hk-gs-pdp-brand`): the text "Customise the eligible products in your gift set with your artwork and preferred printing techniques." and one accent button, "Customise and brand" ("Continue customising" when a configuration is saved in the tab). The unbranded set is bought from the product page without opening the configurator.
- **Configurator** (`customise-gift-set.html`, `giftsuite.css`): focused header (`.hk-gs-head`, logo, title, set name, language switch, Exit) with the shared step indicator; stages Gift set configuration (only when a component has variants), Branding, Artwork (only when something is branded), Review gift set — never "Review and checkout". Left navigation "Your gift set" (`.hk-gs-nav`, 18rem at 1024px and wider; below that a product picker `.hk-gs-picker` opening a sheet) with a status per component: Not configured, In progress, Configured, Unbranded, Artwork required, Requires attention, Design in progress, each with an icon as well as text. Fixed footer `.hk-gs-foot`: previous / next product, progress, back to the previous stage, continue.
- **Branding per component:** `.hk-rcard` pair Add branding / Keep unbranded; position tiles and technique tiles are the shared option tiles (`.hk-opt`, D-363). Keeping a component unbranded keeps its positions in case the customer adds branding again.
- **Artwork per position:** one upload slot (`HK.ArtworkUpload`, the shared `.hk-upload` markup) with Select existing artwork and Open design tool. Only two advanced options (`.hk-gs-artopt`, above the upload): "Different artwork on each piece" (quantity groups, `.hk-gs-alloc` meter: "75 of 100 pieces allocated", "25 pieces remaining") and "Different artwork for each colour" (one slot per selected colour; disabled with its reason when fewer than two colours). Complex requests go to the team through `HK.assistHTML` ("Need help with a more complex artwork requirement?", Contact our team).
- **Review and estimate:** Your estimate rows Gift set price per set, Quantity, Gift sets subtotal, Branding and customisation (amount or Pending), Packaging upgrades (Pending), Tax, Delivery; the total reads "Confirmed subtotal" while anything is pending. Every reason a set is ordered by quotation is listed.
- **Cart line:** one parent line per configured set (`l.gs`) with product line, products per set and branding summary, an expandable list of components (pieces, colour, positions, technique, artwork status), Edit configuration (reopens the configurator and updates the line in place), and checks for stock in complete sets, the branded minimum, artwork allocation and colour split.

## v3.10.8 — GiftSuite configurator refinement (D-402)

- **Steps:** two only, Customise products and Review gift set (`.hk-gs-steps`, numbered marks, a short line between them, in the header bar). Review is locked until every configurable product is configured.
- **Your gift set overview** (`.hk-gs-ov`): set thumbnail and quantity, one progress count (`.hk-gs-ov__prog`), product rows (`.hk-gs-nav__item`, thumbnail, name, colour, status; `.is-active` = brand bar and soft brand fill). Non-printable packaging goes in `.hk-gs-ov__incl` and is never a task. Do not repeat the progress anywhere else (no footer status).
- **Active product:** `.hk-gs-comp__head` (image, H2, SKU and spec, quantity, status), then sections `.hk-gs-sec` with an H3 and no card around them.
- **Branding choice:** `.hk-rcards--2` with compact `.hk-gs-mode__card` (icon in the title, one line of text). One selected state only.
- **Printing:** reuse the Variant page `.hk-pa` + `.hk-areas__*` markup inside `.hk-buy-brand`; one area uses `.hk-pa--single`. Do not build other print-position tiles The area footer is `.hk-areas__foot.hk-pa__foot` with the "Print on the {area}" checkbox and Next (D-403).
- **Artwork:** one uploader per product (`HK.ArtworkUpload`), shared by all its print areas; advanced options and the Giftmate help follow; then the optional Branding instructions textarea.
- **Minimum quantity:** never raise the quantity silently. Show `.hk-gs-moq` (warning note with a "Set to N sets" link button) where the quantity matters.
- **Footer:** Previous (ghost) · Next: product · Review gift set. Exactly one primary button.

## v3.11.5 — CraftLine configured line and configurator statuses (D-407)
- Configurator option rows (`.hk-cfg-opt__status`) show a status only when the customer must act: Required or Needs attention. No Preselected, Complete or Optional words on rows; the row value carries the choice.
- Stage cards (`.hk-cfg-stage__status`) show Complete, Needs attention, Incomplete or "n selections/items remaining"; neutral states are announced to screen readers only.
- Included printing follows the product data (`quantity.includes.printing`); without it every print area is Quoted. Design help is its own Quoted estimate row.
- A configured (CraftLine) cart line (`l.config`, v2) uses the Ready Stock row pattern: `.hk-cart-chips` (colour, sizes, "Printing · n print areas", pieces when static), one `.hk-cart-status` artwork pill, `.hk-cart-line__details--rs` with every choice and "Quoted charges"; in the checkout review `.hk-cart-line__cfg-edit` links back to the configurator. Quoted setup and add-ons add "Setup and product options: Quoted" to the summary and make the order an order request.
- Line layout (D-515): chips on one row, then artwork pill and stock together on the next, when there is room. `.hk-cart-status` has no dot. A line without `.hk-cart-line__edit` gives that column to `.hk-cart-line__info`. `.hk-cart-line__proof` is a direct child of the grid with its own row, not part of the info column.
- Checkout preselects the configurator's delivery preference (`config.delivery`) only when no method is chosen; the customer can change it.

## v3.12.3 — CraftLine Type A guided enquiry (D-413)
- Products with `kind: 'enquiry'` (product-data.js) render with `renderEnquiry()`: the shared shell and information tabs, step tabs and stage cards Build, Quantity, Branding, and the estimate panel titled "Your request". No price is calculated or shown; the price block reads Price on request.
- Build options come from `build` (types fixed, single, colour, multi). Fixed values show as "Material: Polyester"; single choices use compact `.hk-opt` buttons with their descriptions as one helper line below (the chosen one, or all before a choice); colours use `HK.swatchesHTML` (lg); add-ons use `.hk-addons` cards.
- Quantity uses the shared stepper; validation follows `quantity.moq` and `quantity.step` when the data sets them, otherwise any whole number with "minimum confirmed in your quotation".
- One print area uses `.hk-pa.hk-pa--single` with the method tiles shown directly; the method may be optional (`printing.optional`). Artwork is one `Upload` with the design-help checkbox and the "Contact our sales team" line. Special instructions: optional textarea with a character count.
- "Your request" lists the selections and "Price: On request"; never AED 0.00 or an estimated total. Text values use `.hk-cost__row dd.is-text` (wraps); amounts keep the default single line.
- Request a quote (orange, `hk-btn--accent`) is the only action when the product allows quotes. The request is one quote-basket line (`config.kind: 'enquiry'`, rows as entered); sending again updates that line.

## v2.86.0 — Order history, account banner, quick actions, account menu (D-428, D-429)
- **Order history page (`order-history.html`, D-428):** Doc 12 §12.1 groups as `.hk-acct-filter` chips with counts: Waiting for your approval, In process (Confirmed, In production, Shipped), Previous orders (Delivered, Declined). The page opens on the first group with orders; `?view=approval|process|previous` opens one directly.
- **Tools:** `.hk-acct-tools--orders` holds the search (order number, product, PO, person) and From / To dates with visible labels. To before From shows an inline error and the date filter is not applied.
- **Table `.hk-acct-table--orders`:** Order (number link, type · PO, "By" person), Products (thumbnail, first product + "N more", pieces), Order date, Total, Status, Actions. 10 rows per page with `.hk-pagination` buttons in `.hk-acct-pages`. Rows stack into cards below a 56rem container.
- **Row actions by status:** Awaiting approval → Approve (primary) + Decline icon (with confirmation). In process → View details, plus Track on Shipped. Delivered → Reorder + Invoice icon. Declined → View details.
- **Order status badges:** Awaiting approval and Confirmed neutral (with you, or not started); In production and Shipped `--brand`; Delivered `--eco`; Declined neutral. Never warning colours.
- **States:** a group with no orders, filters with no match (Clear search and dates), no orders at all (Mr Giftmate + Browse products), and `?demo=loading|error|empty`.
- **Account page banner `.hk-acct-banner` (D-429):** wraps the page head (`.hk-acct-banner__text`: H1, one line, optional `__actions`) on `--hk-color-bg-brand-soft` with the banner radius. `.hk-acct-banner__art` (decorative, `aria-hidden`) holds two `--hk-hex` shapes (indigo 100 and a white one) and one transparent grouped photo from `assets/images/categories/groups/`, one per page: overview bottles, saved concepts mugs, choice concepts caps, order history paper bags. Hidden below 640 px. No orange or pastel washes. **D-434:** navy like the homepage catalogue band (`--hk-color-bg-brand-deep`, the same indigo glow and the shared honeycomb `::before` pattern from components.css), white heading, indigo-100 text, no separate hexagon shapes (removed D-435); the graphic is one flat page illustration from `assets/images/account/` (`.hk-acct-banner__graphic`, D-437), never a product photo or an icon, white initials tile on the overview, and buttons as the white outline button; the focus ring is the inverse ring.
- **Every titled card in My account (D-523):** never a bare `h2` in `.hk-acct-card`; always `.hk-acct-sec__head` > `.hk-acct-sec__heading`, which draws the full-width separator. Lists with tabs: `.hk-acct-tools--tabs` holds the tabs first, then the search at the end of the row. The order date range sits at the end of its row.
- **Account section header and list filters (D-440, D-441, D-442):** every account section header is `.hk-acct-sec__head` > `.hk-acct-sec__heading` (h2 + one line of `.hk-acct-sec__text`, 4 px apart) with the action on the title row, always a small secondary button `.hk-btn.hk-btn--secondary.hk-btn--sm.hk-acct-sec__action` (D-444; repeated labels get sr-only context). Inside a card it sits above a full-width divider with 16 px above and below (D-443). List status filters are the product page tabs (`.hk-acct-filter.hk-tabs__list` + `.hk-tab`, `aria-pressed`), "All" first, with `.hk-acct-filter__count` badges; date filters are one "Order date" range fieldset.
- **Quick actions (D-429):** vertical cards (hexagon icon, title, line, arrow at the bottom end): 2 columns on phones, 3 from 768 px, one row of 5 from 1280 px.
- **Account menu (D-429):** links run to the menu edge (no side padding in `.hk-acct-nav__body`); the current page has a full-height 4 px indigo bar on the menu edge and the brand-soft fill.

## v2.87.0 — Section numbers, radio cards (D-431, D-432)
- **Numbered sections `.hk-ck-step` (checkout, quote request, registration; D-431):** the number is part of the title line, "1. Your details", in the title's own style (Gabarito 18/600, navy), exactly like the product page steps ("1. Configure your product"). No circle, and the number is never replaced by a tick: "Complete" beside the title (Inter 12/500, success green, 16 px icon) says the section is done. Summaries and notes start under the number, with no indent.
- **Radio cards `.hk-rcard` (all pages; D-432):** no icon beside the title; the radio is the only marker (client). `.hk-rcard__title` icons are hidden by CSS as a safety net, but do not write them.
- **Cards side by side (all pages; D-432):** content always starts at the top; a card with a shorter description keeps its text under the title and leaves the space at the bottom. Never centre card content vertically.

## v2.88.0 — Icon choice cards (D-433)
- **`.hk-rcard--icon` (checkout: how you check out, buying as, delivery method, payment method):** `<label class="hk-rcard hk-rcard--icon"><input type="radio" …><span class="hk-rcard__icon" aria-hidden="true"><span class="material-symbols-rounded">icon</span></span><span class="hk-rcard__title">…</span><span class="hk-rcard__text">…</span>[price / reason]<span class="hk-rcard__mark material-symbols-rounded" aria-hidden="true"></span></label>`.
- **Icon tile:** 44 px brand hexagon (`--hk-hex`), brand-soft fill, indigo icon at 24 px; indigo 100 on hover and when chosen; grey when the option is unavailable. Same tile as the account quick actions (D-345), the one approved hexagon icon holder.
- **Marker:** top end, empty grey ring → indigo `check_circle` when chosen (the option tiles' tick). Drawn by CSS; no script.
- **The radio** stays in the markup, visually hidden (not `display:none`), so Tab, arrows, `required` and screen readers work; the card shows the focus ring.
- **Icons used:** person / person_add / shopping_bag (check out); domain / storefront / person (buying as); local_shipping / store / flight / directions_car (delivery); credit_card / forward_to_inbox / account_balance / receipt_long / point_of_sale / contract (payment).
- Not yet used outside checkout; product page delivery and branding cards, gift set, registration and quote request still use the plain `.hk-rcard` (decision pending with the client).

## v2.98.0 — Status badge colours, vivid account banner illustrations (D-452, D-453)
- **Badge colours `.hk-badge--info / --warning / --success / --error` (components.css, D-452):** built from the semantic tokens (`--hk-color-*-bg` / `-text`), all at least 5.7:1. Meaning, used the same way everywhere: warning = waiting for the customer's action; neutral (no modifier) = accepted or saved, not started; info = being worked on; brand = on its way; success = done; error = declined or failed.
- **My Account statuses:** Awaiting approval warning; Confirmed neutral; In production info; Shipped brand; Delivered success; Declined error. Concepts: Open neutral, Quote requested info. Choices: Saved neutral, Ordered success. Replaces the neutral / brand / eco rule of D-344.
- **Account banner illustrations (D-453):** `assets/images/account/*.svg` keep their drawings and use a vivid palette on the navy banner: sunny yellow `#FFC83D`, sky blue `#38A3F5`, violet `#7B5CFF`, orange `#FF6524`, green `#1FAE55`, with white cards and navy text lines. No Giftmates in the banners.

## Registration form consistency (D-464)

- **`.hk-form-grid--stack`:** one column for lists of questions that each carry their own radio row (preferences). Use it wherever long question labels would wrap in two columns.
- **`.hk-repeat__item`:** repeated groups are separated by a top divider, not boxed; fields align with the form's own grid.
- **Step actions:** folded steps and review rows use "Edit" (registration and checkout). Do not use "Open" or "Change".
- **Step help:** guidance for a whole step goes in the step intro (`.hk-ck-step__text`), not between fields.

## v3.14.0 — Unified product page and branding mode (D-468)
- **Selection matrix `.hk-vq`** (product.css): the only way to choose colours, sizes and quantities on a Variant product page. Rows per colour (`.hk-vq__row`, swatch via `HK.swatchDot`), cells `input.hk-vq__input[data-vq="colour|size"]` with availability under each (`.hk-vq__avail`); out of stock cells are disabled (`.is-out`), over-stock cells `.is-error`. Below 33rem (container query) each colour becomes a group with a size grid. Totals and the minimum go in `.hk-vq__sum`. Never rebuild the old step form for unbranded buying.
- **Product actions `.hk-pdp-actions--unified`**: Add branding (primary, full row), Add to cart and Design it (secondary, sharing the row below), note `.hk-buy__note` "Add to cart orders the product without branding." Request a quote is a link in the note (a primary button only for quote-only products without branding).
- **Branding mode**: never a separate page or a modal. `#branding` on the product page; stages use `.hk-steps-ind--nav` (`.hk-pdp-stages`); the workspace is mounted with `HK.BrandingWorkspace.mount(root, { m, variants, packaging, editLine, onBack })` into `.hk-pdp-bw`. The selection appears as `.hk-bw-product` (image, product name as H1, chips, Change selection).
- **Personalisation cards `.hk-pers`**: radio cards with a generic icon (`.hk-pers__icon`: content_copy, layers, palette, grid_view; weight 200), title and one line; no radio dot, the selected card is outlined on brand-soft. Same icons for every product; no product drawings.
- **Per-piece artwork `.hk-bw-pieces`**: progress, Add files (fills missing pieces in order), search, Missing only, 10 rows per page, Upload/Replace/Remove per piece.
- GiftSuite will extend the same workspace with included-product navigation; CraftLine A/B use the same mount.

## v3.15.0 — Branding popup (D-469)
- Add branding opens **one** popup for every product type: `<dialog class="hk-dialog hk-bwd" id="hk-bwd">`, filled by `HK.BrandingWorkspace.mount(dialog, { m, variants, packaging, editLine, onBack, onClose })` and opened with `HK.openDialog`. Never a separate page, never the old in-page branding mode.
- Frame: `.hk-bwd__head` (thumbnail, `.hk-bwd__title`, name, `.hk-bwd__sel` summary, `.hk-bwd__more` disclosure, Edit selection, `.hk-dialog__close`), `.hk-bwd__body` (single scroll area, `.hk-bwd__view` max 76rem), `.hk-bwd__foot` (`.hk-bwd__alert`, `.hk-bwd__price`, `.hk-bwd__acts`).
- Active area head `.hk-bwd__ahead`: pictogram `.hk-bwd__preview`, name + pricing pill, switch `.hk-bwd__switch` (the only on/off control).
- Review: `.hk-bwd-rv` with `.hk-bwd-rv__card` (head with Edit link-button, `.hk-bwd-rv__spec`), estimate in `.hk-bwd-rv__side .hk-order-sum--estimate`.
- Personalisation icons are fixed: content_copy, layers, palette, fingerprint (weight 200).

## v3.15.1 — Branding popup refinements (D-470)
- No product preview inside the configuration panel; product pictograms live only in the area tabs (`.hk-areas__pic`) and, for single-area products, beside the area name (`.hk-bwd__apic`).
- Area tab states: `.is-done` (tick), `.is-todo` (amber artwork status), `.is-off` (muted "Not printed"). Status copy states progress ("40 of 45 artworks assigned"), never "missing".
- Validation from the review lists each problem with a "Go to {area}" link-button (`data-bw-edit`).

## Hexagon icon tile (v3.15.2, D-477)

- **Rule:** when an icon needs a background, the background is the brand hexagon. Never a rounded square or circle (icon-only buttons and carousel controls keep their circles, D-186).
- **Markup:** `<span class="hk-hex-icon" aria-hidden="true"><span class="material-symbols-rounded">layers</span></span>`; `hk-hex-icon--sm` for 36 px; add `is-active` for the selected state.
- **States:** default soft indigo (`--hk-color-bg-brand-soft`) with an indigo icon; hover `--hk-indigo-100`; selected filled royal indigo with a white icon; disabled neutral fill with a muted icon.
- **Icon weight:** 300, fill 0, like every icon on the site.
- **In use:** account quick actions and figure cards, branding popup personalisation cards (`.hk-pers__icon` uses the same tile).

## v3.15.53 — GiftSuite branding popup (D-483, rebuilt D-524)
- **One popup for every product type.** Gift sets use `HK.BrandingWorkspace.mountSet(dialog, opts)` in branding.js; one product keeps `mount()`. Print areas, instructions and artwork are the embedded `mount(…, { embed: true })`: change them there, never for gift sets only. The one difference: a switched-off area inside a set stays compact (title, price line, switch).
- **Product list** `.hk-bws-nav`: heading, `.hk-bws-nav__count` progress, cards `.hk-bws-tab` (`role=tab`, name wraps, status with icon). `.hk-bws-nav__arrow` shows only on overflow from 640 px and only scrolls. Non-printable items are named once in `.hk-bws-nav__incl`.
- **Workspace** `.hk-bws-work`: joined to the selected card by the 2 px indigo line. Head (picture, name, details line), `.hk-bws-choice` (legend and two `.hk-rcard--icon` cards), the embedded print areas, `.hk-bws-work__foot` (Previous, Next product).
- **Statuses** (`stateOf`): `none` Not started, `todo` In progress, `done` Branding configured, `skip` Kept unbranded. Completed = `done` or `skip`. Selection is separate from status. Never write "Not branded".
- **Rules and prices** come from giftsuite-data.js through the page (`evaluate`, `submit`); the popup never computes set prices.

### Main category colours and row (D-499)
- `data-hk-cat="gadgets|drinkware|stationery|apparel|gift-sets|promotional|bags"` gives an element `--_cat` (the client colour) and `--_cat-on` (the icon colour that reads on it). Used by `.hk-cat-card` icon discs, `.hk-cat-row` and `.hk-filter-chip[role="tab"]` borders.
- `.hk-cat-row`: the seven main categories as solid hexagons with icon and name; seven in a row from 1024 px, four and three from 640 px, three on phones. Icons match the Shop by category tiles (D-500).

### Journey components (D-502): journey.css, journey.js
- **Added drawer** (`#added-drawer`): opens on the event `hk:added`, which `HK.commerce.cart.add`, `update` and `addQuote` send. A page that writes the cart itself calls `HK.commerce.cart.tell(line, 'lines')`. "Complete your gift" shows only products linked in the ERP (prototype: sample links) and is hidden when there are none.
- **Loader:** `const stop = HK.loader('Sending your order…')`, then `stop()`. It appears after 0.5 s; reduced motion shows the plain spinner.
- **Save to concept:** `HK.saveToConcept({ sku, name, colour, qty, summary })`. Guests are asked to sign in.
- **Lists:** `HK.wishlist` and `HK.compare` (`all`, `has`, `set`) are the only way to read or change these lists. Compare takes four products.
- **Cookie bar:** `HK.cookieBar(true)` opens it again (My account, Data and preferences). New analytics or marketing scripts must read `hk-cookie-choice` first.
- **Order timeline:** `HK.account.timelineHTML(order)` (`.hk-timeline`): Confirmed, In production, Shipped, Delivered. Horizontal from 480 px, vertical below.
- **Hidden prices:** `HK.pricesHidden()`; `HK.priceHTML` and `HK.actionHTML` already follow it.
- **Checkout sections:** one open at a time. `.is-collapsed` = done, summary with Edit; `.is-shut` = title and open button only.

## Guided checkout (D-507, four steps since D-511)
Files: `checkout.html`, `order-confirmation.html`, `assets/css/checkout-guided.css` (also loaded by `cart.html` for the order add-ons and by `quote.html`), `cart.js` (`initCheckout`, `chargesHTML`, `initConfirmation`). Not used by register or the sample kit, which keep `checkout.css`.
- **Guided quote request (D-519):** `quote.html` uses the same parts in three steps (Items, Delivery, Your details), `guideQuote()` in cart.js. Optional fields stay closed behind `.hk-ckg-more` (a text button with add / remove icon and `aria-expanded`). The items table for the PDF (`.hk-qr-table`) opens from Download PDF. Help is one `.hk-ckg-note` line, no Giftmate card.
- **Progress, `.hk-ckg-steps` on `.hk-steps-ind--nav`:** numbers in hexagons (D-506) joined by a line; done = green tick and filled line, current = navy, later steps are disabled buttons, "needs attention" = amber. Under 768 px: four bars with the step name and "Step n of 4".
- **Step, `.hk-ckg-step` in one `.hk-ckg-card`:** `.hk-ckg-head` (title "1. …", one line, `.hk-ckg-head__mate--stand|half|desk|bust`), `.hk-ckg-body`, `.hk-ckg-foot`. Never two steps at once, never a second Giftmate, no speech bubble. Fields that depend on a choice stay hidden and disabled until it is made.
- **Choices:** one answer = `.hk-rcard--icon` (circle mark); several answers = `.hk-addon.hk-ckg-addon` (hexagon checkbox, settings open inside the card). `.hk-rcard__price` carries the charge or when it is paid; an unavailable card shows `__reason` instead. Explanations use `.hk-ckg-note`, not an alert box; alerts are for changes the customer must act on.
- **Summary, `.hk-ckg-sum`:** `chargesHTML()` with "To be confirmed" and the pinned total; a toggle bar under 1024 px. More than three products collapse.
- **Finished step, `.hk-ckg-fold`:** green hexagon tick, numbered title, one line of details and Edit. On the last step the line shows the full details, so it doubles as the review; products and add-ons follow the payment method in `.hk-ckg-rev--products`.
- **Order add-ons, `.hk-cart-addons` in the cart:** the same `.hk-ckg-addon` cards, two columns from 1200 px. Never in checkout; charges are "Quoted".
- **Confirmation hero, `.hk-ckg-done` (D-532, D-535):** one white outlined container (border and radius from `.hk-confirm__hero`), no shadow, never a shape behind the Giftmates. `.has-both` (success: confirmed, request, quote) with `.hk-ckg-done__spark` outlines, or `.has-one` (pending, failed) with one small pose and no thank you. Order: `__mark`, title, `__sub` (outcome), lead, `__pay`, reference group, actions. "Payment successful" only for a confirmed card payment. Offer Track order only for a status the tracker knows (confirmed and later).

### Icon backgrounds (D-506)

- A shape behind an icon is always the brand hexagon. Never a square, rounded square or circle, including file upload. **Decorative icons only (D-548):** buttons and links that are just an icon (carousel and gallery arrows, expand, wishlist, compare, grid/list, back to top, social, WhatsApp, play and "go" marks) are never hexagons; they keep their round or 8 px shape (D-186).
- Use `.hk-hex-icon` (`--sm`), or add the new holder's class to the shared list at the end of `components.css`. `--hk-hex-fit` keeps the hexagon's proportions in a square box; `--hk-hex-line` draws its outline.
- An `outline` is clipped by the shape: use the shared focus ring.

## Requirements summary: `.hk-attrs` (D-531)

- `HK.attrsHTML(items, { title, code })`; items: `{ label, value, colours: [{ id, label, note }], labelColour, note, attrs }`, in the configured order. `title` and `code` name one product of a set; consecutive groups are separated by one hairline.
- Label above value. The columns follow the width of the component (container query), four at most. Uneven counts leave the last row short; never add placeholders.
- Values over 56 characters take the full row. Never style an attribute by its name.
- Empty values are left out; explicit choices ("None", "No sample", "Unbranded") always show. Do not repeat what the chips above already say.
- In a cart line the collapsible `.hk-cart-line__details` is its own row; Ready Stock lines keep it under the status, beside the quantity fields.

## Blog (D-533)

- **Article card:** always the homepage `.hk-post` markup. `.hk-posts` (one lead and two list cards) on the homepage only; `.hk-post-grid` (1, 2 or 3 columns) for the blog listing (12 per page, D-541) and every other list. Never a second card design. Photos are cropped 3:2 in the grid.
- **Topics** are the shared `.hk-filter-chip` pills, one choice at a time; page numbers are `.hk-pagination`. The search (`.hk-blog__search`, D-542) is the shared `.hk-input-group` with a clear button; it filters within the chosen topic.
- **Article text:** `.hk-prose.hk-article-text`, `h2` sections only, beside the side column, which stays on the start side (D-546). Opening paragraph, text and lists all use the brand body size (`--hk-text-body`), never larger, with `--hk-measure` as the longest line; section lines, lists (two-column grey panels) and tables use the full text width. The header is one soft panel with the photo filling its end half. Each `h2` becomes an entry of "On this page" (`.hk-article-toc`, open on desktop, closed on phones). Tables use `.hk-tiers--static` inside `.hk-tiers-wrap`.
- **Products** in an article are `HK.productCard` compact cards, four at most, chosen by code.
- **Content:** sample copy stays free of figures, client names and claims. Reading time is counted from the text, never typed in.

## Campaign and collection pages (D-550, D-551)

- **One layout** for every occasion, event and campaign: `campaign.html?campaign=<slug>`, content in `campaign-data.js`. Never build a separate page for one campaign; add an entry. There is no overview page: visitors arrive from the homepage banner, the occasions section or the events section.
- **Panel `.hk-campaign-hero`:** one tone (`--navy`, `--sand`, `--blush`, or lavender by default) and one photo that fades into it. No text on the photo, no eyebrow, one date line (`__when`). `--uae` adds the flag line and is for UAE National Day only.
- **Filter row `.hk-campaign-bar`:** `.hk-filter-chip` buttons that open a shared `.hk-popover` with `.hk-check` rows and counts; chosen values are `.hk-chip` below. For short collections only; the full listing keeps its sidebar.
- **Products** are `HK.productCard` with View details. No offer badge or price cut without an approved price.
- **Quote band `.hk-campaign-cta`:** one question, one sentence, Request a quote first. Once per page.
- **Other collections** are the homepage occasion tile in `.hk-campaign-tiles`, four at most.

## Marketing materials (D-534)

- **File card `.hk-mkt-card`:** one card for anything a visitor takes away: media, title, code and category, one action on the bottom line. Modifiers: `--cover` (4:5, category colour line), `--flyer` with `.hk-mkt-sheet` (sample sheet with "Your logo" and "Your contact details"), `--video` (16:10, hexagon play mark). Not for products to buy: those stay `HK.productCard`.
- **Filters:** `.hk-mkt-tools` = `.hk-filter-chips` for the category and one list for the campaign (`.hk-mkt-tools__camp`: label beside the list, 44 px like the pills), then the count (D-545).
- **Reseller sections:** `data-mkt-reseller` on the content, `data-mkt-lock` on its tab. Visitors without access get only the shared `.hk-empty` with a reason and a next step, no section title or text above it (D-545).
- **Missing files:** the button says the file is not there yet. Never link a fake file.
- **Upload in corporate.js forms:** `data-co-types`, `data-co-max-mb`, `data-co-what`, `data-co-formats`, `data-co-ready` on `[data-co-upload]`; without them it is the CV upload.

## Book a meeting (`booking.js`, `.hk-book`)
`<div data-hk-booking></div>` draws the whole booking: meeting type, free time, details, confirmation with Reschedule and Cancel. Used in the Contact us tab (add `data-hk-booking-manage` there so the e-mail links `contact.html?booking=…#meeting` work) and in `#meeting-dialog`. Never build another meeting form. `CALENDAR` in the file is a prototype stand-in for HAK's calendar: replace its functions, not the screens. Review states: `?simulate=slots-error`, `no-slots`, `slot-taken`.

## Sticky phone bar (`HK.phoneBar`, `.hk-phonebar`, D-556)
Phones only (below 768 px); tablet and desktop never show it. Built only by `HK.phoneBar({ name, mode, watch, action, figure, observe })` in main.js; never write the markup in a page script. Showcase: design-system.html#pdp-phonebar (`.hk-phonebar--static` draws it in place there only).
- **Product pages** (`mode: 'past'`, wired once in `phoneBar()` in product.js): appears once the page's own action buttons have scrolled above the screen (below the sticky header) and hides when they come back. Figure: the "Your estimate" total row exactly as the page shows it (label without its note, value, muted state). Button: the first action of the page's actions box (Add branding on the bottle, apparel, CraftLine B and gift set pages; Add to cart or Request a quote where that comes first).
- **Lanyard (Type A, D-458):** the page's request status ("N required details remaining" / "Ready to send for a quotation") and Request a quote. Never a price or a total.
- **Cart** (`mode: 'offscreen'`, cart.js): the estimated total and Continue to checkout while the summary's own button is off screen. No bar on an empty cart or a cart with quote items only (the summary is hidden).
- **Same action:** the bar's control copies the main control's icon, label, link or button type and disabled state, and tapping it clicks the main control. Validation, scrolling to an error, blocked carts and popups stay the page's own. The bar never works out a price, total or stock.
- **Never in the way:** hidden while a dialog or drawer is open, while the cookie bar is open and while a text field has focus (phone keyboard). WhatsApp, back to top, the prototype panel and toasts move up by `--hk-phonebar-h`; the page gets that much bottom padding so the last content is never covered. Giftmate Assist treats it as protected. Safe-area inset at the bottom.

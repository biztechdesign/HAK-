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
- **Context-sensitive action** (`action.kind`) follows real purchasing eligibility:
  - `cart` — Add to cart: a published price, stock available, nothing left to choose.
  - `select` — Select options: priced and in stock, a colour or option must be chosen first (choosing a colour on the card turns it into Add to cart).
  - `customise` — Customise product: configurable products.
  - `quote` — Request a quote: sourced on request, out of stock, or no published price. Never a disabled cart button.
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
- **Commercial badges** (on the image), in priority order: `sale` (Sale) · `limited-stock` (Limited stock) · `new-arrival` (New arrival) · `best-seller` (Best seller) · `exclusive` (Exclusive). `out-of-stock` exists as a token pair but cards show out of stock in the stock line.
- **Two visible badges at most**; the function keeps the two highest priorities. Other applicable tags reach people through filters and product details.
- **Colours** — dark semantic fills, white text, all ≥ 4.5:1: sale amber 600 (5.0:1), limited amber 800 (7.1:1), new green 800 (7.1:1), best seller indigo 500 (10.8:1), exclusive indigo 800 (16.8:1), out of stock neutral 700 (10.2:1). Tokens `--hk-badge-*-bg/-text` in tokens.css. No page-specific badge colours, no pastels.
- **Type and size:** Inter 12/600, line height 1.4, sentence case; padding 4 × 10 px (2 × 8 below 480 px); 6 px radius; 12 px from the image's top and start edges; stacked 4 px apart; never wider than the image minus the action column.
- **Product attribute tags** (eco, recycled, made in the UAE, customisable): `.hk-tag`, outlined, neutral text, 24 px tall. Filters, product details and comparison rows only — never on card images.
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
- On cards, price and stock share one line from 640 px; in a narrow row "Sourced on request" shortens to "Sourced" (D-267).
- Keys: `in` In stock (green) · `low` Limited stock (amber) · `mto` Made to order (indigo) · `sourced` Sourced on request (outlined dot, secondary text) · `out` Out of stock (red). Words always carry the meaning.
- **Product listing and cards:** product-family sellable stock by default. With exactly one colour filter on, the listing names the matching variant ("Black: in stock") when the data has `colourStock`; otherwise it stays at family level.
- **Product detail:** colour- or variant-level stock from the product data (`variantStock`), with pieces available when known.

## Filters and catalogue controls
- `.hk-filter` groups inside a compact accordion. Group types:
  - checkboxes with counts
  - single-choice pill chips: `label.hk-filter-chip > input[type=radio]` (input visually hidden) share the chip's selected state (`:has(> input:checked)`, D-270); use them for a required one-of choice in a form, such as the contact topic
  - category search
  - `.hk-filter__colour` toggle buttons (`aria-pressed`) with swatch and name
  - availability and MOQ
  - range slider (`.hk-plp-range`: two-handle `.hk-plp-slider` plus Min/Max number boxes, kept in step): price (only if pricing is approved, D-223) and units available (D-269). One `RANGES` entry in listing.js per range; products with no figure are hidden while that range is set, and the help text says so.
- `.hk-toolbar`: result count, sort menu, `.hk-viewtoggle` (grid or list, `aria-pressed`).
- `.hk-active-filters`: removable `.hk-chip`s and “Clear all”. Focus moves sensibly after a chip is removed.
- Below 1024 px the **same form element** moves into a drawer dialog, so there is no duplicated markup.
- Empty state with a clear action and a contact action.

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
  - Parent categories form a vertical tablist. Subgroups are link lists. An optional feature column appears at ≥ 1280 px.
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
- **Quotation path — `.hk-order__reason`, `[data-quote-primary]`:** when an order cannot be priced, replace checkout with an orange Request a quote and state why.
- **Action outcome — `.hk-order__done`:** role=status line under the actions; prototype outcomes must say nothing was sent.
- **Summary panel — `.hk-cfg-stage--summary`:** neutral background; product thumbnail via `.hk-order__product`.
- **Tier table:** container query (30 rem) hides the production and delivery columns and shows `.hk-tiers__lead` under the quantity.

## v2.16.0 — Unified product detail architecture (D-232)

- **Shell — `.hk-pdp__grid`:** areas `id`, `media`, `buy`. Mobile order: identity, gallery, purchase. Desktop (1024+): `media` column (2fr, about 40%) beside `id` and `buy` (3fr); `.hk-pdp__media` is sticky inside the grid and shows thumbnails when there is more than one image. On short desktop screens the gallery narrows to fit under the header (D-271) and only goes static below 560 px of height; never sticky under 1024 px. Build every product page with `shellHTML()` in product.js; only the purchase module differs.
- **Identity — `.hk-pdp__id` (D-239):** category link, H1, meta (SKU, availability), summary, price. No highlight chips or divider.
- **Product utility actions — `ul.hk-pdp-utils > li > button.hk-pdp-util` (D-272, global; replaces the D-241 icon buttons beside the purchase buttons and the D-271 icons beside the title):**
  - One component for every product detail page and variant: `toolsHTML()` builds it, `shellHTML()` puts it first in `.hk-pdp__buy` (after the identity and price, before the order section), `bindTools()` listens on it. Styles in components.css v2.35.0. Never write another wishlist / compare / share control on a product page.
  - Markup: `ul[role=list][aria-label="Product actions"]`; each button has `.hk-pdp-util__icon` (Material Symbols `favorite`, `compare_arrows`, `share`; weight 300 per D-158) and `.hk-pdp-util__label` (“Wishlist”, “Compare”, “Share”). Wishlist and Compare are toggles with `aria-pressed`; their visible name never changes.
  - Look: brand indigo (`--hk-color-text-link`), Inter body-sm medium, 8 px icon gap, 24 px between actions, no border, background or shadow, 44 px targets, a subtle `--hk-color-border-subtle` divider below. Hover: link-hover colour and underlined label. Focus: the standard focus ring. Active: indigo-800.
  - Selected: Wishlist shows a filled heart, Compare swaps to `check`; both labels turn semibold (shape and weight, never colour alone). Wishlist and Compare toast on add and remove; Compare keeps its limit of 4; Share uses the system share sheet or copies the link and confirms.
  - Responsive: one row where it fits, natural wrapping on narrow screens; sizes never shrink. Never beside the H1 or the purchase buttons at any breakpoint.
- **Product name — `.hk-pdp-id__title`:** full width of the information column, natural wrapping at the approved H1 size; no truncation, line clamp, size-by-length or manual breaks.
- **Order pattern for every product (D-243):** both purchase modules use `.hk-cfg-steps` (column count from `--steps`), `.hk-cfg-stage` cards, `.hk-cfg-opt` option rows (one open at a time) and the `.hk-order-sum` summary card. Build them with the shared helpers in `product.js` (`stepsNavHTML`, `stageHTML`, `rowHTML`, `setRow`, `setStage`, `Rows`, `initSteps`) rather than new markup. Catalogue products: Product, Quantity, Branding; branded rows (`method`, `position`) sit in `.hk-buy__brand-rows`, artwork and notes in `.hk-buy__brand-extra`.
- **Price — `.hk-pdp-price`:** `__line` (`__from`, `__amount` with `<small>AED</small>`, `__unit`), `__cond` for conditions (never smaller than body-sm), `__live` for the current configuration. Always pair a starting price with the quantity it needs.
- **Availability — `.hk-stock--in | --low | --mto | --sourced | --out`:** only from product data; made to order is indigo.
- **Configurator — step tabs `.hk-cfg-steps` (D-235):** `nav` with an `ol` of four links (`.hk-cfg-steps__tab[href="#stage-n"]`, number `__num`, label, sr-only status). Sticky under the header; the stage in view gets `aria-current="step"`; `is-complete` / `is-error` change the number. Stages `.hk-cfg__stages > .hk-cfg-stage` are always-open cards: `__head` (h3 `__title`, `__status`), `__lead`, `__body`, `[data-stage-errors]`.
- **Option rows — `.hk-cfg-opt` (D-235):** `h4 > button.hk-cfg-opt__trigger[aria-expanded][aria-controls]` with `__text` (`__label`, `__value`), `__status` (`is-selected | is-required | is-error`) and `__chev`; panel `.hk-cfg-opt__panel[role=region][hidden]` holding the `fieldset.hk-opt-group` (legend visually hidden). Configurable products (D-274): every row in step 1 starts open and each opens and closes on its own; nothing closes a row automatically. Catalogue products keep one row open at a time. Scroll margins add only the step-tab height; the root `scroll-padding` already clears the header.
- **Summary — “Your estimate” `.hk-order-sum.hk-order-sum--estimate` (D-271, D-273):** the one global pricing summary for every product page, two variants of the same markup and CSS (heading `h3.hk-cost__title`, `.hk-cost.hk-cost--flat` rows, `.hk-cost__total`, `.hk-order__reason`, `.hk-pdp-actions`). `.hk-cost--compact` and the “Order summary” card with `.hk-order__product`, `.hk-order__config` and a status are retired from product pages.
  - **Standard variant (catalogue products, `renderStandard`):** mandatory rows Quantity, Unit price (“On request” without a price), Delivery (“Calculated at checkout”). Conditional: Printing only when the customer adds a logo (an amount only when product data gives `branding.printPrice[method]`, otherwise “On request” with the method and “quoted after artwork review”); Product subtotal “Before printing” only when printing is quoted. Total: “Estimated total” with the amount and “Including 5% VAT, excluding delivery”; “On request” when the price or printing is quoted; “—” with “Choose at least n pieces to see the total” below the minimum. Actions: Add to cart (primary indigo, `hk-btn`) and Request a quote (`hk-btn--secondary`) in two columns from 480 px; quote-only orders (branded, price on request, sourced, out of stock) show one orange Request a quote with the reason in `.hk-order__reason`. No configuration review: the few selections stay visible above. Stock and minimum problems show in `.hk-alert` inside the estimate when an action is pressed.
  - **Configurable variant:** see “Your estimate” below.
  - **States (both):** loading (`aria-busy`, skeleton lines), could not update (`.hk-alert--error` with Try again), price unavailable (“On request”), validation (alert or missing list naming each item). Responsive: labels and values wrap, amounts never truncate, buttons stay 48 px.
- **Your estimate, configurable variant — `.hk-order-sum--estimate` (D-271):** H3 “Your estimate”, then `.hk-cost.hk-cost--flat` with only quantity, unit price, printing, extra charges when they apply, and delivery; each value states its basis (an amount marked estimated, “Included”, “On request”, “Calculated at checkout”, “No charge”). The total (`.hk-cost__total`, amount at h3 size; `dd.is-request` at h5 when there is no amount) is labelled “Estimated total” with one line such as “Including 5% VAT, excluding delivery”. No thumbnail, name, SKU, status or explanatory paragraph in the summary. Loading: `aria-busy="true"` with `.hk-skeleton--text` lines and an sr-only status; error: `.hk-alert--error` with “Try again”, choices kept, checkout stays `aria-disabled` (shown in the showcase; used once prices come from a service).
- **Review your configuration — `.hk-accordion.hk-accordion--compact.hk-cfg-review` (D-271):** only for products with many interdependent selections (configurable products); never on the standard variant (D-273). Collapsed by default (panel `inert`). The trigger carries `.hk-cfg-review__count` (“2 to complete”). The panel holds `dl.hk-cfg-review__list` of `.hk-cfg-review__row` (`dt`, `dd.hk-cfg-review__value`, `dd.hk-cfg-review__edit` with an `.hk-link` “Edit” plus sr-only “<item>, step n”); `is-missing` / `is-error` rows add an icon and words, never colour alone. Below 480 px the value moves under the label. The shareable estimate dialog reuses the rows without Edit.
- **Collapsible step — `.hk-cfg-stage.is-collapsed` (D-271):** stages 2 onward hold `.hk-cfg-stage__recap` (`__summary`, `button.hk-cfg-stage__edit`) and `.hk-cfg-stage__main` (lead, body, errors). A stage collapses only when it is complete, the customer has changed something in it, and they then move to another stage or the summary (after the click finishes, or on keyboard focus); scroll position is held so nothing moves under the pointer. It opens again when it becomes incomplete, from Edit, or from any link to a field inside it. Stage 1 never collapses.
- **Step tab states (D-271):** current (`aria-current="step"`: underline and bold label), `is-complete` (check), `is-error` (“!”), `is-incomplete` (dashed warning ring, after the customer tried to continue) and upcoming (number). The sr-only text names each state.
- **Actions — `.hk-pdp-actions`:** two equal buttons or one full-width; on the configurable page the conversion button comes first (Continue to checkout or Request a quote, orange, D-164) and Request mock-up (outlined) second. Text links for shareable quotation and formal quote in `.hk-order__links`. `.hk-order__hint` says how many items remain and links to the first one (“Next: step 1, choose a T-shirt colour”); pressing a blocked action lists every missing item (`.hk-missing`) and marks those steps incomplete. Never show success for an action that did not happen.
- **Information — `.hk-pdp-info.hk-tabs` (D-237):** full width under the product area, rendered by `placeInfo()`. Sr-only H2 `#pi-title` labels `.hk-tabs__list[role=tablist]`; tabs `#pi-<key>-tab`, panels `.hk-tabpanel.hk-pdp-info__panel#pi-<key>` (H3 inside). Keys: `description | specs | branding | size-guide | care | delivery | downloads`. Select one from a control with `data-open-info="<key>"`. Never use an accordion or open blocks for this section.
- **Links:** a link with an icon is `.hk-link--editorial` (text, then a trailing 18 px `arrow_forward` with `icon-dir`; no underline at rest). Plain `.hk-link` is text only: never put an icon inside an underlined link. Add `.hk-link--btn` to either class when the element is a `<button>` (reset only).

## v2.38.0 — Giftmate brand characters (D-280)
Registered artwork only (`assets/images/giftmates/*.webp`, cropped from the client sheets). Never redraw, recolour, restyle, rotate into a new pose or generate artwork; ask the client for missing poses. One primary placement per page.

- **Image — `HK.giftmateHTML(pose, size, {alt})` → `img.hk-giftmate.hk-giftmate--{size}`.** Sizes: `avatar` (56 px circle on warm ivory), `empty` (88 px circle, white), `sidebar` (112 px tall), `story` (13–18 rem). Poses: `mrs-portrait`, `mr-portrait`, `mrs-waist`, `mrs-standing`, `mr-standing`, `mr-computer`, `mr-phone`, `couple-standing`. Decorative by default (`alt=""`); intrinsic width and height prevent layout shift; lazy loading.
- **Assistance block — `HK.assistHTML({variant, pose, title, text, cta, href, cls, titleAttrs, textAttrs})` → `.hk-assist.hk-assist--inline | --sidebar`** (`role="group"`, labelled by its title). One global component for every product assistance context (D-294): cool neutral surface `--hk-color-bg-alt` (the "Your estimate" surface), no border, shadow or gradient, card radius, padding 16 px block / 20 px inline. Inline: the registered portrait at 64 px in a white circle, vertically centred on the text; title in Gabarito h6 semibold, one line of Inter body-sm secondary, and a `.hk-link--editorial` link in brand indigo with a trailing arrow. Copy and mascot change by context (standard product: Mrs Giftmate, "Need help with branding?" / "Need help choosing?", "Chat with our team"; configurable product: Mr Giftmate, "Talk to our team"); the styling never does. The link defaults to WhatsApp with the sr-only text “on WhatsApp (opens in a new tab)”. Inline: product pages under “Your estimate”. Sidebar: listing page, below the filters, desktop only (the WhatsApp button and the empty state cover phones).
- **Configurable product context:** the Mr Giftmate block names the first unfinished step (options → quantities → artwork → event date), then “Need a quotation for internal approval?”; text only changes, focus never moves.
- **Empty state:** `.hk-empty` with `hk-giftmate--empty hk-empty__giftmate` above the title. Listing: “Couldn’t find the right gift?” with Clear all filters and “Get gifting assistance” (WhatsApp); a search keeps “No results for …”. Future empty wishlist (Mrs) and empty cart (Mr) reuse it.
- **WhatsApp label:** `.hk-whatsapp__label` (Mrs avatar and “Chat with our team”) appears on hover or keyboard focus of the floating WhatsApp button, `aria-hidden` because the button keeps its own name; hidden below 640 px. The button still opens WhatsApp directly: no panel, no automatic opening.
- **Homepage bulk card:** keeps its original animated Giftmate pair with gifts (`brand/giftmate-animated.webp`, still image for reduced motion) in `.hk-bulk-card--mascot`; client instruction (D-292): do not change the homepage mascot. `.hk-bulk-card--giftmate` (Mr standing) is unused.
- **About composition — `.hk-giftmates`:** “Meet your Giftmates”, Mrs (Discover and personalise) and Mr (Configure and order) either side of the couple artwork from 768 px; stacked, art first, on phones.
- **Future patterns (documentation only):** checkout (one inline Mr block beside the order summary, never in payment or address fields, no money pose); order confirmation (both Giftmates in a thank-you composition only after the order system confirms; order details first; needs client artwork).
- **Do not:** use Giftmates in product cards, navigation, filters, forms, payment, tables or beside prices; show two primary placements on one page; animate them; present them as AI chatbots.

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


# HAK Plus — Design system

**Version 0.3.0 · Client-led homepage revision (1 Dec 2026)** · Section 0 lists the current rules; older sections are kept for history and give way to section 0 where they differ.
Live reference: [`design-system.html`](../design-system.html). Source of truth for values: [`assets/css/tokens.css`](../assets/css/tokens.css).
Brand colours, the logo and all imagery are **provisional** until official assets are supplied.

---

## 0. Current approved rules (v2.31.0, 7 Dec 2026)

These rules describe the homepage as approved through the client reviews of 1 Dec 2026 (D-128 to D-148). **Where any later section of this file, or an older entry in `design-decisions.md`, disagrees, this section wins.**

### Before any task (mandatory, D-265)
Every new page, component, feature or interface follows this file and the live showcase. Before starting:
1. Read section 0 here, `component-guidelines.md` (above all "Commerce components"), `accessibility-guidelines.md` and `responsive-guidelines.md`.
2. Open `design-system.html` and find the components the task needs.
3. Reuse the approved components and variants (`.hk-*` classes, `HK.*` functions in main.js, tokens). Never copy their markup into a page script.
4. Keep the typography, colour, spacing, radius and icon rules below; responsive from 320 px to 2560 px and wider.
5. Check the result against the approved pages (homepage, listing, product detail, corporate pages).
6. If a genuinely new reusable component is needed, add it to the showcase and the guidelines first, and log it in `design-decisions.md`.
Do not reintroduce retired styles (listed under "Commerce components") or create a variant without a real functional or visual need.

### Global commerce components and hexagonal identity (D-265, 7 Dec 2026)
- **One product card** for every product interface: `HK.productCard()`, variants compact (recommendations), standard (homepage) and expanded (listing). Anatomy: image → badges → wishlist/compare → code (and brand) → name → specifications → hexagonal swatches → price → stock → action.
- **Hexagonal colour swatches** are the only colour-selection control (cards, filters, product detail, configurator, and future quick view, comparison, cart, wishlist, reseller, customisation and catalogue tools). Sizes xs 14 / sm 20 / md 24 / lg 36 px; 1 px edge for light colours; selected = indigo hexagon ring.
- **Badges (D-484, D-509):** on product cards and the product page image, commercial tags are folded ribbons (New arrival gold with navy text, Best seller indigo, Clearance rust, Outlet teal; only these four, D-485), two at most, priority clearance → outlet → new arrival → best seller; material tags are round green icons at the bottom start of the image. Attribute tags (`.hk-tag`) never on images.
- **Price and stock:** one presentation (`HK.priceHTML`, `HK.stockHTML`): fixed, from, promotional, quantity-based, on request; in stock, limited, made to order, sourced on request, out of stock. Cards show family-level stock; product pages show variant-level stock.
- **Product images:** 1:1 on `--hk-neutral-50`, white information area, 12 % padding, `contain`, multiply blend.
- **Hexagonal identity:** one geometry (`--hk-hex`: regular, pointy top, 0.866 : 1, rounded corners). Use it for category and occasion tiles, colour swatches, collection discovery where appropriate, brand illustrations, decorative graphics and selected promotional compositions. **Not** for checkboxes (rounded square), radios (circle), inputs, dropdowns, switches, buttons, pagination or quantity selectors; extending it to a functional control needs its own evaluation and approval.
- Full specification: `component-guidelines.md` → "Commerce components"; live: `design-system.html` → Hexagonal identity, Product card, Product badges, Colour swatches, Pricing and stock.

### Foundations (unchanged)
- **Fonts:** Gabarito for display and section headings (600/700); Inter for body, navigation, product names, buttons, forms and metadata. No other families.
- **Icons:** Material Symbols Rounded only, weight 300, fill 0, grade 0 (D-158; D-148 had set 200). Sizes: 16–18 px inline, 20 px in buttons, 22–24 px for navigation, controls and benefits.
- **Colour:** brand tokens only (`tokens.css`). Indigo is the action and structure colour, orange the highlight and conversion colour.
- **Spacing and type:** the token scales only; no one-off sizes.

### Colour exceptions (D-143)
- **Photo-matched tints:** `--hk-tint-blush`, `--hk-tint-mist`, `--hk-tint-periwinkle` and `--hk-tint-clay` may be used only directly behind the photograph they were sampled from, so a text panel and its photo read as one surface.
- **Main category colour codes (client, D-499):** `--hk-category-gadgets` #9B4722, `-drinkware` #3277BC, `-stationery` #8BCA84, `-apparel` #EE9E69, `-gift-sets` #F2BC1A, `-promotional` #AE99C8, `-bags` #B2B3B4, applied with `data-hk-cat`. Only to identify a category (icon discs, `.hk-cat-row`, category tab borders), never for text, buttons or status.
- **Third-party brand colour:** `--hk-color-whatsapp` (and its hover) only on the WhatsApp chat button.

### Shape
- **Pills (`--hk-radius-full`), functional only (D-186):** filter chips, status badges where appropriate, the language toggle, counters and circular icon controls (carousel arrows, back-to-top, social). **No standard CTA is a pill.**
- **Rounded rectangles (`--hk-radius-base`, 8 px):** every standard button (header actions, hero, product, catalogue, bulk order, reseller, About, newsletter, dialogs) and every input, header search included (D-186).
- **Cards** use `--hk-card-radius` (12 px). **Banners, panels and large media** use `--hk-banner-radius` (16 px). **Category tiles, occasion tiles and colour swatches** are hexagons (one `--hk-hex` geometry, D-265).

### Page structure
- **Canvas:** white, with **two full-width deep-navy bands**: the hero (directly under the header) and the catalogue band. Every other section sits in the container.
- **Header:**
  - **Top bar:** one rotating announcement; Track order | Catalogue 2025–26 | Resellers; an outlined pill language switch.
  - **Main bar:** 72 px, with a grey pill search and the Account, Compare, Wishlist, Quotes and Cart tools (Quotes and Cart each have their own count, D-502).
  - **Nav row:** 48 px. Home, About us, Products (mega menu), Catalogue, Contact us. The active link has a 3 px orange underline on the row's bottom edge. "Book an online meeting" sits on the right. No "Request a Quote" or "Request a callback" in any header, menu or general section (D-501); Request a quote is only a product's order action.
  - **Mega menu (D-499):** categories, then the category's links with its image place (`.hk-mega__media`), then Quick links: Latest products, Best sellers, Your design, Clearance products. Same markup on every page. Subcategory tiles have one compact style and height in every category (D-508).
- **Section headings:** a Gabarito H2 in navy (`--hk-indigo-700`) on the left, and the "View all …" link (or carousel arrows) on the right. **No eyebrow and no description** on section headings (D-142). Small labels inside cards (reseller, bulk order, About) are allowed.
- **Section order (D-190):** hero → campaign strip → trust strip → Shop by category → Main categories (D-499) → Festivals and occasions → Corporate events → Gifts by need → Popular with our clients → New products (D-499) → Printing methods → Current offers → Catalogue → How it works → Reseller and bulk order → About → Blog → Newsletter.

### Components
- **Hero (D-190):** the three-banner `.hk-showcase` in the container, one large navy banner and two stacked tiles. The `.hk-hero2` slider described below is no longer on the homepage.
  - **Layout:** text on the left half, photo on the right half.
  - **Text:** the headline's second line is in brand orange.
  - **Controls:** a "01 / 03" counter with an outlined previous arrow and an orange next arrow.
  - **Behaviour:** auto-advances, pausing on hover and focus.
- **Strips under the hero (D-203, D-204):** (1) the campaign strip (`.hk-campaign-strip[data-hk-campaign]`: ribbon, title, line and solid button; one modifier per campaign, first `--national-day` in flag colours), scheduled with `data-start` / `data-end`; (2) the regular trust strip (`.hk-usp-panel--bar`, four benefits, thin dividers and a line above and below), always shown.
- **Category tiles (D-190, D-207, D-209, D-213 to D-215):** 24 shown, 12 more through the filters; white hexagons with rounded corners, a thin neutral-300 outline and no shadow (D-214); hover turns the outline the category colour. Rows overlap by 10% of the tile width, each row over the one below; 8 px between columns. Grouped product photo on white (`categories/groups/`, 480 × 365), then a tinted icon, the label and a plain arrow as one centred group (D-215). A filtered match gets a royal-indigo outline and the rest fade.
- **Printing methods (D-163):** transparent cards, a full-width 3:2 photo with a 12 px radius, an Inter 18/600 dark-ink title 12 px below it and a 15 px slate "best for" line 6 px below that.
- **How it works:** four step cards, each with a navy number circle, a dashed connector, a 3:2 illustration box (`object-fit: contain`, D-154), a title and a line of text.
- **Gifts by need:** a six-panel expanding gallery; the open panel carries the shared image overlay card (D-159).
- **Image overlay card (`.hk-overlay-card`, D-159):** solid white, at the bottom of the active image across its full width with a 20 px inset (16 px on phones), 20 × 24 px padding and a 12 px radius, with no shadow or blur. The title is Gabarito 24/600 in dark ink and the text Inter 15 in slate, with 8 px and 16 px spacing. Actions sit below the text, or to the right of it when the card is 820 px or wider (D-163): an orange button (44 px, 8 px radius) and/or an indigo text link with an arrow.
- **Product cards (`.hk-shop-card--v5`):**
  - **Card:** bordered white card, left-aligned, with a navy badge pill.
  - **Price row:** price plus stock status (In stock in green, Sourced in grey).
  - **Action (D-163):** a full-width 44 px button with an 8 px radius (`--hk-radius-base`), not a pill. **Royal-indigo "Add to cart"** for in-stock items; **outlined royal-indigo "Request a quote"** for sourced items (D-148). Orange is kept for page-level conversion buttons.
- **Offers (D-193, D-207):** three banners in the category hexagon colours (tints 3, 4 and 5 mixed 50% with their outline) with a soft white light behind the products; photos are fitted bottom-right and multiplied into the card colour.
- **Image overlay card (`.hk-overlay-card`, D-159):** shared by Corporate events and the open Gifts by need panel. It is solid white, at the bottom of the active image across its full width with a 20 px inset (16 px on phones), 20 × 24 px padding and a 12 px radius, with no shadow or blur. The title is Gabarito 24/600 in dark ink and the text Inter 15 in slate, with 8 px from title to text and 16 px from text to actions. Actions sit below the text, or to the right of it when the card is 820 px or wider (D-163): an orange button (44 px, 8 px radius) and/or an indigo text link with an arrow.
- **Events (D-196, D-197):** nine pills above a split card (photo left; count, title, text, orange "Request a quote" and outlined "View gift ideas" right). From 768 px one line of pills that fit plus a dashed "+N more" that wraps the rest ("Show less"); phones swipe. The card keeps its height when the event changes.
- **Links:** every standalone link (section "View all …", card "Shop gifts" and "Read more", offer links) is Inter 14/500 in royal indigo (`--hk-color-text-link`) with an 18 px `arrow_forward` and no underline until hover. On navy and photo overlays links are white (D-148).
- **Buttons:** all buttons are pills, Inter 14/600. Standard 48 px, compact 40 px. Orange = conversion ("Request a quote", "Become a reseller", "Subscribe", "Download catalogue"); royal indigo = functional; outlined = secondary (D-148).
- **Footer:** columns are Marketing Materials, Our Company, Our Services, and Customer Support & Contact. The legal row has Privacy, Terms and Cookie policy.
- **Newsletter / dark-surface form (D-172, honeycomb D-200):** solid `--hk-indigo-800` panel; 48 px fields with an 8 px radius, a slightly lighter navy fill, a soft indigo border and indigo-100 labels; a clean notch behind the floating label; orange-300 focus; a rectangular `--hk-orange-500` CTA with dark-ink text.
- **Floating actions:** the WhatsApp button, with back-to-top above it.
- **Radio cards and card rows (D-432, all pages):** no icon beside a radio button; content in cards placed side by side always starts at the top, never centred vertically.
- **Numbered sections (D-431):** checkout, quote request and registration write the number into the title, "1. Your details", as the product page steps do; no number circle and no tick in its place.

### Typography scale (D-148; replaces the D-144 to D-146 card sizes)
| Role | Element and font | Desktop / mobile | Weight | Line height |
|---|---|---|---|---|
| Hero display | `h1`, Gabarito | 64 / 36 | 700 | 1.08 |
| Section heading | `h2`, Gabarito, `--hk-text-h2` | 36 / 28 | 600 | 1.2 |
| Promotional heading (reseller, bulk order, About, newsletter, featured article) | Gabarito, `--hk-text-h3` | 32 / 24 | 600 | 1.2 |
| Supporting banner heading (offers, event overlay, Gifts by need, blog list) | `h3`, Gabarito, `--hk-text-h4` | 24 / 20 | 600 | 1.25 |
| Card title (printing methods, festivals, steps, event list) | `h3`, Inter, `--hk-text-h5` | 18 / 16 | 600 | 1.35 |
| Small item title (trust card, reseller benefits) | `h3`, Inter | 15 | 600 | 1.35 |
| Product name | `h3`, Inter | 16 / 15 | 500 | 1.4 |
| Product price | Inter, `--hk-text-price` | 20 / 18 | 600 | — |
| Body | `p`, Inter | 16 | 400 | 1.6 |
| Supporting description | `p`, Inter | 14 | 400 | 1.55 |
| Eyebrow | Inter, sentence case, no tracking | 14 | 500 | — |
| Metadata, stock status | Inter | 13 | 400 | 1.5 |
| Navigation | Inter | 15 | 500 | — |
| Footer heading / link | Inter | 15 / 14 | 600 / 400 | 1.6 |

- **Casing:** sentence case everywhere. No uppercase labels or letter-spaced capitals.
- **Colour hierarchy (D-164):** deep navy `--hk-indigo-800` for headings on light surfaces (section H2s, promotional and banner headings, footer column headings); white on navy surfaces; dark ink `--hk-color-text-primary` for card and functional headings (product names and prices, method, festival, step and article titles, overlay titles); slate `--hk-color-text-secondary` for body text, footer links and contact details; muted `--hk-neutral-500` for eyebrows, metadata, copyright and legal links. Royal indigo `--hk-indigo-500` is for interactive elements only.
- **Action hierarchy (D-164):** orange filled = conversion; royal-indigo filled = functional; outlined = secondary; outlined `.hk-btn-soft` (D-165: 40 px, 8 px radius, 1 px indigo-500 border, transparent background, indigo-500 Inter 14/500 text, 18 px arrow; indigo-50 fill on hover) = section-level "View all …"; plain indigo text link = card-level discovery.
- **Eyebrows:** muted slate (`--hk-color-text-muted`) on light surfaces, `--hk-orange-300` on navy; 8 px above the heading.
- **Orange:** page-level conversion buttons and the hero accent line only. Event numbers, counters, card links and badges are not orange.
- **Product badges (D-151):** soft tinted variants of one component, Inter 12/600, sentence case, 4 px radius (`--hk-badge-radius`), 4 × 10 px padding, top-left of the image, with no border, shadow or icon. The variant follows the card's `data-badge` value, and a card shows no badge without product data.
  | Variant | Background / text token | Contrast |
  |---|---|---|
  | Best seller | `--hk-indigo-500` / white (D-163) | 10.75:1 |
  | New arrival | `--hk-green-800` / white (D-163) | 7.13:1 |
  | Sale | `--hk-amber-600` / white (D-163) | 5.02:1 |
  | Limited stock | `--hk-amber-50` / `--hk-amber-800` | 6.6:1 |
  | Out of stock | `--hk-neutral-100` / `--hk-neutral-600` | 6.2:1 |
  | Exclusive | `--hk-indigo-800` / white | 16.8:1 |
- **Card images:** no taller than square, with 12 px from the image to the title. One text block per card or panel.
- **Spacing:** 64 px between sections (40 px below 768 px), 24 px from heading row to content, 8 px from title to description.


### Component standards (D-186, consolidated)
- **Button sizes:** token scale only. `--hk-btn-h-sm` 36 px (header actions), `--hk-btn-h-md` 44 px (product actions, overlay actions, the section "View all" button), `--hk-btn-h-lg` 48 px (hero, catalogue, bulk order, reseller, newsletter). Padding 16 / 20 / 24 px; Inter 14 px, 600 (500 for `.hk-btn-soft`); icons 20 px (18 px for arrows), with an 8 px gap.
- **Button variants:** **conversion** orange filled with dark-ink text; **commerce/functional** royal indigo filled (Add to cart, Book an online meeting, More about us); **secondary** outlined royal indigo (Request a callback, Request a quote on sourced products, the section "View all" `.hk-btn-soft`); **inverse** outlined white on navy (catalogue "Request a quote"); **tertiary** plain indigo text link with an 18 px arrow (card-level discovery); **icon-only** 44 px circle.
- **Button states:** hover darkens one step, pressed one step further, keyboard focus is a 2 px ring (indigo on light, white on navy), disabled is 45% opacity with no pointer events, and loading is `aria-busy` with a progress cursor. No layout shift or shadow on interaction.
- **Selectable pill (D-197):** one component for the category filter and the event tabs (`.hk-filter-chip`, `.hk-event-pill`): 44 px, 20 px padding, Inter 14/500, 1 px border; selected is royal indigo with a white check, hover is soft indigo, focus a 2 px ring.
- **Carousel controls:** one 44 px circular system. **Light** (festivals): previous white with a strong border, next filled royal indigo, disabled grey. **Dark** (hero, on navy and photos): previous navy glass with a white border, next filled white with an indigo icon. Icons are 22 px chevrons; focus ring indigo on light, orange-300 on dark.
- **Inputs:** 48 px (header search 46 px), 8 px radius, persistent labels (floating-label pattern), visible borders; error, success and disabled states from the shared form component; the dark-surface variant is D-172.
- **Touch targets:** at least 44 px on phones and touch devices, filter chips included.
- **Product cards:** a flex column; the price row has one fixed height, so prices and CTAs line up across a row whatever the name length.
- **Kept, reconciled with the approved tokens:** the heading scale stays at H2 36/28 (the brief suggested 48/40/36/28), section spacing stays 64/40 px (the brief suggested 80/48), and icons stay at weight 300 (D-158, the client's direct instruction; the brief says 200). Each needs a client decision to change.

### Product detail pages (D-271, D-272)
- **Product name (H1):** uses the whole width of the information column; wraps naturally at the approved `.hk-h1` size, weight and line height, left-aligned. Never truncated, clamped to a number of lines, resized by name length or broken by hand, and nothing sits beside it.
- **Product utility actions (D-272):** Wishlist, Compare and Share as one light row of icon-and-text buttons (`.hk-pdp-utils`), once per page, after the price and its conditions and directly before “Choose and order” / “Configure and order” (on phones after the gallery), with a subtle divider below. Never beside the product name or the purchase buttons; the purchase area holds only conversion actions.
- **Your estimate (D-271, D-273):** the one pricing summary on every product page, in two variants of `.hk-order-sum--estimate`. Standard: Quantity, Unit price, Delivery; Printing only when branded; Product subtotal only when printing is quoted; Add to cart (primary) and Request a quote (outlined), or only Request a quote (orange) when the order is quote-only. Configurable: adds tier and printing details, the collapsed Review your configuration, Continue to checkout and Request mock-up. Both: the estimated total is the most prominent value (h3) with one line of VAT and delivery (“Including 5% VAT, excluding delivery”); unknown charges read “On request” or “Calculated at checkout”, never zero; no amount when pricing is incomplete (“On request”, or “—” below the minimum); no thumbnail, name, SKU, status or recap.
- Built for every variant (standard, configurable, made to order, sourced on request, future) by the shared `shellHTML()` / `identityHTML()` / `toolsHTML()` in product.js; details in component-guidelines.md and product-detail.md.

### Product listing (D-216)
- **Page:** white canvas; breadcrumb, then a rounded photo banner with the H1 and one line centred in white over a brand-indigo shade (plain indigo for search; D-224); no occasion row on All products or search (removed, D-513; occasions are sidebar filters); category pages show their subcategories as a single scrolling row of small hexagons with round arrows from 768 px (D-226, D-371); sidebar from 1024 px, drawer below.
- **Filters:** shown only when products in view have the attribute; counts on every option, empty options disabled, price as a two-handle slider plus AED Min and Max boxes (D-223), 6 options then "Show N more", Reset per group, Clear all. One state for pills, sidebar, chips, drawer and URL.
- **Listing card:** homepage card v5 + attribute line + the product's own swatches (max 5, then "+N"). One badge at most. Action by product type: Add to cart, Select options, Customise product or Request a quote; never Add to cart before a required choice.
- **Toolbar:** one full-width row above the filters and the grid: "Filters" over the sidebar; "Showing 1–24 of N products", sort and view over the grid; no divider (D-228, D-230).
- **Grid:** columns follow the results width (1 → 2 → 3 → 4), never more than 4 per row; 24 per page; numbered pagination.

### Cart and checkout (D-313)
- Follow component-guidelines.md → "v2.57.0 — Cart and checkout". Sourced items go to the quote basket, never to checkout; unknown charges read Quoted or Calculated at checkout; orange only for Continue to checkout and Place order; one Mr Giftmate assist block beside the summary; every prototype outcome says nothing was sent.

### Sign in and registration (D-316)
- Follow component-guidelines.md → "v2.60.0 — Sign in and registration". Registration fields and options come from Doc 12 Appendix B only; company accounts are drafts until HAK Plus verifies them; no password on the form (set-password email); Sign in is indigo, orange only for Submit registration / Create account; selects and dates use the floating label in long forms; one Mrs Giftmate help block per page.

### Cart refinement (D-317)
- Follow component-guidelines.md → "v2.61.0 — Cart refinement". Cart columns are fixed so rows line up; "Quoted" is a brand badge, never amber; amber is for warnings only.

### Guided checkout and confirmation (D-507, four steps since D-511, current)
- Follow component-guidelines.md → "Guided checkout (D-507)". Checkout has four numbered steps; one is open at a time with one Mr Giftmate in its header, and finished steps fold to one line with Edit; the confirmation page shows both Giftmates for a success and one for a pending or failed payment. This replaces "never into a wizard" (D-318) and the assist block beside the checkout summary (D-313).
- The quote request follows the same pattern in three steps: Items, Delivery, Your details (D-519).
- A sum with open charges is never called a total: "Confirmed so far", then "Total to pay" once everything is confirmed.

### Checkout refinement (D-318)
- Follow component-guidelines.md → "v2.62.0 — Checkout refinement". One section pattern with upcoming, current and complete states; completed sections fold to a summary with Edit, never into a wizard; amber only for "Needs attention" and "Not completed".

### Sign-in refinement (D-319)
- Follow component-guidelines.md → "v2.63.0 — Sign-in refinement". Sign in is the only primary action; Create an account is secondary and Register as a reseller is a text link.

### Registration refinement (D-320)
- Follow component-guidelines.md → "v2.64.0 — Registration refinement". One open section at a time; the others fold to a summary with Edit; collapse with `.is-collapsed`, never `[hidden]`; submit stays enabled and validation runs on submit.

### Giftmate brand characters (D-280)
- **Source:** the registered Mr and Mrs Giftmate sheets only, cropped into `assets/images/giftmates/`. Never redrawn, recoloured, restyled, AI-generated or given new poses; missing poses are requested from the client.
- **Roles:** Mrs Giftmate for discovery, product help, branding help and WhatsApp; Mr Giftmate for configuration, quotations, bulk orders, checkout and delivery; both together for the brand introduction (About us) and, later, order confirmation.
- **Placement:** one primary Giftmate per page (homepage bulk card, which keeps its original animated pair and must not be changed (D-292), listing sidebar, standard product assistance, configurable product assistance, About “Meet your Giftmates”, Contact team panel). The listing empty state and the WhatsApp label are separate supporting placements. The Giftmate Assist floating card (D-430, at most one per tab session, `documentation/giftmate-assist.md`) is a separate, temporary placement; it uses Mr Giftmate for branding help, per the brief. Never in product cards, navigation, filters, forms, payment fields, tables or near prices.
- **Assistance surface (D-294):** every assistance block (product pages, listing sidebar) is the one global `.hk-assist` component on the cool neutral `--hk-color-bg-alt`, with no border, shadow or gradient, Gabarito h6 title, Inter body-sm text and an indigo `.hk-link--editorial`; it stays secondary to the purchase actions.
- **Copy:** helpful and plain (“Need help choosing?”, “Get gifting assistance”). Never presented as an AI assistant or chatbot; never shown before an order is truly confirmed.
- **Built by** `HK.giftmateHTML(pose, size)` and `HK.assistHTML({...})` in main.js; images are decorative (`alt=""`) beside text that carries the meaning, except the About composition, which has descriptive alt text. Showcase: design-system.html#giftmates.

### Corporate pages and storytelling (D-286)
- About us, Contact us and Careers open with the shared page banner (`.hk-plp-banner`): navy with no photo, or a shaded photo; H1 and one line, no CTAs. Content stays on the global `.hk-container`; full-width bands (navy founder band, cool grey sections) extend only their background.
- Section backgrounds: white, cool grey (`--hk-color-bg-alt`) and navy (`--hk-color-bg-brand-deep`). A navy band takes `.hk-on-dark`, so headings are white and eyebrows orange 300; global heading and eyebrow colours skip it.
- No eyebrows on corporate pages, as on the homepage (client, D-288): section headings stand alone, even where a reference shows them. H1 once, H2 per section, H3 for items. Sentence case. Vision and mission use small labelled H2s inside one card (D-295).
- Reuse first: trust bar, `.hk-co-stats`, `.hk-co-value__mark`, `.hk-split-head--v2`, Giftmate artwork. Image-with-card compositions are contained in the global container with the banner radius (D-288), not full-bleed bands. New storytelling components are listed in `component-guidelines.md` → "Corporate storytelling" and shown at `design-system.html#co-story`.
- Never invent founder details, quotations, official statements, milestone years, roadmap dates or targets, figures or company photos. Missing photos are plain `.hk-co-slot` panels in the final ratio (no graphic or label, D-289), named by the caption beside them; missing official text is plain text marked `.hk-co-tbc` (no highlight, D-290). Both are listed in `corporate-pages.md` until replaced.
- No product-selling sections on corporate pages (categories, product cards, purchase steps, product FAQs). About us has no closing call-to-action block (client, D-289 and D-296); certifications sit beside the intro text.

### Motion
- **Auto-advance** is allowed for the hero, event tabs, featured products and the top-bar announcement. It must pause on hover and keyboard focus, stop when the section is off screen, and never run with reduced motion. This replaces the earlier "no autoplay" rule.

---

## 1. Brand direction

**“Studio and showroom.”** A calm, well-lit showroom (white and ivory surfaces, a precise grid, product cutouts) combined with the energy of a print studio (indigo blocks, orange used like a registration mark, production photography). It reads as premium through restraint and precision rather than luxury styling. It is a corporate B2B tool, not a consumer gift shop.

- About 80% neutral surfaces. Product photography supplies colour variety.
- Indigo for action, emphasis and one or two full-bleed bands per page.
- Orange as a highlight only.
- Sand and stone for editorial warmth (collections, occasions, photography grounds), never for controls.
- Gabarito headings (600/700, no tight tracking), quiet Inter interface, light Material Symbols icons (weight 300, fill 0, grade 0).

## 2. Token architecture

| Level | Prefix / example | Rule |
|---|---|---|
| 1 Primitive | `--hk-indigo-500`, `--hk-space-4`, `--hk-radius-lg` | Raw values. Never referenced directly by components. |
| 2 Semantic | `--hk-color-text-secondary`, `--hk-color-action-primary`, `--hk-section-y` | Roles. Components use these. |
| 3 Component | `--hk-btn-h-md`, `--hk-input-border`, `--hk-header-h` | Only where a semantic token isn’t specific enough. |

`tailwind.config.js` maps every theme key to these variables, so Tailwind utilities and component CSS share one source of truth. Global tokens change only with explicit approval (log the change in `design-decisions.md`).

## 3. Colour

### Primitive scales

| Step | Indigo | Orange | Neutral | Warm |
|---|---|---|---|---|
| 0 | — | — | `#FFFFFF` | — |
| 50 | `#EEF0FA` | `#FFF3ED` | `#F5F6FA` (cool neutral) | `#F8F7F4` (ivory) |
| 100 | `#DDE0F4` | `#FFE4D6` | `#EDEFF4` | `#F2EEE7` |
| 200 | `#B8BEE5` | `#FFC6AC` | `#E2E5EB` (border) | `#EDE5D8` (sand) |
| 300 | `#848DCE` | `#FFA17B` | `#CDD2DB` | `#D4C7B5` (stone) |
| 400 | `#535DAE` | `#FF8455` | `#858E9E` ¹ | `#B3A38C` |
| 500 | **`#2D3487`** | **`#F36A35`** | `#667085` | `#8C7B64` |
| 600 | `#252B70` | `#D95020` | `#4F5869` | `#6B5D4B` |
| 700 | `#1D2259` | `#B83F15` | `#3A4150` | `#4E4437` |
| 800 | `#151943` | `#8F3012` | `#252A36` | — |
| 900 | `#10132F` | `#66230E` | `#171923` (ink) | — |

¹ Darkened from the first draft (`#98A1B0`, 2.61:1) to `#858E9E` (3.30:1), so input borders meet WCAG 1.4.11.

Functional: success `#15803D` (text `#166534`, bg `#EDF7F0`), warning `#B45309` (text `#92400E`, bg `#FEF6E7`), error `#DC2626` (text `#B91C1C`, bg `#FDEDED`), info `#2563EB` (text `#1D4ED8`, bg `#EEF4FF`). Darker text shades keep messages at AA on their tinted backgrounds.

### Key semantic roles

| Token | Value | Use |
|---|---|---|
| `--hk-color-bg-page` / `-alt` / `-warm` / `-sand` / `-product` | white / neutral-50 / warm-50 / warm-200 / warm-50 | Page, alternate section, editorial, promotional, product image grounds |
| `--hk-color-bg-brand` / `-brand-deep` | indigo-500 / indigo-800 | Dark brand bands, footer, announcement |
| `--hk-color-text-primary` / `-secondary` / `-muted` | neutral-900 / 600 / 500 | Headings and body / supporting copy / meta, SKU, captions |
| `--hk-color-text-accent` | orange-700 | The only orange used as text on white |
| `--hk-color-border` / `-strong` | neutral-200 / neutral-400 | Dividers / input and control boundaries (≥3:1) |
| `--hk-color-action-primary(-hover/-active)` | indigo-500 / 600 / 700 | Primary buttons |
| `--hk-color-action-accent(-hover/-active)` + `-accent-text` | orange-500 / 400 / 600 + **neutral-900** | Accent button with **ink text** |
| `--hk-color-selected` / `-selected-text` | indigo-50 / indigo-600 | Selected chips, menu items, toggles |
| `--hk-color-focus-ring` / `-inverse` | indigo-500 / orange-300 | Focus on light / dark surfaces |
| `--hk-color-overlay` | rgba(16,19,47,.48) | Dialog backdrop |

### Rules

- **Never put white text on `#F36A35` (3.03:1) or `#D95020` (4.10:1).** Use ink text, or `orange-700` with white.
- Muted text (`#667085`) fails on sand (3.98:1). On sand, use `--hk-color-text-on-sand` (warm-700).
- Orange on indigo (3.55:1) is for large text and graphics only.
- Don’t give every section a different background. Allow at most two strong colour bands per page.
- Live, calculated contrast ratios are in `design-system.html` → Colour system.

## 4. Typography

| Style | Class | Size (375 → 1440 px) | Weight | Line height |
|---|---|---|---|---|
| Display | `.hk-display` | 36 / 44 / 52 / 56 | Gabarito 700 | 1.06 · −0.01em |
| H1 | `.hk-h1` | 32 / 40 / 44 / 48 | Gabarito 700 | 1.1 · −0.005em |
| H2 | `.hk-h2` | 26 / 30 / 34 / 36 | Gabarito 700 | 1.12 |
| H3 | `.hk-h3` | 22 / 26 / 30 / 32 | Gabarito 700 | 1.2 |
| H4 | `.hk-h4` | 20 / 22 / 24 / 24 | Gabarito 700 | 1.25 |
| H5 | `.hk-h5` | 17 / 18 / 18 / 18 | Gabarito 600 | 1.3 |
| H6 | `.hk-h6` | 16 | Gabarito 600 | 1.3 |
| Body large | `.hk-body-lg` | 16 → 18 | Inter 400 | 1.6 |
| Body | `.hk-body` | 16 | Inter 400 | 1.6 |
| Body small | `.hk-body-sm` | 14 | Inter 400 | 1.45 |
| Caption | `.hk-caption` | 12 | Inter 500 | 1.45 |
| Product title | `.hk-product__title` | 16 | Inter 600 | 1.4 |
| Button | `.hk-btn` | 14 (16 large) | Inter 600 | 1.2 |
| Price | `.hk-price__value` | 18 → 20 | Inter 700, tabular | 1.2 |

- Fluid sizes use `clamp()` with a linear ramp from 375 to 1440 px and are frozen above 1440 px, so headings don’t inflate on 1920–2560 px monitors.
- Sentence case everywhere; uppercase only for short codes.
- `.hk-num` gives tabular, lining figures for prices, SKUs and quantities.
- Comfortable reading measure: `--hk-measure: 68ch`.
- **Arabic** (`:lang(ar)`): IBM Plex Sans Arabic, line height +0.15, no negative tracking, display weight 700 maximum. Whether to use Western (0–9) or Arabic-Indic numerals is an open question.

## 5. Iconography

Material Symbols Rounded only. The font is loaded as a variable font with `wght` **200..300**, `FILL 0..1` and `GRAD 0`. Icons render at **weight 300** everywhere, including the branding popup (D-158; D-477 confirmed 300 after 200 looked too thin).

| Class | Size | opsz | Use |
|---|---|---|---|
| `.icon-16` | 16 | 20 | Compact meta |
| `.icon-20` | 20 | 20 | Inline actions, inputs |
| (default) | 24 | 24 | Default |
| `.icon-28` | 28 | 24 | Prominent navigation |
| `.icon-32` | 32 | 40 | Benefits, services |
| `.icon-40` / `.icon-48` | 40/48 | 40/48 | Feature illustrations |

- `.icon-fill` is for active states only (e.g. a saved wishlist item).
- **Icon backgrounds are hexagons (D-477, brand rule).** When an icon needs a background tile, use the brand hexagon (`.hk-hex-icon`, mask `--hk-hex`, pointy top, width = height × `--hk-hex-ratio`), never a rounded square or a circle. Default 44 px tall (22 px icon), `--sm` 36 px (18 px icon). Soft indigo fill with an indigo icon; hover `indigo-100`; selected or active = filled royal indigo with a white icon; disabled = neutral fill, muted icon. Examples: account quick actions and figure cards (D-345, D-438), branding personalisation cards. Icon-only buttons and carousel controls are never hexagons: they keep their own round or 8 px shape (D-186, confirmed by the user in D-548).
- `.icon-dir` mirrors directional icons in RTL.
- Decorative icons get `aria-hidden="true"`. Icon-only buttons carry `aria-label`.
- The showcase checks that every catalogued ligature renders: 64 of 64 pass.

> **Naming note:** icon size classes are `icon-*`, not `ms-*`. Tailwind v3.3+ ships `ms-*` margin-inline-start utilities, which collided with the first draft and added up to 80 px of margin to icons.

## 6. Spacing

8-point scale with fine steps: `0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 56, 64, 72, 80, 96, 112, 128` px (`--hk-space-0 … --hk-space-32`). The Tailwind spacing scale is restricted to these values.

| Semantic token | Value | Use |
|---|---|---|
| `--hk-gap-icon` | 8 | Icon to label |
| `--hk-gap-related` | 12 | Related items |
| `--hk-gap-field` | 20 | Between form fields |
| `--hk-card-padding` | 16 | Card interior |
| `--hk-gap-grid` | 12 → 24 (28 ≥ 1920) | Grids |
| `--hk-gap-heading` | 24 → 40 | Section heading to content |
| `--hk-section-y-compact` / `-y` / `-y-lg` | 24→48 / 40→80 / 48→112 | Section rhythm |
| `--hk-page-gutter` | 16 / 24 / 32 / 40 / 48 | Page side padding, stepped at 640, 768, 1280 and 1440 px (D-51) |
| `--hk-container-max` | 100% / 1280 / 1320 / 1440 | Content width; fluid below 1280 px, 1440 from 1536 px (D-51) |

Vary section spacing by content. Never apply one value to every section.

## 7. Layout and grid

- Content max **1320 px** (`.hk-container`). Narrow: 760 px. Wide (product grids at ≥ 1920 px only): 1440 px.
- `.hk-grid`: 4 / 8 / 12 columns at < 768 / 768–1023 / ≥ 1024 px.
- `.hk-auto-grid` with a minimum usable width: products 216 px (2-up forced below 480 px), categories 136 px (2 / 3 on small phones), cards 272 px.
- Full-width bands stretch edge to edge and nest a `.hk-container`.

## 8. Radius, borders, elevation

| Radius | Value | Use |
|---|---|---|
| `xs` / `sm` | 2 / 4 | Fine details, badges |
| `md` | 6 | Inner segmented controls |
| `base` | 8 | Buttons, inputs, menus items |
| `lg` | 12 | Cards, media, menus |
| `xl` | 16 | Banners, bento tiles, dialogs |
| `full` | 9999 | Pills (see section 0), swatches, avatars, switches, badges |

Borders are 1 px default. Focus is a 2 px ring with a 2 px offset; selected and error states add a 1 px inset to make 2 px.

Shadows 0–5, indigo-tinted and soft: 1 for card hover, 2 for the sticky header, 3 for dropdowns, the mega menu, the trust card and floating buttons, 4 for toasts, 5 for dialogs. Product cards rest without a shadow and take shadow 1 on hover.

## 9. Motion

| Token | Value | Use |
|---|---|---|
| `--hk-duration-fast` | 120 ms | Hover, colour |
| `--hk-duration-standard` | 200 ms | Tabs, dropdowns, underlines |
| `--hk-duration-moderate` | 280 ms | Drawers, dialogs, accordions |
| `--hk-duration-slow` | 400 ms | Large surfaces, rarely |
| `--hk-ease-standard` / `-enter` / `-exit` | cubic-beziers | State change / entering / leaving |

No parallax or decorative loops. Auto-advance only as allowed in section 0. Image hover scales by at most 3–4% inside a clipped frame, so there’s no layout shift. `prefers-reduced-motion: reduce` collapses all transitions and animations.

## 10. Component architecture

- **Naming:** `.hk-{component}`, `__{part}`, `--{variant}`, `.is-{state}`. ARIA attributes drive visual states where possible (`[aria-pressed]`, `[aria-selected]`, `[aria-expanded]`, `[aria-invalid]`).
- **Files:**
  - `tokens.css`: tokens
  - `styles.css`: reset, typography, icons, layout primitives, focus, motion
  - `components.css`: components
  - `main.js`: behaviour, attached through `data-hk-*` attributes; `HK.init(root)` for injected markup
- **Showcase isolation:** `design-system.css` (`.ds-*`) and `design-system.js` load only on the showcase page.
- **Tailwind:** v3 Play CDN for the prototype, configured by `tailwind.config.js` with preflight disabled (the reset lives in `styles.css`, so the injected Play CDN reset can’t override components). Use utilities for layout glue. Use `.hk-*` components for anything reusable.
- **Production build:** `npx tailwindcss@3 -c tailwind.config.js -o assets/css/tailwind.css --minify`, then replace the CDN script with the compiled file.
- **Cache busting:** shared assets are linked with `?v=<version>`. Bump it on every release.

## 11. Usage principles

1. Reuse before extending. Extend only with documented tokens.
2. One primary action per view.
3. No invented business data. Mark provisional content with `.hk-provisional` (remove before launch).
4. Hide empty dynamic sections instead of rendering empty states on the homepage.
5. Validate every page at the widths in `responsive-guidelines.md` and against `accessibility-guidelines.md`.

## 12. Version history

| Version | Date | Change |
|---|---|---|
| 0.1.0 | 24 Nov 2026 | First complete draft: tokens, components, showcase, documentation |
| 0.2.0 | 24 Nov 2026 | Homepage component variants (hero banner, supporting banners, hexagon categories, occasion grid, explorer, assistance, resources, newsletter, external link); no token changes |
| 0.4.0 | 1 Dec 2026 | Visual refinement (D-148): icon weight 200 (back to 300 in D-158), one link style, pill buttons with royal-indigo product actions, one badge style, revised type scale; `--hk-text-h2` 28 px on phones and `--hk-text-display` 60 px at 1440 |
| 0.3.0 | 1 Dec 2026 | Section 0 added: current approved rules after the client reviews (pills, full-width navy hero and catalogue bands, orange card actions, headings without eyebrows). New tokens: photo-matched tints and the WhatsApp colour (D-143) |

## Homepage refinement rules (v0.27.0, D-68)

> **Historical.** Kept for traceability; section 0 overrides anything here that differs.

- **Canvas:** white is the page canvas. Full-width grey bands are not used. Tinted surfaces (warm ivory, cool neutral, soft indigo) appear only inside image surfaces and contained components: product and category tiles, the bulk-order card and the recipient cards. Strong emphasis is kept for the hero, the recipient cards, the reseller card, the About photograph and the footer.
- **Typography:**
  - **Gabarito:** display, section headings (`.hk-h2`) and feature headings. Since v0.39.0 heading sizes are stepped, not fluid. The type table lists sizes for mobile <768 / tablet 768–1023 / desktop 1024–1439 / large ≥1440, in px and feature headings (hero, reseller, recipient, About, newsletter). Weights 600/700, tracking 0 to −0.01em.
  - **Inter:** body (16 px), product and category names, card and article titles, tabs, step labels, navigation, buttons, forms and metadata.
- **Eyebrows:** sentence case, Inter 600 at 14 px. Every section heading has one (v0.37.0): Categories, Printing and personalisation, Festivals and occasions, Corporate events, Gifts by recipient, Featured products, About HAK Plus, From the blog, Newsletter. Cards keep theirs (For resellers, For businesses, Employee gifting, Client and partner gifting).
- **Section rhythm (v0.38.0):** sections have no vertical padding of their own. One margin, `--hp-gap` (64 → 120 px), separates every section, so gaps never double up. There are two attached pairs: the hero with its trust bar (24 px), and the About photo with its certification strip (0). Heading-to-content distance is 32 px.
- **Buttons:** content CTAs use `.hk-btn--lg` (52 px), Inter 600 with 20 px icons. Pill-shaped buttons are not used.
- **Containers:** avoid cards inside cards. Reseller benefits are an open list with hairlines. Category tiles are hexagons on a warm ivory surface (D-128) and product cards use a cool neutral image surface, both with no outline (D-86). Shadows are no stronger than `--hk-shadow-2`.
- **Icons:** Material Symbols Rounded only, at weight 300, fill 0 and grade 0, including active states (D-102).
- **Buttons:** “Request a quote” is always the orange accent button (hero, events, bulk card). Every button is a rounded rectangle; no pills.
- **Product names:** plain descriptive names; model codes (e.g. ATSALI) are not shown, and the SKU sits on the meta line.
- **Footer logo:** the reversed logo (`brand/hak-plus-logo-reversed.png`: white “HAK”, orange “+”, transparent) sits directly on navy, with no white plate. It is derived from the master logo file; replace it with the official reversed artwork when supplied.
- **Footer (v0.39.0):** the footer has five parts:
  - **Brand:** reversed logo, tagline, “Follow us” and Instagram, Facebook, YouTube and LinkedIn icons.
  - **Shop:** Drinkware, Gadgets, Bags, Stationery, Lanyards, Other accessories, New arrivals, Special offers, Clearance sale, Shop online.
  - **Services:** HAK catalogue, White-labelled catalogue, Marketing material, Printing techniques, Request a quote, Request a callback.
  - **Company:** About HAK Plus, Certifications, Blogs, Media, Reseller portal sign-in, Register as a reseller.
  - **Contact us:** HQ address, working hours, and phone and email as `tel:` and `mailto:` links.

  The columns collapse into accordions on phones.

## Final refinement (v0.40.0, D-80) — supersedes D-78/D-79 where they differ

> **Historical.** Kept for traceability; section 0 overrides anything here that differs.

- **Type roles:**
  - **Hero:** display, 56 px on desktop.
  - **Section headings:** H2, 36 px.
  - **Promotional headings** (reseller, recipient cards, About, bulk, newsletter): H3, 32 px.
  - **Banner tiles:** H4, 24 px.
  - **Card titles:** Inter 600 at 16–18 px.
  - **Body text:** 16 px.
  - **Metadata:** 13 px.
  - **Button labels:** 14 px.
  - **Hero, 1024–1279 px:** the heading uses H2, because that column is narrowest there.
- **Rhythm:** `--hp-gap` is 40 px on mobile and 64 px on desktop; the attached pairs are unchanged.
- **Heading spacing:** heading to content is 24 px.
- **Eyebrows:** kept only where they add context: Printing, Occasions, Gifts by recipient, the recipient cards, the reseller and bulk cards, and About. Removed from Categories, Events, Featured products, Blogs and Newsletter.
- **Controls:** large buttons and inputs are both 48 px.
- **Benefits bar:** plain brand-colour icons, with no tinted tiles.
- **Events:** the selected item has a 3 px royal-indigo inline-start bar and a faint tint.
- **Footer:** links are 14 px in indigo-100 (12.8:1 on deep indigo).
- **Icon weight:** all icons, header included, are weight 300, fill 0, grade 0 (D-102, which replaces the D-70 header-only exception).
- **Arrows (D-106):** text links end in `arrow_forward`, 18 px, in the link colour (royal indigo). Buttons never carry arrows.

## Targeted refinements (v0.46.0, D-85)

> **Historical.** Kept for traceability; section 0 overrides anything here that differs.
- **How it works:** the panel background is `--hk-color-bg-accent-soft`, and the active step uses accent orange.
- **Newsletter:** `.hk-newsletter--dark` is a deep-indigo card on white. Fields are translucent white (6% fill, 32% border) with white text.
- **Footer:** `.hk-footer--light` is the default footer. It is white, with the full-colour logo, slate links and indigo hover. The reversed logo is kept for any future dark placement.
- **Segmented tabs:** `.hk-tabs__list--segmented` is a compact, non-pill tab group for switching content in place.
- **Add to quote:** the outlined secondary action on product cards. Card actions never use orange.
- **Product cards:** show the category only; the SKU lives on product pages.

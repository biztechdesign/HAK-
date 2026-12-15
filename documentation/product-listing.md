# Product listing page (v2.13.0, D-216, 3 Dec 2026)

Prototype page: [`products.html`](../products.html). Code: [`assets/css/listing.css`](../assets/css/listing.css), [`assets/js/listing.js`](../assets/js/listing.js), data in [`assets/js/catalogue.js`](../assets/js/catalogue.js). Showcase: design system → E-commerce components → **Product listing**. Screenshots: [`screenshots/product-listing-v2130/`](screenshots/product-listing-v2130/).

The client file "HAKPLUS — Product Listing — Editable" was not available in the project or in a connected tool, so the business requirements in the brief were used. Check the page against that file when it is shared.

## What the page has

| Part | What it does |
|---|---|
| Header, newsletter, footer, dialogs | Copied from `index.html` without changes. On this page, Products menu links open the matching listing, and header search opens the results. |
| Introduction | Breadcrumb, then a rounded photo banner with the H1 and one sentence centred in white over a brand-indigo shade (D-224). Each category has its own photo from the project images (to replace with final category photography; Kids shares the promotional photo). Search shows "Search results for …" on plain brand indigo. |
| Shop by occasion | On category and subcategory pages this row is the category hierarchy instead: All {parent} and its child categories that hold products, current one selected (D-406, D-487); occasions show only on All products and search results. No visible title (labelled for screen readers). A single row of small hexagons in the homepage category style, each with a coloured icon, the name and its product count; the chosen one is filled with the brand indigo. Hexagons keep a fixed size; when there are more than fit, the row scrolls sideways, with round arrows at the ends from 768 px and swipe on phones (D-220, D-221, D-226). |
| Sidebar (from 1024 px) | Collapsible groups. Every group starts open (D-225) and can be collapsed. Each group shows only if products in view have that attribute (for example, Grammage for bags and notebooks, never for gadgets). Options show counts, empty options are disabled, long lists show 6 then "Show N more", and each group has a Reset button. Colours have a swatch and a name. Price has a two-handle slider (cheapest to dearest priced product in view) above AED Min and Max boxes; they stay in step (D-223). Units available (D-269) uses the same slider and Min/Max boxes, right under Availability: bounds are the lowest and highest unit count in view, URL `units_min` / `units_max`, chip "1,000+ units available". Only in-stock products have a count (out of stock counts as 0); made-to-order and sourced products have none and are hidden while a units range is set, which the help text says. The counts are PROTOTYPE (`SAMPLE_QTY` in catalogue.js). |
| Toolbar | One row across the full width above the filters and the grid (D-228): "Filters" and Clear all over the sidebar; "Showing 1–24 of 39 products" (or "4 products for …" in search; the short "39 products" on phones), Sort by (Recommended, Best sellers first, Newest, Price both ways, Name) and grid or list view over the grid. Active filter chips with remove buttons and Clear all sit under it. |
| Grid | Columns follow the space available: 1 column below about 340 px, then 2, 3 and 4 (from about 1280 px). Never more than 4 per row, so cards stay large enough to compare (D-219). 24 products per page. |
| Card | The global product card, expanded variant (`HK.productCard`, D-265): code, name, attribute line, hexagonal swatches (6, then "+N"), price or "Price on request", family-level stock (the matching colour's stock when one colour filter is on and the data has it), and an action that depends on the product. A second photo shows on hover or keyboard focus. Wishlist and compare stay visible once chosen. Colour filters are chips with a small hexagon; active colour chips show it too. |
| Actions | One action on every card: View details (D-408; every product card on the site since 15 Dec 2026). |
| Compare | Up to 4 products, kept for the browser session. A tray at the bottom shows them and notes when they come from different categories. |
| Pagination | Previous, Next and page numbers. Each page change adds a history entry, so Back returns to the previous page. Filter, sort and view changes update the URL without new entries. All state is in the URL, so a filtered view can be shared. |
| Phones and tablets | A "Filter and sort" button shows how many filters are chosen. The same form moves into a drawer with Sort, a live "Show N products" button, Clear filters and Close. Closing without applying discards the changes. |
| States | Loading skeleton, empty results with ways to recover (remove a filter, with its count), search with no results, data error with retry, image unavailable, in stock, made to order, sourced, out of stock, wishlist and compare chosen. To see the loading and error states, add `?demo=loading` or `?demo=error` to the URL. |

## Data: real vs prototype

- **Real (hakplus.com, as on the homepage):** SKUs, photos, homepage product names, the new-arrivals order.
- **Written from the photo, to confirm:** the names of 17 products the homepage did not name; colours (only those visible in the photo); sizes only where the name states them.
- **Prototype only, to replace:**
  - prices (the homepage's dummy review prices, D-98)
  - stock and product type
  - gift level, festival and purpose tags (including the 9 extra sample occasions added in D-229 to show the scrolling row)
  - printing techniques (except HK91), materials not in the name, grammage, sustainability tags
  - Best seller, New arrival and Sale labels (the homepage selection, not confirmed)
- **Brand:** no data, so the Brand filter stays hidden. It appears as soon as products have a `brand` value.

## Backend dependencies (not built)

1. Catalogue API with attributes per product, facet counts and server-side search, sort and paging.
2. Verified prices, VAT display rule, MOQ and price tiers. Today, any product without a published price asks for a quote.
3. Stock levels (real unit counts for the Quantity needed filter, replacing the prototype `SAMPLE_QTY` and `PROTO_QTY`, and HAK's quantity-band prices as `priceTiers`) and product types (simple, variants, configurable, sourced), plus required options per product.
4. Variant photos for every colour. Only the HK0516 keychain has one today.
5. Product detail, customisation, comparison, cart, quote and wishlist pages and storage. On this page they are demonstrations; wishlist and compare are kept only in the browser session.
6. Merchandising data for "Best sellers first" (sales ranking) and "Newest" (dates).
7. Arabic copy. The layout mirrors correctly, but the text is still English.

## Notes

- Icons inherit the approved homepage setting (weight 300, D-158). The brief asked for 200, but the homepage approved 300 later, and matching the homepage was the stronger rule.
- Since v2.13.1 (D-218), the homepage's category, subcategory and "View all products" links open this page. Other homepage links (occasions, collections, offers, gift levels) still show the "planned page" message.
- 19 subcategories in the menus have no products in the prototype data yet (for example Canvas bags, USB cables, Badges), so they open the empty state until the real catalogue is connected.

## Filter list (client, 15 Dec 2026)
Quantity needed (`?qty=`), Product type, Gift set theme, Number of items, Gift recipient, Festival or occasion, Exhibition / event, Campaigns, With or without printing, Printing coverage, Minimum order quantity, Lead time, Product origin and Supplier availability were added or renamed. A filter shows only where the products in view carry values and it can narrow the list. The secondary ones (campaigns, printing, coverage, minimum, lead time, origin, supplier) start closed. Values are set in `enrich()` in catalogue.js: product type, with or without printing, recipient and campaign are derived from existing tags; minimum quantity, lead time, coverage, origin, supplier availability, event names and gift-set theme are PROTOTYPE values.

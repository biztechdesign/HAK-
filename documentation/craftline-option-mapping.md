# CraftLine Type A and Type B: where every option lives (D-488)

Audit of the CraftLine product pages before the redesign (14 Dec 2026), against the client brief "HAK Plus — CraftLine Type A and Type B customer journey redesign". Pre-redesign files: `documentation/baselines/craftline-pre-redesign/`.

Places: **PDP** = product page · **Popup** = shared branding popup (branding.js) · **Review** = popup review · **Quote** = quote basket line · **Checkout** = checkout page.

## Type A — Custom lanyard (HAK-LY001, quote only)

| Option or rule | Before | After |
|---|---|---|
| Material (fixed polyester) | Step 1 Build | PDP · Lanyard specifications |
| Width 15 / 20 mm | Step 1 | PDP · Lanyard specifications |
| Length standard / custom | Step 1 | PDP · Lanyard specifications |
| Strap colour (one colour) | Step 1 | PDP · Lanyard specifications |
| Hook or attachment (photos) | Step 1 | PDP · Attachments and accessories |
| Safety breakaway, ID holder (photos) | Step 1 | PDP · Attachments and accessories |
| Detachable buckle, needs 20 mm (rule) | Step 1 | PDP · Attachments and accessories (rule kept: disabled with reason, cleared with notice) |
| Packaging bulk / box | Step 1 | PDP · Packaging and sample |
| Pre-production sample | Step 1 | PDP · Packaging and sample |
| Quantity (no MOQ, step 1, max 1,000,000) | Step 2 | PDP · Quantity (one colour, so one quantity; no colour split) |
| Requirements text (1000 characters) | Step 3 | PDP · Your requirements (unbranded quotes need it) |
| Print sides one / both | Step 3 | Popup · Lanyard strap area · Print sides |
| Printing method sublimation / screen | Step 3 | Popup · Lanyard strap area · method |
| Logo patch none / woven / PVC | Step 3 | Popup · Logo patch area (off = no patch; methods Woven / PVC) |
| Artwork upload | Step 3 (one file) | Popup · per area, the four personalisation modes |
| Artwork help | Step 3 | Popup · I need help with my artwork |
| Branding instructions | (in requirements) | Popup · Branding instructions |
| Price | "On request" | PDP, popup footer and review: Price on request, no amounts |
| Request a quote | PDP | PDP (with or without branding) and popup review |
| Add to cart | not allowed (allow.cart false) | not shown |
| Design it | not offered | not offered (no PrintXpand route for this product) |
| Quote line | config.kind 'enquiry', one per product | unchanged shape, plus the popup's areas, sides and patch |

## Type B — Custom T-shirt (HAK-TS001, priced by tier)

| Option or rule | Before | After |
|---|---|---|
| Style, fabric, weight | Step 1 | PDP · Garment |
| Colours (several), sizes | Step 1 | PDP · Colours, sizes and quantities |
| Size guide link | Step 1 | PDP · next to sizes |
| Quantity: tier radio or custom field, then a size split | Step 2 | PDP · colour tiles, then one card per colour with every size (D-489); the total is the order quantity |
| Tier table (unit, subtotal, production, delivery) | Step 2 | PDP · tier table with the tier for the total highlighted |
| MOQ 10, screen from 50 (method minimum) | Step 2 | PDP and popup (screen chosen in the popup raises the minimum on both) |
| Custom quantity between tiers (customPricing 'quote') | Step 2 | Same rule: a total that is not a listed quantity is priced in the quotation |
| Polybag, neck label (quoted) | Step 1 | PDP · Additional options |
| Rules: polyester only 160 GSM, polyester colours, V-neck sizes | Step 1 | PDP (values disabled with the reason; a clash is flagged, never cleared silently) |
| Rule: embroidery needs 180 GSM | Step 1 | Popup (embroidery disabled with the reason while 160 GSM is chosen); PDP flags 160 GSM if embroidery is already set |
| Print areas front, back, left chest, sleeve | Step 1 | Popup areas |
| Methods per area (DTF, screen, embroidery) | Step 1 | Popup · method chips per area |
| Print size small / large | Step 1 | Popup · Print size |
| Screen colours 1–4 | Step 1 | Popup · Print colours (screen only) |
| One print area included, others quoted | Step 1 / estimate | Popup area header, footer and review (first area turned on = included) |
| Screen setup, handling fee | Estimate | Popup review: Quoted / included with the printing, never a number |
| Artwork upload or help | Step 3 (one file) | Popup · per area, the four personalisation modes, help, instructions |
| Delivery (courier + emirate, collect, own courier) | Step 4 on the PDP | Checkout. PDP keeps production and delivery times; a preference saved before is carried to checkout |
| Add to cart | Step 4 → checkout | Popup review: Add to cart when the total is a listed quantity, branding is complete and no quotation is needed |
| Request a quote | Summary | PDP and popup review |
| Request a mock-up | Summary | Popup review, as a card in the review body (prototype, not sent) |
| Share estimate (link, PDF, email, save to concepts) | Summary dialog | Not carried over in this pass: listed as an open decision |
| Design it | not offered | not offered (no PrintXpand route for this product) |
| Cart line | `cfg-{sku}`, config v2 | unchanged shape; areas come from the popup |

## Not invented (open decisions)

- Lanyard MOQ, prices, patch and side charges: none published, all "on request".
- T-shirt: price for a quantity between tiers (customPricing 'quote' stands); extra area, screen setup and handling amounts; whether mixed-size runs are confirmed (sizeSplit.confirmed false).
- Whether a T-shirt can be ordered without branding (treated as no: branding is required for Add to cart, as before).
- Whether the T-shirt's Share estimate dialog (link, PDF, email, concepts) should return on the new page.
- Allocating personalisation groups across colours and sizes: the popup keeps By quantity / Per piece and assigns nothing on its own.

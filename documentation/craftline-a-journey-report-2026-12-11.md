# CraftLine Type A journey: implementation report (D-413, 11 Dec 2026)

Journey: Homepage "Shop by category" Lanyards hexagon → `products.html?category=lanyards` → Custom lanyard (`product.html?sku=HAK-LY001`) → requirements → Request a quote → `quote.html` → `order-confirmation.html`.

Requirement source: tech scope V1.0.4 p46–48, "Made-to-order products such as Lanyard Product Flow" (guided enquiry, no online price, Request for Quote for every customer, one printing method and position, free-text requirements). Listing filters follow BRD 11.1 §5.4 where the data exists.

## What existed before
- Two catalogue lanyards (HK182 20 mm 3-in-1, HK183 15 mm single hook) with demo prices, rendered by the Ready Stock template. No Type A data, template or option set.
- Quote basket and `quote.html` (`HK.commerce.cart`, `sendQuote`), confirmation outcomes (D-390), configured-line rendering (D-407). All reused.

## Pages and components updated
- **catalogue.js:** HAK-LY001 Custom lanyard (made to order, no price). Lanyards category: filter groups and titles, card specs (width · material).
- **product-data.js:** `HAK-LY001` detail entry, `kind: 'enquiry'`: build options, quantity rules, one print area, artwork routes, notes length, specs and sources.
- **product.js:** `renderEnquiry()` (Template 4) and its dispatch. No change to `renderStandard`, `renderConfigurable` or `renderGiftSet`.
- **cart.js:** quantity chip on configured quote lines, "Artwork to follow" status, "Your requirements" details, quote-count wording, signed-in prefill, failure and recovery (`?demo=quote-error`), Type A confirmation wording.
- **listing.js:** a configured category page with a single product category shows no occasion hexagons (applications stay a filter, D-406).
- **product.css:** `.hk-pa:not(.hk-pa--single)` source fix; `.hk-cost__row dd.is-text`.
- Versions on every page: catalogue.js 3.12.0, product-data.js 3.12.0, listing.js 3.12.0, product.js 3.12.3, cart.js 3.12.1, product.css 3.12.1.

## Components reused (unchanged)
Shared PLP and `HK.productCard` (View details, Price on request, Made to order); PDP shell, sticky gallery, utility row with Inquire on WhatsApp, info tabs; step tabs and stage cards with Complete / Needs attention / Required / Optional states; compact options `.hk-opt`; hexagon swatches (lg, roving focus); add-on cards `.hk-addons`; print-area panel `.hk-pa--single` with method tiles and method icons; `Upload` (drag and drop, progress, preview, replace, remove, error and retry); design-help checkbox and the "Contact our sales team" line; estimate panel `.hk-order-sum--estimate`; Mr Giftmate help card (`HK.assistHTML`); quote basket, quote page form and validation; confirmation with the existing Giftmate pair.

## Requirements supported
| Requirement | How |
|---|---|
| Material | Fixed: Polyester (catalogue tag, prototype) |
| Width | 15 mm or 20 mm (required) |
| Hook or attachment | Single hook or 3-in-1 attachment (required), description under the choices |
| Strap colour | 11 hexagon swatches (required) |
| Add-ons | Safety breakaway, badge holder, buckle release (optional, prototype) |
| Quantity | Required whole number; MOQ and step enforced when the data sets them (none published) |
| Printing | One area (lanyard strap); sublimation or screen printing, optional ("Our team advises") |
| Artwork | One optional upload; design help checkbox; sales-team line for complex artwork |
| Special instructions | Optional, 1,000 characters, placeholder as briefed, character count |

## Quote workflow
1. Request a quote validates the required details (inline errors, linked summary, focus on the first missing one) and blocks repeat clicks.
2. One quote-basket line is written (`config.kind: 'enquiry'`, every choice and the instructions as entered); Edit from the quote page returns to the product with everything restored, and sending again updates that line.
3. `quote.html` shows the line (chips, artwork status, Your requirements), the PDF table and the contact form; signed-in accounts get their details filled in.
4. Submit: the form keeps all data on failure and the error appears beside the button; duplicate submits are blocked.
5. Confirmation: "Your quotation request has been submitted", request reference, date, next steps and the submitted requirements (open). No order or payment wording in the customer copy; the shared "Simulated" prototype note remains.

## Visual refinements made during QA
- The single print-area panel was squeezed into a 13 rem column by a later rule; fixed at the source.
- Summary text values ran past the panel at 320 px; they now wrap (`is-text`) while amounts stay on one line.
- Attachment descriptions moved from inside the buttons to one helper line (cramped at 375 px).
- The colour dot in the summary wrapped above the name; the summary shows the name only.
- The summary no longer says a file is attached after a reload (files are not kept); it asks for the file again.
- The quote failure alert no longer sits inside the green success box.

## Image sourcing and licensing
Freepik downloads are on hold in this project, so no images were downloaded. The Custom lanyard uses the existing HK182 and HK183 catalogue photos (hakplus.com). Needed from HAK: a hero photo per strap width, close-ups of each attachment (single hook, 3-in-1, breakaway, badge holder, buckle) and a printed-lanyard sample photo for sublimation and screen printing; ideally attachment images for the option buttons, as the tech scope expects image swatches for hooks.

## Responsive and accessibility testing
Checked in the browser at 1440, 375 and 320 px, as guest and corporate account: homepage tile → listing → PDP → validation → completion → upload → reload restore → quote page (Edit in place, invalid email, failure and recovery) → confirmation. No horizontal overflow and no console errors. Every input is labelled; swatches have one tab stop and arrow-key selection; errors are announced (role alert / live region). Regression: HK91, Custom T-shirt and the T-shirt listing render as before.

## Odoo / Magento integration points
- Option set and dependencies (material, width, attachment, colours, add-ons, image swatches) maintained by HAK's admin (MageWorx in the tech scope); the prototype has no dependency rules because none are supplied.
- RFQ payload: product, every selected option, quantity, printing method, artwork file reference and design-help flag, special instructions exactly as entered, customer and delivery details.
- Artwork storage and review; design service fee (`artwork.designFee`) when set.
- Quote reference numbering, salesperson assignment, notifications and the quotation / proof returned to the customer.
- Product permissions (`allow`): Type A is quote-only for every account.

## Unresolved business questions
1. Quantity: the brief asks for a quantity field with MOQ; the tech scope says size, printing and quantity are free text for this flow. Implemented as a field with no MOQ; confirm, and supply the MOQ and step if any.
2. Option dependencies: which width / attachment / add-on combinations are valid (tech scope requires narrowing)? None are invented.
3. Are the three add-ons real HAK options, and are there more (for example a card holder, safety pin, metal crimp)?
4. Strap colours: stock colours only, or Pantone matching for large runs?
5. Printing: is the method optional (team advises), and is "lanyard strap" the right position name? Single-sided or double-sided printing?
6. HK182 and HK183 still show demo prices and the Ready Stock page; should they move to the Type A flow (no price) like the Custom lanyard?
7. Maximum length of special instructions (1,000 used).
8. Icons stay weight 300 (D-158).

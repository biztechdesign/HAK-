# CraftLine Type A and Type B redesign: implementation report (D-488, 14 Dec 2026)

Brief: "HAK Plus — CraftLine Type A and Type B customer journey redesign". Where every option went: `craftline-option-mapping.md`. Files from before the change: `baselines/craftline-pre-redesign/`.

## What changed

**Both product pages**
- The step navigation and stage cards are gone. The page now has compact groups (the existing `.hk-cfg-opt` accordion). Each group shows a one-line summary and a neutral status while closed.
- The purchase column is in the same order as the Variant page: identity, price, utilities, then choices. Below them is Your estimate (Type B) or Your request (Type A), followed by the actions.
- Printing, personalisation and artwork moved into the shared branding popup (`branding.js`), mounted through a new `brandingDialog()` helper in `product.js`. It has the same `#branding` URL, Back, Escape and focus behaviour as the Variant page.

**Type A: Custom lanyard (HAK-LY001)**
- The page has four groups: Lanyard specifications, Attachments and accessories (with photos), Packaging and sample, and Quantity.
- "Describe your requirements" stays on the page, so a request without branding can still say everything.
- The dependency rule (detachable buckle only on 20 mm straps) is unchanged.
- There is no stock line, and "Price on request" is shown everywhere. The popup has no amounts.
- The actions are Add branding and Request a quote. There is no Add to cart (the product doesn't allow it) and no Design it (the product has no PrintXpand route).
- The popup has two areas, each with a lanyard pictogram:
  - **Lanyard strap:** sublimation or screen printing, plus Print sides (one side or both sides) as an option of the area.
  - **Logo patch:** shown as "Patch type: Woven / PVC", with an "Add a logo patch" switch.
- So there is one control for sides and one for the patch, with no front/back/wrap areas.
- Artwork shows as "Artwork can follow" (neutral), because a quote can be sent before the artwork.
- The review adds a "Your lanyard" card with every specification and the requirements text.
- The quote line has the same shape as before (`config.kind 'enquiry'`, one per product, updated in place). It now carries the popup's areas, sides, patch, artwork and branding instructions.
- A request started before this change (method, sides and patch chosen on the page) opens the popup with those choices.

**Type B: Custom T-shirt (HAK-TS001)**
- The page has three groups: Garment (style, fabric, weight), Colours, sizes and quantities, and Additional options.
- **One quantity state:** the colour × size matrix (the Variant matrix markup). Its total is the order quantity.
- The tier table highlights the tier only when its price applies. A total between listed quantities is priced in the quotation, because `customPricing` is 'quote', unchanged. The note names the nearest listed quantities.
- MOQ is 10. Screen printing, chosen in the popup, raises the minimum to 50 on the page and in the popup.
- Rules stay prototype rules:
  - A value the current choices rule out is disabled with the reason.
  - A chosen value that stops fitting is flagged, never cleared.
  - Embroidery is disabled in the popup while 160 GSM is chosen.
- **Your estimate:**
  - Quantity and unit price (tier).
  - Printing: "Included, 1 area" or "1 included, N quoted".
  - Screen setup and additional options: Quoted.
  - Handling fee: as D-448.
  - Production time, estimated dispatch, and "Delivery: chosen at checkout".
- The delivery step left the page. A courier, emirate, collection or own-courier choice saved before is carried in the cart line, and checkout preselects it (`cart.js` already does this).
- The popup has four areas: front, back, left chest and sleeve.
  - Methods per area as in the data. Print sizes small/large. Print colours 1–4 for screen printing only.
  - The first area turned on is "Included in the unit price"; the others are "Extra area, quoted".
- **Popup footer:** quantity, product subtotal, included printing, and quoted charges ("2 to confirm"). Nothing unconfirmed is shown as free or as a number.
- **Review:**
  - Product card, Garment card, Production and delivery card, a Mock-up card (Request mock-up; prototype, not sent), then the print areas.
  - Your estimate lists the included and quoted charges and shipping at checkout.
- **Review actions:**
  - Request a quote.
  - Add to cart, only when the branding is complete, the total is a listed quantity and no quotation is needed. Branding stays required for the cart, as before.
- The cart line has the same `cfg-{sku}` / config v2 shape as before, so cart, checkout and the order request are unchanged.
- Request a quote on the page sends the T-shirts with any branding set up so far.

**Shared popup (`branding.js` 2.10.0): additive hooks only.** The Variant and GiftSuite paths don't pass them, so they are unchanged.
- `methodBlock`, `extraProblems`, `areaPrice`, `charges` (rows, footer, total), `actions` and `onAction` (actions can be inline in the review body), `reviewExtra` and `artOptional`.
- Areas gain `options` (per-area choices, optionally per method), `methodTitle` and `switchLabel`.
- The four personalisation modes keep their names and icons. By quantity / Per piece is unchanged. No allocation across colours or sizes was added.

**Data (`product-data.js`):**
- Two method labels for the patch types (woven, pvc).
- The T-shirt description no longer mentions choosing delivery on the page.

## Checks
- **New test, 40/40 passed** (`craftline` scratch test). Type B: no steps; three groups; brand blocked until valid; matrix; tier highlight at 100; quote at 120; polyester rule; four popup areas; included/extra pricing; embroidery blocked at 160 GSM; screen colours; review; cart line contents; screen minimum on the page; checkout lists the line. Type A: no steps; four groups; no sides/patch on the page; Price on request; buckle rule; two popup areas; no AED anywhere in the popup; review; quote line contents; state kept; unbranded quote. No page errors.
- **Widths:** 1440, 768, 375 and 320 px, for each page, its popup and its review. No horizontal overflow and no errors. At 320 px the review footer drops button icons so Back, Request a quote and Add to cart fit.
- **Regressions:** Variant journey 41/41, artwork allocation 28/28, GiftSuite 24/24. All passed.

## Not invented (open decisions)
- Lanyard: MOQ, prices, and patch and side charges (all on request).
- T-shirt:
  - The price for quantities between tiers.
  - Amounts for extra areas, screen setup and handling.
  - Whether mixed-size runs are confirmed.
  - Whether an unbranded T-shirt may go to the cart.
  - Whether the Share estimate dialog (link, PDF, email, concepts) should return.
- Design it: neither product has a PrintXpand route in its data, so it is not shown.
- **Icon weight:** the brief says Material Symbols weight 200. The client chose 300 (D-158, confirmed again in D-477 "icons appear too thin"), so 300 stays.

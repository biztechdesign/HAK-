# Giftmate Assist — contextual floating assistance (D-430)

Built 12 Dec 2026 from the user's brief "HAK+ — Giftmate Assist contextual floating card implementation". One shared, non-modal floating card in which Mrs or Mr Giftmate offers help at a relevant moment. Six campaigns, one component, one controller.

- Code: `assets/js/giftmate-assist.js` v1.0.0 (campaign configuration at the top of the file, then the controller and the card). Styles: `components.css` v3.13.0 block "Giftmate Assist".
- Loaded on: `index.html`, `products.html`, `product.html`, `product-standard.html`, `product-configurableA.html`, `product-configurableB.html`, `gift-set.html`, `cart.html`, `quote.html`.
- Not loaded (excluded by the brief): sign-in, registration, sample kit builder, GiftSuite configuration workspace (`customise-gift-set.html`), checkout, order confirmation, quote confirmation, corporate and account pages. Their own inline assistance stays as it is.
- Showcase: `design-system.html#giftmates` → "Giftmate Assist floating card" (static examples, `.hk-gm-assist--static`).

## 1. Component

`.hk-gm-assist` (an `aside` labelled by its title; no dialog role, no live region, no focus move):

- Giftmate image area: always 6 rem wide, waist-up pose, bottom-anchored, rising a little above the card's top edge. Phones: 4 rem beside the heading at the top.
- Title (`p.hk-gm-assist__title`, Gabarito body-lg semibold; a `p`, not a heading, so the page's heading order is untouched), description (Inter body-sm secondary), optional eligibility note (caption, info icon), one primary button (`.hk-btn.hk-btn--sm`, indigo; orange stays for conversion buttons), optional text action (`.hk-link`), close icon button (`aria-label="Close"`).
- Surface: `--hk-color-surface`, 1 px border, `--hk-radius-lg`, `--hk-shadow-4`, `--hk-z-sticky` (same layer as WhatsApp; below header, drawers, dialogs and toasts). Width `min(23rem, 100vw − 2 rem)`.
- Motion: slide up 12 px and fade in (`--hk-duration-moderate`, `--hk-ease-enter`); shorter exit (`--hk-duration-standard`, `--hk-ease-exit`). Reduced motion: opacity only. No bounce, sound, countdown or repeat animation.
- Icons: Material Symbols Rounded at the project weight 300 (D-158), although the brief suggests 200.
- Images: the registered `mrs-waist.webp` and `mr-phone.webp` only (same 251–257 × 440 crop, so all six cards share one footprint), through `HK.giftmateHTML(pose, 'assist')`. Decorative (`alt=""`); the text carries the meaning. Never mirrored in RTL (the belt and shirt carry lettering).

## 2. Campaigns (initial configuration)

| # | id | Page | Giftmate | Heading | Primary action → destination | Text action | Delay |
|---|---|---|---|---|---|---|---|
| 1 | `cart` | Cart | Mr (`mr-phone`) | Have questions about your order? | Talk to our team → WhatsApp (verified number, prefilled non-personal message, new tab) | — | 25 s |
| 2 | `quote` | Quote basket | Mr | Let's plan your next bulk order | Review your quote request → scrolls to "Your details and delivery" on the same page and focuses its heading | — | 25 s |
| 3 | `branding` | Product pages with branding | Mr | Need help with customisation? | Book an online meeting → existing meeting dialog | — | 25 s |
| 4 | `sample` | Sample-eligible product pages | Mrs (`mrs-waist`) | Try before you order in bulk | Explore sample kits → `sample-kit.html?sku=…&colour=…` (the Sample kit page applies its own sign-in and eligibility rules) | — | 20 s |
| 5 | `listing` | Product listings | Mrs | Need help narrowing your choices? | Get product assistance → existing meeting dialog (D-501) | — | 20 s (12 s after 3+ filter changes or a second listing) |
| 6 | `home` | Homepage | Mrs | Looking for the right gift? | Explore gift ideas → homepage "Gifts that build relationships" section (`#gifting`, gifts for employees and business partners) | — | 15 s |

Copy is the brief's, unchanged. Cart wording changes to "We're here to help with your sample selection, pricing and delivery." when the cart holds only Sample kit lines. The sample note "Available to approved business and reseller accounts." shows unless the Sample kit account state is `ok`.

Dialog actions pre-select their topic only while the field is still at its default; they never overwrite a customer's choice. Nothing is ever submitted, added to a cart or removed.

## 3. When a card may appear

The controller runs one 1-second tick per page (no timers in page components):

- **Engagement clock:** counts only while the tab is visible. After the tab comes back, 5 s must pass before anything shows (no overdue card on return).
- **Quiet:** no card while a text field, select or editable area has focus; while a dialog or drawer is open; while anything is `aria-busy` (uploads); while the mobile keyboard is open; within 4 s of typing, clicking or changing anything; within 15 s of working inside a product configuration (`[data-buy]`, `[data-cfg]`, print areas, quantity, kit list); during a scroll.
- **Progress:** no product-page card after the customer adds to the cart or the quote basket on that page; no quote card once the customer starts typing quotation details or after the request is submitted.
- **Eligibility:** sample card only for `HK_SAMPLE.isEligible(sku)` products (Odoo on the live site); branding card only where the page has branding options; cart and quote cards only with at least one line (empty states keep their own Giftmate); listing card never with the no-results state or the comparison tray.
- **Inline help already on screen:** a card waits while the same help is visible in the page (`.hk-pdp-assist`, the "Order a sample" line, `[data-cart-assist]`, `[data-qr-assist]`). It appears once that block has scrolled out of view.
- **Room on screen:** the card is placed beside the WhatsApp button (desktop and tablet) or above WhatsApp and back-to-top (phones, below 640 px), following their position when sticky bars move them. It is not shown when it would cover: orange and submit buttons, product purchase actions (`[data-buy-actions]`), order summary actions, the cart and quote sticky summaries (`.hk-flow__sticky`), configurator buttons, upload areas, sticky bars (configurator, sample kit, compare tray), open dialogs, cookie controls, toasts, the prototype panel, the header, or the field in use. The card then retries every 4 s. While a card is visible it steps aside (hidden, not dismissed) whenever one of these comes under it, a dialog opens or the keyboard opens.
  - Consequence: on desktop cart and quote pages the sticky summary fills the bottom-right corner, so those two cards show on desktop only where the summary leaves room (very wide screens), and on tablets and phones.

## 4. Priority, frequency and dismissal

- Priority: 1 cart, 2 quote, 3 branding, 4 sample, 5 listing, 6 homepage. Only the current page's campaigns are evaluated, so in practice priority only matters on product pages.
- Product pages choose by context, not just by number: while the customer is still evaluating an eligible product (no branding interaction), the sample card fits; once they have worked in the branding options and stopped, the branding card fits. Never both.
- Each card once and three at most per browser-tab session (`CONFIG.maxPerSession`, D-529); a page refresh starts afresh. Stored in `sessionStorage` `hk-assist-v1` (`shown`, `dismissed`, `visited` page types); no personal data.
- Close (icon or Escape while focus is in the card): the card goes, nothing else changes, no further automatic card until a refresh or a new tab. If focus was in the card it returns to `main`.
- Using an action closes the card (not a dismissal; the session limit already applies).
- A visible card is never replaced by another one. Navigating away removes the card and its timer.

## 5. Configuration

`CONFIG` in `giftmate-assist.js`: `enabled`, `maxPerSession`, `quietMs`, `configQuietMs`, `returnGraceMs`, `scrollIdleMs`, `deferRetryMs`, and per campaign `id`, `priority`, `pages`, `mascot`, `delay`, `signalDelay`, `heading`, `text`, `textSamplesOnly`, `eligibilityNote`, `primary` / `secondary` (`label`, `action`: `link` | `dialog` | `whatsapp` | `scroll` | `sample`, plus `href`, `dialog`, `field`, `value`, `message`, `target`), `inlineHelp`, `enabled`. A page can set `window.HK_ASSIST_CONFIG` before the script to override any value. No admin screen or Odoo module (needs separate approval).

## 6. Analytics

No analytics integration exists in the prototype, so **nothing is tracked**. The card dispatches a DOM event for a future integration:

`document` → `hk:assist` with `detail = { type, campaign, pageType, productLine, destination?, preview? }`, where `type` is `displayed`, `dismissed`, `primary-cta` or `secondary-cta`, and `productLine` is `ready-stock`, `craftline` or `giftsuite` on product pages.

Still to define with HAK: "assisted journey started / completed" (e.g. sample request sent, meeting booked, cart → checkout, quote submitted after a card), the analytics provider, and consent handling. Metrics the client wants to review later: impression rate, action rate, dismissal rate, assisted discovery, sample kit starts, meeting and callback requests, cart progression, quote submissions, purchase conversion. No conversion effect is assumed.

## 7. Prototype testing (not visible to customers)

- URL: `?assist=preview:<id>` shows that campaign at once (skips the delay and the session limit, never eligibility or room; if it can't show, a toast says why). `?assist=fast` makes every delay 5 s and the quiet periods 3 s / 6 s for this tab. `?assist=reset` clears this tab's history and switches. `?assist=off` turns automatic cards off for this tab.
- The shared **Prototype controls** panel (product, cart and quote pages) gets a "Giftmate Assist" group: a preview button per campaign on that page, "Short delays (5 s)", "Reset this tab's history".
- Console: `HK.assist.state()` lists each campaign on the page with its delay, engaged seconds, busy reason and blocking reason; `HK.assist.preview(id)`, `HK.assist.reset()`, `HK.assist.dismiss()`.
- Account states for the sample note: the existing prototype account switch (`hk-proto-account`).

Verified 12 Dec 2026 (no console errors, no horizontal overflow at 320, 375, 768, 1024, 1440 and 2560 px, LTR and RTL): automatic display after the delay; one card per session across pages; dismissal by icon and Escape; no card while a field has focus; listing and branding dialogs open with the right topic and keep the page as it was; sample card waits while "Order a sample" is on screen and carries the chosen colour; sample → branding switch after branding interaction; card steps aside over purchase buttons; cart WhatsApp action; samples-only cart wording; empty cart and empty quote basket suppressed (also in preview); quote action scrolls and focuses without reloading; phone layout above WhatsApp, back-to-top and the configurator's sticky bar; no duplicate IDs.

Not testable in the prototype: a real hidden tab over time (logic only), real mobile keyboards (height heuristic), cookie banner (none on the site yet; `.hk-cookie` / `[data-cookie]` are reserved selectors).

## 8. Dependencies and open decisions

1. **ERP meeting booking URL** — not supplied (already an open HAK item). "Book an online meeting" opens the site's existing meeting dialog in the same tab instead of the ERP page in a new tab. Change `primary` of `branding` to `{ action: 'link', href: '<ERP URL>' }` with a new tab once HAK confirms it.
2. **Product assistance on listings** — there is no guided discovery tool, so the listing card opens the online meeting dialog (callback removed, D-501), as the brief allows.
3. **Giftmate rules (D-280)** — this feature adds a second Giftmate placement on pages that already have one (one-primary-placement rule) and moves branding help to Mr Giftmate (D-280 gave it to Mrs). Applied as the brief says; confirm with the client.
4. **Delays, quiet periods, priority and cards per session** are the brief's starting values (UX recommendations, not measured data). All configurable.
5. **Cart and quote on desktop** rarely have room beside the sticky summary (see §3). If HAK wants them on desktop, a placement rule for those two pages is a client decision.
6. **Analytics** — provider and journey-completion events to be agreed (§6).

**D-528 (15 Dec 2026):** delays shortened at the user's request (tables above updated; before: 60 to 120 s). The controller also recognises the Add branding buttons, so the branding card shows again on custom and gift set product pages.

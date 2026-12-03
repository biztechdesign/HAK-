# HAK Plus — Phase 1: research, design direction and decisions

Status: **Phase 1, for client review.** Decisions marked *Proposed* need approval. Anything marked *Open* depends on business input (see §9).
Research date: 24 Nov 2026. Pages were read as fetched HTML/text, so content that only appears after JavaScript runs or inside images may be missing.

---

## 1. Research coverage and limitations

| Source | Status | Notes |
|---|---|---|
| hakplus.com | ✅ Reviewed | Home, category listing (bulk water bottles), product detail, printing techniques, contact. One homepage product link returned 404. Reseller portal (hakgifts.com) not reviewed. |
| jasani.ae | ✅ Reviewed | Home + drinkware listing |
| themerchlist.com | ✅ Reviewed | Home + corporate gifting listing |
| tezkargift.com | ✅ Partly | Home + ceramic mugs listing. Page text was cut off partway, so only the part read word for word is relied on. |
| customized.ae | ✅ Reviewed | Home + custom mugs |
| giftplanet.ae | ✅ Reviewed | Home + drink & lunchware listing |
| giftpack.ai | ✅ Reviewed | Home |
| bellroy.com | ✅ Reviewed | Home (Black Friday campaign live at the time) |
| swag.com | ⚠️ Not observable | Page renders with JavaScript only; the fetched page had a title and nothing else |
| moo.com | ⚠️ Limited | Only the region selector was reachable |
| Leo Agista home 1–4 | ❌ Inaccessible | HTTP 403 Forbidden |
| Ap Aprin home 1–5 | ❌ Inaccessible | Storefront is password-protected. Only the Apollo marketing pages were readable, and they show no homepage structure. |
| **Client homepage reference images** | ✅ Reviewed (low resolution) | Two screenshots of one concept, "HAKPLUS – Large pastel hexagon categories". Section headings, hero copy and benefit labels are legible; most category tile labels are not. See §2A. Higher-resolution exports (or the source file) are still needed. |

No observations are recorded for inaccessible sources. Template patterns listed in §5 come from the brief's own pattern list and the readable references, not from the blocked demos.

---

## 2. Existing site audit (hakplus.com)

### 2.1 Catalogue (to preserve)
Nine top-level categories in the current menu:

- **Gadgets:** wireless chargers, Bluetooth speakers, power banks (wireless, wired), accessories (mobile holders, USB cables, mouse pads, travel adapters)
- **Drinkware:** bottles, tumblers, mugs, coasters
- **Stationery:** notebooks (A5, A6), organisers, pens (metal, plastic, eco-friendly, Klio), pencils, pen box
- **Bags:** backpacks, shopping bags (cotton, canvas, jute, non-woven, paper), cooler bags, string bags, laptop sleeves, travel pouches
- **Apparel:** caps (only item)
- **Lanyards & accessories:** lanyards, reel badges, ID card holders
- **Kids** (no subcategories)
- **Gift sets:** ready gift sets, custom gift sets
- **Promotional products:** keychains, sun shades, mouse pads, stress balls, wristbands, badges

Other entries: New products, Catalogue 2025–26, Request a call back, Event giveaways, National Day. Footer extras: Special offers, Clearance sale, White-labelled catalogue, Marketing material, Blogs, Media.

### 2.2 Printing methods (14, from /printing-techniques)
360° UV printing · Debossing/embossing (listed as "D-embossing") · DTF · Epoxy · Embroidery · Heat transfer · Laser engraving · Laser marking · Pad printing · Print & cut · Round screen printing · Screen printing · Sublimation · UV printing.
Product pages list the methods that apply to each item (e.g. thermal bottle: laser engraving, pad, screen, 360° UV).

### 2.3 Existing functionality to preserve
- Product listing with sort (name, price, rating, model) and a price filter
- Product detail: gallery, SKU (e.g. `HK91 BK`), description, carton data (dimensions, weight, qty per carton), applicable printing options, reviews, related products
- **Add to cart**, **wishlist** and a product **enquiry form** (name, email, mobile, message)
- Header cart, account, search
- Reseller log-in and "Register as reseller" (both go to **hakgifts.com**, a separate domain)
- WhatsApp chat widget
- Contact form (name, company, email, mobile, message, captcha)
- Newsletter sign-up
- Downloadable catalogues (HAK catalogue and white-labelled catalogue on yourgiftmate.com)

### 2.4 Content on record (needs verification before use)
- "Over 1,500 SKUs spanning 7 categories and 14 advanced printing techniques." The menu shows 9 categories.
- "Get free delivery across UAE" (promo strip) and "Delivered … within 2–3 working days" (product page)
- Contact: +971 52 129 4390, WhatsApp +971 6 533 1771, marketing@hakplus.com and enquiries@hakplus.com. A footer link dials +971 50 266 0196.
- Addresses: Industrial Area 17 and Industrial Area 1, **Sharjah**. The site title says "Dubai".
- Social: Instagram, Facebook (both under the "Giftmate" name), YouTube, LinkedIn
- Hours: 9 AM to 6 PM

### 2.5 Observed UX issues
1. **Prices show as "AED 0"** on cards and product pages. Either it's a bug or a placeholder for "price on request". This is the single most damaging trust issue.
2. **Unclear purchase path:** "Add to cart" sits next to an enquiry form, with no quantity, price tiers, MOQ or logo upload.
3. **SKU only on the product page.** No MOQ, stock or colour data anywhere.
4. **Colour variants listed as separate products** (e.g. the same name three times), which clutters listings.
5. **Account and reseller flows leave the domain**, and the reseller registration link points to an odd route.
6. **Two brand names** (HAK+ and Giftmate) with no explanation.
7. **Promotional banners are image-only**, with no HTML headings or meaningful alt text.
8. Inconsistent naming and URLs ("Stationary"/"Stationery", "Clearance sale" and "Special offers" sharing a URL, "Other accessories" pointing to lanyards).
9. Conflicting contact details and the Dubai vs Sharjah positioning.

---

## 2A. Client homepage concept review

Source: two screenshots of a single concept, received 24 Nov 2026. Only what can be read is recorded here. Small labels are unreadable at this resolution.

### 2A.1 What the concept shows (top to bottom)
1. **Utility bar:** small reseller links on the left (reseller log in / register) and utility links on the right
2. **Header:** HAK+ logo (indigo "HAK", orange "+") · wide search ("What are you looking for?") · **language selector ("English")** · account / wishlist / cart icons
3. **Nav:** Home · Shop · Categories · About us · Sustainability · Blog · Contact
4. **Hero:** "Premium Corporate Gifts for Every Occasion", a short paragraph, an orange "Shop now" button, and a warm photo of branded gift boxes
5. **Benefit strip:** four pills: Premium quality · Custom branding options · Bulk orders made easy · UAE-wide delivery
6. **Shop by category:** heading, intro text, "View all categories", carousel arrows. A **6 × 4 grid of about 24 categories**, each a product cutout on a **pastel hexagon** in a different colour, with a small circular icon badge and a label.
7. **Printing methods:** a row of six circular icons with labels
8. **Festivals / occasions:** five photo cards, apparently Ramadan, Eid, national day (UAE flag), Diwali and Christmas, plus "View all"
9. **Events:** five photo cards (corporate events, trade shows and exhibitions, employee engagement, client meetings, conferences — partly legible), plus "View all"
10. **Employees & partners gifts:** four cards with icon badges (premium and executive gifts and promotional giveaways are legible)
11. **Featured products:** a carousel of five product cards
12. **Offers:** three dark photo banners with orange CTAs
13. Anything below Offers (trust, FAQ, footer) is cut off in both screenshots.

### 2A.2 What the concept tells us about client priorities
- **Breadth matters.** The client wants many categories visible at once (about 24, against 9 in today's menu). Discovery by category is the top priority after the hero.
- **Printing, occasions, events and recipients all sit above the product carousel**, so the client sees HAK Plus as a gifting partner more than a product catalogue.
- **The four benefit claims** are the client's own proof points and can go in the proof strip once each is confirmed (§9, item 9).
- **Arabic may be expected.** The language selector suggests a bilingual launch, which the brief says needs explicit approval.
- **New pages implied:** About us, Sustainability, Blog.

### 2A.3 Where we recommend departing from the concept (and why)
| Concept element | Issue | Recommendation |
|---|---|---|
| Multicolour pastel hexagons | Introduces colours outside the palette, a decorative shape and visual noise. The brief excludes these. With 24 different colours the products stop being the focus. | Keep the **density** (many categories, cutouts, short labels) but use one consistent tile: a warm-ivory ground, a plain 12 px card radius and product cutouts. Colour comes from the products themselves. |
| 24 categories plus carousel arrows | Arrows suggest some categories are hidden. Several tiles look like occasions or collections rather than product categories. | Show 12 on desktop (8 on mobile) in a responsive grid, with "All categories" opening the full list. Keep the final list to real catalogue categories; occasions and collections live in their own sections. |
| Printing as six icons | The brief explicitly says to avoid a generic icon row for printing | An editorial band with production photography, the methods as compact tiles, and the ordering steps |
| Occasions, Events and Employees & partners as three back-to-back five-card photo rows | Three sections with the same layout in a row; the page becomes monotonous and long | See revised D-03 (§8.2): keep Occasions as its own section and combine Events with Employees & partners |
| Featured products near the bottom | Buyers who already know what they need scroll a long way before seeing a product | Move popular products up, directly after collections |
| Hero headline | The concept says "Premium Corporate Gifts for Every Occasion"; the brief says "Your brand. Made memorable." | **Proposed:** keep the descriptive, search-friendly phrase as the H1 and use "Your brand. Made memorable." as the brand line, or the other way round. Needs client choice. |
| Title-case headings ("Shop by Category") | The brief requires sentence case | Sentence case throughout |
| Nav: Home / Shop / Categories / About / Sustainability / Blog / Contact | Generic labels; nothing for occasions, printing or quotes | Proposed nav in §7.6. About, Sustainability and Blog move to the footer, plus the utility bar if needed. |

---

## 3. Competitor review (UAE)

| | Jasani | Merchlist | Tezkar | Customized.ae | Gift Planet |
|---|---|---|---|---|---|
| Nav model | Product-type mega menu + sustainability lens | Product type + budget/style segments | Very deep product tree + print-process and brand axes | Flat service list | Category menu with counts + gifting group + sales tools |
| Search | Not visible | Present, modest | **Item code / colour / description** | None | Not confirmed |
| Card data | Code, AED price, stock tier | Price (EUR), **MOQ**, Customise + WhatsApp enquiry | Stock count, Quote / Select options | No cards | **Code, MOQ, colour count, stock, Request quote** |
| Bulk / quote | Email/phone | WhatsApp, bulk page | Per-product quote | Quote-first, 3-step process | **Quote cart**, Lowest-MOQ sort, **Export PDF** |
| Reseller | Portal, sales tools | "Partner with us" | Partner + reseller site | None | White-label site, e-catalogues |
| Occasions | Footer + carousel | None | National Day in nav, Ramadan PDFs | Chips only | Seasonal category |
| Trust | Certifications, years | Customer counts, unnamed logos | "Since 1989" | Review counts, dated testimonials | Claims only |

**What HAK Plus can do better than all five:**
- Visible, SKU-aware search with instant suggestions. Three of the five have no visible search.
- One clear, consistent card action model instead of a mix of cart, quote and options.
- Occasion merchandising as a homepage lens with planned seasonal timing, rather than footer links or PDFs.
- Honest trust content: named, approved proof, or the section is hidden.
- Printing presented as a real in-house capability, linked to products, rather than a list of icons.

---

## 4. International references

- **Giftpack:** numbered use-case bands (headline, short body, one CTA, a row of tags for the process). Treats an approved catalogue as a storefront for teams.
- **Bellroy:** sentence-case, warm copy. Mega menu with a "Featured" column plus category columns with thumbnails. Intent cards ("Smoother travel") alongside product-led collection cards. Trust shown as concrete, verifiable facts.
- **Swag, MOO:** not observable (see §1).

---

## 5. Patterns selected for reinterpretation

| Pattern | Seen at | HAK Plus reinterpretation |
|---|---|---|
| SKU-first search | Tezkar | Header search with tabs for product / SKU / category suggestions. Typing an `HK…` code goes straight to the matching product. |
| Dense B2B product card | Gift Planet, Jasani, Merchlist | Card shows image, name, SKU, colour swatches (count beyond 5), MOQ, stock, price *if permitted*. Primary action and a secondary save/compare action. |
| Quote list (cart for enquiries) | Gift Planet | **Proposed:** extend the existing cart into an "Enquiry list" if pricing is quote-only. *Open*, depends on §9. |
| Lowest-MOQ sort, PDF export | Gift Planet | Listing-page features for phase 7 |
| Product mega menu with a featured column | Bellroy, Jasani | Category columns plus one featured column (seasonal campaign or collection). Configurable. |
| Intent / recipient entry points | Bellroy, Customized.ae, Giftpack | A single "Gift by need" module (see §7) |
| Mockup-first, 3-step process | Customized.ae, Gift Planet | Short process inside the printing section, not a separate section |
| Separate reseller entry | Jasani, Tezkar, Gift Planet | Persistent "For resellers" in the utility bar, plus a split bulk/reseller conversion band |
| Bento collection layout, asymmetric banners, product tabs | Brief (template list) | Used once each so the page keeps a varied rhythm |

### 5A. B2B relevance filter (applied after the corporate alignment directive, 24 Nov 2026)

Every observed pattern was checked against one test: *does it help a corporate buyer choose and order branded merchandise?*

| Pattern | Seen at | Verdict | Reason |
|---|---|---|---|
| SKU / item-code search | Tezkar | ✅ Keep | Procurement teams reorder by code |
| MOQ, stock, colour count and code on cards | Gift Planet, Jasani | ✅ Keep | Shortlisting data a buyer actually needs |
| Quote list, Lowest-MOQ sort, Export PDF | Gift Planet | ✅ Keep | Supports internal approval and procurement |
| Carton data and printing options on the product page | hakplus.com | ✅ Keep | Logistics and branding decisions |
| Reseller sales tools (white-label catalogue, e-catalogues) | Jasani, Gift Planet, hakplus.com | ✅ Keep | Core wholesale channel |
| Use-case entry points (onboarding, client appreciation, events) | Customized.ae, Giftpack | ✅ Keep | Matches how HR and marketing teams brief their needs |
| Process steps (brief → artwork approval → production → delivery) | Customized.ae, Merchlist | ✅ Keep | Reduces uncertainty about the order |
| Feature column in the mega menu | Bellroy | ✅ Keep, B2B framing | Used for seasonal corporate campaigns, not lifestyle |
| Sentence-case, warm-but-precise copy | Bellroy | ✅ Keep | Approachable without being consumer-playful |
| Approved-catalogue / storefront concept | Giftpack | ⏸ Later | Useful for repeat corporate accounts; out of scope for the prototype |
| Consumer "Customise now" design tool as the main CTA | Merchlist | ❌ Drop | A retail print-on-demand pattern. Corporate artwork goes through proofing. |
| Discount-code banners ("10% off"), strike-through retail prices | Merchlist | ❌ Drop | Retail promotion pattern |
| "Hot" / "Sale" badges on many cards | Tezkar | ❌ Drop | Badge clutter. Only factual tags (New, Eco, Low stock) are used, and sparingly. |
| Five-star ratings on product cards | hakplus.com | ❌ Drop from cards | A consumer signal and currently unpopulated. Reviews can stay on the product page if they're used (§9, item 22). |
| Instagram grid, lifestyle "aspire" storytelling | Bellroy | ❌ Drop | Consumer brand-building, not procurement |
| Visitor-intent pop-ups | Giftpack | ❌ Drop | Interrupts work tasks |
| Pastel multicolour category shapes | Client concept | ❌ Replace | See D-11 |
| "Shop now" as the hero CTA | Client concept | ❌ Replace | Use "Explore products" and "Request a quote" |
| POD theme extras (lookbook, birthday or photo-book gifts) | Apollo/Ap Aprin listing | ❌ Drop | Consumer print-on-demand |

**Kids category:** keep it in the catalogue, but frame it as corporate (school-outreach, family-day and CSR giveaways) and keep it out of the homepage's featured categories (§9, item 24).

**Things that make sites look like templates (to avoid):** round-number stat counters, six-icon feature grids, identical card grids section after section, aggressive auto-sliders, badge clutter ("Hot", "Sale" on everything), decorative eyebrow labels above every heading, and stock "why choose us" blocks.

---

## 6. Design principles

1. **Product first.** Merchandise photography and accurate product data do the persuading. UI chrome stays quiet.
2. **Two speeds of discovery.** Search, SKU and filters for people who know what they want; occasions, recipients and collections for people who don't.
3. **One honest next step.** Every card and section ends in a single clear action that reflects how HAK Plus actually takes orders.
4. **Capability, shown.** In-house printing is the differentiator, so show the process, the methods and the results, linked to products.
5. **Proof or nothing.** Claims, logos and figures appear only once approved. Sections without approved content are hidden.
6. **Built to be configured.** Sections, campaigns and occasions can be switched on, off and reordered without breaking layout.
7. **Bidirectional by default.** Logical properties, mirrored icons where meaningful, and text that can grow by about 30% without breaking.
8. **Corporate, not consumer.** Every component serves a buyer acting for a company: specifications, quantities, branding and approval come before impulse, discounts and decoration. Creativity shows through the merchandise and photography, not through playful UI.

---

## 7. Proposed design direction

### 7.1 Concept: "Studio and showroom"
A calm, well-lit showroom (white and ivory surfaces, precise grid, product cutouts) combined with the energy of a print studio (indigo blocks with orange used like a registration mark, production photography). It should feel premium through restraint and precision rather than luxury styling.

### 7.2 Colour use *(provisional, validated in phase 2)*
- About 80% neutrals (white, cool neutral `#F5F6FA`, warm ivory `#F8F7F4`, soft sand for editorial photography backgrounds).
- Indigo for primary buttons, links, the mega menu's featured area, and **one or two** full-bleed sections (printing, conversion band).
- Orange for accents only: small highlights, the active-tab indicator, campaign tags, the secondary conversion.
- **Contrast check (approximate, re-verified in phase 2):**
  - Indigo `#2D3487` on white ≈ 10.7:1 ✅
  - White on orange `#F36A35` ≈ 3.0:1 ❌ for body text and buttons. White on accent hover `#D95020` ≈ 4.1:1, also ❌.
  - White on accent dark `#B83F15` ≈ 5.6:1 ✅
  - Dark text `#171923` on orange ≈ 5.9:1 ✅
  - Orange on indigo ≈ 3.5:1, large text and graphics only
  - **Proposed rule:** orange-filled buttons use `#171923` text, or use `#B83F15` as the fill with white text. Orange text never appears on white at body size.

### 7.3 Typography
Manrope 800 for the hero only, 700 for section headings, 600 for card titles and small headings. Inter for everything else. A fluid `clamp()` scale (exact ratio set in phase 2) with body at 16 px minimum and meta text no smaller than 13 px. SKU and MOQ values use Inter's tabular figures (`font-variant-numeric: tabular-nums`).

### 7.4 Imagery
- **Cutouts** on a consistent warm-ivory or sand ground for categories and product cards. Same angle, shadow and padding.
- **Editorial** photography (people of varied backgrounds, real offices, events, packaging) for collections, needs and gifting.
- **Production** photography (machines, engraving, embroidery close-ups) for printing. This needs real HAK Plus photography; ask the client.
- Prototype placeholders are labelled "Representative image".

### 7.5 Shape, depth and motion
Radius 8 px for buttons and inputs, 12 px for cards and media. Mostly flat, separated by colour and borders. One shadow level for overlays only. Motion: 150–250 ms ease-out for state changes, no parallax, no autoplay carousels, all motion off under `prefers-reduced-motion`. Icons: Material Symbols Rounded, weight 200, outlined by default.

### 7.5A Ultra-wide screens (1920 → 2560 px and larger) *(Proposed, D-17)*
- Standard content stays at 1320 px max and is centred. Body text is never wider than about 72 characters.
- At ≥1920 px the max width may grow to about 1440 px for product grids only, where it adds columns rather than enlarging cards. Final value set in phase 2.
- Full-bleed bands (hero, printing, conversion) fill the screen width, but the content inside stays on the grid. Imagery uses `object-fit: cover` with defined focal points and a max height, so it never becomes an over-cropped strip.
- Type scale `clamp()` values stop growing at 1440 px, so headings don't keep inflating on large monitors.
- Validate at 1920, 2560 and 3440 (ultrawide) as well as the brief's ranges.

### 7.6 Header *(Proposed)*
- **Utility bar:** contact phone, WhatsApp, "For resellers" (log in / register), and an announcement slot when an announcement is active.
- **Main bar:** logo · large search (product / SKU / category) · Request a quote · account · wishlist · cart
- **Nav row:** Products (mega menu) · Collections · Gifting solutions · Occasions · Printing services · Offers (only when active)
- **Mobile:** logo, search icon, cart, menu button. A full-height drawer with stacked sections, plus quick actions for WhatsApp and quote.

---

## 8. Homepage IA review

### 8.1 Overlaps in the 18 proposed sections

| Overlap | Sections | Risk |
|---|---|---|
| Three "browse by context" grids | 10 Occasions, 11 Corporate events, 12 Employees & partners | Three similar card grids in a row. Monotonous, and the page gets very long. |
| Collections vs recipients | 06 Featured collections, 12 Employee/partner gifts | "Executive gifting" vs "Premium corporate gifts" are nearly the same |
| Seasonal vs offers | 10 Occasions, 13 Offers, 01 Announcement | A single campaign (e.g. Eid Al Etihad) could appear three times |
| Capability claims | 04 Benefits, 08 Printing, 15 Trust | "In-house printing" is repeated |
| Process vs conversion | 09 How it works, 14 Bulk & reseller, 17 Final CTA | Three consecutive quote prompts |

### 8.2 Proposed homepage structure (18 → 14 blocks; all content requirements kept)

*Revised after reviewing the client concept (§2A). The concept gives occasions high priority, so they keep their own section instead of sharing tabs with the other two lenses.*

| # | Block | Absorbs | Visibility |
|---|---|---|---|
| 1 | Announcement bar | 01 | Only when active; dismissible |
| 2 | Header + mega menu | 02 | Always |
| 3 | Hero, with a proof strip below (the client's four benefits once verified) | 03 + 04 | Always |
| 4 | Shop by category: 12 tiles on desktop, 8 on mobile, plus "All categories" | 05 | Always |
| 5 | Campaign / offers banner | 13 | Only when an offer is active. Can move up below the hero for a major campaign. |
| 6 | **Festivals & occasions:** one large feature for the current season plus a row of upcoming occasions | 10 | Always while at least one occasion is in date. Expired ones hide automatically. |
| 7 | Featured collections (bento) | 06 | When at least 2 collections are configured |
| 8 | Popular products (tabs: Best sellers / New arrivals / Featured) | 07 | A tab is hidden when it has no products |
| 9 | Branding & printing, including a 4-step process | 08 + 09 | Always. Indigo full-bleed band. |
| 10 | **Gifting solutions:** a two-lens toggle, *By event · By recipient* | 11 + 12 | Always |
| 11 | Bulk orders / resellers: split pathway | 14 | Always |
| 12 | Trusted by | 15 | Only with approved content |
| 13 | FAQ (6–8 questions) | 16 | Always |
| 14 | Closing contact strip + footer | 17 + 18 | Always. The closing strip is compact (phone, WhatsApp, quote) rather than another hero. |

Rhythm: neutral → ivory tiles → editorial seasonal feature → bento → product rail → **indigo** → toggle cards → split → neutral. Each of the three photo-led sections (6, 7, 10) uses a different layout, so the concept's three identical card rows don't recur.

### 8.3 Seasonal timing (from 24 Nov 2026)
- **Eid Al Etihad (2 Dec):** active now. It replaces the site's current "National Day" label.
- **Christmas and New Year:** active in December
- **Ramadan 2027:** expected around early February 2027 (depends on moon sighting). Corporate ordering starts weeks earlier, so it should go live by early January.
- **Eid al-Fitr:** follows Ramadan
- **Diwali:** passed for 2026 (early November); hide it until next season
- Each occasion needs `start`, `end` and `priority` fields so expired campaigns never show.

---

## 9. Unresolved business requirements

| # | Question | What we observed | Impact |
|---|---|---|---|
| 1 | **Are prices shown to guests?** Is "AED 0" deliberate? | Every price shows AED 0 | Card design, CTAs, trust |
| 2 | Direct purchase, quotation, or both? | Add to cart + enquiry form, no quantity input | Whole conversion model |
| 3 | Corporate vs reseller pricing rules | Reseller portal on hakgifts.com | Account UX, card pricing |
| 4 | Does the reseller portal stay on hakgifts.com or move into the new site? | Separate domain | Navigation, SSO |
| 5 | MOQ per product: available as data? | Not shown anywhere | Card and filter design |
| 6 | Stock data: real-time, or carton-based? | Not shown | Card badges, filters |
| 7 | Colour variants: one product with swatches, or separate products? | Separate listings | Catalogue structure |
| 8 | Logo upload and artwork approval process | No upload found | Product page, quote flow |
| 9 | Delivery coverage and lead times. Can "free UAE delivery" and "2–3 working days" be used? | Both claims appear on the current site | Proof strip, FAQ |
| 10 | VAT: are prices shown inclusive or exclusive of 5% VAT? | Unknown | Price display |
| 11 | Sample policy | Unknown | FAQ, product page |
| 12 | Arabic launch timing | None today | Phase planning |
| 13 | WhatsApp: which number, and pre-filled product messages? | Two numbers in use | Header, cards |
| 14 | Approved client logos, testimonials, case studies, statistics | None on site | Show or hide the Trust section |
| 15 | Verified claims: number of SKUs, number of categories (7 vs 9) | Conflicting | Hero/proof copy |
| 16 | Brand relationship between HAK+ and Giftmate | Both names in use | Identity, social links |
| 17 | Primary address and positioning: Sharjah HQ vs "Dubai" | Sharjah addresses only | Footer, SEO copy |
| 18 | Which email and phone are canonical? | 2 emails, 3 numbers | Footer, contact |
| 19 | Official logo files (SVG) and brand guidelines | Only a PNG seen | Validating colour tokens |
| 20 | Real product and production photography | Unknown | Imagery plan |
| 21 | Category rename: should Apparel (caps only) and Kids be kept, merged or expanded? | Very thin categories | Navigation |
| 22 | Are wishlist and reviews actively used? | Both present | Keep or simplify |
| 23 | **Is Arabic (and a language selector) in scope for launch?** | Client concept shows an "English" selector | Header, phase plan, all layouts |
| 24 | Final category list: which of the concept's ~24 tiles are real catalogue categories? | 9 in today's menu, ~24 in the concept | Navigation, category grid, URLs |
| 25 | Do About us, Sustainability and Blog pages exist, or will they? | In concept nav; Blog is linked in today's footer | Navigation, phase 7 scope |
| 26 | Hero H1: the descriptive phrase or "Your brand. Made memorable."? | Concept and brief differ | Hero copy, SEO |
| 27 | Higher-resolution concept exports, or the source design file | Only low-resolution screenshots received | Reading category labels |

None of these block phase 2. The design system will include components for both a priced card and a quote-only card.

---

## 10. Decision log

| ID | Decision | Status |
|---|---|---|
| D-01 | Brand tokens as given in the brief, pending official assets | Accepted (from brief) |
| D-02 | Orange buttons use dark text, or the accent-dark fill with white text (contrast) | Proposed |
| D-03 | ~~Merge 10/11/12 into one tabbed module~~ → **Revised:** Occasions stays its own seasonal section; Events and Employees & partners combine into "Gifting solutions" with a By event / By recipient toggle | Proposed (revised after client concept) |
| D-04 | Merge "How it works" into the printing section | Proposed |
| D-05 | Merge benefits into a proof strip under the hero | Proposed |
| D-06 | Search that recognises SKUs, with suggestions | Proposed |
| D-07 | One product card component with configurable data rows (price, MOQ, stock, swatches) | Proposed |
| D-08 | Use "Eid Al Etihad" instead of "National Day" | Proposed |
| D-09 | No autoplay in the hero; a single strong composition | Accepted (from brief) |
| D-10 | Trust, offers and announcement sections render only with approved, active content | Accepted (from brief) |
| D-11 | Keep the concept's category density, but replace multicolour pastel hexagons with one consistent neutral tile | Proposed |
| D-12 | Printing shown as an editorial band with production photography, not an icon row | Proposed (brief requirement) |
| D-13 | Move popular products above printing and the solutions sections | Proposed |
| D-14 | No language selector until Arabic is approved; the design system stays RTL-ready | Proposed — *Open* (§9, item 23) |
| D-15 | Sentence case throughout (the concept uses title case) | Accepted (from brief) |
| D-16 | Apply the B2B relevance filter (§5A) to every borrowed pattern. Drop consumer retail patterns (discount codes, rating stars on cards, badge clutter, impulse CTAs). | Accepted (corporate alignment directive) |
| D-17 | Ultra-wide behaviour: content capped, full-bleed bands fill the width, the type scale stops growing at 1440 px. Validate up to 2560 px and larger. | Proposed |

---

## 11. Phase 2 — design system decisions (v0.1.0, 24 Nov 2026)

| ID | Decision | Reasoning / reference | Rejected alternative | Status |
|---|---|---|---|---|
| D-18 | Three-level tokens (primitive → semantic → component) in `tokens.css`; Tailwind theme mapped to the variables | One source of truth for CSS and utilities | Hex values in Tailwind config (would duplicate tokens) | Proposed |
| D-19 | `neutral-400` changed from `#98A1B0` to `#858E9E` | Input borders must reach 3:1 (now 3.30:1) | Keep the lighter grey for a softer look (fails WCAG 1.4.11) | Proposed — **global token change, needs approval** |
| D-20 | Secondary text `#4F5869` (neutral-600); the brief’s `#667085` kept as **muted** text | Long supporting copy reads better at 7.16:1; `#667085` still passes (4.97:1) for meta and captions | Use `#667085` for all secondary text | Proposed |
| D-21 | Accent button: orange 500 with ink text; hover lightens to orange 400 | White on `#F36A35` = 3.03:1, on `#D95020` = 4.10:1 (both fail); ink stays ≥ 5.77:1 | Darken on hover (ink on orange 600 = 4.3:1, fails) | Proposed |
| D-22 | Icon size classes renamed `icon-*` | Tailwind v3 `ms-*` utilities collided | `ms-*` naming | Accepted (technical) |
| D-23 | Tailwind preflight disabled; reset in `styles.css` | The Play CDN injects its reset after the component CSS and would override it | Preflight on with `@layer` (not possible with the Play CDN) | Accepted (technical) |
| D-24 | Product card: one component with configurable rows and price states (value, range, on request, sign in, unavailable) | B2B needs differ by account; avoids separate card designs (Gift Planet, Jasani patterns) | Separate retail and quote cards | Proposed |
| D-25 | Category tiles: rounded rectangle on ivory with cutouts | Replaces the concept’s pastel hexagons (D-11) | Circular tiles (shown as an unapproved alternative) | Proposed |
| D-26 | Overlays are native `<dialog>` with four placements | Built-in focus trap and inert page; less JS | Custom div modals | Accepted (technical) |
| D-27 | Closed menus, popovers and the mega menu use `display: none` | Hidden-but-laid-out surfaces caused page overflow | `visibility` transitions on exit | Accepted (technical) |
| D-28 | Search is SKU-aware with a dedicated “SKU matches” group | Tezkar item-code search; procurement reorders by code | Name-only search | Proposed |
| D-29 | Logo shown as a **temporary typeset wordmark**, clearly labelled | No official asset supplied; not an alternative logo | Redraw or trace the logo (prohibited) | Temporary |
| D-30 | Product imagery: locally stored, simple SVG placeholders labelled “Representative” | Avoids presenting third-party photos as HAK Plus products and avoids unreliable random URLs | Stock photography | Temporary |

### Approved vs unapproved functionality shown in the design system

| Functionality | Status in the showcase |
|---|---|
| Search, filters, sorting | Front-end demo over local sample data. No catalogue integration. |
| Wishlist | Toggle and toast only. Not stored. Existing functionality on hakplus.com, retention to be confirmed. |
| Cart | Header icon and empty state only. Existence in the new site to be confirmed. |
| Enquiry / quote form | Validation only. Never submits or claims success. |
| Enquiry list (quote cart), “Request quote” on cards | **Unapproved concept.** Demo buttons explain they are not connected. |
| Sign in to view price | **Provisional variant only.** Depends on the pricing rules decision. |
| Artwork upload | Client-side file list and size check only. |
| Quantity / MOQ stepper | Component only. MOQ data availability is unconfirmed. |
| Language switcher | **Not included** (D-14). The RTL toggle is a test tool only. |
| Price range filter, VAT switch | Shown as components; not wired. Rules pending. |

### Version history
| Version | Date | Summary |
|---|---|---|
| Phase 1 | 24 Nov 2026 | Research, direction, IA, open questions (D-01 – D-17) |
| 0.1.0 | 24 Nov 2026 | Design system foundations, components, showcase and documentation (D-18 – D-30). Validation in `validation-report.md`. |


---

## 12. Phase 3 — homepage decisions (v0.2.0, 24 Nov 2026)

| ID | Decision | Reasoning | Status |
|---|---|---|---|
| D-31 | **Hexagonal categories restored** (supersedes D-25): one neutral ivory hexagon, softened corners, sand outline, cutouts inside, labels below | Explicit client requirement; refined to avoid the concept's multicolour pastels | Client-required |
| D-32 | **Option B**: main hero + four supporting banners in one row (2 × 2 below 1024 px; one column below 360 px) | Client-approved composition | Client-approved |
| D-33 | Section order follows the phase 3 brief (18 sections) instead of D-03's 14-block proposal | Latest client input supersedes phase 1 proposal; distinct visual treatments prevent the repetition D-03 tried to avoid | Proposed for Figma confirmation |
| D-34 | Occasions, events and recipients use three different treatments (date-aware grid, vertical-tab explorer, editorial cards) | Keeps what/when/where/who clear without identical card rows | Proposed |
| D-35 | "How it works" merged into the printing band; closing CTA merged into bulk/reseller | Avoids extra sections and repeated quote prompts | Proposed |
| D-36 | External commerce link labelled **"Shop online"**, config-driven (`HK_HOME_CONFIG.commerce.url`), shows a pending notice while unset; never labelled "Zoho Commerce" | No URL or audience confirmed | Provisional |
| D-37 | No cart, wishlist, price, MOQ or stock on the homepage; product action is "View product" | Purchasing rules unresolved | Provisional |
| D-38 | Mascot appears only in the assistance section; placeholder in review, text-only in customer view until approved art exists | No mascot assets or approval received | Provisional |
| D-39 | Offers, trust and FAQ render only in review view until approved content exists | No approved offer, logos or verified answers | Provisional |
| D-40 | Newsletter: four fields, work email the only required field, unticked required consent, common email providers accepted | Client four-field requirement; B2B realism | Provisional |
| D-41 | Prototype review switch (`?mode=customer`) and date override (`?date=`) | Lets the client review public vs internal states | Prototype only |
| D-42 | Representative SVG scene imagery generated locally from placeholder product drawings | No photography supplied; avoids stock or fake inventory | Temporary |

No global tokens were modified in phase 3. New shared classes are listed in `homepage-review.md` §5 and the showcase "Homepage components" group.

| Version | Date | Summary |
|---|---|---|
| 0.2.0 | 24 Nov 2026 | Homepage (`index.html`), homepage component variants, `home.css`/`home.js`, D-31 – D-42 |
| 0.3.0 | 24 Nov 2026 | D-43: client photography and the official logo from hakplus.com replace vector scenes; Freepik not used (licensing); banner text moved onto a solid panel; product photos blend into tiles |
| 0.4.0 | 24 Nov 2026 | D-44: hero + banners rebuilt as a bento showcase (`.hk-showcase`) at the client’s request — indigo hero card 7/12 × 2 rows, tiles 1–2 stacked beside it, tiles 3–4 as a wide pair. Supersedes D-32’s single row of four; all four banners remain. |
| 0.4.1 | 24 Nov 2026 | D-45: client removed the two wide bento tiles (Custom gift sets, Event giveaways); the showcase is now hero + two stacked tiles. The client’s earlier “four supporting banners” requirement is superseded by this instruction. |
| 0.4.2 | 24 Nov 2026 | D-46: business benefits restyled as `.hk-usp-panel` (white panel, four divided columns, soft-indigo icon tiles) to match the client reference; descriptions shown at all widths; unverified claims flagged once below the panel in review view |
| 0.5.0 | 24 Nov 2026 | D-47: header rebuilt from the client reference — indigo top bar with announcement ticker (manual, date-aware; replaces the dismissible announcement bar and utility bar), search with in-field Filters (result scope: all / products / SKU / categories), labelled Account / Compare / Wishlist / Cart tools, nav row (All categories button, On demand, Occasions, Best sellers, Printing, Reseller tools, Request a callback). “Shop online” (Zoho Commerce) kept in the top bar as a client requirement. Compare, wishlist and cart are UI only; their features and “On demand” scope remain unconfirmed. |
| 0.6.0 | 24 Nov 2026 | D-48: “Shop by category” rebuilt from the client reference as `.hk-cat-grid` / `.hk-cat-tile` — soft-grey cards with white hexagon product frames, 16 client-listed categories plus Eco-friendly products and an indigo “View all categories” tile; 8/6/4/3/2 columns; heading with “View all products”; “Show all” toggle removed. T-shirts has no catalogue photo (apparel on hakplus.com is caps only) — shown with an apparel icon and flagged for confirmation. |
| 0.7.0 | 24 Nov 2026 | D-49: “Corporate gifting for every occasion” rebuilt from the client reference as a manual carousel (`.hk-carousel`, `data-hk-carousel`) of `.hk-occ-card` items — full-bleed photo, white date pill, white name panel with indigo arrow; no descriptions. 1.15 / 2 / 3 cards per view; prev/next move one card and disable at the ends; no autoplay; RTL-aware. Replaces the date-aware featured occasion grid: all five occasions now show year-round, ordered from the next upcoming. Supersedes the featured-card part of the seasonal logic; dates on the pills are indicative. |
| 0.8.0 | 24 Nov 2026 | D-50: “Your brand, brought to life.” rebuilt from the client reference — light section with centred heading and lead; the four-step workflow becomes `.hk-steps-bar` (indigo panel, numbered circles, dividers; 1 / 2 × 2 / 4 columns, 4 only from 1280 px so titles do not crowd); the six methods become `.hk-method-card` (picture at the inline start, name, line, “Best for”), 1 / 2 / 3 columns (3 from 1280 px); centred “Request a quote” and “Explore printing methods”. The dark brand surface and pen close-up are retired. Method pictures are catalogue products each method suits, not technique photos — flagged until method photography arrives. |
| 0.9.0 | 24 Nov 2026 | D-51 (client-approved token change): responsive container system replaces the fluid gutter and fixed 1320 px max. `--hk-page-gutter` steps 16 / 24 / 32 / 40 / 48 px at 640, 768, 1280, 1440; `--hk-container-max` is fluid (100%) below 1280, then 1280, 1320 from 1440 and 1440 from 1536, centred beyond. Max width is the content width with the gutter outside (1536 = 1440 + 2 × 48). `--hk-container-wide` now equals the 1536+ max and is kept only for compatibility. Supersedes the 1320 px cap in D-17. |
| 0.10.0 | 24 Nov 2026 | D-52: occasions and events rebuilt from the client reference. Occasions (“Gifts for the dates that matter”): `.hk-occ-feature` “coming up next” indigo card (UAE National Day, 2 Dec) + 2 × 2 `.hk-occ-card--wide` grid with one-line descriptions (Christmas, New Year, Chinese New Year, Ramadan and Eid) + `.hk-date-chip` row (Women’s Day, Mother’s Day, Diwali). This supersedes D-49’s carousel on the homepage; the carousel stays in the system. Events (“Branded merchandise for every event”): eight `.hk-event-row` links in two columns + `.hk-plan-card` quote aside; replaces the tabbed explorer. New `.hk-eyebrow` label (uppercase, short; orange-700 on light, orange-300 on indigo, 5.45:1). New Year / Chinese New Year use catalogue gift sets and the plan card uses lanyards until photography arrives; featured-occasion rotation is static for the review date. |
| 0.11.0 | 24 Nov 2026 | D-53: gifting section rebuilt from the client reference — eyebrow “Gifts by recipient”, heading now “Gifts that build relationships” (client wording), `.hk-segmented` tabs (For your employees / For your business partners) switching two `.hk-recipient` panels: feature photo with inset indigo panel and orange action + 2 × 2 `.hk-gift-tile` links. Employee tiles: welcome kits, appreciation, rewards and recognition, milestones (from the reference). Partner tiles (client appreciation, executive gifts, premium gift sets, festive and seasonal gifts) and the partner copy are proposed — to confirm. Tiles use catalogue product shots until gifting photography arrives. |
| 0.11.2 | 24 Nov 2026 | Client request: section eyebrows removed from all section headings; card-level labels (“Coming up next”, “Planning an event?”) kept. Occasion date pills removed from the tiles. Yellow provisional notes removed from the homepage (tracked in docs only). |
| 0.12.0 | 24 Nov 2026 | D-54: occasions and gifting share one card system (client flagged inconsistent card treatment). Gifting components renamed to generic `.hk-feature-layout`, `.hk-feature-card` (full-bleed photo + inset indigo panel) and `.hk-tile-grid` / `.hk-tile-card` (photo on top, name + optional line + north-east arrow below). Occasions rebuilt on them, 1:1 columns like gifting; the featured occasion’s “Coming up next · 2 Dec” sits in the panel as `__label`. `.hk-occ-feature`, `.hk-occ-showcase` and `.hk-occ-card--wide` are retired from the homepage (CSS kept for now). |
| 0.13.0 | 24 Nov 2026 | D-55: featured products restyled from the client listing reference as `.hk-shop-card` in `.hk-shop-grid` (2 / 4 columns): grey square image tile, “New” badge on new arrivals, hover/focus actions (quick view, wishlist, compare; always visible on touch), centred name, SKU and colour dots. The reference’s star ratings, prices and “Sold out” states are deliberately left out — no such data exists and the brief forbids inventing it; they can be added to the meta line once supplied. Quick view and compare are prototype toasts. Replaces the `.hk-product` card on the homepage (component kept). |
| 0.14.0 | 24 Nov 2026 | D-56: Featured products gets a third tab, “Offers” (client request); the separate offers strip section is removed. Offer cards carry an orange “Offer” badge (ink text on orange). The four offer products (BIRO pen, AIOFE jute bag, GARRETT lanyard, CYRUS cap) are a placeholder selection from the catalogue in `home.js` (`products.offers`) until HAK Plus supplies its live offer list; no discounts or prices are shown. |
| 0.15.0 | 24 Nov 2026 | D-57: lower page rebuilt from the client reference. (1) `.hk-about-band` — full-bleed photo (pen close-up until team/showroom photography arrives) with a white card and “More about us”. (2) `.hk-cert-strip` — ISO 9001:2015, ISO 14001:2015, ISO 45001:2018 and Dubai Chamber membership, as listed in the client reference; icon marks until certificate logos are supplied; claims to be verified against certificates. (3) Blogs, “Ideas for better gifting” — built on the shared feature layout (`--wide` 2:1, light panel, `__label`) with stacked tile cards, so the card treatment stays consistent with occasions and gifting; article titles, categories and date from the reference; catalogue products as images. (4) Newsletter as a white card straddling the footer (`.hk-newsletter-band`, orange submit). (5) Footer v2 — logo plate, tagline “One-stop shop for all merchandise, from product to print”, LinkedIn and Instagram marks (inline SVG brand marks, the only non-Material icons; links pending), four columns Shop / Services / Company / Resellers, “All rights reserved”. Contact details moved out of the footer per the reference; Shop online kept in the Shop column (client requirement). Section eyebrows from the reference omitted per D-54-era instruction. |
| 0.17.0 | 24 Nov 2026 | D-58: reseller and bulk-order cards rebuilt from the client reference as `.hk-biz-split` (7:3). `.hk-reseller-card` (deep indigo): heading, line, `.hk-checklist` (Trade pricing, Live stock levels, Unbranded samples, White-label delivery — client copy, to verify), orange “Become a reseller”, “Reseller login” (hakgifts.com). `.hk-portal-preview` is a decorative, `aria-hidden` illustration of the reseller portal cropped at the card edge: real catalogue products and SKUs, but the counts (6 open quotes, 14 orders, Tier 2) and stock labels are illustrative, not data; hidden below 640 px. `.hk-bulk-card` (grey): “Planning a bulk order?” with full-width “Request a quote” and “Request a callback” pinned to the bottom. Section eyebrows from the reference omitted. |
| 0.18.0 | 24 Nov 2026 | D-59: four sections refined from client references. Trust bar: `.hk-usp-panel--bar` (no box; hairlines above and below). Categories: hexagon tiles replaced by `.hk-cat-cards` — white rounded square tiles with the product inside and the label below; indigo “View all” tile; 9 / 6 / 5 / 3 / 2 columns. Featured products: heading “Popular with our clients”, tabs Best sellers / New arrivals / Offers in the heading row, `.hk-shop-card--plain` (portrait grey tile, left-aligned name, “Category · SKU”, “Add to quote” toggle — prototype only); hover actions dropped. The reference’s MOQ (“Min. 50 pcs”) is omitted — no confirmed MOQ data. Blogs: `.hk-article-grid` of three equal `.hk-article` cards (image, “Category · date · read time”, title), replacing the feature layout. |
| 0.19.0 | 24 Nov 2026 | D-60: header spacing from the client reference — search fills the space between logo and tools (no 640 px cap), 48 px gaps around it and 20 px between tools from 1280 px (24 / 8 px at 1024–1279). Search Filters (scope menu) removed at the client’s request; search always covers products, SKUs and categories. “Shop online” removed from the top bar at the client’s request (v0.19.1); the Zoho Commerce link remains in the footer Shop column and the mobile drawer. |
| 0.20.0 | 24 Nov 2026 | D-61: header clean-up from client feedback (fonts unchanged): medium weight for top-bar links and tool labels; white search with a single indigo border; “Request a callback” as an icon text link (`.hk-nav__callback-link`); sticky shadow removed (hairline only); ticker arrows hidden — only the first in-season announcement shows; tool icons 20 px. |
| 0.21.0 | 24 Nov 2026 | D-62: occasions rebuilt from the client reference as a paged carousel (`data-hk-carousel-paged`): portrait `.hk-occ-tile` cards (3:4 photo, name, one line; no dates, per client), 4 / 3 / 2 / 1.3 per view, page counter (`[data-hk-carousel-status]`, “1 / 2”) and a filled next button (`.hk-carousel__btn--primary`). Prev/next move one page. Eight occasions: UAE National Day, Christmas, New Year, Chinese New Year, Ramadan and Eid, International Women’s Day, Mother’s Day, Diwali. Supersedes D-54 for the occasions section (gifting keeps the feature layout). |
| 0.22.0 | 24 Nov 2026 | D-63: corporate events rebuilt from the client reference as `.hk-event-index`: eyebrow, heading, a numbered vertical tab list (`.hk-event-tab`, 01–05; the selected event shows its one-line description, number in orange) with “Request a quote” and “All corporate events” below, and a photo panel (`.hk-event-panel`, white bar with the event name and “View gift ideas”) that matches the list’s height. Five events shown (client: “only 5, then CTA”): exhibitions, conferences, corporate meetings, product launches, corporate anniversaries; the rest via “All corporate events”. Switching by click, arrow keys and (mouse only) hover. Below 1024 px the photo moves above the list. Replaces `.hk-event-row` list and `.hk-plan-card` on the homepage. |
| 0.23.0 | 24 Nov 2026 | D-64: printing method cards replaced by `.hk-method-tile` (client reference): square grey image tile, name with trailing arrow, “Best for …” line; descriptions dropped. 6 columns from 1280 px, 3 from 768 px, 2 on phones. Same catalogue product images until method photography arrives. |
| 0.24.0 | 24 Nov 2026 | D-65: printing section head rebuilt from the client reference as `.hk-split-head` — eyebrow “Printing and personalisation” and heading on the left; intro line, orange “Request a quote” and outlined “Explore printing methods” on the right (moved up from below the tiles). The indigo steps bar is replaced by `.hk-step-strip`: hairlines above and below, four divided cells, orange number + step title only (step descriptions dropped). |
| 0.25.0 | 24 Nov 2026 | D-66: reseller and bulk cards updated from the client reference. Reseller card: eyebrow “For resellers”, heading, line, actions at the bottom; the portal preview is replaced by four `.hk-benefit-tile`s (Trade pricing, Live stock levels, Unbranded samples, White-label delivery, each with an orange icon and one line — client copy, to verify); tiles sit beside the text from 1280 px, below it at 768–1279 px. Bulk card: white with a border, eyebrow “For businesses”, shorter copy, and a top-corner mascot slot (`.hk-bulk-card__mascot`) that shows a placeholder in the review view only and is hidden in the customer view until approved artwork exists (no mascot art invented). The printing head CTAs were removed in v0.24.1 at the client’s request. |
| 0.26.0 | 24 Nov 2026 | D-67: gifting section rebuilt from the client reference — split head (eyebrow “Gifts by recipient”, heading; intro on the right) and two `.hk-recipient-card`s: warm “Employee gifting — Celebrate your people.” and soft-indigo “Client and partner gifting — Build stronger connections.”, each with a line, three links, a pill “Explore gifts” button and a photo half. Side by side from 1280 px (smaller card titles 1280–1535 px), stacked below; on phones the photo sits on top. Replaces the segmented tabs, feature card and tile grid (D-53/D-54) in this section. |
| 0.27.0 | 24 Nov 2026 | D-68: homepage refinement pass (client brief). Sections, order, layouts and interactions are unchanged.
- **Type:** Gabarito replaces Manrope for display, section and feature headings (600/700; tracking eased to −0.01 / −0.005 / 0em; nothing at 800). Inter is now used for every UI label, including product, category, method, occasion and article titles, tabs, step labels, benefit and certificate names.
- **White canvas:** the grey bands are removed from printing, events and blogs. The newsletter band now fades from white into the footer.
- **Section rhythm:** `--hp-section-space` (32 → 56 px), with 32 px between every section head and its content.
- **Eyebrows:** sentence case Inter 600 at 14 px; the redundant “Corporate events” eyebrow is removed.
- **Content CTAs:** all `.hk-btn--lg` (hero, About, recipient cards); the pill variant is no longer used.
- **Fewer containers:** category tiles moved to a neutral image surface with no outline; reseller benefits are an open hairline list rather than cards inside a card; the bulk card is cool neutral with no border; About and newsletter shadows reduced to `--hk-shadow-2`.
- **Icons:** Material Symbols fill fixed at 0 (`.icon-fill` neutralised).
- **Checks:** contrast measured at 4.97:1 or better on checked pairs (orange button 5.77:1); no overflow from 320 to 2560 px (content 1440 px at 2560).
- **Imagery:** unchanged. See `photography-brief.md` for the photographs still required. |
| 0.28.0 | 24 Nov 2026 | D-69: client-supplied hero photo (`banners/hero-gift-set.webp`, 1635 × 962, 64 KB WebP from the supplied PNG): navy bottle, notebook, pen and mug with a kraft gift box on an indigo backdrop. From 768 px it fills the hero card (`.hk-showcase__hero--photo`, focus 75 % right) with the text over the plain indigo left side (max 52 % width); below 768 px the photo crops to the products and sits above the text. Card background `#101E4D` matches the photo backdrop. Replaces `hero-desk-set.webp`. |
| 0.29.0 | 24 Nov 2026 | D-70 (client feedback: header icons too thin and small): Material Symbols weight is now a variable (`--ms-wght`, default 200) and the font loads weights 200–300. Header icons (account, compare, wishlist, cart, menu) are 24 px at weight 300; the search and callback icons are 22 px at weight 300. Every other icon stays at weight 200, fill 0, grade 0 — a deliberate, documented header-only exception. |
| 0.30.0 | 24 Nov 2026 | D-71: client-supplied banner photos for the two hero tiles — `premium-gift-set.webp` (gift box with tumbler, notebook and pen; “Premium corporate gifts”, background #FBEEE9) and `new-arrivals-stand.webp` (phone stand and plant; “New arrivals”, background #F2F5FF), each 1600 × 558 WebP. `.hk-showcase__tile--photo`: from 1440 px the photo fills the tile with the text over its open left side; 480–1439 px the photo covers the right 58% so products never sit under the text; below 480 px it stacks above the text. Tile backgrounds match the photo backdrops so the edges blend. Replaces `premium-organiser.webp` and `new-wireless-stand.webp` in the hero. |
| 0.31.0 | 24 Nov 2026 | D-72: client-supplied branding photos for the six method tiles (`printing/*.webp`, 1000 × 1000): laser-engraved bottle, embroidered cap, screen-printed T-shirt, pad-printed mug, UV-printed power bank, heat-transfer drawstring bag. All share one grey studio backdrop, so `.hk-method-tile__media--photo` shows them full-bleed (cover, no blend) on a matching #DCDDE2 surface, with descriptive alt text. Replaces the catalogue stand-ins. |
| 0.32.0 | 24 Nov 2026 | D-73: client-supplied occasion photos (3:4, 750 × 1000 WebP, 77–101 KB) for UAE National Day, Christmas, New Year, Chinese New Year, Ramadan and Eid, and International Women’s Day: themed corporate gift boxes, matching the occasion cards’ 3:4 frame exactly. Mother’s Day (catalogue mugs) and Diwali (earlier lifestyle stand-in) still need photos. |
| 0.33.0 | 24 Nov 2026 | D-74: client-supplied photos (3:2, 1200 × 800 WebP). Recipient cards: `gifting/employee-gifting` and `gifting/client-and-partner-gifting` (crop focus 78% right, keeping the product groups in view). Corporate events: five `events/*.webp` scenes (exhibition stand, conference kit, meeting room, tech launch, anniversary keepsakes) with descriptive alt text; the product-on-grey treatment is removed from those panels. |
| 0.34.0 | 24 Nov 2026 | D-75: client-supplied About photo (`brand/about-hak-plus.webp`, 2000 × 667, 51 KB): branded gift composition with open warm space on the left for the white card; focus 80% right; band background matched to the photo (rgb 237,218,206). Below 640 px the photo sits on top (16:10) and the card overlaps it slightly, so the products stay visible. Replaces the pen close-up. |
| 0.35.0 | 24 Nov 2026 | D-76: client-supplied blog images (`blog/*.webp`, 1000 × 1000, 134–159 KB) matched to the three articles: Ramadan gift box → “Planning employee gifts for Ramadan and Eid”; branded polo, mug, bottle, tote and cap with print proofs → “How to choose the right printing method”; bamboo and jute set → “Eco-friendly gifts your clients will keep”. Shown full-bleed (cover) in the 4:3 article frame; the catalogue product stand-ins are removed. |
| 0.36.0 | 24 Nov 2026 | D-77: approved HAK Plus mascot (gift-box character in a HAK+ blazer; client-supplied transparent PNG → `mascots/hak-mascot.webp`, 605 × 960, 95 KB, alpha kept) placed in the bulk-order card, full card height, aligned bottom-right (`.hk-bulk-card--mascot`, width `clamp(8.5rem, 40%, 12.5rem)`); text and buttons narrow to the remaining width. The review-only placeholder is removed. Reseller and bulk cards now sit side by side only from 1280 px. Below 640 px the mascot sits beside the heading and copy, with the buttons full width beneath. Decorative (`alt=""`); mirrored in RTL. |
| 0.37.0–0.38.1 | 24 Nov 2026 | D-78: consistency fixes from the client review.
- **(1) Eyebrows:** on every section heading.
- **(2) H2 token:** now 28 → 48 px (`clamp(1.75rem, 0.9rem + 2.6vw, 3rem)`, leading 1.12). This is a global token change, approved by the client.
- **(3) Request a quote:** the bulk card’s button is now orange like the others.
- **(4) Pills:** none on the page; already removed in v0.27.0.
- **(5) Product names:** model codes stripped from the names in `home.js`, leaving descriptive names; the SKU stays on the meta line.
- **(6) Mascot:** the placeholder was already replaced by the approved mascot (v0.36.0).
- **(7) Footer logo:** a reversed logo derived from the master PNG (navy → white, orange kept, background transparent), shown without the white plate. This supersedes the “logo never recoloured” rule for the dark footer only, at the client’s request; the official reversed artwork is still to be supplied.
- **(8) Section spacing:** one `--hp-gap` margin (64 → 120 px) replaces per-section padding. Measured at 120 px between every section at 1440 px, and 64 px at 390 px. |
| 0.39.0 | 24 Nov 2026 | D-79 (client request):
- **(1) Heading scale:** stepped to the client’s table, replacing the fluid clamps. Sizes for mobile <768 / tablet 768–1023 / desktop 1024–1439 / large ≥1440, in px:
  - H1: 36 / 48 / 56 / 64
  - H2: 28 / 36 / 40 / 48
  - H3: 24 / 28 / 32 / 36
  - H4: 20 / 24 / 24 / 28
  - H5: 18 / 20 / 20 / 24
  - H6: 16 / 18 / 18 / 20
  - Display (not in the table): 40 / 52 / 64 / 72
- **(2) Footer:** links and contact details taken from the live hakplus.com footer, rewritten in sentence case (“Stationary” corrected to “Stationery”). Adds HQ address, working hours, `tel:` and `mailto:` links, and four social icons (inline SVG brand marks). **Social profile URLs are still to be supplied**; until then the icons show the planned-page notice. |
| 0.40.0–0.40.2 | 24 Nov 2026 | D-80: final premium refinement brief. The client confirmed the brief’s smaller headings, the 64/40 px rhythm and fewer eyebrows over D-78/D-79.
- **Type scale:** display 36 / 44 / 52 / 56, H1 32 / 40 / 44 / 48, H2 26 / 30 / 34 / 36, H3 22 / 26 / 30 / 32, H4 20 / 22 / 24 / 24, H5 17 / 18, H6 16.
- **Hero:** uses `.hk-display`, stepping down to H2 at 1024–1279 px so no word breaks.
- **Promotional titles:** reseller and recipient titles use H3.
- **Controls:** button and input heights 48 px; `.hk-btn--lg` labels 14 px.
- **Rhythm:** `--hp-gap` 40 → 64 px.
- **Eyebrows:** five redundant ones removed.
- **Component polish:** plain benefit icons; event selected bar; card title 16 px Inter 600 with 13 px metadata; footer link contrast 12.8:1.
- **Checks:** focus ring verified by keyboard (2 px royal indigo). Contrast is 5.77:1 or better on checked pairs. No overflow from 320 to 2560 px, and every container aligns to the same left edge at 2560 px. Reduced-motion rules are present.
- **Not done (needs new assets or approvals):**
  - Varied macro printing photography: the supplied set is all black products.
  - A refined minimal 3D mascot, subject to approval.
  - Authentic HAK Plus operations photography for About.
  - Verified certification marks.
  - Retiring the reused navy bottle, notebook and gift-box motif (it appears in the hero and About photos). |
| 0.41.0 | 24 Nov 2026 | D-81: client-supplied macro printing photography (`printing/method-*.webp`, 504 × 504): engraved navy bottle, embroidered navy cap, screen-printed canvas tote, pad-printed blue pen, UV-printed notebook, heat-transfer grey T-shirt. Varied colours and finishes, replacing the all-black set (D-72), with descriptive alt text. “Best for” lines realigned: pad printing → pens, keychains, gadgets; UV printing → notebooks, gift boxes, gadgets. 504 px is enough for tiles up to about 230 px at 2× density. |
| 0.42.0 | 24 Nov 2026 | D-82: product card rebuilt from the client reference as `.hk-shop-card--v3`: white square tile with a hairline border, turning soft grey on hover or focus; quick view, wishlist and compare actions fade in over the image; centred Inter 500 name; the category and SKU line and “Add to quote +” share one line and swap on hover or focus. Touch screens show both lines and the actions permanently. Once added, “Added to quote ✓” stays visible. The reference’s star ratings and prices are omitted (no data). Reduced motion disables the transitions. |
| 0.43.0 | 24 Nov 2026 | D-83: article cards follow the client reference, left-aligned (`.hk-article--v2`): image; meta row with calendar icon and date, divider, person icon and “By HAK Plus” (author shown as the company, since no named authors are supplied); title (H5, Inter 600); two-line clamped excerpt; “Read more ↗” cue. The whole card stays one link through the title, so “Read more” is a visual cue (`aria-hidden`). Category and read time are dropped from the meta row, as in the reference. Excerpts are draft copy, to confirm. |
| 0.44.0–0.44.3 | 24 Nov 2026 | D-84: the printing section’s steps strip is replaced by an auto-advancing process stepper (`.hk-pstep`; renamed from `.hk-stepper`, which already names the quantity stepper). Layout and behaviour:
- **Steps:** vertical numbered steps joined by a dashed line, each with a title and one line. The active step shows an orange number and a progress bar.
- **Picture:** on the right, a cross-fading photo per step, with four floating catalogue thumbnails; the active thumbnail is outlined in indigo.
- **Rotation:** advances every 4.5 s, only while the section is in view.
- **Accessibility:** pauses on hover and keyboard focus, has a visible Pause/Play button (WCAG 2.2.2), and clicking a step jumps to it (`aria-current="step"`). With reduced motion there is no auto-advance and the pause button is hidden. The picture is `aria-hidden` (decorative).
- **Step copy:** lightly expanded.
- **Small screens:** the picture sits below the steps on tablets and phones; the thumbnails are hidden below 640 px.
- **Unchanged:** the heading and the method tiles. |
| 0.44.4–0.45.0 | 24 Nov 2026 | D-84 update (client requests): the stepper sits on a container-width soft-indigo panel (`.hk-pstep` background, banner radius, padding 24 → 64 px). The section head (eyebrow, heading, intro) moved inside the panel as `.hk-pstep__head`, spanning both columns. The floating thumbnails are removed, leaving just the cross-fading step photo. Descriptions use the secondary text colour on the tint (6.3:1). |
| 0.46.0–0.46.1 | 24 Nov 2026 | D-85: targeted refinements (client brief).
- **(1) How it works:** the panel uses the approved soft orange `--hk-color-bg-accent-soft` (#FFF3ED). The active step number is brand orange; inactive steps use neutral borders and text. Contrast is 5.1–7.2:1. The thumbnails stay removed, as the client asked in v0.45.0.
- **(2) Newsletter and footer reversed:**
  - **Newsletter:** a deep-indigo card (`.hk-newsletter--dark`) on the white canvas, with no band colour. It has a white heading, indigo-100 supporting text, translucent fields with subtle borders, a light focus ring and the orange subscribe button (5.77:1).
  - **Footer:** `.hk-footer--light` is white with a top hairline, the full-colour logo, dark headings, slate links (7.2:1) with indigo hover, orange contact icons and a divider above the legal row.
- **(3) Product cards:** SKU removed from the meta line (category only); SKUs remain in `home.js` data and search.
- **(4) Featured tabs:** now `.hk-tabs__list--segmented`, a cool-neutral track with royal-indigo selected tabs, 40 px tall, Inter 14/500, 6 px radius and no underline. They wrap below the heading on small screens.
- **(5) Add to quote:** a compact outlined button (36 px, royal-indigo text and a subtle indigo border, soft-indigo hover, with the icon after the label) and a success state once added.
- **(6) Section order:** Featured products moved to directly after Shop by category; Printing and personalisation moved to after Gifts by recipient.
- **Checks:** no overflow from 320 to 2560 px; no console errors. |
| 0.47.0 | 24 Nov 2026 | D-86: two distinct surfaces for category and product listings (client brief).
- **Shop by category:** tiles on warm ivory `--hk-warm-50` (#F8F7F4) inside the white section, with no border, shadow or inner box and the card radius kept.
  - **Photos:** the 16 product photos are trimmed to their outline and saved to `assets/images/categories/`. They fill about 76% of the tile (12% padding) with a multiply blend, so white backgrounds disappear.
  - **Labels:** Inter 14/500, primary text, centred, balanced wrapping, with no extra metadata.
  - **Hover and focus:** hover moves the tile to `--hk-warm-100` and scales the product to 1.04, with no shadow and no layout shift. The keyboard focus ring sits on the tile.
  - **View all:** the indigo View all tile keeps the same size and radius.
  - **T-shirts:** there is no T-shirt catalogue photo, so this tile shows a larger icon until one is supplied.
- **Popular with our clients, card `.hk-shop-card--v4`:** a square image on cool neutral `--hk-neutral-50` (#F5F6FA) with no border. On hover it moves to `--hk-neutral-100`, scales the image to 1.03 and shows the quick actions.
  - **Details:** open on white and left-aligned. Name: Inter 16/500, 15 on phones, two lines at most. Category: 13/400, muted (4.8:1).
  - **Price row `.hk-price`:** AED, 18 px / 600, 20 px from 1280 px. It has four states:
    - standard (`price`)
    - "From" (`priceFrom`)
    - discounted (`priceWas`): 13 px muted strike-through, with screen-reader "Now" and "Was"
    - "Price on request" when there is no price
  - **Add to quote:** an outlined royal-indigo button, 40 px tall, with the icon after the label, a soft-indigo hover and no underline. It is always visible and fills the card width on phones.
  - **Row alignment:** the card uses CSS subgrid (rows: image, info, price, button), so prices and buttons line up across a row when names or discounted prices wrap. A flex layout is the fallback.
  - **Scoping:** the price styles are scoped to v4, so the listing-page `.hk-price` component is unchanged.
- **Prices:** no verified prices exist, so every homepage card shows "Price on request". The design-system showcase uses "AED 00.00" format placeholders only.
- **Unchanged:** the segmented tabs, the 4-column product grid, the category column counts, the section order and the 64 px section gap at desktop.
- **Checks:**
  - At 320, 390, 768, 1024, 1440, 1920 and 2560 px: no overflow, and price and button tops are identical across every card row.
  - No console errors.
  - The Add to quote toggle still works. |
| 0.48.0 | 24 Nov 2026 | D-87: Gifts by recipient gift types shown as a checklist (client brief).
- **Change:** the inline indigo gift-type links in both banners are replaced by `.hk-recipient-card__list`, a vertical checklist of informational text that is no longer links.
  - **Employee gifting:** Welcome kits, Employee anniversaries, Employee appreciation.
  - **Client and partner gifting:** Client appreciation, Business partner gifts, VIP and executive gifts.
- **Style:**
  - **Text:** Inter 15/400 (14 on phones), body text colour `--hk-color-text-secondary` at 6.3:1 or higher on both banner tints.
  - **Check icon:** a 20 px Material Symbols Rounded `check` in royal indigo `--hk-color-action-primary` (wght 200, FILL 0, GRAD 0), on a 20 px icon column with an 8 px text gap and 8 px between rows.
  - **Removed:** no pills, badges, underlines or icon backgrounds.
- **Navigation:** the collections stay reachable through each banner's "Explore gifts" button.
- **Unchanged:** headings, descriptions, backgrounds, photography and proportions.
- **Checks:**
  - "Explore gifts" stays pinned to the bottom of each banner and the two buttons share the same top at 1280, 1440 and 2560 px. Below 1280 px the banners stack.
  - Icons are centred on the first text line at every width.
  - No overflow at 320, 768, 1280 or 2560 px; no console errors. |
| 0.49.0 | 24 Nov 2026 | D-88: Corporate events refinement (client feedback).
- **Tabs:**
  - **Descriptions:** every event tab now shows its one-line description, not just the selected one. It is Inter 14/400: muted (4.8:1), and the secondary colour when the tab is selected or hovered.
  - **Height:** tabs are 80 px, and 88 px from 1280 px. Padding is equal for selected and unselected tabs, so selecting causes no height jump.
- **Below the list:** "Request a quote" and "All corporate events" are removed. A single editorial link, "View all corporate events →", replaces them.
- **Overlay:** the photo overlay holds the event name and "View gift ideas" on the left and the orange `hk-btn--accent` "Request a quote" on the right. Below 480 px the button goes full width under the text.
- **Photo height:** the photo now grows step by step:
  - 1:1 on phones and 3:2 from 640 px (was 16:10)
  - from 1024 px, `clamp(30rem, 14rem + 24vw, 46rem)`, always at least the height of the list column
  - measured heights: 459 px at 768, 569 at 1024, 573 at 1440, 685 at 1920 and 736 at 2560
- **Checks:** no overflow at 320, 390, 768, 1024, 1280, 1440, 1920 or 2560 px; no console errors. |
| 0.50.0–0.51.0 | 24 Nov 2026 | D-89 and D-90 (client feedback).
- **How it works:**
  - **Removed:** the progress line and the "Pause steps" button. `home.js` now treats the pause button as optional.
  - **Auto-advance:** steps still advance on their own. They pause on hover and keyboard focus, and do not run with reduced motion.
  - **Photo:** 16:10 (16:9 from 1536 px), down from 5:4. It is 385 px tall at 1440 px, about 545 px before.
  - **Accessibility:** WCAG 2.2.2 asks for a way to pause content that changes automatically. Hover and focus pausing remain, but a visible pause control is gone, so flag this if strict conformance is needed.
- **Gifts by recipient:**
  - **Section head removed:** the eyebrow, title and description are gone. The section uses `aria-label="Gifts by recipient"`, and the two banner titles become its `h2`s.
  - **Banner size:** banners are about half the previous height: 249 px at 1440–2560 px (was 480) and 226 px at 1024.
  - **Layout:** text column 5fr, photo 3fr. Title 24 px. Body 15 px. Checklist 14 px, on one line per item.
  - **Button:** "Explore gifts" uses the default 44 px size and sits beside the checklist, bottom-aligned, so both banners' buttons line up. A container query on the card switches this on at 640 px card width. Narrower cards stack the button below, so at 1280 px the banners are 309 px.
  - **Phones:** the photo is 2:1, on top.
- **Newsletter polish (D-90; copy unchanged):**
  - **Intro:** a mail icon chip.
  - **Background:** two very soft radial brand glows (orange bottom-left, indigo top-right).
  - **Spacing:** 48 px card padding from 1024 px, and 20 px between field rows.
  - **Labels:** 13/500.
  - **Consent row:** a hairline divider above it, with the consent text in indigo-100.
  - **Subscribe button:** at least 208 px wide (full width on phones).
- **Checks:** no overflow at 320, 768, 1024, 1440, 1920 or 2560 px; no console errors. |
| 0.52.0–0.53.0 | 24 Nov 2026 | D-91 and D-92 (client feedback).
- **Reseller benefits:**
  - **Icons:** 32 px (was 22).
  - **Dividers:** the top hairlines on the first row are gone. The left column has a right divider, and the second row a top divider, forming a cross.
  - **Single column (below 400 px):** stacked, with top dividers between items.
- **Bulk card (from 1280 px):** the columns are now 11fr / 8fr (were 7fr / 3fr). At 1440 px the reseller card is 750 px and the bulk card 546 px (were about 963 and 413).
  - **Mascot:** it is 18 rem wide and 48 px taller than the card. It rises 47 px above the bulk card's top edge and bleeds 20 px past its right edge, with the card's overflow visible. Text and buttons reserve space so the mascot never covers them.
  - **Below 1280 px:** the layout is unchanged.
- **Product cards:**
  - **Category line removed:** the category stays in the data and in search.
  - **Price row:** still shows "Price on request". hakplus.com has no public prices: product listings read "AED 0", so no verified figure exists.
- **Two rows per tab:** each tab now has 8 products. The four additions per tab are real catalogue items with hakplus.com names and the existing photos:
  - **Best sellers:** HK0449, HK296, HK0426, HK474
  - **New arrivals:** HK0447, HK467, HK0406, HK0471
  - **Offers:** HK0049, HK183, HK0356, HK466
  - Merchandising selection still needs HAK Plus confirmation.
- **Checks:** prices align in every row of all three tabs; no broken images; no overflow at 320, 768, 1280, 1440, 1920 or 2560 px; no console errors. |
| 0.54.0 | 24 Nov 2026 | D-93 (client feedback).
- **Gifts by recipient:** the banners are 25% taller: 312 px from 640 px wide (was 249), with 32 px padding. The checklist and "Explore gifts" stay pinned to the bottom.
- **Corporate events description:** a description now sits under the heading: "From exhibition giveaways to anniversary keepsakes, choose an event to see the branded merchandise that suits it."
  - **Style:** 16 px, secondary text colour, 36 rem maximum width.
  - **Accessibility:** it is linked to the section with `aria-describedby`.
- **Auto-advancing event tabs:** the tabs advance on their own every 5 s (`data-hk-autotabs`, in `home.js`), but only while the section is at least 40% on screen and the browser tab is visible.
  - **Pausing:** they pause while the pointer is over the section or keyboard focus is inside it, and never run with reduced motion.
  - **Restart:** a user's click restarts the timer.
  - **Accessibility:** WCAG 2.2.2 recommends a visible pause control for auto-changing content. Pause on hover and focus exists, but a visible control does not; flag this for strict conformance.
- **Checks:** auto-advance moved tab 1 to tab 2 after 5 s; no overflow at 390, 768, 1280 or 1440 px; no console errors. |
| 0.55.0 | 24 Nov 2026 | D-94: Gifts by recipient banners are taller, with "Explore gifts" placed below the checklist (client feedback).
- **Layout:** the side-by-side checklist-and-button layout (container query) is removed. "Explore gifts" now sits under the checklist.
- **Height:** banners are 384 px from 640 px wide (was 312).
- **Arrangement:** the heading and description stay at the top. The checklist and button are pinned to the bottom, so both banners' buttons share the same line at 1280, 1440 and 2560 px.
- **Phones:** unchanged.
- **Checks:** no overflow at 390, 1024, 1280 or 2560 px; no console errors. |
| 0.56.0–0.56.1 | 24 Nov 2026 | D-95: Final homepage visual refinement (client brief). Section order unchanged and no new sections.
- **Hero:**
  - **Heading:** "Your brand." / "Made memorable." on two natural lines from 1280 px, using `.hk-hero-line` spans with no `<br>`. The text column may use up to 60% of the banner, and the heading size follows the banner width: `min(display, (60cqi − 5rem) / 8.1)`, giving 41 px at 1280, 46 at 1440 and 51 from 1536.
  - **Buttons:** "Request a quote" and "Explore products" sit side by side from 1280 px.
  - **Imagery:** the text stays clear of the merchandise.
- **Categories:** image padding 10%, so products fill about 80% of the tile.
- **Popular with our clients:**
  - **Cards:** four per tab (the data keeps 8 for search), with the category line restored.
  - **Price on request:** now 14/500 in the secondary colour, quieter than a real price (18–20/600).
  - **Add to quote:** soft indigo (#EEF0FA `--hk-color-bg-brand-soft`), royal-indigo text and icon, no border, 40 px, content width, `--hk-indigo-100` on hover.
  - **Links:** each tab ends with a "View all best sellers / new arrivals / offers" link.
- **Corporate events:**
  - **Number column:** narrowed to 36 px with a 12 px gap.
  - **Descriptions:** shown on the selected event only.
  - **Preview:** a fixed 4:3 ratio from 1024 px, centred against the list, the same height for every event.
  - **Request a quote:** keeps the selected event as context (`data-route="request-a-quote?event=…"` and `data-quote-context`).
- **Gifts by recipient:**
  - **Heading:** the eyebrow and "Gifts that build relationships" are restored; the card titles are back to `h3`.
  - **Banners:** a 320 px minimum height, with content deciding the rest: 374 px at 1440 px. 32 px padding. Gabarito 30/600 titles, 16 px description, 14 px checklist.
  - **Button:** "Explore gifts" sits below the checklist and lines up across both banners.
- **How it works:** the step photos no longer repeat the recipient banners. The four steps now use:
  - Choose products: desk-set assortment (`banners/hero-desk-set`)
  - Share your branding: branded T-shirt mock-up (`printing/screen-printing-tshirt`)
  - Approve artwork and quote: branded power-bank mock-up (`printing/uv-printing-power-bank`)
  - Production and delivery: gift-box packaging (`banners/custom-gift-box`)
  - These are temporary, relevant stand-ins until art-directed step photography is supplied. They do not present any facility.
- **Reseller and bulk cards:**
  - **Reseller card:** wider on desktop (13fr / 7fr), with the text and benefits columns at 4fr / 6fr, so benefit descriptions no longer wrap narrowly.
  - **Mascot:** 30% smaller (288 → 208 px), kept fully inside the bulk card, with no overlap of text, buttons or edges.
- **Newsletter:** solid deep indigo, with no glows and no icon chip. Labels are 14 px white, field borders 40% white, padding 40 px. Validation and consent are unchanged.
- **Footer:** larger logo (56 px), consistent 14/600 Inter column headings, 8 px link rhythm and less bottom padding.
- **Left as they were (photography to be replaced later):**
  - The About band photo needs authentic HAK Plus operations photography (sourcing, printing, quality control, packing, warehouse).
  - The New Year occasion image could vary its merchandise in future.
  - The certification marks still need verified logos.
- **Checks:**
  - At 320, 375, 390, 768, 1024, 1280, 1440, 1536, 1920 and 2560 px: no horizontal overflow and no clipped text (only the screen-reader-only heading registers).
  - The hero is two lines with side-by-side buttons from 1280 px.
  - Product prices align in every row.
  - The events preview is 4:3 from 1024 px.
  - The recipient buttons align, and the mascot is inside the card with no overlap.
  - No console errors. |
| 0.57.0–0.58.1 | 24 Nov 2026 | D-96 and D-97 (client feedback).
- **Mascot overlap restored:** the client preferred it to the D-95 contained mascot. From 1280 px the bulk card is 11fr / 8fr. The mascot is 18 rem wide and 48 px taller than the card, rising about 47 px above it and 20 px past its right edge. It never covers the text or buttons.
- **Reseller benefit descriptions:** evened out to 22–24 characters:
  - "Tiered reseller prices"
  - "Real-time availability"
  - "Show clients the product"
  - "Ships under your brand"
  - This wording is ours, so HAK Plus should confirm it.
  - **One line everywhere:** compact sizes (15 px title, 13 px text, 16 px side padding) apply at 768–1023 and 1280–1439 px, so every description stays on one line from 320 to 2560 px.
- **Certification strip:** now matches the benefits bar under the hero.
  - **Icons:** plain 28 px royal-indigo line icons, with no soft circle.
  - **Text:** Inter 16/600 names and 14 px secondary descriptions, with a 16 px icon gap.
  - **Narrow widths:** text wraps instead of overflowing at 1024 px.
- **Checks:** no overflow at 320, 768, 1024, 1280, 1440 or 2560 px; no console errors. |
| 0.59.0 | 24 Nov 2026 | D-98: dummy prices for design review (client request).
- **What:** `home.js` adds DUMMY AED prices to the homepage product cards when `HK_HOME_CONFIG.demoPrices` is `true` (the current default).
- **Formats covered:**
  - Best sellers and New arrivals: standard prices, plus one "From" price per tab.
  - Offers: discounted prices with the old price struck through.
- **These are not HAK Plus prices.** Before launch, set `demoPrices: false` or replace the `demoPrices` map with verified prices. With the flag off, cards fall back to "Price on request".
- **Checks:** prices and buttons align in all three tabs; no overflow at 320, 768 or 1440 px; no console errors. |
| 0.60.0–0.61.1 | 24 Nov 2026 | D-99 and D-100 (client requests).
- **D-99, product sliders:** "Popular with our clients" is now an auto-sliding row in each tab.
  - **Build:** it reuses `.hk-carousel` (scroll-snap, prev/next).
  - **Cards:** all 8 products per tab, 4 visible from 768 px and 2 on phones.
  - **Auto-advance:** one card every 4.5 s, looping back to the start, but only while the visible tab is on screen.
  - **Pausing:** it pauses on hover or keyboard focus and never runs with reduced motion.
  - **Bottom row:** the "View all …" link sits on the left and the prev/next buttons on the right.
  - **Alignment:** prices stay aligned through subgrid.
  - **Note:** this replaces D-95's "four static cards, no carousel" at the client's request.
- **D-100, recipient banners (approved by the client on 24 Nov 2026):** from 640 px the photo fills the whole banner, positioned right. The solid colour panel is gone.
  - **Text:** the text column is 46% wide (44% below 1280 px), so it sits on the plain left side of each photo without covering the products.
  - **Phones:** unchanged, with the photo on top and text on the tint below.
- **Checks:** auto-advance moved one card in 5 s; no overflow at 390, 1024 or 1440 px; no console errors. |
| 0.62.0 | 24 Nov 2026 | D-101 (client request).
- **Gifts by recipient heading removed:** the "Gifts by recipient" eyebrow and "Gifts that build relationships" are gone again. The section uses `aria-label="Gifts by recipient"`, and the banner titles are its `h2`s.
- **Green checkmarks:** the checklist icons use `--hk-color-success` (#15803D), still Material Symbols weight 200, with at least 4.5:1 contrast on both photo backgrounds.
- **Checks:** no overflow at 1440 px. |
| 0.63.0 | 24 Nov 2026 | D-102 (client decision).
- **Icon weight 300 everywhere:** every Material Symbols Rounded icon is now weight 300, fill 0, grade 0 (was 200).
  - **Where:** the global `--ms-wght` in `styles.css`, plus every hard-coded `'wght' 200` in `components.css`.
  - **Header:** this replaces the D-70 header-only exception, since the header now matches the rest.
  - **Font file:** the Google Fonts request already covers 200–300, so nothing else changes.
  - **Showcase and docs:** `design-system.html` and `design-system.md` are updated.
- **Recipient checklist:** a white check on a solid 18 px green circle (`--hk-color-success` #15803D, at least 5:1 for white on green).
- **Checks:** all icons on the page compute to weight 300; no overflow at 390 or 1440 px; no console errors. |
| 0.64.0 | 24 Nov 2026 | D-103 (client request). Homepage product cards now show the image, name, a plain price and "Add to cart", nothing else.
- **Category line:** removed. Categories stay in the data and search.
- **Price:** a single plain price, e.g. "AED 32" or "AED 9.50". There is no "From" prefix and no struck-through price; `priceFrom` and `priceWas` are ignored on these cards. A product without a price still shows "Price on request".
- **Button:** "Add to quote" is replaced by "Add to cart" with the `add_shopping_cart` icon, in the same soft indigo style.
  - **Behaviour:** it toggles to "Added to cart" with a check icon. It updates the header cart count and its accessible label, and shows a toast.
  - **Prototype only:** nothing is stored.
- **Checks:** prices render as plain amounts, and the cart count goes 0 → 1 → 0; no overflow at 1440 px; no console errors. |
| 0.65.0 | 24 Nov 2026 | D-104 (client request).
- **Removed:** the "View all best sellers / new arrivals / offers" link and the prev/next arrow row under the product slider.
- **Still in place:** the slider keeps auto-advancing every 4.5 s and still pauses on hover and focus. Mouse, touch and trackpad users can still swipe or scroll it.
- **Accessibility:** keyboard users no longer have visible slide controls. The site-wide "View all products" link in Shop by category remains.
- **Checks:** auto-advance moved one card in about 5 s; no overflow; no console errors. |
| 0.66.0 | 24 Nov 2026 | D-105 (client request).
- **Panel colour:** the How it works panel is now light blue (`--hk-color-bg-brand-soft` #EEF0FA, the approved soft indigo) instead of soft orange #FFF3ED. This replaces the D-85 colour.
- **Details:** the step connector and inactive number rings use `--hk-indigo-200`. The active step number stays brand orange.
- **Contrast on #EEF0FA:** step titles and descriptions 6.3:1; orange eyebrow 4.9:1.
- **Checks:** no overflow at 1440 px. |
| 0.67.0–0.67.1 | 24 Nov 2026 | D-106: one arrow rule (client feedback on inconsistent arrows).
- **Text links:** they end in `arrow_forward` (`icon-dir`, so it flips in RTL), 18 px, in the link colour (royal indigo) with a 4 px gap. This covers hero tile links, "View all products", "View all corporate events", "View gift ideas" and blog "Read more". "Read more" was a diagonal orange `north_east` with dark text and is now indigo, like the others.
- **List-row affordances:** event tabs and printing method tiles use the same 18 px arrow. Method tile arrows are now indigo (were black).
- **Buttons:** no arrows. The arrow is removed from "Explore gifts" to match "Request a quote", "Request a callback", "Add to cart" and "Subscribe".
- **Unchanged:** carousel chevrons and the "View all" category tile arrow are controls, not link affordances.
- **Checks:** every arrow on the page computes to 18 px; no button carries an arrow; the hero accent-tile link is indigo at 9.5:1; no console errors. |
| 0.68.0–0.68.1 | 24 Nov 2026 | D-107: How it works uses the client's four step illustrations. This replaces the D-95 stand-in photos.
- **Assets:** `assets/images/process/step-1…4.webp`, converted from the supplied transparent PNGs and trimmed to the artwork (3% margin) so the four steps appear at a similar scale. Each is 52–115 KB.
- **Display:** shown whole (`object-fit: contain`) with no frame background or rounding, so the illustrations sit directly on the light blue panel.
- **Transition:** the outgoing image fades out (200 ms) before the next fades in (360 ms after a 180 ms delay), so transparent images never overlap. No animation with reduced motion.
- **Checks:** all four load; no overflow at 390 or 1440 px; no console errors. |
| 0.68.2–0.68.10 | 25 Nov 2026 | Client requests in review (no D-number unless noted).
- **Footer:** no top border; tighter link rhythm (32 px pitch on desktop, touch height kept on phones); column headings Inter bold on `--hk-text-body-lg` (16–18 px). The client kept this size over the later 14–15 px brief.
- **Product cards:** name and price centred; price 16 px (17 from 1280). Quick view, wishlist and compare sit top right on the image; a full-width primary "Add to cart" button sits at the bottom of the image. Both appear on hover or keyboard focus and are always visible on touch screens. The client kept this over the later brief's left-aligned "Add to quote" card.
- **Product tabs:** light underline tabs (`.hk-tabs__list--line`) replace the segmented control. The client kept these too.
- **Catalogue data:** New arrivals uses eight products from hakplus.com/new-products-corporate-gifts (HK538, HK540, HK530, HK542, HK539, HK533, HK536, HK0514), with their photos. Prices are still dummy.
- **Categories:** T-shirts (no such category on hakplus.com) became Laptop sleeves; the "View all" tile became Electronic accessories.
- **Links:** standalone links change colour on hover instead of underlining.
- **Printing:** "Explore our printing techniques" H3 subsection heading (`.hk-subhead`) with "View all methods".
- **Eyebrows:** 8 px eyebrow-to-title gap everywhere. |
| 0.69.0–0.69.1 | 25 Nov 2026 | Final harmonisation pass (cumulative brief). Root causes fixed in the source rules rather than with new overrides.
- **D-108 (supersedes D-101, and D-102 for icons):** Material Symbols at weight 200 site-wide (`--ms-wght` in styles.css and every explicit override). Recipient checklist: plain royal-indigo 18 px check, no green circle; 8 px gaps; Inter 14 px.
- **D-109 (supersedes D-105):** the How it works panel is soft peach `--hk-color-bg-accent-soft` #FFF3ED again, with the neutral connectors from D-85.
- **D-110 (type and links):** `.hk-h2`, `.hk-h3` and the promotional titles are Gabarito 600, not 700. `--hk-leading-h2` 1.12 → 1.2. `--hk-text-h3` on phones 22 → 24 px. Eyebrows share one style: Inter 13 px (14 from 768), 600, royal indigo on light and `--hk-orange-300` on dark; the employee banner's warm brown and the orange eyebrows on light surfaces are gone. Standalone text links are Inter 14/500 (were 14–16/600).
- **D-111:** the bulk-order mascot is about a third smaller at every breakpoint (18 rem → 12 rem from 1280; 13 rem → 8.5 rem at 1024–1279; smaller steps below), so the heading and copy get more width.
- **D-112:** carousel previous and next share one variant (filled indigo when available, muted outline when disabled). The "View all" button under the product tabs follows the selected tab ("View all best sellers / new arrivals / offers") and has no arrow, per D-106.
- **Showcase:** design-system.html shows the live shop card markup and a new "Shared refinements (v0.69.0)" section.
- **Outstanding:** see the v0.69 audit notes in homepage-review.md. |
| 0.70.0 | 25 Nov 2026 | D-113 (client request).
- **Icons:** Material Symbols back to weight 300 site-wide (`--ms-wght` and every explicit override). The client found weight 200 too thin. This supersedes the icon part of D-108; fill 0 and grade 0 are unchanged.
- **Eyebrows:** informational labels must not look like links. They are now Inter 500 (was 600) in muted slate `--hk-color-text-muted` #667085 on light surfaces, instead of royal indigo. On the warm recipient banners #667085 is only 4.3:1, so those use `--hk-color-text-secondary` (AA). Light orange `--hk-orange-300` on dark indigo stays. Royal indigo is reserved for links, actions and selected states.
- **Corporate events:** a "Corporate events" eyebrow is added above "Branded merchandise for every event", and the heading-to-description gap goes from 24 px to 12 px.
- **Eyebrow list (final):** Festivals and occasions, Corporate events, Employee gifting, Client and partner gifting, Printing and personalisation, For resellers, For businesses, About HAK Plus. |
| 0.71.0–0.71.1 | 25 Nov 2026 | D-114: consistency pass from the final audit brief. The client again kept centred product cards with the hover "Add to cart", underline tabs, weight 300 icons and 16–18 px bold footer headings over the brief.
- **Eyebrows:** added Product collections, Featured products, Gifts by recipient and Blogs and insights; now 12 in total, all Inter 14/500 (13 on phones) with an 8 px gap.
- **Gifts by recipient:** restored the parent heading "Gifts that build relationships" (H2). The two banner titles are now H3.
- **Section heading actions:** links, tabs and carousel controls line up with the bottom of the H2 (measured 0 px offset), and content starts 24 px below.
- **Header search:** neutral `--hk-color-border-strong` border by default; indigo only on focus.
- **Benefits:** icons 28 → 24 px; titles 16 → 15 px.
- **Supporting descriptions:** occasion and printing-method descriptions go from 13 to 14 px. Metadata stays at 13 px.
- **How it works:** step titles 18 → 16 px; panel padding from 1280 px is 40/48 px (was 48/64).
- **Bulk order:** the actions follow the copy (28 px gap, was 157 px) as content-width buttons; top padding is 40 px to match the reseller card.
- **About:** the overlay is 34 rem wide with 40 px padding from 1024 px (was 30 rem and 32 px).
- **Checks:** no overflow at 320–2560 px; no clipped headings or buttons; the mascot never overlaps text; no console errors. Tabs, Add to cart, events, process steps, newsletter validation and the carousel all work. |
| 0.72.0–0.72.2 | 25 Nov 2026 | D-115: compact newsletter with floating labels (client request).
- **Component:** new shared `.hk-field--float`. The real `<label for>` follows the input and floats on focus, when filled (`:not(:placeholder-shown)`) or when autofilled (`:autofill`). The general sibling selector (`~`) is used because the validator inserts its error paragraph between the input and the label.
- **Newsletter:** fields are 52 px with a 16 px row gap and a 24 px column gap; the panel has 40 px padding on desktop. The "(optional)" tags are gone; a single "* Required field" note sits under the grid. The divider is removed. Consent and the button share a row from 1280 px and stack below that. "Privacy policy" never wraps, and the consent error has its own line. The panel is 306 px tall at 1440 (was about 375).
- **Phone guidance:** the example number shows as a placeholder only on focus. "UAE and international numbers accepted" is screen-reader text linked by `aria-describedby`. The pattern and its error message are unchanged.
- **Unchanged:** fields, required rules, consent wording, validation, the prototype success message and the orange button. Icons stay at weight 300 (D-113), although the brief says 200.
- **Checks:** label floats when filled and on real focus; Tab order is name → company → email → phone → consent → Privacy policy → Subscribe; empty submit flags email and consent; a valid submit shows the status. No overflow at 320–2560 px. Contrast: border 4.65:1, resting label 10.6:1, placeholder 6.0:1, error 9.9:1. |
| 0.72.3 | 25 Nov 2026 | D-115 fix (client report): the floating label could be caught half-way through its animation, overlapping the caret. It now moves by `top` and `font-size` to a fixed floated position (6–22 px, 13 px) with no positional animation; the typed value starts at 24 px. Autofill selectors are split into their own rules. Verified with a real click, typing and Tab: the label sits clear of the caret and the value. |
| 0.73.0 | 25 Nov 2026 | D-116: outlined floating labels (client request), replacing the in-field stacked label of D-115. Fields are 48 px (`--hk-input-h`) with the value centred at 16 px. Labels rest at 15 px inside; when focused, filled or autofilled they sit on the top border at 12 px/500. The label background (`--_float-bg`) is the surface colour behind the field, which forms the notch: white on light, deep indigo in the newsletter. The field background is transparent to match. Movement is 200 ms, none with reduced motion, and causes no layout shift. Focus is a single 2 px ring (border plus 1 px shadow): `--hk-color-focus-ring-inverse` orange on dark, indigo on light. This replaces the white border plus offset orange outline. Error: #FFB4A8 border and label on dark. The WebKit autofill tint is neutralised. Checks: real click, typing and Tab show the notched label staying after blur; empty submit flags and focuses the email field; 48 px at 320, 768, 1440 and 2560; no overflow; no console errors. |
| 0.73.1 | 25 Nov 2026 | D-117: "Explore our printing techniques" stays a semantic H3 (a subsection of Printing and personalisation) but now uses the shared H2 visual token through the new `.hk-subhead--section` modifier: Gabarito 600, `--hk-text-h2` (26/30/34/36 px), line height 1.2. "View all methods" aligns to the bottom of the heading row, and the cards start 24 px below at every width (was 20 px on phones). No eyebrow or description. |
| 0.73.2 | 25 Nov 2026 | D-118: keep the overlapping bulk-order mascot (client request). It already overlapped from 1280 px (12 rem, 19 px past the right edge); the same treatment now applies at 768–1279 px (10 rem, 11 px past the right edge, sitting on the bottom edge) instead of being clipped inside the card. Phones (<768) keep it inside the card so it never runs past the screen edge. Checked at 320, 375, 768, 1024, 1279, 1440 and 2560: no text overlap and no page overflow. |
| 0.73.3 | 25 Nov 2026 | D-119 (client: "earlier it was better"). Recipient checklist is back to white checks on solid green 18 px circles (reverses D-108). Bulk-order mascot is back to the earlier larger sizes (reverses D-111): 18 rem from 1280 px, overlapping the right edge by 19 px; 13 rem at 768–1279 px, overlapping by 11 px; 7.5–12.5 rem on phones, inside the card. Bulk-order buttons are stacked again at the bottom of the card. From 1280 px, where the cards sit side by side, their bottom margin is `--hk-touch-target − --hk-btn-h-lg`, so "Request a quote" starts level with "Become a reseller" (measured within 1 px, the card border, at 1280, 1440 and 2560). No text overlap or page overflow at 320–2560. |
| 0.73.4 | 25 Nov 2026 | D-120: new client-supplied mascot artwork (same character: gift box in a HAK+ blazer, thumbs up) replaces the D-77 asset. Source: transparent 1122×1402 PNG. Processing: stray background-removal specks and halo pixels more than 3 px from the character were removed; the near-opaque body (alpha 250–254) was made fully opaque; the image was trimmed to the artwork and saved as `assets/images/mascots/hak-mascot-v2.webp` (640×1000, 87 KB, was 97 KB). The old `hak-mascot.webp` was removed and the aspect ratio updated to 640/1000. Sizes and the overlap from D-119 are unchanged: 288 px wide on desktop (19 px past the right edge), 208 px on tablet, 120 px on phones. No text overlap or page overflow at 320–2560; no console errors. |
| 0.73.5 | 25 Nov 2026 | D-121 (client report): "Popular with our clients" had 48 px between its heading and the cards, against 24 px elsewhere, because `.hk-tabpanel` adds 24 px of top padding on top of the heading gap. A shared rule, `.hk-section-head ~ .hk-tabpanel { padding-block-start: 0 }`, removes it when the tabs sit in a section heading. Measured heading-to-first-image is now 24 px in Shop by category, Popular (every tab), Festivals, Gifts by recipient and Blogs, at 375, 1024 and 1440 px. |
| 0.74.0–0.74.2 | 25 Nov 2026 | D-122 and D-123 (client requests). **D-122 Printing:** 32 px from the "Your brand, brought to life" heading to both the steps and the image (was 90 px: heading margin plus row gap plus vertical centring). From 1024 px both columns start at the top. **D-123 Certifications:** the separate certification strip under About is removed. The certificates now sit inside the About card under a "Certified and accredited" label as logos only in one row: 56 px each, 48 px on phones under 380 px, no names or descriptions. Each logo has descriptive alt text, for example "ISO 9001:2015: Quality management". The logos are placeholder seals (`assets/images/certifications/placeholder-*.svg`), deliberately generic rather than copies of the official ISO or Dubai Chamber marks, until the genuine marks and permission to use them are supplied. The card keeps its 34 rem width. Checked at 320, 375, 1024, 1440 and 2560 px: one row, inside the card, no overflow, no console errors. |
| 0.74.3 | 25 Nov 2026 | D-124 (client brief): About card order is eyebrow → heading → description → "More about us" → divider → "Certified and accredited" → marks. The button follows the copy (24 px below) and gains an `arrow_forward` icon. The brief asked for this explicitly; it is a deliberate exception to the D-106 no-arrows-on-buttons rule for this discovery action. The certifications are a subordinate footer: divider with 24 px above and below, the label in secondary text at weight 500, 16 px to the marks, and four 60 px marks (52 px under 380 px) spread evenly and flush with the content edges. Card padding is 40 px from 1024 (32 tablet, 24 phone), and the shadow is reduced to `--hk-shadow-1`. Measured at 320, 375, 768, 1024, 1440 and 2560: heading→description 16, description→button 24, button→divider 24, divider→label 24, label→marks 16, one row, no overflow, no console errors. **Not done:** genuine certification artwork. The marks remain placeholders until the verified marks and permission to use them are supplied. Icons stay at weight 300 (client choice, D-113). |
| 0.74.4 | 25 Nov 2026 | D-125 (client): the placeholder certification seals use light neutral greys only, with no indigo or orange. Fill #F5F6FA, rings and accent bar #D0D5DD, small text #98A2B3, number #667085 (all existing neutral tokens), so they read as a subtle credibility footer. Image paths carry `?v=2` so cached copies refresh. The alt text on each image carries the information. |
| 0.74.6 | 25 Nov 2026 | D-127 (client): the placeholder certification seals use dark neutral greys (supersedes D-125 light greys). Outer ring `--hk-neutral-600` #4F5869, dashed inner ring `--hk-neutral-400` #858E9E, number `--hk-neutral-800` #252A36, small text and accent bar `--hk-neutral-500` #667085, on a `--hk-neutral-50` fill. Still no indigo or orange. Image paths are now `?v=3`. |
| 0.75.0 | 1 Dec 2026 | D-128: client comments, round 1 (after the 30 Nov review).
- **(1) Hexagon categories:** "Shop by category" tiles are pointy-top hexagons (0.866:1) on warm ivory, using the brand hexagon element from BRD Document 12 §4.5.
  - **Build:** the hexagon is a clipped `::before`, so the product photo stays unclipped. A second, slightly larger hexagon behind it is the keyboard focus ring.
  - **Unchanged:** the hover warm-up, the centred labels and the indigo "View all" tile style.
- **(2) Two more category rows:** 36 categories, giving 4 rows of 9 from 1280 px and 6 rows of 6 at 1024–1279.
  - **New categories:** 18 real subcategories from hakplus.com: Wireless chargers, Mobile holders, USB cables, Mouse pads, Travel adapters, Metal pens, Pencils, Pen boxes, Kids, Jute, Canvas, Non-woven, Paper and Cooler bags, Travel pouches, Reel badges, Wristbands, Stress balls.
  - **Photos:** one catalogue photo each from the client's site, trimmed to the product and saved in `assets/images/categories/`.
  - **Smaller screens:** complete rows only. 30 categories at 768–1023, 12 on phones (10 below 360 px). "View all products" leads to the rest.
- **(3) Hero:** the bento (hero plus two tiles) is replaced by **single large banners that cross-fade** (`.hk-hero-slider`).
  - **Slides:** "Your brand. Made memorable." (the page `h1`), "Premium corporate gifts" and "New arrivals", reusing the approved banner photography. Each has two calls to action.
  - **Behaviour:** auto-advance every 6 s while on screen; pauses on hover and keyboard focus; no auto-advance with reduced motion. Prev/next buttons and dots sit below the banner. Inactive slides are `aria-hidden` and `inert`.
  - **Phones:** the photo goes on top (16:9) and the text below.
- **(4) Main menu:** Home, About us, **Products** (opens the existing mega menu, replacing the "All categories" button), Catalogue, Request a Quote, Contact us. "Request a callback" stays at the right.
  - **Mobile menu:** the same six items.
  - **Removed:** On demand, Occasions, Best sellers, Printing and Reseller tools are no longer in the menu.
- **Checks:**
  - No overflow at 320, 390, 768, 1024, 1280, 1920 or 2560 px; no hero text overflow; no broken images; no console errors.
  - The keyboard focus ring follows the hexagon.
  - The mega menu opens from "Products". |
| 0.76.0 | 1 Dec 2026 | D-129: client comments, round 2.
- **Section order (client sequence):** hero → benefits → **Shop by category → Printing methods → Festivals and occasions → Corporate events → Gifts → Featured products** → How it works ("Your brand, brought to life") → **Catalogue** → Reseller and bulk order → About → Blogs → Newsletter. All section gaps are still 64 px.
- **Printing methods:** a new compact row of six circles (`.hk-method-circles`) straight after the categories: Laser engraving, Embroidery, Screen printing, Pad printing, UV printing, Heat transfer.
  - **Layout:** 3 per row on phones, 6 from 768 px. Hover zooms the photo; the keyboard focus ring sits on the circle.
  - **Duplicate removed:** the older method tile grid inside How it works is gone.
  - **Differences from the client sample:** the sample uses illustrated icons and partly different methods (Digital printing, Doming, Sublimation). We used our approved macro photos and our six methods until HAK sends the icon artwork and confirms the method list.
- **Gifts by level:** `.hk-gift-levels` replaces the two recipient banners (D-100).
  - **Cards:** Elite, Premium and Executive gifts, and Promotional giveaways, as in the client's Figma. Each has a 4:3 photo, title, one line of text and a whole-card link to `gifting/<level>`.
  - **Columns:** 4 from 1024 px, 2 from 640 px, 1 on phones.
  - **Heading:** eyebrow "Gifts by level", heading "Employee and partner gifts", plus a "View all gifts" link.
  - **Photos:** existing project images (custom gift box, premium organiser, executive notebook, desk pen set).
- **Featured products:** the three tabs are replaced by **one auto-scrolling row** of 12 cards, interleaving best sellers, new arrivals and offers. Each card is **tagged**: "Best seller" (indigo), "New arrival" (green), "Offer" (orange).
  - **Scrolling:** auto-advance every 4 s, looping, pausing on hover and focus. "View all products" sits in the heading row.
- **Catalogue section:** a new `.hk-catalogue-band` before "Grow your business with HAK Plus".
  - **Layout:** photo on the left on a soft indigo panel, eyebrow "Catalogue 2025–26", heading "Explore our corporate gifts catalogue", one line of text, and "Download catalogue" plus "Request a quote". It stacks on phones.
- **Checks:**
  - No overflow at 320, 390, 768, 1440 or 2560 px; all images load; no console errors.
  - The featured row moved one card in 4 s.
  - Tags show in the order Best seller / New arrival / Offer. |
| 0.76.1 | 1 Dec 2026 | D-130 (client request): the Catalogue 2025–26 section and the Printing and personalisation ("Your brand, brought to life") section swap places.
- **New order:** … Featured products → **Catalogue** → **Printing and personalisation** → Reseller and bulk order → …
- **Checks:** section gaps stay 64 px; no overflow; no console errors. |
| 0.77.0–0.77.1 | 1 Dec 2026 | D-131 and D-132 (client requests).
- **D-131, offer banners:** a three-column "Current offers" section sits **above Catalogue 2025–26**, reusing the banner-tile style the client referenced (`.hk-showcase__tile--offer`).
  - **Banners:** **Special offers** ("Limited-time prices on selected corporate gifts."), **Clearance sale** ("Selected stationery and accessories, while stock lasts.") and **Back in stock** ("Popular gifts are available again for bulk orders."), each with a link.
  - **Wording:** the three names match real offer pages on hakplus.com. No discounts or prices are stated.
  - **Layout:** the photo sits in the right part so text stays on the plain tint. Photo on top when the tiles are narrow (1024–1279 px and below 480 px). 3 columns from 1024 px, stacked below.
- **D-132, five products:** "Popular with our clients" now shows **5 products at a time from 1280 px** (was 4); 4 at 768–1279 and 2 on phones are unchanged.
- **Checks:** no overflow at 390, 1024, 1280, 1440 or 2560 px; product names don't clip at 1280; no console errors. |
| 0.78.0–0.78.2 | 1 Dec 2026 | D-133: client requests from the BRD feedback list (B5, C2, C3, C5, C7).
- **WhatsApp chat (B5):** a floating WhatsApp button at the bottom-end corner (`.hk-whatsapp`, 56 px, WhatsApp green) links to `wa.me/971521294390` (the footer number) with a prefilled greeting and opens in a new tab. The back-to-top button moves above it.
- **English/Arabic switch (C5):** "العربية" in the top bar and the mobile menu. It flips the page to right-to-left (`dir="rtl"`), remembers the choice and shows "English" to switch back.
  - **Copy not translated yet:** a toast says the translation is in progress. The page `lang` stays `en` until real Arabic copy exists.
  - **Photos:** hero and offer banner photos are mirrored in RTL so products stay clear of the text.
- **Book an online meeting (C2):** a button in the main nav (beside "Request a callback"), the mobile menu and the footer.
  - **Dialog (`#meeting-dialog`):** full name, email, mobile, purpose (5 options), preferred date (no past dates) and preferred time (UAE, 9:00 AM–5:30 PM in 30-minute slots). All required, with inline validation. It submits as a prototype message.
- **Footer columns (C3):**
  - **Marketing Materials:** HAK catalogue, White-labelled catalogue, White-label flyers, Image bank, Product videos.
  - **Our Company:** About, Certifications, Sustainability, Blogs, Media, Careers.
  - **Our Services:** Printing techniques, Request a quote, Special offers, Clearance sale, New arrivals, Shop online, Reseller portal sign-in, Register as a reseller.
  - **Customer Support & Contact:** the contact details, plus Book an online meeting, Request a callback, How the website works, Delivery information, Returns policy.
  - **Legal row:** adds a **Cookie policy** link.
  - **Removed:** the product-category links (Drinkware…Other accessories) now live in the Products menu.
- **Stock-based card action (C7):** in-stock products show **Add to cart**. Sourced, quote-only products show an orange **Request a quote** button (matching every other quote action) and "Price on request", per BRD §4.3.
  - **Demo data:** sourced SKUs are flagged in `home.js` (`demoSourced`: HK494, HK0422, HK0047, HK0447) until the system supplies stock types.
- **Checks:** no overflow at 390, 1024 or 1440 px; the 1024 px nav stays on one line; the meeting form flags all six required fields when empty; the RTL toggle works both ways; no console errors. |
| 0.78.3–0.78.4 | 1 Dec 2026 | D-134 (client request): **My account** and **Track your order** links added.
- **Top bar:** next to the language switch, with person and local_shipping icons.
- **Mobile menu:** under the account links.
- **Footer:** at the top of the Customer Support & Contact links.
- **Top-bar fit:** the "Download catalogue 2025–26" link duplicates the main-menu "Catalogue" item, so it is hidden below 1280 px. This keeps the announcement ticker readable (about 290 px wide at 1024).
- **Checks:** the top bar stays one line (44 px) at 1024 and 1440 px; no console errors. |
| 0.78.5–0.78.7 | 1 Dec 2026 | D-135 (client feedback): offer banners no longer look like two columns (text box plus image box). Each banner now reads as one photo, like the original hero tiles.
- **Layout:** the photo fills the right part of the banner from 44% in (45% at 640–1279 px). Its left edge fades from the tile colour to clear over 40%, so there is no visible split. The text sits on the plain colour on the left, at 50% width (45% at 640–1279 px).
- **Tile colours:** matched to each photo's backdrop: Special offers #F7E8E4, Back in stock #EFF2FC, Clearance sale #EEF1F6.
- **Columns:** three only from 1280 px; stacked full width below, where three columns were too narrow.
- **RTL:** photos and fades are mirrored.
- **Checks:** no overflow at 390, 1024, 1440 or 1920 px; product photos stay clear of the text; no console errors. |
| 0.79.0 | 1 Dec 2026 | D-136: header refresh to the client's reference. The separator line between the header bar and the nav row is kept.
- **Top bar:**
  - **Announcement:** one announcement at a time, with no arrows. It rotates every 6 s and pauses on hover and focus. Its link is orange (`--hk-orange-300`).
  - **Links:** Track order | Catalogue 2025–26 | Resellers, with thin separators, then an outlined pill language switch (globe icon plus "العربية").
  - **Replaced:** "My account" (already the Account icon in the header) and "Reseller login" plus "Register as a reseller" are replaced by the single "Resellers" link. Both remain in the mobile menu and the footer.
- **Search:** a soft grey pill with no border, a darker outline on hover, and a white fill with the indigo ring on focus.
- **Nav row:**
  - **Products:** shown without the chevron; it still opens the mega menu with `aria-expanded`.
  - **Right side:** a filled indigo **Book an online meeting** pill (video_call icon) and an outlined **Request a callback** pill, 12 px apart.
- **Checks:** the top bar and nav row each stay on one line at 1024 and 1440 px; no overflow at 390 px; no console errors. |
| 0.80.0–0.80.1 | 1 Dec 2026 | D-137: hero and trust strip to the client reference.
- **Hero:** full width, edge to edge, directly under the header, on deep navy `--hk-color-bg-brand-deep`.
  - **Layout:** the text sits on the left half, aligned to the page container. The photo fills the right half to the viewport edge (`.hk-hero2`).
  - **Text:** an uppercase orange eyebrow, then a large Gabarito 700 headline (44–84 px) whose second line is brand orange. Then one line of text and two pill buttons (orange "Request a quote" or "View collection", plus a white secondary).
  - **Slides:** Corporate gifting ("Your brand. / Made memorable.", the page `h1`); Premium collection ("Premium corporate / gifts."); Catalogue 2025–26 ("The new catalogue / is here.").
  - **Controls:** a "01 / 03" counter on a dark pill, an outlined previous arrow and an orange next arrow, bottom right. The dots are removed.
  - **Behaviour:** auto-advance every 6 s, pausing on hover and focus, with no motion when reduced motion is set.
  - **Below 1024 px:** the photo goes on top (16:9), with the text and controls below on navy.
- **Trust strip:** now a white rounded card with the large shadow, overlapping the hero's lower edge by 56 px (40 px below 1024).
  - **Icons:** orange on soft-orange 48 px rounded squares (`--hk-color-bg-accent-soft`). Titles are in Gabarito 600.
  - **Columns:** 4 from 1280 px, 2×2 at 640–1279 px, stacked on phones.
- **Checks:** no overflow at 320, 390, 1024, 1280, 1440, 1920 or 2560 px; the counter updates (01 → 03); the hero text never meets the photo; no console errors. |
| 0.81.0 | 1 Dec 2026 | D-138: compact header (client request). Desktop only, from 1024 px; the separator above the nav row is kept.
- **Height:** the main bar is 64 px (was 72–76), the search pill 44 px, and the header tools 44 px. The nav row is 48 px (was 60), so the whole header is 114 px under the top bar.
- **Underline:** the nav links fill the row height, and the 3 px orange hover/active underline (top corners rounded) sits on the row's bottom edge, touching the header border.
- **Pill buttons:** 36 px (`--hk-btn-h-sm`).
- **Styling:** tokens only (spacing, button height, brand accent); no new colours or sizes outside the scale.
- **Checks:** at 1024 and 1440 px the underline gap is 0 px and each row stays on one line; no overflow; no console errors. |
| 0.81.1 | 1 Dec 2026 | D-139 (client request): the main header bar is a little taller.
- **Sizes:** the bar is 72 px (the `--hk-header-h` token, was 64) and the search pill 48 px (was 44). The 48 px nav row and the bottom-edge underline are unchanged.
- **Checks:** 1440 px; no overflow. |
| 0.82.0 | 1 Dec 2026 | D-140: "Shop by category" UI to the client reference. All styling uses tokens.
- **Heading:** the eyebrow and h2 gain a subtitle: "36 product collections, every one ready for your logo." "View all products" stays on the right.
- **Filter chips:** All, Gift sets, Tech, Drinkware, Office, Bags, Events.
  - **Style:** outlined 36 px pills, royal-indigo fill when selected (`.hk-filter-chip`, `aria-pressed`, `aria-controls="cat-grid"`).
  - **Phones:** the chips scroll sideways.
  - **Screen readers:** a hidden status line announces the result (for example "4 Gift sets categories highlighted").
- **Tile groups:** each tile has `data-groups`.
  - **Gift sets:** ready and custom gift sets, Eco-friendly products, Kids.
  - **Tech:** speakers, power banks, electronic accessories, wireless chargers, mobile holders, USB cables, mouse pads, travel adapters.
  - **Drinkware:** bottles, tumblers, mugs.
  - **Office:** pens, notebooks, organisers, metal pens, pencils, pen boxes, mouse pads.
  - **Bags:** all bag types and travel pouches.
  - **Events:** caps, keychains, lanyards, reel badges, wristbands, stress balls.
  - These groupings are a proposal; HAK Plus should confirm them.
- **Hexagons:** cool neutral fill (`--hk-neutral-50`) with a soft indigo outline (`--hk-indigo-100`, 3 px). Hover darkens the outline (`--hk-indigo-300`) and the fill; keyboard focus uses the focus-ring colour.
- **Filtered state:** matching tiles get a 4 px brand-orange hexagon outline (`--hk-color-action-accent`); the others fade to 35% opacity. Below 1024 px the non-matches are hidden instead, so every match shows despite the shorter phone list.
- **Checks:** Gift sets highlights 4 tiles at 1440 px; Tech shows 8 tiles at 390 px, and All restores 12; no overflow; no console errors. |
| 0.83.0–0.83.1 | 1 Dec 2026 | D-141: section UI refresh to the client references. Tokens only.
- **Shared heading:** an uppercase orange eyebrow (12 px, 0.12em tracking, `--hk-color-text-accent`) and navy section headings (`--hk-indigo-700`). The split head (`.hk-split-head--v2`) puts the description and the "View all …" link on the right. Used by Printing methods, Festivals, Events, Gifts, Featured and Blog.
- **Printing methods:** six cards (`.hk-method-card2`): a 4:3 photo inside a soft-grey card, a Gabarito title, and a "best for" line taken from the reference copy. 2, 3 or 6 columns.
- **Festivals:** the arrows sit under the description on the right. Cards have rounder photos, Gabarito titles, a full-stop description and an orange "Shop gifts →".
- **Corporate events:** the main image card stays on the **right** (client instruction) and the list is on the left.
  - **List:** event cards with a thumbnail, an orange number, the title and an arrow; the selected card is filled navy.
  - **Image card:** a "01 / 05" pill and a navy overlay card with the title, description, an orange pill "Request a quote" and "View gift ideas".
- **Gifts by need (6):** an expanding gallery of Elite gifts, Premium gifts, Executive gifts, Welcome kits, Eco-friendly gifts and Promotional giveaways.
  - **Panels:** the open panel shows the photo, a label box and a navy call to action ("For VIPs and board members / Shop elite →"). The closed panels are tinted strips with vertical labels.
  - **Interaction:** click or keyboard opens a panel (`aria-expanded`); with a mouse, hovering opens it too. On phones the panels stack vertically.
  - **Photos:** existing assets.
- **Product cards (`.hk-shop-card--v5`):** bordered white card, left-aligned.
  - **Content:** a navy badge pill (Best seller / New arrival / Sale), the name, the price with a stock status ("In stock" green, "Sourced" grey), and a full-width pill action: orange "Add to cart", or outlined navy "Request a quote" for sourced items.
  - **Unchanged:** the hover quick actions.
- **Catalogue:** a **full-width** navy band.
  - **Text and buttons:** an orange "Download catalogue" pill and an outlined light "Request a quote".
  - **Illustration:** a CSS illustration of two tilted catalogue covers (navy back, orange front with "HAK+ 2025–26"), with no photo.
- **Blog:** one featured article (large 16:10 photo, large title) and two listed articles on the right (square thumbnails, hairline dividers), each with the date and author, a description and an orange "Read more →".
- **Link colour:** "Shop gifts", "Read more" and similar card links use the client reference's orange (`--hk-color-text-accent`, which passes AA). This updates D-106 for card links.
- **Checks:** no overflow at 320, 390, 1024, 1440 or 2560 px; tag balance verified; no console errors. |
| 0.84.0 | 1 Dec 2026 | D-142 (client request): section eyebrows and section descriptions removed.
- **Eyebrows removed (10):** Product collections, Branding options, Festivals and occasions, Corporate events, Gifts by need, Featured products, Offers, Catalogue 2025–26, Printing and personalisation, Blogs and insights.
- **Descriptions removed (8):** the categories subtitle, the split-head descriptions (printing methods, festivals, events, gifts, featured, blog) and the How it works intro. `aria-describedby="events-desc"` is dropped with its text.
- **Layout:** each heading now stands alone on the left, with its "View all …" link (or the festival arrows) right-aligned on the same line from 1024 px.
- **Kept:** the labels inside cards ("For resellers", "For businesses", "About HAK Plus") and the catalogue band's body text, since they are content rather than section headings.
- **Checks:** no overflow at 390 or 1440 px; no console errors. |
| 0.85.0 | 1 Dec 2026 | D-143: brand-guideline compliance pass (client approved "do both").
- **Token gaps fixed:**
  - **New tokens:** `--hk-tint-blush`, `--hk-tint-mist`, `--hk-tint-periwinkle` and `--hk-tint-clay` (photo-matched tints, allowed only behind their matching photos), and `--hk-color-whatsapp` plus its hover (the only third-party brand colour, WhatsApp button only).
  - **Hero photo backdrop:** now uses `--hk-indigo-600`.
  - **Pills:** all 13 hard-coded `999px` radii now use `--hk-radius-full`.
  - **Inline styles:** the offer banners' inline colours now reference the tokens.
- **Rules brought up to date:**
  - **`design-system.md`:** gains "Section 0: current approved rules", which wins over the older sections where they differ. It covers pills, the two full-width navy bands (hero and catalogue), the header, headings without eyebrows or descriptions, product-card actions (orange "Add to cart", outlined navy "Request a quote"), orange card links, the new footer columns, allowed auto-advance and the colour exceptions. The radius, shadow and motion rules are corrected, and the older rule sections are marked historical.
  - **`design-system.html`:** a new "Current rules" group with the rules, pill button examples and swatches of the new tokens. Five contradictory notes (product-card shadow, hero "no autoplay" twice, carousel autoplay, section eyebrows) are corrected.
- **Re-audit at 1440 px:** zero colours outside the brand tokens. Radii are only 4, 6, 8, 12, 16 px, full (pills) or 50% (circles). Fonts are Gabarito and Inter only, and every icon is weight 300. No console errors. |
| 0.86.0 | 1 Dec 2026 | D-144: larger card text, shorter images (client: "title and description feel too small, image too tall, too much space"). Festival photos are square instead of 3:4; printing-method photos are 3:2 instead of 4:3. The gap from photo to title is 12 px. Card titles and descriptions are one step larger in every section. |
| 0.87.0 | 1 Dec 2026 | D-145: "How it works" rebuilt as four step cards to the client reference: a navy number circle with a dashed connector, a 3:2 photo, then the title and text. It replaces the rotating list and large photo. Layout: 1 column on phones, 2 from 640 px, 4 from 1024 px. |
| 0.88.0 | 1 Dec 2026 | D-146: one type scale for every section (client: "typography feels uneven; keep h and p tags and casing consistent"). **Headings:** every section heading is an H2 at `--hk-text-h2`, every card title is an H3 at `--hk-text-h4`, and small item titles (trust card, reseller benefits, event list) are H3 at `--hk-text-h5`, all Gabarito 600. Card titles that were `p` or `span` are now real `h3` elements. **Text:** every card description is a `p` in Inter 400 at `--hk-text-body`, line height 1.6. **Casing:** sentence case throughout, with no uppercase labels. **Gifts by need:** the separate audience box is removed; each panel has one text block with the title, description and "Shop …" link. |
| 0.89.0 | 1 Dec 2026 | D-147: one heading colour. Every heading on a light surface is navy (`--hk-indigo-700`): the trust card, product names, offer titles, "Planning a bulk order?" and About were near-black before. Headings on navy surfaces stay white. Blog list rows split 50/50, so the photo grows from 250 px to 310 px at 1440 px; on phones under 480 px the split is 2:3. |
| 0.89.1 | 1 Dec 2026 | D-147 partly reverted at the client's request: the blog list photo goes back to the original 2:3 split (250 px at 1440 px). The single heading colour stays. |
| 0.90.0 | 1 Dec 2026 | D-148: visual refinement pass with no layout changes (client brief "Complete visual design refinement without layout changes"). Section order, compositions, counts, interactions and imagery are unchanged. **Tokens:** `--hk-text-h2` is 28 px on phones (was 26); `--hk-text-display` is 60 px at 1440; icon weight is 200 everywhere (was 300). **Type:** the hero is capped at 64 px (was 82). Promotional headings use H3 32 px. Banner and subsection headings use H4 24 px. Card titles are Inter 600 at 18/16 px, which replaces the 24 px Gabarito card titles of D-144/D-146 as the brief specifies. Supporting text is 14 px and metadata 13 px. Prices are Inter 600 at 20 px, and "Price on request" is set at body size. **Colour:** links are one royal-indigo style (white on dark); the card links "Shop gifts" and "Read more" are no longer orange. Event numbers and the "01 / 05" counter are neutral. Product badges use one deep-indigo style; green is kept for "In stock" only. **Buttons:** all pills, 48 px standard and 40 px compact. Product "Add to cart" is royal indigo, so orange stays for page-level conversion. **Details:** a softer seam between the hero panel and photo; trust strip icons without tiles and a lighter shadow; a thinner neutral hexagon outline, with a royal-indigo outline for filter matches; 14 px category labels; method titles aligned with their text; footer headings Inter 15/600 with royal-indigo contact icons; logo 44 px tall; navigation 15 px; 40 px between sections on phones. **Showcase:** a "Homepage components (v0.90.0)" section in `design-system.html`, built from the homepage markup. **Checks:** no horizontal overflow at 320, 375, 390, 480, 640, 768, 1024, 1280, 1440, 1920 and 2560 px; no text under 12 px; keyboard focus visible on hexagons, cards, product media, blog images, links, buttons and inputs; no console errors. Before and after captures are in `documentation/screenshots/refinement-v090/`. |
| 0.90.3 | 1 Dec 2026 | D-149: blog list photos are landscape (4:3) instead of square, in a half-width column (310 × 232 px at 1440, was 250 × 250). Phones under 480 px keep a 2:3 split with the same 4:3 shape. |
| 0.91.0 | 1 Dec 2026 | D-150: Corporate events refined to the client brief "Visual refinement without layout changes". The layout, five events, thumbnails, selection behaviour, images, overlay position and links are unchanged. **Rows:** card borders removed, with hairline separators between rows; 72 px rows with 64 × 48 thumbnails (6 px radius); Inter 16/500 dark-ink titles; 12 px muted numbers; arrows replaced by muted chevrons. **Selected state:** the solid navy fill is replaced by the soft indigo surface, a 3 px royal-indigo start bar, a 600-weight title and an indigo chevron. Hover uses a cool neutral fill, and keyboard focus keeps the indigo ring. **Image:** the "01 / 05" counter is removed because it repeated the row number; the image box stays the same size while switching (checked at 320–2560 px). **Overlay:** the navy box is now a compact white card with a Gabarito 24 title, slate 15 px text and a light shadow. **Actions:** "Request a quote" is an orange 44 px button with an 8 px radius (the brief asked for no pill here, so it differs from the site-wide pill rule of D-148); "View gift ideas" is the shared indigo text link. **Heading:** dark ink instead of navy, as the brief asks; the other sections stay navy (D-147). |
| 0.92.0 | 1 Dec 2026 | D-151: product badges are semantic tinted variants instead of one deep-indigo style (replaces the badge rule in D-148). Best seller is indigo-50 / indigo-500; New arrival green-50 / green-800; Sale orange-50 / orange-700; Limited stock amber-50 / amber-800; Out of stock neutral-100 / neutral-600; Exclusive indigo-800 / white. The brief's hex values were mapped to the nearest existing palette tokens, so no new colours were added; `--hk-badge-*` aliases are in `tokens.css`. All pairs pass WCAG AA, between 5.1:1 and 16.8:1, measured on the rendered page. The badges use Inter 12/600, sentence case, the 4 px `--hk-badge-radius`, 4 × 10 px padding and the top-left position, with no border, shadow or icon. The variant comes from `data-badge`, which is set from product data in `home.js`; no badges were added. The homepage currently uses Best seller, New arrival and Sale; the other three are ready for when product data provides them. The showcase shows all six. |
| 0.92.1 | 1 Dec 2026 | D-152: the gradient that softened the hero seam (added in D-148) is removed at the client's request. The hero again has a clean, hard edge between the navy text panel and the photo. |
| 0.92.2 | 1 Dec 2026 | D-153: Gifts by need uses the client's six new category photos (1920 × 810 WebP, 190–330 KB each) in `assets/images/gifts/`: elite, premium, executive, welcome kits, eco-friendly and promotional giveaways, one per panel in the same order. The open panel at 1440 px (about 2.2:1) shows almost the whole photo. The accordion, text and links are unchanged. |
| 0.93.1 | 1 Dec 2026 | D-154: three client changes. **(1) Corporate events:** rows are taller, 88 px instead of 72, with 80 × 60 thumbnails. From 1024 px the photo stretches to the list height (440 px, was 360) and keeps that size while switching events (checked at 320–2560 px). **(2) How it works:** the illustrations use `object-fit: contain`, so each one shows whole; the hover zoom is removed. **(3) Footer:** six unnecessary links are removed. Five duplicate other controls: Request a quote (main menu and CTAs), Request a callback (header button), New arrivals (an anchor back to the homepage product row), My account (header Account icon) and Track your order (top-bar "Track order"). Media has no page and is not in the BRD. The BRD-required links are kept: marketing materials, Sustainability, Blog, Careers, How the website works, Book an online meeting. The support links sit under a divider below the contact details, and the "Book an online meeting" button now uses the footer link style. |
| 0.94.1 | 1 Dec 2026 | D-155: Current offers refined; the three-banner layout is unchanged. One CSS definition replaces the stacked v0.6x overrides. **Text:** a 56% text column, with the photo starting at 44% and one consistent fade into each tile's own tint, so text never sits on the photo. From 1280 px titles stay on one line and start at the same height in every banner. Gabarito 24 navy title, 15 px slate text and an indigo link with no underline; the arrow nudges on hover. **Banner:** 16 px radius, no border, a light shadow and a 3% image zoom on hover (off with reduced motion). **Other widths:** at 1024–1279 px the banners stack full width with a 45% text column. On phones the photo is a 16:7 band on top with the text below, instead of a 170 px text column. **Footer:** the four support links move into the link columns: "Book an online meeting" under Our Services, and "How the website works", "Delivery information" and "Returns policy" under Our Company. The contact column now holds only the contact details. |
| 0.94.2 | 1 Dec 2026 | D-156: the footer "Follow us" heading sits 12 px above the social icons (was 28 px) and has a little more space above it from the tagline. |
| 0.95.0 | 1 Dec 2026 | D-157: Corporate events refined to the client brief. **Rows:** the 01–05 numbers are removed (events are not a sequence). Titles are vertically centred against the 80 × 60 thumbnails, Inter 500 at 16 px (17 px from 1280 px), and 600 when selected. **Overlay:** the white card spans the photo with a 20 px inset on the left, right and bottom (16 px on phones), 20 × 24 px padding, and a height that follows the content. Once the photo is 600 px or wider (about 1280 px viewport) the text sits left and the actions right, stacked; from 760 px of photo width the actions sit side by side; narrower, they move under the description. **Descriptions:** rewritten to name the gifting purpose and merchandise, as the client supplied. For Corporate anniversaries "recognition awards" is replaced by "engraved pens", because there is no awards or trophies collection among the 36 categories. **Checks:** the photo stays 440 px tall while switching at every width from 1024 px, nothing overflows at 320–2560 px, and the card is 148 px tall on desktop. On phones the card covers more of the photo (306 of 384 px at 320 px) because the longer copy wraps. |
| 0.95.1 | 1 Dec 2026 | D-158: two client changes. (1) The Corporate events overlay keeps "Request a quote" and "View gift ideas" in one row below the description at every width, replacing D-157's side-by-side layout on wide screens. (2) Icon weight is back to 300 everywhere (Material Symbols Rounded, fill 0, grade 0), reversing the D-148 change to 200. |
| 0.96.1 | 1 Dec 2026 | D-159: one shared image overlay card (`.hk-overlay-card` with `__title`, `__text` and `__actions`) for Corporate events and Gifts by need. It is solid white with no translucent navy, shadow, blur or gradient, and sits at the bottom of the active image across its full width with a 20 px inset (16 px under 768 px). It has 20 × 24 px padding and a 12 px radius. The title is Gabarito 24/600 in dark ink and the text Inter 15/400 in slate, with 8 px from title to text and 16 px from text to actions. The orange button (44 px, 8 px radius) and the indigo text link with an arrow come from the card, so they match wherever it is used. Gifts by need: the card appears only inside the open panel, and the "Shop …" link is now indigo. Event descriptions are 19–22 words and name only merchandise from existing collections. **Not taken from the brief:** icons stay at weight 300 and actions stay below the text, because the client asked for both just before this brief (D-158). The showcase has an "Image overlay card" demo of both variants. Checked at 320–2560 px with no overflow (v1.3.14 restored the phone chip row's edge-to-edge margins, which the first pass removed and which caused 16 px of overflow at 320 px). |
| 0.97.3 | 1 Dec 2026 | D-160: newsletter "spectrum" variant (`.hk-newsletter--spectrum`), now on the homepage at the client's request for a multi-colour option. It is built only from brand tokens: an indigo-800 to indigo-600 base with orange-500 and orange-400 light fields, periwinkle (indigo-400) and royal indigo, plus a fine SVG grain (off with reduced transparency). No new colours were added. **Contrast (sampled from renders):** white text on the background is 4.5:1 or better and the heading area about 16:1. The orange fields were moved away from the orange Subscribe button, which is 4:1 against its background at 1440 px and 5.9:1 at 390 px (it had dropped to 1.2:1 before the move). Fields are solid indigo-900, so the floating-label notch stays clean when focused or filled. On phones the colour sits at the top and middle and the bottom stays deep indigo. The plain deep-navy panel remains as the default `.hk-newsletter--dark`; the showcase shows both. |
| 0.98.2 | 1 Dec 2026 | D-161: Gifts by need becomes one photographic accordion; layout, six categories, photos, panel sizes, vertical labels and behaviour are unchanged. **Collapsed panels:** each shows its own category photo (`object-fit: cover`, with a per-category `object-position`) instead of a pastel fill, under a bottom-up navy gradient. On phones the gradient runs from the label side instead. **Labels:** plain white Inter 14/600 in sentence case, with no dark chips, centred in the strip and 20 px from the bottom. **Panels:** 1 px light separators, no radius on individual panels, outer 16 px radius only. **Open panel:** the shared white overlay card (D-159), shown only in that panel. **Motion:** 400 ms width transition, labels fade out as their panel opens, the card fades in, and everything is instant with reduced motion. **Keyboard:** Tab reaches each strip, Enter opens it, and focus shows a white and royal-indigo inner ring that stays visible on photos. **Contrast:** sampled across every strip's label area at 1440 px, the 5th percentile of white against the background is 6.0–12.5:1. Checked at 320–2560 px with no overflow (v1.3.14 restored the phone chip row's edge-to-edge margins, which the first pass removed and which caused 16 px of overflow at 320 px). |
| 0.99.0 | 1 Dec 2026 | D-162: two client changes. **(1) Newsletter:** the spectrum gradient is toned down, because the strong orange pools looked bad. Orange is now a faint warm wash (18% and 12% opacity) in the corners over a deep indigo base, with a soft periwinkle glow at the top right and the grain reduced to 12%. **(2) Hero:** slide 1 uses the client's new photo (navy bottle, notebook, pen and mug with a kraft gift box on a navy backdrop), converted from a 2 MB PNG to a 105 KB WebP at `assets/images/banners/hero-navy-gift-set.webp` (1484 × 1060). The crop is unchanged at 60% 50%, and slides 2 and 3 are unchanged. |
| 1.0.3 | 1 Dec 2026 | D-163: targeted refinement of five sections; layouts, counts and interactions are unchanged. **Printing methods:** the grey card background and image padding are removed, so the photo is full card width (3:2, 12 px radius). Titles are Inter 18/600 in dark ink and the "best for" lines 15 px slate, with 12 px and 6 px spacing. **Overlay card:** when the card is 820 px or wider, the text sits left and the actions right. That applies to the open Gifts by need panel from about 1280 px. The Corporate events card is at most 732 px wide, so its actions stay below the text, which also matches the client's earlier "cta should be below text". **Products:** badges are solid: Best seller indigo-500 (10.75:1), New arrival green-800 (7.13:1) and Sale amber-600 (5.02:1), all with white text and a 6 px radius. Names are Inter 16/500 in dark ink and wrap fully, without the two-line limit. Prices are 20/600 and never split (18 px on phones, with stock below the price); "Price on request" is 16/500 and stock 13 px. Buttons are 44 px rectangles with an 8 px radius: Add to cart filled royal indigo, Request a quote outlined. **Catalogue:** both buttons are 48 px with an 8 px radius instead of pills. **Not done, assets needed:** (1) Special offers and Clearance need new roughly 2:1 photos with products in the right half and plain space on the left. A full-bleed crop of the current photos put products behind the text, so it was reverted and the current images stay. (2) There is no genuine catalogue cover or interior artwork in the project, so the placeholder books stay. Their "HAK+ 2025–26" label should be confirmed against the real edition. **Kept from earlier client requests:** icons stay at weight 300 (D-158), not the 200 in this brief. Checked at 320–2560 px with no overflow. Before and after captures are in `documentation/screenshots/refinement-v100/`. |
| 1.1.2 | 1 Dec 2026 | D-164: colour hierarchy and section discovery buttons; no layout or content changes. **Colours (all existing tokens):** deep navy `--hk-indigo-800` (#151943, nearest to the brief's #17183F, 16.8:1 on white) for every heading on a light surface: all section H2s, the bulk order and About headings, offer banner titles and footer column headings. Corporate events now matches the rest, replacing D-150's dark ink. White stays on navy surfaces (hero, catalogue, reseller, newsletter). Dark ink `--hk-color-text-primary` (17.5:1) for card and functional headings: product names and prices, method, festival and step titles, and article titles. Slate `--hk-color-text-secondary` (#4F5869, nearest to #475467, 7.2:1) for body text, footer links and contact details. Muted `--hk-neutral-500` (#667085, 5.0:1) for eyebrows, metadata, "Sourced", copyright, legal links and footer contact icons. Royal indigo is now used only for interactive elements; footer phone and email are slate with an indigo hover. **Soft discovery button `.hk-btn-soft`:** a shared component used for all seven section-level "View all …" links (products ×2, methods, corporate events, gifts, offers, articles). It is 40 px tall with 16 px padding, an 8 px radius, an indigo-50 background and indigo-500 Inter 14/500 text (9.5:1), with an 18 px arrow 8 px from the text and no border or shadow. Hover is indigo-100 with the arrow nudged, active is indigo-200 (5.9:1), and keyboard focus shows a 2 px indigo ring. It sizes to its content, sits level with the heading on desktop and moves under the heading on narrow screens. Card-level links ("Shop gifts", "Read more", "View gift ideas") stay plain text links. Checked at 320–2560 px with no overflow. Icons stay at weight 300 (D-158). The showcase shows the button and the action hierarchy. |
| 1.1.3 | 1 Dec 2026 | D-165: the section-level "View all …" button (`.hk-btn-soft`, all seven uses) is outlined at the client's request: transparent background with a 1 px royal-indigo border and royal-indigo text (10.8:1 on white). Hover adds the soft indigo fill, and pressing uses indigo-100. Size, radius, type and arrow are unchanged. |
| 1.1.4 | 1 Dec 2026 | D-166: the "Shop …" action in each Gifts by need overlay card uses the same outlined button as the section "View all" buttons (`.hk-btn-soft`: 40 px, 8 px radius, 1 px royal-indigo border, soft fill on hover). The Corporate events card keeps its orange "Request a quote" button and "View gift ideas" text link. |
| 1.1.5 | 1 Dec 2026 | D-167: in Current offers the three text links sit at the bottom of each banner, on the same line across all three, with at least 20 px of space below the description. Titles stay level at the top. |
| 1.2.0 | 1 Dec 2026 | D-168: the bulk order card uses the client's Mr and Mrs GiftMate artwork (transparent PNG trimmed to the figures, 974 × 963 WebP, 139 KB, `assets/images/brand/giftmate-mascots.webp`) in place of the earlier placeholder mascot. Same position and responsive rules. Checked at 1440, 1024, 768 and 390 px: the figures never cover the text or buttons. This closes the open "mascot artworks" question in the client feedback list. |
| 1.2.1 | 1 Dec 2026 | D-169: the three hero slides use the client's new product photos (light lavender studio backgrounds, products on the right), converted to WebP at 70–98 KB as `assets/images/banners/hero-slide-1/2/3.webp`. Crops: 82%, 76% and 100% horizontally, so the products sit in the photo half on desktop. On phones the whole arrangement shows above the text. Each slide has descriptive alt text; slide 1 loads first (fetchpriority high) and the others lazy-load. The clean edge between the navy panel and the photo is kept (D-152). |
| 1.2.3 | 1 Dec 2026 | D-170: two client changes. (1) The GiftMate pair is larger (23 rem) and overlaps again from 1280 px: the bulk card hugs its content and aligns to the bottom of the reseller card, and the artwork rises above its top edge and bleeds 32 px past its right edge. The two cards now split the row 21:17 instead of 11:8 to make room; the buttons stay clear of the figures. Below 1280 px the D-118 placement is unchanged. (2) The remaining eyebrows ("For resellers", "For businesses", "About HAK Plus") are removed, completing D-142. |
| 1.2.5 | 1 Dec 2026 | D-171: the reseller and bulk order cards are the same height again (client: "fix height issues"), reversing D-170's shorter bulk card. The bulk card text starts at the top and its two buttons sit at the bottom, level with "Become a reseller". The GiftMate pair is anchored to the bottom edge and bleeds past the right edge: 24 rem wide from 1440 px and 21 rem at 1280–1439 px so the buttons stay clear. |
| 1.3.0 | 1 Dec 2026 | D-172: newsletter polish (client brief); layout, four fields, floating labels, consent and subscribe behaviour are unchanged. **Background:** the multi-colour spectrum variant (D-160/D-162) is removed from the homepage in favour of solid deep navy (`--hk-indigo-800`), with no overlays or shadows; the spectrum class stays in the showcase only. **Type:** heading Gabarito 600 at `--hk-text-h3` (32 px) in white; description Inter 16/400, line height 1.6, in indigo-100 (12.81:1); required-field note 13 px at about #C7CAE0 (10.35:1). **Fields:** 48 px high, 8 px radius, 16 px padding, Inter 15/400. The fill is slightly lighter than the panel (indigo-800 mixed 10% with white, about #2C3056) with a border of about #797C9C (4.13:1 against the panel). Labels are indigo-100 (9.64:1), values white (12.62:1). The floating-label notch blends panel into field colour, so it stays clean. Focus is a single orange-300 border with no double outline; autofill keeps the field colours; errors use the existing pink. **Consent:** Inter 14/400 in indigo-100, the checkbox aligned to the first line with a stronger border, and the Privacy policy link white, underlined and kept on one line. **CTA:** full brand orange `--hk-orange-500` with dark-ink text (5.77:1), 48 px, 8 px radius, 24 px padding, and no opacity, filter or shadow; hover orange-400, pressed orange-600, white focus outline. All colours come from existing tokens, some mixed. No new tokens were added. Checked at 320–2560 px. |
| 1.3.2 | 1 Dec 2026 | D-173: the catalogue band uses the client's real "Corporate Gifts Catalogue 2025–26" cover mock-up (transparent PNG trimmed to a 1122 × 974 WebP, 135 KB, `assets/images/brand/hak-catalogue-2025-26.webp`, with alt text and a soft drop shadow) in place of the orange and navy placeholder books. This resolves the D-163 catalogue artwork dependency and confirms the 2025–26 edition. The navy background has a subtle "+" pattern taken from the HAK+ mark (white at 5% opacity on a 48 px grid) and a soft royal-indigo glow behind the cover. Text, buttons and links are unchanged. Checked at 1440, 1024 and 390 px. |
| 1.3.3 | 1 Dec 2026 | D-174: the catalogue band pattern changes from "+" marks to fine outline hexagons (white at 9% opacity, 56 × 97 px tile), which echo the hexagon category tiles. The pattern fades in from behind the text towards the cover, and on phones from top to bottom, so the heading and buttons sit on plain navy. |
| 1.3.4 | 1 Dec 2026 | D-174 fix: the hexagon tile from v1.3.3 did not interlock (it left stray connector lines). The pattern is now a true honeycomb: pointy-top hexagons with 30 px sides, sharing every edge, drawn once at 9% white so shared edges do not double. The fade and placement are unchanged. |
| 1.3.5 | 1 Dec 2026 | D-175: the catalogue band uses the client's updated artwork, an open catalogue spread beside the closed 2025–26 cover (transparent, resized to a 1240 × 635 WebP, `assets/images/brand/hak-catalogue-2025-26-open.webp`, with descriptive alt text). It replaces the single-cover image from D-173 and meets the earlier brief's "closed cover plus open interior pages". The art column is slightly wider from 1024 px (1 : 1.1) to suit the wider image. The honeycomb pattern, text and buttons are unchanged. Checked at 1440, 1024 and 390 px. |
| 1.3.10 | 1 Dec 2026 | D-176: Special offers and Clearance sale use the client's new 2:1 photos, with products on the right and studio space on the left: the navy gift box, tumbler and notebook for Special offers, and the notebook, pens and desk organiser for Clearance (`assets/images/banners/offer-special.webp`, `offer-clearance.webp`, 1400 × 490, about 32 KB each). This resolves the D-163 image dependency; matched by subject, so the files are in the reverse order they were sent. Both tiles now use the indigo-50 tint to match the photos' cool backdrop. From 640 px each photo is scaled to fit and anchored bottom-right, with its top and left edges feathered into the tile, so the products never sit behind the text and no seam shows. On phones the photo is a band above the text, as before. `--hk-tint-blush` and `--hk-tint-mist` are no longer used by these tiles. Checked at 320–2560 px. |
| 1.3.11 | 1 Dec 2026 | D-177: the three hero slides use the client's newer product photos, replacing D-169. In order: navy gift boxes with orange ribbons around an open set; a branded polo, tote, drinkware, headphones and stationery on lavender; navy and kraft boxes with tech and stationery on warm beige. They are converted to WebP at 135–176 KB as `assets/images/banners/hero-v2-1/2/3.webp` (about 1490 × 1050, close to the photo panel's shape) and centred at 50% 50%. Slide 1 loads first and the others lazy-load; each has descriptive alt text. Checked at 1440 and 390 px. |
| 1.3.12 | 1 Dec 2026 | D-178: the catalogue band uses the client's latest artwork, a closed navy catalogue beside an open spread of drinkware, a backpack, stationery and headphones (1240 × 786 WebP, 116 KB, `assets/images/brand/hak-catalogue-v3.webp`), replacing D-175. Unlike the earlier versions, this cover has no HAK+ logo, title or edition year, so the alt text no longer names 2025–26. The pattern, layout and buttons are unchanged. Checked at 1440 and 390 px. |
| 1.3.13 | 1 Dec 2026 | D-179: in Shop by category the filter chips sit on the right of the title row, and "View all products" moves below the hexagon grid, centred. Below 1024 px the chips drop under the title (scrolling sideways on phones, as before). Filtering is unchanged: Tech still highlights its matches and sets aria-pressed. Checked at 320–2560 px with no overflow (v1.3.14 restored the phone chip row's edge-to-edge margins, which the first pass removed and which caused 16 px of overflow at 320 px). |
| 1.4.0 | 1 Dec 2026 | D-180: Printing methods follows the client reference. On the left, an intro column with the H2, one line of text ("All branding is done in-house. Every quote comes with the method we recommend for your product.") and the shared outlined "View all methods" button. On the right, six horizontal cards: a 72 px square photo with an 8 px radius, then an Inter 16/600 dark-ink title and 14 px slate "best for" text, in a white card with a 1 px border and 12 px radius (hover: indigo border and shadow 1). The grid is 3 × 2 from 1280 px, 2 × 3 from 640 px and one column on phones; the intro sits above the cards below 1024 px. **Brand-rule changes from the reference:** no orange 01–06 numbers (methods are not a sequence, and orange is reserved for conversion), and the button is the shared outlined component. **Exception:** this section heading now has a one-line description, which D-142 removed elsewhere, because the reference layout needs it to fill the intro column. Checked at 320–2560 px with no overflow. |
| 1.4.1 | 1 Dec 2026 | D-181: Printing methods shows two cards per row at every width from 640 px (three rows of two), so most titles and "best for" lines stay on one line. From 1280 px the intro and card columns split 5 : 8. |
| 1.4.2 | 1 Dec 2026 | D-182: Printing methods sits on a full-width light band (`--hk-color-bg-alt`, cool neutral #F5F6FA) with 40–64 px vertical padding; the white method cards sit on it. This adds a third full-width background band to the page, alongside the navy hero and catalogue bands of section 0. |
| 1.5.1 | 1 Dec 2026 | D-183: festival and occasion cards follow the client reference. Each is a tall 3:4 photo with a 16 px radius and a white description card at the bottom (12 px inset, 16 × 20 px padding, 12 px radius, height set by its content), holding a Gabarito 24/600 dark-ink title and a 14 px slate line. This matches the overlay card used in Corporate events and Gifts by need. The whole tile is clickable through a stretched title link (tested at the top and middle of the photo), and keyboard focus rings the photo. The "Shop gifts" label is removed, as in the reference, and the photo zooms slightly on hover (off with reduced motion). The carousel still slides. Checked at 320–2560 px with no overflow. |
| 1.5.2 | 1 Dec 2026 | D-184: Printing methods polish. Card thumbnails are 80 px (were 72), and from 1024 px the intro column (heading, text and button) is top-aligned with the first card row instead of vertically centred. Two cards per row is kept as the recommended layout (see D-181). |
| 1.5.3 | 1 Dec 2026 | D-185: the Printing methods intro gains a second paragraph ("Not sure which suits your product? Share your logo and the items you have in mind, and we will match the method to the material, size and quantity.") and three points with royal-indigo check icons: method matched to product and artwork, digital mock-up approved before production, and a written quotation before printing. They restate the existing How it works steps (advice on method, mock-up, quotation), so no new claims are made. The intro now matches the card grid in height. |
| 1.6.2 | 1 Dec 2026 | D-186: design-system consistency pass (client brief); layout, content and functionality are unchanged. **Audit at 1440 px found:** (1) eight standard CTAs still as pills (header actions, hero, reseller, bulk order, About) against 8 px everywhere else; (2) button heights off the token scale (40 px header actions, 'View all' and overlay actions); (3) the header search as a pill while other inputs were 8 px; (4) two carousel styles (hero next arrow orange, festivals next arrow indigo) and a doubly faded disabled arrow; (5) 'Price on request' sitting 6 px lower than numeric prices; (6) filter chips 36 px on phones. **Fixed at the shared-component level:** every `.hk-btn` and input is 8 px; heights follow sm 36 / md 44 / lg 48; there are shared focus, disabled and loading states; one 44 px circular carousel system in light and dark variants (the hero next arrow is now white with an indigo icon, keeping orange for conversion); a fixed-height product price row; 44 px touch targets for chips on phones and touch. Pills remain only on chips, badges, the language toggle and circular controls. **Not changed, client decision needed:** the heading scale stays H2 36/28 (the brief suggests up to 48), section spacing stays 64/40 (brief 80/48), and icons stay at weight 300 per the client's direct D-158 instruction (brief 200). **Checks:** no overflow at 1920, 1440, 1280, 1024, 768, 430, 390, 360 and 320 px; no text under 12 px; all primary mobile controls at least 44 px; the remaining contrast flags are false alarms (empty accordion containers, and a colour-mix value the checker cannot parse, actually about 8.9:1). Add to cart, the hero slider, the meeting dialog and the category filter were all tested and work. The showcase has a new 'Button system and carousel controls' block and updated current rules. |
| 1.7.3 | 1 Dec 2026 | D-187: Phase 2 visual refinement (client brief). **Audit result:** most of the brief was already met by D-148 to D-186: occasion cards (one white card style, whole card clickable), the event selector (soft indigo selected state with a start bar, fixed image size), the shared overlay card, the photographic gift accordion, equal-height business cards, the process steps with a dashed connector, aligned offer cards, the catalogue band, the light Printing methods band, one button and carousel system. **Changed now:** (1) the 36 category thumbnails are re-rendered from the untouched originals onto 480 px white canvases (`assets/images/categories/norm/`, 280 KB in total). Each product is trimmed to its visible box and scaled by its longest side with an optical factor (0.86–1.0, smaller for heavy square shapes), so tall, wide and small items read at a similar weight. They use contain-fit with 9% padding inside the hexagon. (2) Category grid: 3 columns from 320 px (was 2 below 360), 24 px row gap from 1024 px, balanced label wrapping. The phone limit is 12 visible categories at every phone width (was 10 below 360 px); all categories stay reachable through "View all products". (3) Gift accordion photos are served at 1400 px (1384 KB to 509 KB in total), with the 1920 px originals kept. **Checks:** no overflow at the nine brief widths; no broken images; the category filter, accordion, event selector, cart and hero all work. Before and after captures are in `documentation/screenshots/refinement-v170/`. **Needs approval or assets, not done:** the brief's optional "show 18–24 categories, then Show more" on desktop (changes discovery behaviour); a single Mr GiftMate holding gift boxes for the bulk card (no such approved asset; the current pair is approved); catalogue mock-up edges are clean on navy, so no asset issue is open. |
| 1.7.5 | 1 Dec 2026 | D-188: the newsletter panel gets a soft orange glow (client request): brand orange at 30% in the bottom-left corner and orange-400 at 22% in the top-right, fading out well before the text, fields and orange Subscribe button. On phones the glow sits top-right and bottom-left in shallow bands. The panel base stays solid deep navy (D-172). The legacy circular-glow rule from v0.5x, which clipped the layer into a small circle, is reset. |
| 1.7.6 | 1 Dec 2026 | D-189: removed the full-width line under the newsletter. It was the global 2 px focus ring drawn around `<main>` (tabindex -1, the skip-link target) whenever focus moved there, for example after "Skip to content" or keyboard use. Programmatic focus targets with tabindex -1 (and no interactive role) no longer draw a ring; every interactive control keeps its focus ring. |
| 1.8.4 | 2 Dec 2026 | D-190: client round. **Order:** Printing methods moves below Popular with our clients, per the client's page image; nothing else moves. **Hero:** the earlier three-banner hero (one navy banner, two tiles) is restored from git in place of the full-width slider (replaces D-137, D-152, D-169, D-177 on the homepage; their files are kept). **Trust:** a warm ribbon strip with "Quick UAE delivery", "Custom branding" and "Dedicated support" above the four benefits, which lose their box. The ribbons are cut from the client's reference image. **Categories:** all 36 kept, six per row on desktop (2 on phones, 3 from 480 px, 4 from 640 px), as hexagons in six tints mixed from palette tokens, each with an icon badge (Material Symbols, weight 300), the label and an arrow inside; a soft white light behind the product keeps product colours true. **Logo:** 60 px on desktop inside the 72 px bar, 48 px on phones. **Printing methods:** 100 px photos and hexagon bullets. **Open:** "Quick" UAE delivery sits beside "Lead times confirmed per order" and needs client confirmation. |
| 1.8.5 | 2 Dec 2026 | D-191: Shop by category shows 24 categories (four rows of six on desktop) in the order of the client's page image. Two labels in that image have no match in our list, so Electronic accessories and Travel adapters stand in. The other 12 (gift sets, laptop sleeves, eco-friendly, USB cables, metal pens, pencils, jute, canvas, non-woven and cooler bags, stress balls) stay in the page and appear when their filter is chosen; "View all products" covers everything. Phones still show the first 12. |
| 1.8.7 | 2 Dec 2026 | D-192: category hexagons line up icon badge, label and arrow on one row (within 1 px, checked at 320–1920 px), so the badge no longer floats between photo and label; photos are slightly larger. Three trust strip alternatives (B navy honeycomb band, C tinted cards, D ribbon with hexagon seals) are on `documentation/previews/trust-strip-options.html`. The client chose to keep the ribbon strip (A), so the homepage is unchanged. |
| 1.8.9 | 2 Dec 2026 | D-193: Current offers uses one category colour per card (client): Special offers `--hk-cat-3`, Clearance sale `--hk-cat-4`, Back in stock `--hk-cat-5`, each with the category tiles' soft white light behind the products. All three photos share one treatment, so Back in stock now shows the whole phone instead of cropping it. Text passes AA on all three. Three new trust strip alternatives, all with the ribbon (B gift-wrapped, C category gradient with ribbons, D satin ribbon banner), replace the earlier options on `documentation/previews/trust-strip-options.html`; the homepage keeps A until the client chooses. |
| 1.9.0 | 2 Dec 2026 | D-194: the homepage trust strip keeps its layout, ribbons and icons (A) and takes the category gradient from option C as its background (`--hk-cat-2`, `-5`, `-3`, `-6`), mirrored in Arabic. This replaces the warm tint of D-190. |
| 1.9.2 | 2 Dec 2026 | D-195: the trust strip ribbon is replaced with a sharper one (client). The satin bow with its band is cut from `hero-gift-set.webp` and the curls from `premium-gift-set.webp` (`ribbon-bow.webp` 532 × 154, `ribbon-curl.webp` 242 × 128, about 18 KB together, at least 2x their displayed size), with a soft drop shadow. The bow is brightened slightly to match the curls. From 1280 px the bow and a curl show on the left and a curl on the right; at 1024–1279 px the left shows the bow only; below 1024 px there is no ribbon, as before. The old cuts (`ribbon-start.webp`, `ribbon-end.webp`) are used only on the preview page. |
| 2.0.2 | 2 Dec 2026 | D-196: client round. **Corporate events** follows the client reference: pills above a split card, replacing the thumbnail list and overlay (D-150, D-157 to D-159 for this section). The client asked for one line, so all nine events sit in one scrolling row instead of "+4 more"; arrows show from 768 px and phones swipe. The four added events (Team building days, Award ceremonies, Onboarding and welcome kits, Sports days) come from the reference; their photos are existing project photos and their descriptions are new copy naming only existing collections, so both need client approval. Brand rules kept: deep navy selected pill with a check icon, 8 px buttons, sentence case, "Event 1 of 9" in slate. Hover no longer switches events (the row scrolls); click, arrow keys and auto-advance do. **Benefits:** the four-benefit row under the ribbon strip is removed. Checked at 320–1920 px: one line, no overflow, all nine tabs open their own card, the chosen pill scrolls into view and the page does not move. |
| 2.1.0 | 2 Dec 2026 | D-197: (1) the event row drops the arrows and follows the client reference: the pills that fit on one line, then a dashed "+N more" that opens the rest on further lines with "Show less" (+4 at 1280 and 1440 px, +3 at 1920 px, +6 at 1024 px, +7 at 768 px). The chosen event always stays visible, auto-advance stays within the pills on show, and arrow keys open the row. Phones keep one swipeable row. (2) The category filter and event tabs share one pill: 44 px, 20 px padding, Inter 14/500, royal indigo with a white check when selected (they were 36 px without a check and 44 px navy with an orange check). Checked at 320–1920 px. (3) Lighter category tints were discussed only; nothing changed. |
| 2.2.1 | 2 Dec 2026 | D-198: lighter category colours (client). `--hk-cat-1…6-bg` are now the palette's 50 tints (red, indigo, orange, green, amber) plus a pale lavender mix, with softer outlines; icon badges, labels and arrows are unchanged. Current offers uses the same tokens, so its three cards lighten with them. The trust strip keeps its approved gradient (D-194) through its own mixes. |
| 2.3.0 | 2 Dec 2026 | D-199: two colour refinements (client). The trust strip gradient is mixed halfway between its earlier colours (D-194) and the lighter category tints (D-198), so the ribbon is the accent. Category icon badges are pale (14% of the icon colour on white) with a coloured icon, instead of solid with a white icon. |
| 2.4.1 | 2 Dec 2026 | D-200: (1) the bulk order card uses the client's animated GiftMate pair. The 512 × 341 GIF (9 frames, 1.6 s loop) is trimmed, enlarged 2x with smoothed edges and saved as an animated WebP (`giftmate-animated.webp`, 660 × 660, 390 KB); the first frame (`giftmate-still.webp`) is served with reduced motion. The pair is 22.5 rem from 1440 px and 19.5 rem at 1280–1439 px (was 24 and 21) so it no longer covers the buttons' edge. Open: the loop has no pause control (WCAG 2.2.2). (2) The newsletter gets the catalogue's honeycomb, fading in from the bottom-left and top-right corners, above the orange glow and behind the text and fields. Checked at 320–1920 px. |
| 2.5.2 | 2 Dec 2026 | D-201: responsive audit on 21 device sizes (320 × 568 to 2560 × 1440, portrait and landscape, touch emulation) in English and Arabic direction, with the menu, mega menu, both dialogs and full-page captures at phone, tablet and landscape. **Fixed:** event card stretched 18 px past its edge on phones, with a gap under the photo; price and stock overlapping on tablets; catalogue band without inner space below 1024 px; announcement link cut off at 1024 px; section title and action stacked on tablets (now one row, as in Current offers); footer legal links 15 px tall on touch (now 32 px); landscape phone menu with two links visible (actions share one row); in Arabic, hero, banner and About text over products (photos mirrored), offer products cropped out on phones, reseller icons on the wrong side and "+4 more" reading "more 4+". **Unchanged by choice:** 11 px cart count; inline text links under 24 px (WCAG exempt). |
| 2.5.3 | 2 Dec 2026 | D-202: category badges are clearer (client: the soft background hid the icon). The tint goes from 14% to 26% of the icon colour, the icon is darkened 28% and slightly larger, and the white ring is removed. |
| 2.6.0 | 2 Dec 2026 | D-203: two strips under the hero (client). The ribbon strip is the campaign strip for special events and seasons; it uses the existing `data-hk-campaign` dates, so it hides outside its window and leaves no gap (no dates set yet, so it shows). The regular four-benefit strip removed in D-196 is restored below it and always shows. The client confirmed that both strips show together during a campaign. Open: "Quick UAE delivery" sits above "Lead times confirmed per order". |
| 2.7.1 | 2 Dec 2026 | D-204: the campaign strip shows UAE National Day as the example campaign (client): flag, "Celebrate UAE National Day", the existing line "Gifts in the colours of the UAE flag." and "Shop gifts" to the existing occasion route. Background from red to white to green tints; the ribbon is recoloured with CSS (red bow, green curl), no new image. It replaces the three generic points, so "Quick UAE delivery" is no longer on the page. No dates are set, so it keeps showing for review. The regular trust strip has a line above and below. |
| 2.8.1 | 2 Dec 2026 | D-205: the campaign strip is reworked as a promo banner (client: "looking off"). Text (Gabarito H4 and 16 px line) sits beside a larger bow, a solid royal-indigo "Shop gifts" button sits at the end, the colour runs across with no white centre (red to warm ivory to green mixes), and the flag is a 4 px red, green and black stripe with white gaps along the bottom edge instead of a small flag. 96 px tall with a 16 px radius and no shadow. Phones stack the text and a full-width button; no ribbon below 1024 px. |
| 2.8.3 | 2 Dec 2026 | D-206: category hexagon backgrounds are a bit darker (client): the light tint mixed 50% with its outline colour, about halfway between D-190 and D-198, with a slightly stronger outline. Icon badges deepen with it (36% tint, darker icon) so they stay distinct (D-202). Labels, arrows and Current offers are unchanged. |
| 2.9.2 | 2 Dec 2026 | D-207: (1) the 24 category hexagons use grouped product photos lifted from the client's reference image (1536 × 1024; each group about 200 px, enlarged 2x, transparent WebP in `categories/groups/`); tints follow the reference's colour family per category. The earlier single-product images are kept for the 12 filter-only categories and as originals. (2) Current offers matches the darker hexagon colours. Open: the photos come from a composed reference, so they may not be HAK's actual products, some carry illegible third-party style marks, and they are soft on high-density screens; larger originals are needed for launch. |
| 2.9.3 | 2 Dec 2026 | D-208: category hexagons are flat (client): the drop shadow under each hexagon and the faint one under its arrow circle are removed, since other cards rest without shadows. The outline defines the tile. |
| 2.10.0 | 2 Dec 2026 | D-209: closer category hexagons and larger photos (client approved the trial). Gaps 2 px between rows and 8 px between columns; grouped photos 90% of the hexagon width from 1280 px (192 px at 1440) and 86.5% below; the arrow moves from beside the label to centred below it. Two-line labels stay clear of the photo and arrow at every width from 320 px. The 12 filter-only tiles keep their smaller single-product photos. |
| 2.10.1 | 2 Dec 2026 | D-210: in the category hexagons the icon and label are centred as one group, on the same axis as the arrow (client: inconsistent alignment; they were start-aligned while the arrow was centred). A label that wraps is shrunk to its text by a small script in `home.js`; without the script only wrapped labels sit slightly off centre. Offer card colours checked: they already equal the peach, green and lavender hexagon fills. |
| 2.11.1 | 2 Dec 2026 | D-211: in the category hexagons the icon badges are removed, the label is centred (also when it wraps to two lines), and the arrow is a plain arrow without its circle (client). Replaces the badge rules of D-199, D-202 and D-206 and the icon alignment of D-210; the label-fitting script in `home.js` is removed. One-line labels sit closer to the arrow (client): labels are bottom-aligned, so one and two lines have the same gap. |
| 2.11.2 | 2 Dec 2026 | D-212: all 24 grouped category photos cut again from the client reference (client: image issues). White, silver and cream products are solid (the tile colour showed through them), pale halos and blotchy floor shadows are gone, the black power bank and the pen box are no longer clipped, and every product sits inside its hexagon. Same files and size (480 x 365), referenced with `?v=2`. Third-party marks and softness in the source remain. |
| 2.12.0 | 2 Dec 2026 | D-213: client trial for "Shop by category": white hexagons with rounded corners, rows overlapping by 10% of the tile width (upper row on top), icons back with icon, label and arrow in one row, as in the client's new image. Photos cut again from that white reference (`?v=3`). White tiles on a white page need an edge, so a soft shadow and thin outline return; this replaces D-208 and D-211 for this section. The previous version is commit `27712b4`. Offer cards keep their tints. |
| 2.12.1 | 2 Dec 2026 | D-214: the white category hexagons lose their shadows (client: too loud, and no other section has resting tile shadows). Tile and arrow-circle shadows are removed, the arrow is plain again, and the 1 px outline is one step darker (neutral-300). Hover only colours the outline and shifts the arrow 3 px. Rounded corners, icons and overlapping rows from D-213 stay. |
| 2.12.2 | 2 Dec 2026 | D-215: in the category hexagons the arrow follows the label directly, and icon, label and arrow are centred as one group (client: the arrow looked left hanging at the tile edge). The label-fitting script returns to `home.js` so the arrow also stays beside labels that wrap; without it only wrapped labels have a small gap. |
| 2.13.0 | 3 Dec 2026 | D-216: product listing page (`products.html`, `listing.css`, `listing.js`, prototype data in `catalogue.js`). Reuses the homepage header, newsletter, footer, card v5, filter pill, checkbox, accordion, chips, toolbar, pagination and drawer dialog; nothing on the homepage changed. One filter state drives the occasion pills, sidebar, chips, mobile drawer, sort, pages and URL. Filters appear only for attributes the products in view carry; the card action follows the product type. Details, data status and backend dependencies: `documentation/product-listing.md`. |
| 2.13.1 | 3 Dec 2026 | D-218: the homepage's 98 category, subcategory and "View all products" links (mega menu, category tiles, mobile menu) now open `products.html` with the matching category and subcategory, instead of the "planned page" message. Where a homepage name differs from the data, it maps to the nearest group: Pens → metal, plastic and eco pens; Cooler → cooler bags; Electronic accessories → computer accessories and personal gadgets; A5 notebooks → notebooks, size A5. 19 subcategories have no products in the 39-product prototype data yet and show the empty state. No visual change. |
| 2.13.2 | 3 Dec 2026 | D-219: product listing shows at most 4 products per row (client request; the 5-column step at 1100 px results width is removed), following the usual e-commerce practice of keeping cards large enough to compare. Filter "Show N more" link: only the text is underlined, not the arrow icon. |
| 2.13.3 | 3 Dec 2026 | D-220: "Shop by occasion" on the product listing becomes a row of small hexagons in the homepage category style (client): same rounded hexagon, white fill, thin grey outline and coloured icon chip, with the name inside. Pressed (filter on) = indigo fill and outline. All fit in one row from 1024 px (about 98–136 px wide); below that the row scrolls sideways. Icons and colours per occasion are set in `catalogue.js`. |
| 2.14.0 | 3 Dec 2026 | D-217: product detail page (`product.html`, `product.css`, `product.js`, `product-data.js`) in two variants from one renderer. (a) Standard (HK91): colour with per-colour stock, quantity with MOQ and stock checks, optional branding (method, position that depends on method, artwork, instructions), estimate with printing and setup shown as "Quoted"; Add to cart (indigo) + Request a quote (outlined) when unbranded, Request a quote (orange) only when branded, price on request or out of stock. (b) Configurable (HAK-TS001, client T-shirt reference): four stages with progress from real state, compatibility rules that block options and keep conflicting choices visible in red, soft-indigo tier table, custom quantity, size split (prototype), shareable estimate marked as not a quotation, artwork upload with all states, delivery that separates the customer address from the HAK Plus collection point, order summary; Request mock-up (outlined indigo), Continue to checkout (orange) enabled only when complete. (c) No reviews tab without verified reviews; illustrative values tagged `data-proto` (`?review=1`). (d) Listing cards link to the page. (e) Icons stay at weight 300 (D-158). Global tokens unchanged. Details and backend dependencies: `documentation/product-detail.md`. |
| 2.13.4 | 3 Dec 2026 | D-221: "Shop by occasion" hexagons gain detail (client reference): each shows how many products it has, counted from the data with the other filters kept; the chosen occasion is filled with the brand indigo (white text and icon) instead of a light tint; softer icon chips and a tighter gap between tiles. |
| 2.13.5 | 3 Dec 2026 | D-222: the "Shop by occasion" heading shares one rule with the filter group titles such as "Category" (Inter, 14 px, semibold, primary text, same line height and rendering), so the two always match (client). |
| 2.13.6 | 3 Dec 2026 | D-223: the Price filter gains a two-handle slider above the Min and Max boxes (client reference), with an "AED" label before each box. The slider runs from the cheapest to the dearest priced product in the current category or search; handles and boxes stay in step, handles cannot cross, and the list updates when a handle is released. Brand indigo fill and handle outline, like the checkboxes (the reference was orange). Works with mouse, touch and arrow keys, mirrors in Arabic layout, and in the phone drawer applies only with "Show N products". |
| 2.13.8 | 3 Dec 2026 | D-224: the product listing introduction becomes a photo banner (client reference): breadcrumb, then a rounded full-width banner with the category title (Gabarito, H1 size) and one line centred in white over a brand-indigo shade (text contrast at least 5.6:1 on every photo). Each category uses an existing project photo (`banner` in `catalogue.js`); Kids shares the promotional photo until it has its own. Search results show the same banner in plain brand indigo with no photo. Height about 165 px on phones to 300 px on wide screens. Replaces the D-216 "text plus product photo" introduction. |
| 2.13.9 | 3 Dec 2026 | D-225: product listing filters: every filter group starts open (client); shoppers can still collapse a group, and long lists still show 6 options then "Show N more". The "Need help choosing …" panel above the newsletter is removed (client); the listing keeps the space the newsletter card needs. |
| 2.14.0 | 3 Dec 2026 | D-226: product listing banner is shorter (about 135 px on tablets to 185 px on wide screens, was up to 300 px; title at H2 size). "Shop by occasion": the visible title is removed (the row keeps a screen-reader label); hexagons keep their structure at a fixed size (100 / 120 / 136 px) and the row scrolls sideways when they do not all fit, with round previous and next arrows at the ends from 768 px (homepage carousel button, shown only when there is more in that direction; mirrored in Arabic layout) and swipe on phones (client reference). |
| 2.15.0 | 3 Dec 2026 | D-227: configurable product page refined against the second brief (`product.html?sku=HAK-TS001`). H1 uses the `.hk-h1` token; a starting price with its conditions shows under the identity. Custom quantities between listed tiers are no longer priced: they continue as a quotation (`quantity.customPricing`), and checkout is replaced by Request a quote with the reason whenever the order cannot be priced (custom quantity, price on request, design help). The size split becomes an allocation of the order quantity (allocated vs required, over and incomplete states, unavailable sizes), still a proposal. Courier asks only for the destination emirate; address and contact are taken once at checkout. Order summary on a neutral panel with product thumbnail; unknown charges never shown as zero. Shareable quotation is a discovery link and is labelled an estimate. Tier table adapts in narrow containers (lead times under the quantity). New customer assistance section reuses the listing help panel. Icons stay at weight 300 (D-158). Details: `documentation/product-detail.md`. |
| 2.15.1 | 3 Dec 2026 | D-228: product listing toolbar runs across the full width above the filters and the grid (client reference), so both start on the same line: "Filters" and Clear all over the sidebar; "Showing 1–24 of 39 products", Sort by and the grid/list switch over the grid; one divider under both. The "Showing …" line moves up from above the pagination (phones show the short "39 products"). Page changes scroll back to this bar. |
| 2.15.2 | 3 Dec 2026 | D-229: "Shop by occasion" gets 9 more sample occasions (Christmas, Chinese New Year, Women’s Day, Mother’s Day, Year-end, Client thank-you, Employee recognition, Team building, Exhibitions; prototype tags on existing products, not client data) so the row is longer than the screen and its arrows show. A thin divider now runs under the row, and the gap between the banner and the row is smaller (about 12 px). |
| 2.15.3 | 3 Dec 2026 | D-230: the divider under the product listing toolbar ("Filters", "Showing …", Sort by, view) is removed (client). The divider under "Shop by occasion" stays. |
| 2.15.4 | 3 Dec 2026 | D-231: more space between the divider under "Shop by occasion" and the listing toolbar (about 40 px from the divider to the toolbar text, 12 px more than before) (client). |
| 2.16.0 | 3 Dec 2026 | D-232: one product detail architecture for every product (`product.html`). Gallery column (sticky on desktop) with wishlist, compare and share under it; identity, shared price block and the purchase module in the right column; full-width product information (description and specifications open, supplementary disclosures); related products topped up by shared branding method; compact customer assistance. The configurable product uses a progressive four-stage accordion (one open, summaries, Edit, Continue with validation; complete only when confirmed) instead of expanded stages and a stepper. Made to order no longer green. Details in product-detail.md. |
| 2.16.1 | 3 Dec 2026 | D-233: client review of the product pages. Product information becomes a plus / minus accordion under the gallery (after the summary on smaller screens); gallery no longer sticky; Related products and Best sellers show five each; “Need help with this order?” removed from both pages; icon links switched to the approved editorial link with a trailing arrow (no icons inside underlined links, D-106). |
| 2.17.0 | 3 Dec 2026 | D-234: client asked to follow the brief. Product information is full width again (Description and Specifications open in two columns, supplementary content in chevron disclosures); the gallery is sticky on desktop again; the compact contextual assistance panel returns after Best sellers. Kept from D-233: five cards in Related products and Best sellers, and editorial links (trailing arrow, no underline at rest) for links with icons. |
| 2.18.0 | 3 Dec 2026 | D-235: configurator follows the client mock-up and the midocean reference. Sticky step tabs (Product, Quantity, Design, Delivery) over four stage cards that stay open; stage 1 options become one-line rows (name, choice, status) that expand to their choices, one at a time. Per-stage Continue buttons and the one-open stage accordion are removed. Scroll margins no longer double-count the sticky header. |
| 2.18.1 | 3 Dec 2026 | D-236: client removed “Need help with this order?” from both product pages (overrides brief §22 and D-234). Callback, meeting and WhatsApp remain in the header, footer and floating button. |
| 2.19.0 | 3 Dec 2026 | D-237: product information becomes horizontal tabs (approved `.hk-tabs` underline tabs), still full width under the product area: Description, Specifications, Printing instructions, Size guide, Care, Delivery and returns, Attachments and downloads (client). |
| 2.19.1 | 3 Dec 2026 | D-238: client removed the “Save to wishlist / Compare / Share” row under the product gallery on both product pages (not in the client mock-up; it came from the brief). Wishlist and Compare remain in the header. |
| 2.20.0 | 3 Dec 2026 | D-239: client review. Wishlist, compare and share return (undoes D-238) as icon buttons beside the category line; identity simplified (no highlight chips, divider or live configuration line); gallery column narrowed to about 40:60 from 1024 px; thumbnails under the main image (T-shirt gets a second sample image); no border above the information tabs; tighter configurator stage padding. |
| 2.21.0 | 3 Dec 2026 | D-240: new About us, Contact us and Careers pages (about.html, contact.html, careers.html) from the client brief, built on the homepage shell with page styles in corporate.css and behaviour in corporate.js. One form system for Contact and Careers: error summary, loading, duplicate-submit guard, and an honest "wasn't sent" failure with Try again and all input kept, because no backend exists yet (never a fake success). Careers: illustrative openings with expandable details; "Apply for this role" preselects the role in one form; "Submit your CV" for general applications; CV upload (PDF, DOC or DOCX up to 5 MB, drag and drop, replace, remove, errors, retry), checked only in the browser and never stored; empty state when there are no openings. About keeps one mascot (support card) and the homepage trust bar, certification marks and category cards. Contact shows only the verified footer details; the showroom address, photos, achievement figures, certificates, FAQ policies and openings are flagged for HAK in documentation/corporate-pages.md. Header, menu and footer links on the other pages now open the new pages. Icons stay at weight 300 (client choice) although the brief says 200. |
| 2.21.1 | 3 Dec 2026 | D-241: wishlist, compare and share move from the category line to the purchase actions, as 48 px outlined icon buttons on the same row as the main buttons (wrapping under them on phones), on both product pages (client). |
| 2.22.0 | 3 Dec 2026 | D-242: client asked that any section on the new pages that also exists on the homepage follow the homepage exactly. About us now uses the homepage trust bar (plain icons, no tiles), the homepage About band (photo with white card) for "More than corporate gifts" with the certification marks inside it (the separate certifications box is gone), the homepage "Your brand, brought to life" step section with "Explore customisation" as its soft head button, the homepage bulk-order card style and animated mascot for "Your gifting partner" (in the homepage two-column split), and the homepage "Shop by category" head with the centred "View all products" button. Section heads on About, Contact and Careers use the homepage split head. Page-level overrides of these parts were removed from corporate.css. |
| 2.23.0 | 3 Dec 2026 | D-243: client asked that the catalogue product page (Matte thermal bottle) look as close as possible to the T-shirt configurator. The standard purchase module now uses the same pattern: “Choose and order” with a step count, sticky step tabs (Product, Quantity, Branding; two tabs when a product cannot be branded), stage cards with Complete / In progress / Needs attention / Check stock, option rows for colour, branding, printing method and position (choosing Add your logo opens the method row, choosing a method opens the position row), and the shared order summary card (thumbnail, chosen options, compact costs, actions). Business rules, prices, MOQ, stock and actions are unchanged; an open “Check your selection” alert now updates as items are fixed. Shared helpers (`stepsNavHTML`, `stageHTML`, `rowHTML`, `setRow`, `setStage`, `Rows`, `initSteps`) serve both templates; the step grid takes `--steps`. |
| 2.24.0 | 3 Dec 2026 | D-244: Contact us form, details panel and location cards follow the client reference, in brand styling (indigo actions, 8 px buttons, brand input and card radii; the reference's red is not used). New "What can we help with?" topic chips (homepage `.hk-filter-chip`) above the fields; choosing one fills the Subject and changing the Subject updates the chips; in the form the chips wrap on phones instead of side-scrolling. Subject options now match the topics (Product question, Branding and printing, Bulk order, Quotation, Reseller enquiry, Existing order, Something else). Details panel on warm ivory with white icon tiles; "Book an online meeting" is the primary button, "Request a callback" secondary. Location cards get a dashed "Map or storefront photo" slot until HAK supplies photos (no fake upload control). |
| 2.25.1 | 3 Dec 2026 | D-245: Contact us and Careers forms now follow the brand input rule (48 px, 8 px radius, persistent floating labels, D-115/D-116): text fields use `.hk-field--float` unchanged; the same notched label is extended to the selects (label always raised) and the message textareas; errors sit under each field. Fixed a layout bug from D-244 where a late single-column rule pushed the contact details panel under the form on desktop; the 60/40 split is back from 1024 px. Contact us intro is now the listing page's photo banner (`.hk-plp-banner`, same component and listing.css) with "Let’s connect." and the one-line lead over the brand indigo shade (worst-case text contrast 4.98:1). |
| 2.25.2 | 3 Dec 2026 | D-246: Contact us details panel fills its 40% column, so its right edge lines up with the banner and the page container (it was capped at 26 rem). Background stays `--hk-color-bg-warm` (warm-50, warm ivory #F8F7F4). |
| 2.25.3 | 3 Dec 2026 | D-247: client chose cool grey for the Contact us details panel: `--hk-color-bg-alt` (neutral-50), the same surface as the homepage bulk-order card, with no border; icon tiles and the divider use neutral border tokens. Replaces the warm ivory of D-244. |
| 2.26.0 | 3 Dec 2026 | D-248: About us and Careers open with the same photo banner as Contact us and the listing page (`.hk-plp-banner`: title and one line over the brand indigo shade; worst-case text contrast 4.8:1 or better). This replaces the split editorial heroes, so their eyebrows and hero buttons (Explore products, Get in touch, Explore open positions) are gone; the same actions remain further down each page. Section backgrounds are limited to the homepage's: white, cool grey `--hk-color-bg-alt` (About figures strip, Careers "Why work with us", the "Don't see a suitable position?" band, the application section, the FAQ) and the dark navy newsletter. Warm ivory and soft orange are no longer used on these pages. |
| 2.26.1 | 3 Dec 2026 | D-249: Contact us form wider, details panel narrower: the panel is a fixed 22 rem from 1024 px and 24 rem from 1280 px (was 40% of the row); the form takes the rest (896 px at 1440). |
| 2.27.2 | 3 Dec 2026 | D-250: About us story, achievements and values rebuilt after the client reference, in brand styling. Story: photo (welcome-kits stand-in) beside "Who we are" eyebrow (brand muted sentence case), H2, lead, two paragraphs and "Certified and accredited" with a one-line note and the placeholder marks. Achievements: white section, a dark rule above each figure, figures in brand indigo. Values: heading on the left (sticky on desktop), ruled list on the right with indigo hexagon icons. This replaces the homepage About band on this page at the client's request (exception to D-242). |
| 2.27.3 | 3 Dec 2026 | D-251: About us softened: the rule above each figure is now the light 1 px border token (was a dark 2 px line), and the value hexagons are pale indigo (indigo-50) with indigo icons instead of solid indigo with white icons. |
| 2.27.4 | 3 Dec 2026 | D-252: About us bulk-order card: "Get in touch" sits at its natural width (about 148 px) instead of filling the card, at every screen size. The homepage card is unchanged. |
| 2.27.6 | 3 Dec 2026 | D-253: About us: figure rules back to 2 px but in the light border colour; "What we stand for" on cool grey, its list has lines only between items (none above the first or below the last), hexagons in indigo-100 so they show on grey; FAQ on white (was cool grey). |
| 2.27.8 | 3 Dec 2026 | D-254: About us: the story photo is now as tall as the text beside it on desktop (was a taller 4:5 crop; minimum 22 rem); service icons sit above their titles; "Shop by category" has "View all categories" beside the title (links to the homepage categories) instead of the centred "View all products" button below the cards. |
| 2.27.8 | 3 Dec 2026 | D-255: About us bulk-order card uses the client-supplied "thumbs-up" GiftMate mascot (Mrs GiftMate presenting, Mr GiftMate with a tablet giving a thumbs-up). Converted from the 427 × 409 GIF to `brand/giftmate-thumbs-up-animated.webp` (250 KB, 9 frames, loops) plus a thumbs-up still `giftmate-thumbs-up-still.webp` for reduced motion. The homepage keeps its own mascot. |
| 2.27.11 | 3 Dec 2026 | D-256: About us thumbs-up GiftMate pair made larger and overlapping, as on the homepage card. Artwork trimmed of empty space (326 × 389). From 768 px the card sits at the bottom of its row and the pair stands on its bottom edge, rising above its top edge and bleeding past its right edge: 15 rem wide to 1279 px, 20 rem at 1280–1439 px, 24 rem from 1440 px; the card keeps 6 rem clear above it from 1280 px so the pair never touches the section heading. Phones keep the pair inside the card. |
| 2.27.12 | 3 Dec 2026 | D-257: About us GiftMate pair reduced so it is never shown above its native size (the artwork is 326 px wide and looked pixelated when enlarged): 20 rem from 1440 px, 18 rem at 1280–1439 px, 15 rem on tablets; 4 rem clear above the card. It still overlaps the card's top and right edges. |
| 2.28.0 | 3 Dec 2026 | D-258: Careers after the client reference, in brand styling. "Why work with us": five tiles (cool grey, white icon square), "Career growth" in brand indigo and "Innovative environment" in brand orange with dark text; note to the right of the heading; section on white. Openings: count to the right of the heading; job details in a cool grey panel with indigo check marks; the toggle reads "View details" / "Hide details" (standard 44 px button, not the 36 px small size, for touch targets). "Don't see a suitable position?" band unchanged. Apply: section on white; three "what happens next" steps under the role box (process only, no timings promised); the left column stays in view on desktop. |
| 2.28.1 | 3 Dec 2026 | D-259: Careers simplified: all five "Why work with us" tiles are cool grey (no indigo or orange tile). The "Don't see a suitable position?" band now sits inside the Current openings section, under the last role (40 px gap, heading now H3), instead of being a separate section. It still hides when there are no openings. |
| 2.28.2 | 3 Dec 2026 | D-260: Careers: the first opening's details are open when the page loads (its button reads "Hide details"); the other roles start closed. Visitors can still close it. |
| 2.28.3 | 3 Dec 2026 | D-261: Two saved product detail files for direct opening: `product-standard.html` (HK91, matte thermal bottle) and `product-configurable.html` (HAK-TS001, custom T-shirt). Each is a copy of `product.html` with `data-pdp-sku` on the body; `product.js` reads `?sku=` first, then that attribute, then HK91. Re-copy them if `product.html` changes. |

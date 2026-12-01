# HAK Plus — client feedback round 1 (received 30 Nov 2026)

**Source:**
- "HAK Plus – Website inputs received from HAK (for design) – 30 Nov 2026" (an index doc). It points to:
  - HAK's BRD **Document 12 – Website and E-commerce** (V1, 25 Nov 2026; latest edit 28 Nov 2026)
  - **Document 3A – Marketing**
  - HAK's **Figma of all pages**: "HAKPLUS – Homepage Redesign", frame "HAKPLUS | Large Pastel Hexagon Categories | Editable", 1440 × 4200
- **Nothing in this round has been implemented yet.** This file is the list to agree with HAK first.

**Key point:** HAK sent **no direct comments on our homepage** (the build and Figma shared on 27 Nov). They sent their full website requirements and their own Figma instead. The items below are therefore what their documents ask of the homepage, compared with what we built.

Status key: ✅ already covered · 🟡 partly covered · ❌ missing · ⚠️ conflicts with an earlier decision, so needs HAK's confirmation.

---

## A. General feedback and context (no homepage design change)

| # | Item | Source | Note |
|---|------|--------|------|
| A1 | No separate comments on our homepage; requirements are in Document 12 plus their Figma | Index doc, WhatsApp 28 Nov | We should ask for explicit yes/no feedback on our homepage. |
| A2 | HAK has an "explanation mock-up" Figma, available if we ask | WhatsApp 28 Nov | Worth requesting. |
| A3 | Scope is a full e-commerce site:<br>• 4 product types: Ready Stock, SourcePro, CraftLine, GiftSuite<br>• guest, personal, reseller and corporate accounts, plus company agents<br>• quote flow, cart, checkout, payment and delivery<br>• My Account and returns<br>• notifications and ERP integration | Doc 12 §§3–15 | Mostly later pages and development work, not the homepage. |
| A4 | English **and Arabic**; currency AED | Doc 12 §1.2 | Our CSS is RTL-ready, but there is no language switch yet (see C5). |
| A5 | Banners, prices, stock and offers come from their system (ERP) and publish automatically, with scheduling | Doc 12 §2, §4.2 | Development and CMS work; our banner and campaign config already supports dates. |
| A6 | Marketing must create campaign landing pages without a developer | Doc 12 §4.2, Doc 3A §12 | CMS requirement. |
| A7 | SEO, GEO and AIO: schema and structured data, crawlable and indexable, performance-optimised | Doc 12 §4.1 and end note | Development requirement; affects markup quality. |
| A8 | Guests see **list prices**; resellers and corporate customers see their own price lists after login; prices include 5% VAT | Doc 12 §3.1, §3.5, §10.8 | Supports showing prices on cards (our prices are dummy until real data comes in). |
| A9 | Products with no live stock (sourced items) show **no checkout, only a quote request** | Doc 12 §4.3 | Affects the product card button (see C7). |
| A10 | MixMaster packages are **not** offered on the website, yet the Figma contains MixMaster pages | Doc 12 §1.2 and Figma | ⚠️ Contradiction; ask HAK. |
| A11 | The corporate selling company is written both as "HAK Gift **Mate**" and "HAK Gift **Make**" | Doc 12 §2, §3.5 | ⚠️ Spelling to confirm. |
| A12 | Document 3A covers product-data enrichment, marketing content ownership and integrations (GA4, Search Console, WhatsApp Business, ads) | Doc 3A §§7, 12, 13 | Background only. |
| A13 | Their Figma covers all later pages:<br>• About, Contact, Careers<br>• login and registration forms<br>• product listing and product pages<br>• gift set, add-ons, print position, customisation and branding<br>• add to quote, cart, payment and delivery<br>• account, order history and saved concepts dashboards | Figma | Reference for the next phases. |

## B. Design-related feedback (look and feel)

| # | Item | Source | Our homepage today | Status |
|---|------|--------|--------------------|--------|
| B1 | **The hexagon shape** is the design element across the site; their homepage shows categories as pastel **hexagon** icons | Doc 12 §4.5, Figma | Square warm-ivory tiles; no hexagons anywhere | ❌ ⚠️ The memory notes hexagon categories were an early requirement; we moved away from them. |
| B2 | **Mascots "Mr and Mrs Giftmate"** appear in loading, thank-you and pop-up messages | Doc 12 §4.5 | One mascot, in the bulk-order card only; no loading, thank-you or pop-up use | 🟡 We need both mascot artworks (we have one). |
| B3 | Their Figma uses **pastel** category colours and a single wide hero banner | Figma | Restrained B2B palette; hero plus two banner tiles | ⚠️ Conflicts with the agreed "strictly B2B, no pastels" direction; confirm. |
| B4 | Their Figma footer is **dark navy** with the newsletter inside it | Figma | White footer and a separate dark newsletter card (client-approved earlier) | ⚠️ Confirm which wins. |
| B5 | Floating **WhatsApp** chat button (customers chat with their salesperson; guests with the duty salesperson) | Figma, Doc 12 §10.2 | None | ❌ |
| B6 | Their reference figures are marked "illustration; final design by the development team" | Doc 12 figures | n/a | Their Figma is a reference, not a pixel spec. |

Their Figma homepage structure, top to bottom:
1. Top bar and header, with an English/Arabic switch
2. One wide hero banner, "Premium Corporate Gifts for Every Occasion"
3. A strip of four selling points
4. **Shop by Category**: about 32 hexagon categories with arrows and "View all"
5. **Printing Methods**: six icon circles
6. **Festivals | Occasions**: five cards
7. **Events**: five photo cards
8. **Employees & Partners Gifts** by gift level: Elite, Premium, Executive, Promotional giveaways
9. **Featured Products**: five cards
10. **Offers**: three banners
11. **"Explore our Corporate Gifts Catalogue"** banner
12. Dark footer with the newsletter and a WhatsApp button

## C. Changes to implement on the homepage (to confirm before building)

| # | Change | Source | Today | Status |
|---|--------|--------|-------|--------|
| C1 | Homepage must hold: banners, festival offers, **all main categories**, **catalogue sets**, events, **new arrivals**, **best sellers** | Doc 12 §4.1 | All present except: categories show 17 tiles plus View all; no "catalogue sets" block; offers only as a tab | 🟡 |
| C2 | **"Book an Online Meeting"** button in the **header and footer**, opening a short form: name, email, mobile, purpose, preferred date and time | Doc 12 §4.6 | Missing ("Request a callback" exists) | ❌ |
| C3 | **Footer columns** renamed and restructured to **Marketing Materials, Our Company, Our Services, Customer Support & Contact**, plus **Privacy Policy, Terms & Conditions, Cookies** | Doc 12 §4.1 and end note | Shop, Services, Company, Contact us; Cookies link to check | ❌ |
| C4 | **Category menu and search**: clickable category menu; search by **name, code and keyword** | Doc 12 §4.1 | Mega menu plus "Search products or SKU" | ✅ (wording could say "code") |
| C5 | **English / Arabic language switch** in the header | Doc 12 §1.2, Figma | Missing (RTL styles ready) | ❌ |
| C6 | Product cards show the **price** (guest list price) | Doc 12 §3.1, Fig. 14 | Dummy AED prices shown | 🟡 Real prices needed. |
| C7 | **Card action depends on stock**: in-stock items get "Add to cart"; sourced or no-stock items get "Request a quote" only | Doc 12 §4.3, §7.1 | All cards show "Add to cart" | ⚠️ Needs a stock or type flag per product. |
| C8 | **Quick stock panel on hover** over product images (listing, category, search and **featured products**) | Doc 12 §4.4 | Hover shows quick view, wishlist and compare only | ❌ |
| C9 | **Shop by occasion, event, budget, colour** for corporate buyers; gift levels: Elite/VVIP, Executive, Business, Promotional | Doc 12 §3.6, §5.2, Figma | Occasions and events present; no budget, colour or gift-level entry | 🟡 |
| C10 | **Employees & Partners Gifts by gift level** (Elite, Premium, Executive, Promotional) as in their Figma | Figma | Two recipient banners (employee, client and partner) | ⚠️ Different approach; confirm. |
| C11 | **Printing methods** block | Figma | ✅ Six method tiles with photos (theirs are icons) | ✅ |
| C12 | **Offers** as banner cards and a **"Explore our Corporate Gifts Catalogue"** banner | Figma, Doc 12 §4.2 | Offers is a product tab; the catalogue is only a top-bar download link | ❌ |
| C13 | **Account entry** for three registration types (personal, reseller/distributor, corporate) and guest checkout | Doc 12 §3.2 | Account icon, Reseller login, Register as a reseller | 🟡 Personal and corporate entry points are missing. |
| C14 | Footer and help links: How the website works (guide and videos), Sustainability, Blog, Events, Careers, Contact with map, Marketing assets for resellers (white-label flyers, image bank, product videos) | Doc 12 §4.1 | Some present (Marketing material, Blogs, Media) | 🟡 |
| C15 | **Newsletter**: subscribers from registrations and **pop-ups** | Doc 3A §12.1 | Inline newsletter card only | 🟡 Pop-up not built (ties in with the mascot pop-up, B2). |
| C16 | Hexagon element (B1) and mascots (B2) applied on the homepage | Doc 12 §4.5 | — | ❌ (see B1, B2) |

## D. Questions to send to HAK before we change the design
1. Do you have any **direct comments on the homepage we shared on 27 Nov**? Is its overall direction approved?
2. **Hexagons and pastels:** should categories move to the pastel hexagon style in your Figma, or keep the current B2B tiles with a subtle hexagon motif?
3. **Footer:** dark navy as in your Figma, or the white footer approved earlier?
4. **Gift levels:** should "Employees & Partners Gifts" become the four gift levels (Elite, Premium, Executive, Promotional) instead of the two recipient banners?
5. **Mascots:** please share the **Mr and Mrs Giftmate** artworks (we have one mascot). Where may they appear on the homepage?
6. **Prices and stock:** please send real list prices and which products are in stock versus sourced (quote only).
7. **MixMaster:** Document 12 says it is not on the website, but the Figma has MixMaster pages. Which is right?
8. **Selling company name:** "HAK Gift Mate" or "HAK Gift Make"?
9. Please share the **explanation mock-up Figma**.

---

## Round 1 client comments (1 Dec 2026) — implemented in v0.75.0 (D-128)
1. **Hexagonal shapes for "Shop by category":** ✅ done (B1/C16 partly addressed; pastel colours not adopted).
2. **Two more rows in "Shop by category":** ✅ done, 36 categories (helps C1, "all main categories").
3. **Single large banners sliding in the hero:** ✅ done (B3: single wide banner, now a slider).
4. **Main menu: Home, About us, Products, Catalogue, Request a Quote, Contact us:** ✅ done.

Still open from this list: C2 Book an online meeting, C3 footer columns, C5 Arabic switch, C7 stock-based button, C8 hover stock panel, C12 offer and catalogue banners, plus the questions in section D.

## Round 2 client comments (1 Dec 2026) — implemented in v0.76.0 (D-129)
1. **Featured products tagged and scrolling:** ✅ one auto-scrolling row with Best seller, New arrival and Offer tags.
2. **Section sequence:** ✅ categories → printing methods → festivals and occasions → events → gifts → featured products.
3. **Gift levels:** ✅ Elite, Premium, Executive and Promotional cards (C10 resolved, replacing the recipient banners).
4. **Catalogue section before "Grow your business with HAK Plus":** ✅ (C12 partly; offer banners still open).
5. **Printing-method illustrations:** the client sample's icon artwork and method list (Digital printing, Doming, Sublimation) are **pending**. Ask HAK for the icon files and the confirmed list of methods.

## Round 3 (1 Dec 2026) — implemented in v0.78.x (D-133)
- **B5 WhatsApp floating chat button:** ✅
- **C5 English/Arabic switch:** ✅ (layout preview only; the **Arabic copy is needed** from HAK)
- **C2 Book an online meeting** (header and footer, short form): ✅
- **C3 Footer columns and Cookie policy:** ✅
- **C7 Card button by stock:** ✅ (demo stock flags; real product types needed from the system)

Still open: C8 quick stock panel on hover, a C13 personal and corporate registration entry, C15 newsletter pop-up, B2 mascots (Mr and Mrs Giftmate artworks), and the section D questions.

# Corporate pages: About us, Contact us, Careers

Version 2.54.3 · 7 Dec 2026 · decisions D-240, D-242, D-244 to D-259, D-270, D-280, D-286 (About us redesign), D-287 (polish), D-288 (client references: no eyebrows, team, roadmap, Giftmates), D-289 (closing removed, certifications in the intro, plain photo slots, founder honeycomb, dummy years, vision and mission cards, roadmap value marks), D-290 (plain placeholder text, vision and mission moved into the founder band), D-291 (founder band rebalanced), D-293 (layouts after five client references, dummy founder, vision and mission copy), D-295 (full-page client reference), D-296 (timeline carousel, no closing CTA, dummy copy everywhere), D-297 (Giftmates in grey hexagons), D-298 (no decorative orange, balanced carousel head), D-299 (no image labels, no rule above the first expertise item), D-300 (founder on white under a hairline, journey on cool grey), D-301 (purpose on white, vision and mission card grey), D-302 (roadmap honeycomb, values 2 x 2, Giftmates copy), D-303 (photos placed, lighter honeycomb), D-304 (founder portrait), D-305 (signature hairline, portrait backdrop), D-306 (values in one row under the title), D-307 (story split without photo), D-308 (story balance), D-309 (banner photo), D-310 (sharper team photo)

Pages: `about.html`, `contact.html`, `careers.html`. They are built from the homepage shell (top bar, header, menu, newsletter, footer, dialogs), so the shared parts match the other pages exactly. Page styles live in `assets/css/corporate.css` and behaviour in `assets/js/corporate.js`. Global tokens and the homepage design are unchanged. On `index.html`, `products.html` and `product.html` only link targets changed: "About us", "Contact us", "Careers" and "More about us" now open the new pages.

The client Figma files ("HAKPLUS — About Us / Contact Us / Careers — Editable") could not be opened (the Figma connector is not authorised), so the layout follows the written brief. Compare with the Figma files once they are available.

Icons are Material Symbols Rounded at weight 300, the weight the client approved on 25 Nov 2026. The brief asks for 200.

## Page structure

| Page | Sections |
|---|---|
| About us (D-286, D-295) | Breadcrumb · shared page banner (photo `brand/about-hak-plus.webp` under the shared overlay, D-309; H1 and one line) · homepage trust bar · "More than corporate gifts": centred H2 and lead, one showroom photo beside the supporting text and certifications, figures on a navy card · founder on cool grey (portrait, H2, dummy message, signature) · "Our journey so far": horizontal carousel of seven milestones (dummy years and three dummy milestones) · vision and mission card and "What we stand for" on cool grey · "The expertise behind every order" (photo beside a numbered list) · "The people behind HAK Plus" (head row, wide team photo) · "Building for tomorrow" on a navy band (01–04) · "Meet your Giftmates": heading beside the two characters in light grey brand hexagons, the second set lower (D-297) · newsletter · footer. No eyebrows. Removed: Shop by category, FAQ, steps sections. |
| Contact us | Breadcrumb · the listing page's photo banner with H1 "Let's connect." and one line · "How can we help you?" card (wider column, D-270): three option pills (`.hk-opt`: Send a message, Book an online meeting, Request a callback) each show one panel. Message: "What is your enquiry about?" required topic chips (radios), first and last name, email, optional phone, message (0 / 2,000). Meeting: "Discuss your requirements with our team", a note, "Book an online meeting" and a "Request a callback" link. Callback: "Let us call you back" with first name, last name and phone. Deep links `contact.html#meeting` / `#callback`. Beside it the "Contact our team" panel (fixed 22–24 rem, deep navy, sticky on desktop): Call us, Email us, Working hours (UAE time, GST, UTC+4), then a white card with the Mrs Giftmate portrait (`giftmates/mrs-portrait.webp`, D-280), "Need help choosing the right gifts?" and "Chat with our team on WhatsApp" · "Visit us": headquarters and showroom cards with a dashed "Map or storefront photo" slot and directions · newsletter · footer. Mrs GiftMate appears once, small, in the help card (client mock-up, D-270). |
| Careers | Breadcrumb · photo banner (H1 and one line) · "Why work with us" (five cool grey tiles) · current openings (expandable rows with a grey details panel) or the empty state, ending with the "Don't see a suitable position?" band on cool grey · one application form for every role and for general CVs, with three "what happens next" steps beside it · newsletter · footer |

## Components

**Same as the homepage (D-242): any section that also appears on the homepage uses the homepage markup and styling unchanged:** trust bar (`.hp-benefits`), About band with certification marks (`.hk-about-band`), "Your brand, brought to life" steps (`.hk-steps4`), bulk-order card with the animated mascot (`.hk-bulk-card--mascot`, inside `.hk-biz-split`), category cards with `.hk-cat-more`, and section heads (`.hk-split-head--v2` with `.hk-btn-soft`).

**Also reused without change:** breadcrumb, buttons (primary, secondary, ghost, loading), fields, select, textarea, required and optional labels, field errors, alerts, accordion (FAQ and job details), progress bar, the homepage trust bar markup, category cards (hexagon frame), certification marks, editorial links with a trailing arrow, the meeting and callback dialogs, newsletter, footer, WhatsApp button.

**New in D-286, shown in the design system under "Corporate storytelling" (`#co-story`):** photo slot (`.hk-co-slot`, `--dark`) and text placeholder (`.hk-co-tbc`), editorial intro (`.hk-co-editorial`), photo strip (`.hk-co-photos`, `.hk-co-photo`), founder band (`.hk-co-founder`, with `.hk-on-dark`), history timeline (`.hk-co-history`, `.hk-co-timeline`, `.hk-co-milestone`), vision and mission (`.hk-co-purpose`), value cards (`.hk-co-value-cards`, reusing `.hk-co-value__mark`), capabilities (`.hk-co-caps`, `.hk-co-cap`), roadmap (`.hk-co-ahead`, `.hk-co-roadmap`, `.hk-co-priority`); certifications sit in the editorial intro (`.hk-co-editorial__certs`, D-289). The team section is the homepage `.hk-about-band` with `.hk-about-card`, unchanged; a slot replaces its photo until the team photo exists.

**Earlier components (some no longer on About us):**
- Editorial page hero (`.hk-co-hero`), with a compact variant for Contact us
- Achievement strip (`.hk-co-stats`)
- Open icon composition (`.hk-co-icons`): icon in a tinted hexagon using the category tones, no card
- Services list (`.hk-co-service`), shown beside the homepage bulk-order card (no mascot since D-280)
- Giftmate introduction (`.hk-giftmates`, D-280; component-guidelines.md → Giftmate brand characters)
- "How can we help you?" card (`.hk-co-help`, `.hk-co-modes`, `.hk-co-mode-panel`, `.hk-co-note`), "Contact our team" panel (`.hk-co-team`, D-270; replaces `.hk-co-info`) and location card (`.hk-co-place`)
- Form card and result messages (`.hk-co-form`): error summary, loading, failure with "Try again", success
- CV upload (`.hk-co-upload`): browse, drag and drop, check progress, file name and size, replace, remove, format and size errors, read failure with retry
- Job opening row (`.hk-co-job`), empty state (`.hk-co-empty`), selected-role box (`.hk-co-role`), soft-orange band (`.hk-co-band`)

## Forms

Fields follow the brand input rule: 48 px, 8 px radius, outlined floating labels (`.hk-field--float`, the same as the newsletter). Selects keep their label raised; the message boxes float like the inputs.

Contact us and Careers share one form system in `corporate.js`:
- Errors show under each field and in a summary at the top, which receives focus and links to each field. Messages use the same wording as the site's other forms.
- After the first submit attempt, errors update as the visitor types.
- While sending, the button shows the loading state and a second click is ignored.
- **No backend is connected**, so a valid submit ends in a clear failure message with "Try again". Nothing is sent or stored, and everything typed (and the chosen CV) stays in the form. The page never shows a success message it can't back up.
- When the endpoints exist, set them in `ENDPOINTS` at the top of `corporate.js`. The form then posts `multipart/form-data`, including the CV file, and shows success or failure from the response.

Careers:
- "Apply for this role" selects the role in the one form, scrolls to it, shows "Applying for …" and moves focus to the first empty field. Anything already typed is kept.
- "Submit your CV" selects "General application", and the heading changes to "Submit your CV".
- Position choices are built from the listed openings, so they always match.
- CV: PDF, DOC or DOCX, up to 5 MB, required. The file is only checked in the browser (the progress bar shows that check). It is never uploaded or saved by the prototype.
- There is no newsletter tick box: applying never subscribes anyone.
- Cover letter is required, as the client asked. **Recommendation:** make it optional. Many good candidates drop out at a required cover letter, and the CV already covers most of it.

Design-review switches (not for customers):
- `?demo=success` previews the success message
- `?demo=upload-fail` previews a CV read failure and retry
- `?openings=none` previews the empty state

## Content and assets that need HAK Plus confirmation

| Item | Where | Status |
|---|---|---|
| 10+ years, 5,000+ clients, 10,000+ products, 95% | About, figures | Figures from the client design (`data-proto`); not verified. The 95% label ("Client satisfaction") is a guess, and its source is needed. |
| Photographs | About | None supplied. Every photo is a labelled slot (`.hk-co-slot`, `data-photo-needed`) in its final ratio; see "Client photographs needed" below. No stock or generated images stand in for HAK Plus places or people. |
| Workplace photography for Careers | Careers hero | None available. `events/corporate-meetings.webp` stands in. |
| Certificates | About (beside the intro text) | Placeholder marks, the same as the homepage. Need the real certificate files, numbers and validity, or remove them. No "View certificates" link until files exist. |
| Founder | About | Portrait, name, designation, message and supporting text all unknown; shown as placeholders (`.hk-co-tbc`). Nothing is attributed to the founder until HAK Plus approves the wording. |
| Vision and mission | About | No official statements supplied; placeholders. |
| Founder name, message, vision, mission | About | Dummy copy written for layout (D-293, D-296); the founder name "Jaish Badlani" is client-supplied (D-301) and no longer `data-proto`, not HAK Plus statements or people. Replace with the official name and wording before launch. |
| Giftmates supporting paragraphs | About | Two dummy paragraphs under the Giftmates lead (D-302, `data-proto`). Replace with approved copy. |
| Milestones | About | Seven illustrative milestones with dummy years (2014, 2016, 2017, 2019, 2021, 2023, 2025; `data-proto`); 2017 wholesale, 2021 online range and 2025 greener range are dummy additions (D-296, D-297). Confirm, correct or replace, and supply the real years. |
| Roadmap | About | Four proposed themes from the reference (reach, sourcing partnerships, digital experiences, responsible gifting), worded without dates, targets or commitments. HAK Plus to approve or replace. |
| Capabilities text | About | Written from facts already on the site (in-house printing, engraving, embroidery; checks before packing; UAE delivery). Confirm the range wording and any further capabilities. |
| Team description | About | "Account managers, designers, print technicians and logistics specialists…" comes from the client reference (D-288); confirm the roles. |
| "View certificates" | About | In the client reference but left out: no certificate files or page exist. Add the link (to the files or a certificates page) when they do. |
| "Explore our services" | About | No services page exists; links to the homepage printing section until one does. |
| Showroom address, hours and photo | Contact | Unknown. The card says to call for the address. |
| Headquarters and showroom photos or map | Contact | None available. Each card shows a dashed "Map or storefront photo" slot (`data-co-place-media`); replace it with the real photo or map image. |
| Online booking page | Contact | Unknown. Set `BOOKING_URL` in corporate.js: the button then opens the booking page in a new tab and the note reads "You will choose an available date and time on our booking page, which opens in a new tab." (the mock-up text). Until then it opens the meeting request form and says the team confirms by email. |
| Working days | Contact | The footer gives "9 AM to 6 PM" without days. |
| Map | Contact | No embedded map. "Get directions" opens a Google Maps search for the footer address. Replace it with the exact pin link once HAK confirms it. |
| Openings | Careers | The three roles and their details are illustrative, taken from the client design. Replace them with live vacancies, or leave the list empty to show the empty state. |
| Benefits | Careers | No specific benefits are promised; the card says they are shared during hiring. |
| Privacy wording | Contact, Careers | Short notes link to the privacy policy, which doesn't exist yet. Legal review is needed, especially for CV retention. |
| Careers contact email | Careers | Unknown. The failure message points to the Contact page instead. |

## Client photographs needed (About us)

| Subject | Where | Ratio | Now |
|---|---|---|---|
| Showroom or headquarters | "More than corporate gifts", beside the text | 4:3 | Not placed since D-307 (client removed the photo from this section) |
| In-house printing and branding (machinery or process) | "The expertise behind every order" | 4:5 (4:3 below 1024 px) | Stand-in since D-303: `blog/choose-printing-method.webp` |
| Founder portrait | Founder section | 4:5 | Supplied by the client (D-304): `brand/founder-portrait.webp`, 747 × 1000, white backdrop multiplied onto an indigo 100 frame (D-305). The silhouette `placeholders/founder-portrait.svg` stays in the repo as a fallback |
| Team photograph | "The people behind HAK Plus", across the container | 21:8 (16:9 below 1024 px) | Supplied by the client (D-303): `brand/hak-plus-team.webp`, 2002 × 786 (sharper original, D-310) |
| Historical photos (optional) | Not placed (timeline is text only) | — | — |
| Warehouse or fulfilment (optional) | Not placed since D-295 | — | — |
| Certification logos or certificates | Beside the intro text | square marks |

Registered Giftmate artwork is already in place (D-280).

## Backend dependencies

1. Contact form endpoint, which routes to the right team by subject and sends an acknowledgement email. Add spam protection (honeypot or CAPTCHA) on the server.
2. Careers endpoint with secure file storage for CVs: server-side checks of file type and size, virus scanning, access limited to HR, a retention period stated in the privacy policy, and deletion on request.
3. A vacancies source (HR system or CMS) that publishes openings and their details, including when there are none.
4. The meeting and callback requests reuse the existing dialogs, which also have no backend yet.
5. Privacy policy and consent text from legal.

## Test results (3 Dec 2026, Chromium via Playwright)

All 45 automated checks passed:
- **Layout:** no horizontal scroll at 320, 375, 768, 1024, 1280, 1440, 1920 and 2560 px, left-to-right and right-to-left, on all three pages.
- **Structure:** one H1 per page, every image has alt text (decorative images use an empty alt), every field has a label, no duplicate IDs, and the correct navigation item is marked as the current page.
- **Contact:**
  - Topic chips fill the Subject, and changing the Subject updates the chips.
  - An empty submit lists 5 fields and moves focus to the summary.
  - Optional phone isn't flagged.
  - Email and phone format errors show, and clear while typing.
  - Sending shows the loading state and ignores a double click.
  - Failure is shown honestly, with the input kept; "Try again" resubmits.
  - The demo success message works.
  - The meeting dialog opens from the panel.
- **Careers:**
  - Job details expand.
  - "Apply for this role" preselects the role, keeps typed data, scrolls to the form and moves focus to the first empty field.
  - "Submit your CV" sets a general application.
  - Upload rejects a PNG and a file over 5 MB, accepts a PDF, and supports remove, replace and drag and drop. Read failure and retry work.
  - A missing salary format is flagged.
  - Failure keeps all data and the CV.
  - There is no newsletter tick box.
  - The empty state appears with only "General application" in the list.
- **About (D-286, 7 Dec 2026):** no horizontal scroll at 320, 375, 390, 768, 1024, 1280, 1440, 1920 and 2560 px, left-to-right and right-to-left; one H1; no duplicate IDs; every image has alt text; timeline intro sticky only from 1280 px; "Book an online meeting" opens the meeting dialog; no script errors. Heading and eyebrow colours on the homepage, Contact, Careers and listing pages are unchanged after the `.hk-on-dark` exemption.
- **Homepage:** links to all three pages.
- No script errors on any page.

Not yet tested: screen readers (NVDA, VoiceOver), real touch devices, Safari and Firefox, and Arabic copy (the Arabic switch only flips the direction; there are no translations yet).

Screenshots: `documentation/screenshots/corporate-pages-v2220/` contains each page at desktop (1440), tablet (768) and mobile (390), plus the contact failure state, CV upload, empty openings and the design-system section.

Section backgrounds (D-248): only the homepage's white, cool grey (`--hk-color-bg-alt`) and dark navy newsletter. The brief asked for "Explore open positions" in the Careers hero; with the shared banner it no longer appears there, and the openings sit one section below.

**D-501 (15 Dec 2026):** the callback option and form were removed from Contact us; two options remain, Send a message and Book an online meeting.

**D-525 (15 Dec 2026):** Book an online meeting shows its request form inside the tab (`data-co-form="meeting"`, endpoint `ENDPOINTS.meeting`), not in a popup. Buttons with `data-co-meeting-go` on this page lead to it. This replaces the notes above about the meeting dialog on Contact us.

**D-526 (15 Dec 2026):** "Book an online meeting" on other pages links to `contact.html#meeting`, except on pages with work in progress (product, gift set, sample kit, cart, checkout, quote, registration), which keep the popup.

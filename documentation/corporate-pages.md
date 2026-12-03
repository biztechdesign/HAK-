# Corporate pages: About us, Contact us, Careers

Version 2.27.2 · 3 Dec 2026 · decisions D-240, D-242, D-244 to D-259

Pages: `about.html`, `contact.html`, `careers.html`. They are built from the homepage shell (top bar, header, menu, newsletter, footer, dialogs), so the shared parts match the other pages exactly. Page styles live in `assets/css/corporate.css` and behaviour in `assets/js/corporate.js`. Global tokens and the homepage design are unchanged. On `index.html`, `products.html` and `product.html` only link targets changed: "About us", "Contact us", "Careers" and "More about us" now open the new pages.

The client Figma files ("HAKPLUS — About Us / Contact Us / Careers — Editable") could not be opened (the Figma connector is not authorised), so the layout follows the written brief. Compare with the Figma files once they are available.

Icons are Material Symbols Rounded at weight 300, the weight the client approved on 25 Nov 2026. The brief asks for 200.

## Page structure

| Page | Sections |
|---|---|
| About us | Breadcrumb · photo banner (H1 and one line, the listing-page component) · homepage trust bar · "Who we are" story beside a photo, with the certification marks (D-250, client reference) · achievements with a rule above each figure · values on cool grey as a ruled list beside the heading · the homepage "Your brand, brought to life" section, with "Explore customisation" as its head button · services beside the homepage bulk-order card style with the client's thumbs-up GiftMate mascot ("Get in touch") · "Shop by category" with six homepage category cards and "View all categories" beside the title · FAQ (four questions, white) · newsletter · footer |
| Contact us | Breadcrumb · the listing page's photo banner with H1 "Let's connect." and one line · form (wider column) with "What can we help with?" topic chips that fill the Subject, and the contact details panel (fixed 22–24 rem, cool grey, sticky on desktop; "Book an online meeting" primary, "Request a callback" secondary) · "Visit us": headquarters and showroom cards with a dashed "Map or storefront photo" slot and directions · newsletter · footer. No mascot and no extra help banner. |
| Careers | Breadcrumb · photo banner (H1 and one line) · "Why work with us" (five cool grey tiles) · current openings (expandable rows with a grey details panel) or the empty state, ending with the "Don't see a suitable position?" band on cool grey · one application form for every role and for general CVs, with three "what happens next" steps beside it · newsletter · footer |

## Components

**Same as the homepage (D-242): any section that also appears on the homepage uses the homepage markup and styling unchanged:** trust bar (`.hp-benefits`), About band with certification marks (`.hk-about-band`), "Your brand, brought to life" steps (`.hk-steps4`), bulk-order card with the animated mascot (`.hk-bulk-card--mascot`, inside `.hk-biz-split`), category cards with `.hk-cat-more`, and section heads (`.hk-split-head--v2` with `.hk-btn-soft`).

**Also reused without change:** breadcrumb, buttons (primary, secondary, ghost, loading), fields, select, textarea, required and optional labels, field errors, alerts, accordion (FAQ and job details), progress bar, the homepage trust bar markup, category cards (hexagon frame), certification marks, editorial links with a trailing arrow, the meeting and callback dialogs, newsletter, footer, WhatsApp button.

**New, shown in the design system under "Corporate pages":**
- Editorial page hero (`.hk-co-hero`), with a compact variant for Contact us
- Achievement strip (`.hk-co-stats`)
- Open icon composition (`.hk-co-icons`): icon in a tinted hexagon using the category tones, no card
- Services list (`.hk-co-service`), shown beside the homepage bulk-order card (`.hk-bulk-card--mascot`)
- Contact details panel (`.hk-co-info`) and location card (`.hk-co-place`)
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
| 10+ years, 5,000+ clients, 10,000+ products, 95% | About, achievements | Figures from the client design; not verified. The 95% label ("Client satisfaction") is a guess, and its source is needed. |
| Team photography for the About hero and story | About | None available. Product scenes stand in (`events/conferences-and-seminars.webp` in the banner, `gifting/welcome-kits.webp` beside "Who we are"). |
| Workplace photography for Careers | Careers hero | None available. `events/corporate-meetings.webp` stands in. |
| Certificates | About | Placeholder marks, the same as the homepage. Need the real certificates and their numbers, or remove the section. |
| FAQ answers | About | Written from facts already on the site. Minimum order quantities and shipping outside the UAE still need HAK's actual policy. |
| Showroom address, hours and photo | Contact | Unknown. The card says to call for the address. |
| Headquarters and showroom photos or map | Contact | None available. Each card shows a dashed "Map or storefront photo" slot (`data-co-place-media`); replace it with the real photo or map image. |
| Working days | Contact | The footer gives "9 AM to 6 PM" without days. |
| Map | Contact | No embedded map. "Get directions" opens a Google Maps search for the footer address. Replace it with the exact pin link once HAK confirms it. |
| Openings | Careers | The three roles and their details are illustrative, taken from the client design. Replace them with live vacancies, or leave the list empty to show the empty state. |
| Benefits | Careers | No specific benefits are promised; the card says they are shared during hiring. |
| Privacy wording | Contact, Careers | Short notes link to the privacy policy, which doesn't exist yet. Legal review is needed, especially for CV retention. |
| Careers contact email | Careers | Unknown. The failure message points to the Contact page instead. |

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
- **About:** the FAQ opens one answer at a time.
- **Homepage:** links to all three pages.
- No script errors on any page.

Not yet tested: screen readers (NVDA, VoiceOver), real touch devices, Safari and Firefox, and Arabic copy (the Arabic switch only flips the direction; there are no translations yet).

Screenshots: `documentation/screenshots/corporate-pages-v2220/` contains each page at desktop (1440), tablet (768) and mobile (390), plus the contact failure state, CV upload, empty openings and the design-system section.

Section backgrounds (D-248): only the homepage's white, cool grey (`--hk-color-bg-alt`) and dark navy newsletter. The brief asked for "Explore open positions" in the Careers hero; with the shared banner it no longer appears there, and the openings sit one section below.

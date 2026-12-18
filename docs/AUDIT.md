# Dott.ssa Gaia Zocaro: website audit and redevelopment proposal (Stage 1, Phase A)

Audit date: 18 December 2026. Source: the live site `https://dottoressazocaro.com/`, its XML sitemaps, its public WordPress REST API, the rendered HTML of every sitemap URL (80 of 80 returned 200) and Lighthouse mobile runs.
Full machine-readable URL inventory: [`url-inventory.csv`](./url-inventory.csv).

> Everything below about the business is taken from the live website. Nothing has been invented. Items marked **VERIFY** must be confirmed by the owner before launch.

---

## 1. Current website structure

**Platform:** WordPress with Astra and Elementor Pro (page builder), Rank Math SEO, Complianz (cookie consent / TCF), GTM4WP (Google Tag Manager `GTM-WBSV4F9T`), Site Kit, Click-to-Chat for WhatsApp, WP Google Maps, Smush, SiteGround Optimizer and Security. Hosted on SiteGround (nginx).

**Main navigation (current):**
Home · Chi sono · Trattamenti viso · Medicina Estetica (Trattamenti iniettabili, Peeling biorivitalizzazione, Trattamenti laser, Mesoterapia, Carbossiterapia, Trattamenti PRP) · Terapia del dolore · Criolipolisi · Blog · Contatti

**Content volume:** 17 pages and 65 posts.

| Type | Count | Notes |
|---|---|---|
| Home | 1 | `/` |
| Doctor profile | 1 | `/medico-estetico-torino/` |
| Treatment hub | 1 | `/trattamenti-medicina-estetica-torino/` |
| Treatment category pages | 7 | `/trattamenti-medicina-estetica-torino/{category}/` |
| Service area pages | 2 | `/terapia-del-dolore/`, `/criolipolisi/` |
| Blog index | 1 | `/blog-di-medicina-estetica/` (7 paginated pages) |
| Contact | 1 | `/contatti-medico-estetico-torino/` |
| Legal | 2 | `/privacy-e-policy-ue/`, `/cookie-policy-ue/` (Complianz-generated) |
| Form "thank you" page | 1 | `/richiesta-inviata-con-successo/` (indexable, should not be) |
| Posts: treatment pages | about 44 | root-level slugs, e.g. `/filler-labbra/`, `/botox-fronte-a-torino/` |
| Posts: informational articles | about 21 | root-level slugs, e.g. `/il-botox-quanto-costa/` |

All 65 posts sit in the default category "Senza categoria". WordPress has no real taxonomy; "treatment vs article" is my proposed split (see the CSV).

## 2. Existing URL inventory (summary)

All 80 sitemap URLs return 200 with trailing slashes. The canonical host is `https://dottoressazocaro.com` (no `www`). `www` 301-redirects to the apex domain, and URLs without a trailing slash 301 to the version with one.

**Legacy URLs that already redirect, or still resolve, outside the sitemap:**

- `/services/carbossiterapia/` and `/services/trattamenti-iniettabili/` → 301 to the category pages (left over from the theme template)
- `/home-2/` → 301 to `/`
- `/feed/` (RSS) and `/category/senza-categoria/` → 200
- `/blog-di-medicina-estetica/page/2/` to `/page/7/` → 200

**Slug collisions (an existing bug):** `/criolipolisi/` and `/terapia-del-dolore/` each exist as both a WordPress page and a post. The page wins, so the two posts (about 15 KB of written content each) can't be reached. Both URLs are also listed twice in the sitemaps.

## 3. Main problems and opportunities

### Content and trust
1. **An unsupported claim on the homepage:** "Trattamenti laser… Questi trattamenti permettono un risultato garantito." This conflicts with Italian rules on healthcare advertising and with the brief. **Remove.**
2. **Credential wording:** the bio says "Ho ampliato la mia formazione con un Master in Medicina Estetica", while the credentials list shows "Master di Medicina Estetica Agorà, 2025/in corso". The wording should make clear the master is still in progress. **VERIFY.**
3. **Prices are published** on some articles (e.g. Botox "220 € e 400 € a zona", Laser CO2 "150 € – 600 €"). **VERIFY** that these are current and approved. In the new CMS they become editable text, not hardcoded values.
4. **Imagery:**
   - About 19 of the 80 original media files are named `ChatGPT-Image-…` (AI-generated). They are used as hero and featured images across most treatment pages.
   - Theme demo images (`lotus-spa-template-*`, `neve-doctors-*`, `pexels-*`) are still in the library.
   - At least one file looks downloaded from another clinic's site (`prp-capelli-trattamento-calvizia-parma-…webp`), and others look copied from the web (`Ossigeno-ozonoterapia-1110x630-1.jpg`, `Terapia-del-dolore-con-farmaci-1024x502-1.jpg`).
   - There is a "prima e dopo" image for Russian lips (`Trattamento-delle-labbra-russe_-prima-e-dopo.png`).
   - Licensing, provenance and patient consent must be confirmed. **None of these images will be carried into the new design by default.**
5. There are **no professional photos** of the doctor or the practice interior; the bio page uses a Voltaire quote image. Authentic photography would be the biggest single trust improvement.
6. **Keyword cannibalisation:** several URLs compete for the same search intent:
   - filler labbra Torino ×3: `/filler-labbra-torino/`, `/filler-labbra-torino-2/`, `/filler-labbra/`
   - biorivitalizzazione viso ×3: `/biorivitalizzazione-viso/`, `-2/`, `-torino/`
   - botox fronte ×2
   - PRP viso ×2
   - acido polilattico ×2
   - laser CO2 rughe ×2
   - cicatrici acne ×3

   Stage 1 **preserves them all** to protect current rankings. Consolidating them (merge plus 301) is a separate SEO decision for after launch, once there is Search Console data.
7. **Orphaned treatment content:** none of the 7 category pages, nor `/criolipolisi/` or `/terapia-del-dolore/`, links to any of the 44 detailed treatment posts. Those posts are reachable only through blog pagination and the sitemap. CMS-driven category-to-treatment linking fixes this structurally.

### UX
8. The navigation mixes "Trattamenti viso" and "Medicina Estetica" (overlapping concepts), and there is no route by concern or body area.
9. There is no visible appointment journey beyond WhatsApp and a phone number. The contact form lacks a phone field, a health-data warning and accessible error states, and it redirects to an indexable thank-you page.
10. There are no opening hours: "Si riceve su appuntamento" is the only availability statement.

### SEO
11. **63 of 65 post pages have no `<h1>`**: the post title is rendered as an `<h3>`. Most category pages also lack an H1. This is easy to fix and a meaningful win.
12. Titles and meta descriptions exist on almost every page (Rank Math) and are worth **preserving as the starting values**. The cookie policy has no description.
13. Structured data is generic: `Organization`, `WebSite`, `BlogPosting`, `BreadcrumbList`. There is no `MedicalClinic` or `Physician` markup, and no `PostalAddress` or `geo`. Breadcrumbs exist only on posts.
14. `/richiesta-inviata-con-successo/` is indexable and in the sitemap.
15. Every page is `index, follow`, which is correct. robots.txt is the WordPress default and points to `sitemap_index.xml`.
16. Image alt text is generally present (only about 6 empty alts across the site).

### Technical and performance (Lighthouse mobile, simulated throttling)

GTM and Maps were blocked in the test environment, so the real-world figures are likely somewhat worse.

| Page | Perf | A11y | Best Practices | SEO | LCP | Total weight |
|---|---|---|---|---|---|---|
| `/` | 65 | 98 | 96 | 92 | **21.8 s** | **8.5 MB** |
| `/filler-labbra/` | 73 | 100 | 96 | 92 | 7.5 s | 1.2 MB |

- The homepage hero is an Elementor background slideshow of four PNGs of 1.3–2.3 MB each. Lighthouse estimates about 7 MB of savings from modern image formats alone.
- Each page loads 6 stylesheets and 21 scripts, 3 icon-font files (Elementor eicons and Font Awesome, about 260 KB) and render-blocking CSS (an estimated 1–1.8 s).
- **Security headers:** there is no HSTS, Content-Security-Policy, Referrer-Policy or Permissions-Policy. `http://` could not be tested from this environment.
- **Exposed attack surface:** the site exposes its REST API, plugin namespaces and an `mcp` endpoint publicly. This isn't relevant after migration, but it is worth closing on the old site while it remains live.

## 4. Content worth preserving

All of the following are imported into the new CMS. Clinical text stays subject to doctor review.

- **Practice NAP:** Dott.ssa Gaia Zocaro, Corso Galileo Ferraris 16, 10121 Torino · +39 338 330 4716 · info@dottoressazocaro.com · P. IVA 12164050010 · "Si riceve su appuntamento" · WhatsApp `wa.me/393383304716`.
- **Socials:**
  - Instagram `@dott.ssa_gaia_zocaro`
  - Facebook (profile id 61584090719580)
  - YouTube channel `UCiGlZAsAH0lMVSn6-htyx5Q`
  - TikTok and X icons appear on the site, but their URLs were not found. **VERIFY.**
- **Doctor credentials** (as published):
  - Laurea Magistrale in Medicina e Chirurgia, Università degli Studi di Torino, 2013–2019, 110/110 e lode
  - Specializzazione in Anestesia, Rianimazione, Terapia intensiva e del Dolore, Università del Piemonte Orientale (Novara), 2019–2024, 70/70 e lode
  - Istruttrice Corsi di Rianimazione Pediatrica (Bologna, May 2025)
  - Master di Medicina Estetica Agorà, Milano, 2025–in corso
  - Current hospital work at Ospedale Maria Vittoria, Torino

  **VERIFY** all of these, and the doctor's registration with the Ordine dei Medici di Torino (the registration number is usually shown on Italian medical websites).
- **Philosophy and first visit text** (bio page), the **approach** and **service summary** (homepage), and the **contact FAQ** (5 questions, including the 24-hour cancellation policy and a visit length of 20–30 minutes).
- **All 65 posts and their Rank Math titles and descriptions.** This is the site's main organic search asset; they have been published at a rate of about 2–3 per week since November 2025.

## 5. Recommended new website structure

**Principle: keep every valuable URL exactly as it is.** The redesign changes templates, not addresses.

```
/                                              Home
/medico-estetico-torino/                       Doctor profile (kept)
/trattamenti-medicina-estetica-torino/         Treatment directory, filterable by category (kept)
  /trattamenti-iniettabili/                    Category (kept)
  /peeling-biorivitalizzazione/                Category (kept)
  /trattamenti-laser/                          Category (kept)
  /mesoterapia/                                Category (kept)
  /carbossiterapia/                            Category (kept)
  /trattamenti-prp/                            Category (kept)
  /trattamenti-viso-di-medicina-estetica/      Category (kept; "viso" overview)
/terapia-del-dolore/                           Category with root-level URL (kept)
/criolipolisi/                                 Category with root-level URL (kept)
/{treatment-slug}/                             ~44 treatment pages at root (all kept)
/{article-slug}/                               ~21 articles at root (all kept)
/blog-di-medicina-estetica/                    Articles index (kept) + /page/N/
/contatti-medico-estetico-torino/              Contact (kept)
/privacy-e-policy-ue/  /cookie-policy-ue/      Legal (kept; drafts for legal review)
/note-legali/                                  NEW: legal information (draft)
/accessibilita/                                NEW: accessibility statement (draft)
/feed/                                         301 -> /feed.xml (RSS for articles)
```

- Category pages list their treatments, which fixes the orphaned content.
- Every treatment page links back to its category and to related treatments.
- The navigation becomes: **Chi sono · Trattamenti** (mega-menu by category) **· Terapia del dolore · Criolipolisi · Blog · Contatti**, with a persistent "Prenota una visita" CTA and a phone/WhatsApp action on mobile.

**Redirects (301):**

| From | To |
|---|---|
| `/richiesta-inviata-con-successo/` | `/contatti-medico-estetico-torino/` (the new form confirms inline) |
| `/home-2/` | `/` |
| `/services/carbossiterapia/` | `/trattamenti-medicina-estetica-torino/carbossiterapia/` |
| `/services/trattamenti-iniettabili/` | `/trattamenti-medicina-estetica-torino/trattamenti-iniettabili/` |
| `/category/senza-categoria/` and `/category/:slug/` | `/blog-di-medicina-estetica/` |
| `/author/:slug/` | `/medico-estetico-torino/` |

Redirects are also manageable from the CMS (Payload redirects plugin), so the owner can add more later without a deployment.

**Slug collisions:** the hidden post contents for `/criolipolisi/` and `/terapia-del-dolore/` are imported as drafts so the doctor can merge them into the category page body. No URL changes.

## 6. SEO preservation strategy

1. **Identical URLs** with trailing slashes (`trailingSlash: true` in Next.js). Apex-domain canonical, with `www` → apex 301 configured on Vercel.
2. **Import the existing title, description and slug** of every page into the CMS SEO fields, so day-one metadata matches what Google already indexes (minus the brand-suffix inconsistencies, which the owner can tidy in the CMS).
3. **One `<h1>` per page**, a semantic heading hierarchy, breadcrumbs (visible and `BreadcrumbList`) on all inner pages.
4. **Structured data from verified CMS fields only:** `MedicalClinic` (practice: name, address, phone, geo if provided, url, sameAs socials), `Physician` (Dott.ssa Zocaro, linked to the clinic), `MedicalProcedure`-light / `WebPage` for treatments, `BlogPosting` for articles, `FAQPage` only where FAQs are visible on the page. No ratings or reviews.
5. **XML sitemap and robots.txt** generated from CMS content (published documents only). The old `sitemap_index.xml`, `post-sitemap.xml` and `page-sitemap.xml` 301 to `/sitemap.xml` so Search Console doesn't hit 404s.
6. **Launch checklist:**
   - Crawl the old site, diff it against the new site and assert 0 × 404 for inventory URLs (an automated Playwright test is included).
   - Submit the new sitemap in Search Console and watch Coverage and 404s for 4–6 weeks.
7. **Keep WordPress media URLs** (`/wp-content/uploads/...`) from turning into 404s where they rank in Google Images: optional redirects to the new media for images that are kept.

## 7. Missing information requiring owner approval

| # | Item | Why it matters |
|---|---|---|
| 1 | Confirmation of all credentials above; Ordine dei Medici registration number; how to describe the master in progress | Doctor profile, `Physician` schema, healthcare advertising rules |
| 2 | Professional portrait(s) of the doctor and photos of the practice (or permission to use the existing `Doctor-*.jpg` files, if they are genuine) | Trust; the design uses labelled placeholders until then |
| 3 | Licensing and provenance of the existing images (AI-generated, template stock, possibly third-party); consent for any before/after image | Legal; the new site starts **without** them |
| 4 | Opening or reception hours (or confirmation that "su appuntamento" is all we publish) | Contact page, schema `openingHours` |
| 5 | Whether the WhatsApp number (+39 338 330 4716) stays the public contact | CTA buttons |
| 6 | Notification email recipient for form enquiries; a Resend account and a verified sending domain (optional) | Contact form delivery |
| 7 | GA4 measurement ID; confirmation of whether the existing GTM container `GTM-WBSV4F9T` stays | Analytics loads only after consent |
| 8 | Legal entity details for "Note legali" and the privacy policy (data controller, DPO if any, retention policy) and legal review of the drafts | GDPR |
| 9 | Clinical review of all imported treatment and article text, and approval of published prices | Healthcare communication rules |
| 10 | Logo in vector format (the library contains only Canva-style "Black-and-White-Minimalist-Professional-Initial-Logo" exports and a favicon) | Brand identity |
| 11 | Decision on consolidating the duplicate or cannibalising URLs (recommended after launch) | SEO |
| 12 | Hosting accounts: Vercel team, managed PostgreSQL provider (recommendation below), domain DNS access | Deployment |

---

## 8. Technical architecture

| Layer | Choice | Version (checked 18 Dec 2026) |
|---|---|---|
| Framework | Next.js App Router, React, strict TypeScript | next 16.5, react 19.3 |
| CMS | Payload CMS, installed **inside** the Next.js app (`/admin`, `/api`) | payload 3.97 (peer: next ≥ 16.4.5 < 17) |
| DB | PostgreSQL through `@payloadcms/db-postgres` (Drizzle under the hood: one data layer, no Prisma) | 3.97 |
| Rich text | `@payloadcms/richtext-lexical` | 3.97 |
| Media | `@payloadcms/storage-vercel-blob` in production; local disk in development | 3.97 |
| Email | `@payloadcms/email-resend` when `RESEND_API_KEY` is set; otherwise a console/no-op fallback, with enquiries always saved in the DB | 3.97 |
| SEO | `@payloadcms/plugin-seo`, `@payloadcms/plugin-redirects`, Next.js Metadata API, `sitemap.ts`, `robots.ts` | |
| Styling | Tailwind CSS v4 with CSS design tokens; `next/font` (self-hosted Google fonts) | tailwind 4.3 |
| UI | lucide-react; `motion` (Framer Motion) only for small reveals, respecting `prefers-reduced-motion` | |
| Validation | Zod (form schema shared between client and server) | zod 4 |
| Tests | Playwright (journeys, SEO assertions, URL preservation, a11y via axe), `tsc`, ESLint, Prettier | |

**Recommended managed Postgres:** Neon (Vercel Marketplace integration) or Supabase. Both work with the official adapter. Use the pooled connection string for the app and run migrations against the direct connection.

**Rendering:** pages are statically generated, with on-demand revalidation (`revalidatePath`/`revalidateTag` from Payload `afterChange` hooks), so they're fast, crawlable and update within seconds of publishing.

**Routing:** a single root `[slug]` route resolves, in order: page → root-level category → treatment → article. Slug uniqueness is enforced **across** collections by a validation hook, which prevents the collision bug the WordPress site has.

**Payload collections:** `users` (roles: admin, editor), `media`, `treatments`, `treatment-categories`, `articles`, `pages`, `faqs`, `enquiries` (admin-only read; retention field), plus plugin `redirects`.
**Globals:** `site-settings` (practice name, logo, NAP, socials, navigation, footer, default SEO, analytics IDs), `doctor-profile`, `homepage`.
Drafts and versions are enabled on treatments, articles, pages and the homepage.

**Content migration:** a re-runnable script (`scripts/import-wordpress.ts`) pulls the public WordPress REST API into Payload. It preserves slugs, dates and Rank Math title and description, and converts HTML to Lexical. By default it imports everything as **drafts flagged "revisione clinica richiesta"**, so nothing clinical is published without the doctor's approval. Images are not imported unless explicitly enabled.

**Forms:** a Server Action takes the input through a Zod schema, a honeypot field, a minimum fill-time check, per-IP rate limiting (DB-backed, so it works across serverless instances), stores the enquiry and notifies by email. There is a visible warning not to send health data, and privacy-notice consent.

**Consent and analytics:** a first-party consent manager (necessary / statistics / marketing) that stores its choice in a cookie and has a "Preferenze cookie" link in the footer for withdrawing consent. GTM/GA4 is injected **only** after statistics consent, with Google Consent Mode v2 defaults set to denied. A `track()` helper pushes PII-free events to `dataLayer`: `form_submit`, `phone_click`, `whatsapp_click`, `appointment_cta_click`, `treatment_view`, `cta_click`.

**Security:**
- HSTS, CSP, Referrer-Policy, Permissions-Policy and X-Content-Type-Options headers.
- Payload access control: public read of published documents only; enquiries admin-only.
- Login lockout (`maxLoginAttempts`), and secrets only in environment variables.
- `npm audit` in CI.

## 9. Implementation plan

| Phase | Deliverable |
|---|---|
| B | Design tokens (ivory/taupe/charcoal palette, Cormorant Garamond headings + Inter body), base UI kit, header/mobile menu/footer, homepage with placeholder-safe content |
| C | Payload config, Postgres (local Docker/system Postgres for development), collections, globals, access control, seed script with verified NAP, WordPress importer |
| D | Doctor profile, directory, category, treatment and article templates, contact, legal drafts |
| E | Metadata, sitemap, robots, JSON-LD, redirects, contact form, consent, analytics helpers |
| F | Playwright suites (journeys, 5 viewports, axe a11y, URL preservation), Lighthouse, typecheck, lint, build |
| G | Vercel config, `.env.example`, deployment/migration/backup/rollback docs. **No production deployment without your approval.** |

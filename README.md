# Dott.ssa Gaia Zocaro – sito web

New website for the medical-aesthetics and pain-therapy practice of Dott.ssa Gaia Zocaro (Torino), replacing the WordPress site at https://dottoressazocaro.com while keeping all of its URLs.

The public site is in Italian. This README and the technical docs are in English. The editors' guide is in Italian ([docs/GUIDA-CMS.md](docs/GUIDA-CMS.md)).

| Document | Purpose |
|---|---|
| [docs/AUDIT.md](docs/AUDIT.md) | Audit of the old site, new structure, SEO strategy, architecture, open questions |
| [docs/url-inventory.csv](docs/url-inventory.csv) | Every legacy URL and what happens to it (tested automatically) |
| [docs/import-report.md](docs/import-report.md) | WordPress import result with phrases flagged for clinical review |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Vercel, database, media storage, migrations, domain cut-over, backups, rollback |
| [docs/ANALYTICS.md](docs/ANALYTICS.md) | Consent, GTM/GA4 events, Search Console, Google Ads conversions |
| [docs/LAUNCH-CHECKLIST.md](docs/LAUNCH-CHECKLIST.md) | What must be approved and verified before go-live |
| [docs/GUIDA-CMS.md](docs/GUIDA-CMS.md) | Guida al pannello di amministrazione (italiano) |

## Stack

- **Next.js 16** (App Router, React 19, TypeScript strict), ISR with on-publish revalidation
- **Payload CMS 3** in the same app (`/admin`), **PostgreSQL** via `@payloadcms/db-postgres` (Drizzle; no Prisma)
- **Vercel Blob** for media (`@payloadcms/storage-vercel-blob`), **Resend** for optional email notifications
- Tailwind CSS 4, Lucide icons, Motion (subtle, reduced-motion aware), Zod
- ESLint, Prettier, Playwright (+ axe-core) for unit, e2e, accessibility, SEO and security tests

## Local development

Requirements: Node 22.23+ (see `engines`), PostgreSQL 15+.

```bash
cp .env.example .env          # then fill DATABASE_URL and PAYLOAD_SECRET
npm install
npm run dev                   # http://localhost:3000 – schema is auto-synced on a local DB
```

Load content:

```bash
npm run seed                  # site settings, navigation, categories, homepage, contact/legal page drafts
npm run import:wordpress      # imports the old site's treatments and articles as drafts "Da revisionare"
npm run import:wordpress -- --publish-for-local-preview   # local DB only: publish imports to preview them
```

Then open http://localhost:3000/admin and create the first user (it becomes an administrator).

> Behind an HTTP proxy, Node's `fetch` needs `NODE_USE_ENV_PROXY=1` for the importer.

## Scripts

| Script | What it does |
|---|---|
| `dev` / `build` / `start` | Next.js development server, production build, production server |
| `ci` | `payload migrate && next build` – the Vercel build command |
| `lint`, `typecheck`, `format`, `format:check` | ESLint, `tsc --noEmit`, Prettier |
| `generate:types`, `generate:importmap` | Regenerate `src/payload-types.ts` / admin import map after schema changes |
| `migrate`, `migrate:create <name>` | Apply / create database migrations (`src/migrations`) |
| `seed` | Idempotent base content; `-- --force` overwrites seeded globals |
| `import:wordpress` | One-off WordPress import (`--overwrite` refreshes unapproved drafts) |
| `test`, `test:unit`, `test:e2e` | Playwright: all suites / unit only / browser + HTTP suites |

## Project structure

```
src/
  app/(frontend)/        public site: layout, home, catch-all [...path], treatments, blog, doctor, contact
  app/(payload)/         Payload admin + REST API (GraphQL disabled)
  app/cron/              protected scheduled jobs (enquiry retention)
  app/robots.ts          robots.txt (indexing is opt-in, see below)
  collections/, globals/ Payload schema (Italian admin labels)
  access/, hooks/, fields/  access control, revalidation, slug uniqueness, clinical-review gate
  components/            ui, layout, homepage, treatments, articles, templates, contact, consent, shared
  lib/data/              server-only data access (draft-aware)
  lib/seo/               metadata, JSON-LD, legacy redirects, indexing policy
  lib/analytics/         consent cookie + PII-free event helper
  migrations/            database migrations (production schema changes only through these)
scripts/                 seed and WordPress importer
tests/unit, tests/e2e    Playwright suites
```

### URL model

All URLs keep the old trailing slash. Treatments, articles, standard pages and the two "root" categories (`/criolipolisi/`, `/terapia-del-dolore/`) live at `/<slug>/`, resolved by `src/app/(frontend)/[...path]`. A hook keeps slugs unique across collections. Other categories live at `/trattamenti-medicina-estetica-torino/<slug>/`. Retired WordPress URLs redirect with 301s (`src/lib/seo/legacyRedirects.ts`), and administrators can add more in the admin (*Redirect*).

### Content safety rules built into the CMS

- Treatments and articles cannot be **published** until *Revisione clinica* is set to **Approvato dal medico**. Imported content starts as drafts.
- Legal pages show a visible "bozza" notice until *Revisionato da consulente legale* is ticked.
- Media require alt text and carry an *Immagine generata con IA* flag; AI images must never depict the doctor or patients.
- Enquiries are readable only by administrators and are purged after the retention period (Site Settings → Richieste).

### Indexing policy

Search engines are blocked (robots.txt `Disallow: /` and `noindex`) **unless** `ALLOW_INDEXING=true` is set at build time on a production deployment. Set it only on the approved live production deployment. Preview deployments can never be indexed.

## Testing

```bash
npm run test:unit                         # no server needed
npm run test:e2e                          # starts/reuses `npm run dev`; needs seeded + imported DB
npm run build && PORT=3100 npm start &    # recommended: test the production build
PLAYWRIGHT_BASE_URL=http://localhost:3100 npm test
```

Suites: legacy URL preservation (every row of `docs/url-inventory.csv`), SEO (titles, descriptions, canonicals, single H1, JSON-LD, sitemap, robots, RSS, 404), accessibility (axe WCAG 2.2 AA at 390 and 1440 px, skip link, menus, FAQ), responsive (360/390/768/1024/1440, no overflow), contact form (validation, honeypot, timing, rate limit, storage), security (headers, API access control, preview, cron, GraphQL), journeys and consent.

- Consent tests run only against a build with an analytics ID and `EXPECT_ANALYTICS=true`.
- Set `EXPECT_INDEXING=true` when testing a build made with `ALLOW_INDEXING=true`.
- Contact-form tests create enquiries with `@example.test` addresses. The global teardown deletes them, on local databases only.

## Deployment

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). Nothing is deployed automatically from this repository, and the live domain must not be switched without the owner's explicit approval.

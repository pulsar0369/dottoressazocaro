# Deployment guide (Vercel)

Nothing in this repository deploys automatically to the live domain. The DNS for `dottoressazocaro.com` must not be switched until the owner explicitly approves it (see [LAUNCH-CHECKLIST.md](LAUNCH-CHECKLIST.md)).

## 1. Accounts and services

| Service | Purpose | Recommendation |
|---|---|---|
| GitHub | Source code | Private repository; Vercel deploys from it |
| Vercel | Hosting (Next.js + Payload in one app) | Project region **fra1 (Frankfurt)**, already set in `vercel.json` |
| PostgreSQL | All content, users and enquiries | **Neon** through the Vercel Marketplace, region **EU (Frankfurt)**. Supabase or another managed Postgres also works. |
| Vercel Blob | Uploaded images | Required. The Vercel filesystem is not persistent. |
| Resend (optional) | Email notification of new enquiries | Needs a verified sending domain (SPF/DKIM DNS records) |
| Google Tag Manager / GA4 (optional) | Analytics after consent | See [ANALYTICS.md](ANALYTICS.md) |

Choose EU regions for the database and the functions: enquiries contain personal data (GDPR). Signing data-processing agreements with each provider is the data controller's responsibility.

## 2. Environment variables

Set these in Vercel → Project → Settings → Environment Variables. The full list with comments is in [`.env.example`](../.env.example).

| Variable | Production | Preview | Notes |
|---|---|---|---|
| `DATABASE_URL` | production DB (pooled URL) | **separate** staging DB or Neon branch | Never share the production DB with previews: every build runs migrations |
| `PAYLOAD_SECRET` | random 64 hex chars | different random value | `openssl rand -hex 32` |
| `NEXT_PUBLIC_SITE_URL` | `https://dottoressazocaro.com` (from cut-over day) | preview URL or staging domain | Used for canonicals, sitemap, CORS/CSRF |
| `ALLOW_INDEXING` | `true` **only from cut-over day** | never set | Build-time. Anything else sends `noindex` |
| `BLOB_READ_WRITE_TOKEN` | set automatically when the Blob store is connected | separate store recommended | |
| `CRON_SECRET` | random value | optional | Protects `/cron/purge-enquiries/` |
| `RESEND_API_KEY`, `EMAIL_FROM_ADDRESS`, `EMAIL_FROM_NAME` | optional | leave empty | Without a key, enquiries are only stored in the admin |
| `GOOGLE_TAG_MANAGER_ID` **or** `GA_MEASUREMENT_ID` | optional | leave empty | The cookie banner appears only when one is set |

Changes to `NEXT_PUBLIC_*`, `ALLOW_INDEXING` and analytics IDs take effect only after a **redeploy**.

## 3. First deployment (staging, not the live domain)

1. **Create the Vercel project** from the GitHub repository. The framework preset is Next.js; `vercel.json` sets the build command to `npm run ci` (`payload migrate && next build`).
2. **Create the database.** In Vercel → Storage, add Neon (EU region) and connect it to the project. Create a second database or branch for Preview and set its `DATABASE_URL` for the Preview environment only.
3. **Create the Blob store** in Vercel → Storage and connect it to the project (this adds `BLOB_READ_WRITE_TOKEN`).
4. Set the other variables from section 2. **Do not set `ALLOW_INDEXING`.**
5. **Migrate and seed each new database before its first build.** The build pre-renders pages from the CMS, so against an empty database it fails (for example on `/medico-estetico-torino`, because the doctor profile is empty). Do this once for the Production database and once for the Preview database, from a developer machine:
   ```bash
   DATABASE_URL="<database URL>" PAYLOAD_SECRET="<same as Vercel for that environment>" npx payload migrate
   DATABASE_URL="<database URL>" PAYLOAD_SECRET="<same as Vercel for that environment>" npm run seed
   ```
   The seed is idempotent and creates no user accounts, treatments or articles. If you cannot reach the database from your machine, run one deployment with the build command `npx payload migrate && npm run seed && npm run build` instead, then switch back to `npm run ci`.
6. **Deploy.** The build applies any new `src/migrations` to the database and then builds the site. The build needs database access, because it pre-renders pages.
7. **Create the first administrator straight away.** Open `https://<deployment>/admin`. Until a user exists, anyone who can reach that page can create the first account. Keep Vercel Deployment Protection enabled on previews.
8. **Import the WordPress content** from a developer machine pointed at the database:
   ```bash
   DATABASE_URL="<…>" PAYLOAD_SECRET="<…>" npm run import:wordpress
   ```
   Schema "push" never runs against a remote database, so the schema changes only through migrations. Imported treatments and articles arrive as **drafts awaiting clinical review**. They are published only after the doctor approves them in the admin (see [GUIDA-CMS.md](GUIDA-CMS.md)).
9. Import images from the old site, after the WordPress import (the Blob token must be set so files go to Vercel Blob):
   ```bash
   DATABASE_URL="<…>" PAYLOAD_SECRET="<…>" BLOB_READ_WRITE_TOKEN="<…>" npm run import:images
   ```
   This attaches each WordPress post's first usable image to the matching treatment or article, each category page's image to its category, and the doctor's portrait to the doctor profile and homepage hero. Fields that already have an image are left alone. Before/after comparisons, images that appear to come from other clinics' sites, theme demo images, logos and screenshots of text are skipped (AUDIT §3). Each file's "Fonte / licenza" records its original URL, and AI-generated images are flagged. **Licensing of the stock-style photos still has to be confirmed.** Replace or add images through the admin.
10. In the admin, under Impostazioni sito → Richieste, set the enquiry notification email (only used if Resend is configured) and the retention period.

## 4. Schema changes (migrations)

```bash
# 1. change collections/globals locally (schema auto-syncs on the local DB)
BLOB_READ_WRITE_TOKEN=vercel_blob_rw_dummy_0 npm run migrate:create add-something  # 2. generate src/migrations/<timestamp>_add-something.ts
npm run generate:types                     # 3. update src/payload-types.ts
git add src/migrations src/payload-types.ts && git commit
```

Generate migrations with a `BLOB_READ_WRITE_TOKEN` set (any dummy value works). The Vercel Blob adapter is only enabled when the token is present, and it adds a `_objectkey` column to `media`; a migration generated without it would not match production.

The next deployment applies the migration before building. Review the generated SQL, and especially any `DROP` statements, before merging. To test a migration against a copy of production, use a Neon branch.

## 5. Domain cut-over (only after approval)

1. **Back up the WordPress site** completely: files plus database, through the host's tools or a backup plugin. Keep the old hosting active for at least 30 days.
2. A day before, **lower the DNS TTL** of `dottoressazocaro.com` and `www` to 300 s.
3. In Vercel → Domains, add `dottoressazocaro.com` and `www.dottoressazocaro.com`. Make one canonical (recommended: the apex, as on the current site) and redirect the other with a 308.
4. Set the Production variables `NEXT_PUBLIC_SITE_URL=https://dottoressazocaro.com` and `ALLOW_INDEXING=true`, then **redeploy** Production.
5. Update DNS to the records Vercel shows (apex A record and `www` CNAME). If email is hosted on the same domain, change only the web records and keep MX/SPF/DKIM as they are.
6. Verify: HTTPS certificate issued, `robots.txt` shows `Allow: /` and the sitemap, `npm test` against the live URL (`PLAYWRIGHT_BASE_URL=https://dottoressazocaro.com EXPECT_INDEXING=true`), contact form, and a sample of old URLs.
7. In Google Search Console, submit `https://dottoressazocaro.com/sitemap.xml` and monitor *Pages* and *Crawl stats* for 404s over the following weeks.

## 6. Rollback

| Problem | Action |
|---|---|
| Bad code deployment | Vercel → Deployments → previous deployment → **Instant Rollback** (no rebuild) |
| Bad migration | Restore the database (below) and roll back the deployment. Migrations also include `down` functions (`npx payload migrate:down`) for a controlled step back. |
| Site-wide problem right after cut-over | Point DNS back to the WordPress host (the old site stays untouched until decommissioned) |

## 7. Backups

- **Database:** Neon keeps a point-in-time restore window; its length depends on the plan, so check it before launch. In addition, take a periodic logical dump stored outside Vercel/Neon:
  ```bash
  pg_dump --format=custom --no-owner "$DATABASE_URL_UNPOOLED" > zocaro-$(date +%F).dump
  ```
- **Media:** Vercel Blob has no built-in backups. Keep the original image files in a shared drive as well. Media records in the database reference blob URLs, so restore both together.
- **Code:** GitHub.

## 8. Operations

- **Logs:** Vercel → Project → Logs. Enquiry storage and notification failures are logged without personal data.
- **Retention:** the daily cron at 03:17 UTC deletes enquiries older than the configured retention (default 365 days; minimum 30). It needs `CRON_SECRET`.
- **Revalidation:** publishing content revalidates the whole site immediately. Pages are otherwise regenerated at most hourly.
- **Updating dependencies:** keep Payload packages on identical versions, then run `npm run lint && npm run typecheck && npm run build && npm test`.

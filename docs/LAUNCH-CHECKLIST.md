# Launch checklist

Nothing here is ticked on the owner's behalf. Items marked **Owner** need a decision or approval from Dott.ssa Zocaro (or her advisors); they cannot be completed by development.

## A. Content and compliance (Owner)

- [ ] **Credentials and profile** verified: degree, specialisation, Ordine dei Medici registration number, wording of the master in progress (Profilo del medico → tick *Informazioni verificate dal medico*)
- [ ] **Clinical review** of every treatment and article to be published (Revisione clinica → *Approvato dal medico*), starting with the phrases listed in [import-report.md](import-report.md): guarantees, "definitivo/permanente", immediate results, "prima e dopo", prices
- [ ] Decision on **published prices** (keep, update or remove)
- [ ] **Portrait and studio photos** supplied with usage rights; no AI image depicting the doctor or patients
- [ ] Licensing checked for any image reused from the old site; **no before/after photos** without written patient consent and regulatory check
- [ ] **Opening hours** or confirmation of "su appuntamento"; WhatsApp number confirmed as a public contact
- [ ] **Legal pages** (privacy, cookie policy, note legali, accessibilità) written or approved by the privacy/legal advisor (tick *Revisionato da consulente legale* on each page; until then they display a draft notice)
- [ ] **Enquiry retention period** confirmed with the privacy advisor (Impostazioni sito → Richieste)
- [ ] Vector **logo**; the placeholder "GZ" favicon (`src/app/icon.svg`) replaced
- [ ] Decision on consolidating duplicate/cannibalising URLs (can follow launch; see AUDIT §6)

## B. Accounts and configuration

- [ ] Vercel project, EU database and Blob store created ([DEPLOYMENT.md](DEPLOYMENT.md) §3); separate Preview database
- [ ] First administrator created immediately after the first deployment; editor accounts for staff
- [ ] Notification email and Resend domain verification (optional)
- [ ] GTM/GA4 IDs (optional) and consent tested in GTM Preview
- [ ] `CRON_SECRET` set; first cron run visible in Vercel logs

## C. Technical verification on the staging deployment

- [ ] `npm run lint && npm run typecheck && npm run build` pass
- [ ] `PLAYWRIGHT_BASE_URL=<staging URL> npm test` passes (needs Deployment Protection bypass or a public staging URL)
- [ ] Lighthouse mobile on home, one treatment, contact: Performance ≥ 90, Accessibility 100, Best Practices ≥ 95 (SEO is low only because staging is `noindex`)
- [ ] Contact form: test enquiry received in the admin (and by email if configured), then deleted
- [ ] Manual check on a real iPhone and Android device; keyboard-only navigation of the menu, form and cookie banner; screen reader spot check (VoiceOver/TalkBack)
- [ ] All pages that will be published have been seen in preview by the doctor

## D. Cut-over day (Owner approval required)

- [ ] Explicit go-ahead from the owner
- [ ] WordPress full backup taken; old hosting kept for ≥ 30 days
- [ ] Production variables: `NEXT_PUBLIC_SITE_URL=https://dottoressazocaro.com`, `ALLOW_INDEXING=true`; redeploy
- [ ] DNS switched (web records only; email records untouched)
- [ ] HTTPS active on apex and www; one redirects to the other
- [ ] `robots.txt` allows crawling and lists the sitemap; `EXPECT_INDEXING=true PLAYWRIGHT_BASE_URL=https://dottoressazocaro.com npm test` passes
- [ ] Search Console: sitemap submitted, old sitemaps removed

## E. After launch

- [ ] Week 1–4: Search Console 404s and coverage; add redirects for anything missed
- [ ] Check that enquiries arrive and are answered; monitor Vercel logs for errors
- [ ] Periodic database dump stored outside the hosting providers
- [ ] Decommission WordPress only after traffic and rankings are stable

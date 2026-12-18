# Analytics, consent and search tools

Nothing described here is configured yet. No Google account has been connected. The site is ready for it once the owner provides the IDs.

## 1. How consent works

- With **no** `GOOGLE_TAG_MANAGER_ID` / `GA_MEASUREMENT_ID` set, the site uses only technical cookies, so **no banner is shown**. This follows the Garante Privacy cookie guidelines (10 June 2021); the cookie policy must still describe the technical cookies.
- With an ID set, a banner offers **Rifiuta** / **Personalizza** / **Accetta** with equal prominence. Closing it with X counts as a refusal. The choice is stored for 180 days in the first-party cookie `zocaro_consent` and can be changed at any time from **Preferenze cookie** in the footer.
- **No Google script is requested before consent** (verified by `tests/e2e/consent.spec.ts`). After consent, Google Consent Mode v2 signals are sent (`analytics_storage` follows *Statistiche*; `ad_storage`, `ad_user_data` and `ad_personalization` follow *Marketing*), with `ads_data_redaction` enabled.
- **Withdrawing** consent deletes Google cookies (`_ga*`, `_gid`, `_gat*`, `_gcl_*`) and reloads the page so no script keeps running.

## 2. Events sent to the dataLayer

Events are pushed only after consent for statistics. **Parameters never contain personal data**: `track()` keeps only `label`, `location`, `treatment`, `category`, `page_path` and `form`.

| Event | When | Parameters |
|---|---|---|
| `appointment_cta_click` | "Prenota/Richiedi una visita" buttons (header, hero, mobile bar, mobile menu, treatment sidebar, CTA sections) | `label` (where), `page_path` |
| `cta_click` | Secondary hero button | `label`, `page_path` |
| `phone_click` | Any `tel:` link | `page_path` |
| `whatsapp_click` | Any `wa.me` link | `page_path` |
| `email_click` | Any `mailto:` link | `page_path` |
| `form_submit` | Contact form accepted by the server | `form: contact` |
| `treatment_view` | Treatment page viewed | `treatment` (slug), `category`, `page_path` |

`form_submit` fires only after the server accepts the request, not on clicking Send.

## 3. Google Tag Manager setup (recommended)

The audit found the existing container `GTM-WBSV4F9T` on the old site. The owner must confirm whether to reuse it. If it is reused, **remove** any tags that relied on the old WordPress consent plugin or that fire on all pages without consent checks.

1. Set `GOOGLE_TAG_MANAGER_ID=GTM-XXXXXXX` in Vercel (Production only) and redeploy.
2. In GTM, enable **Consent Overview** (Admin → Container settings) and set every Google tag to rely on built-in consent checks.
3. Add a **Google tag** (GA4 configuration) with the measurement ID, triggered on *Initialization – All Pages*. In GA4 → Data streams → Enhanced measurement, keep **Page changes based on browser history events** enabled: the site navigates without full reloads.
4. For each event above, create a *Custom Event* trigger with the same name and a **GA4 Event** tag forwarding the parameters as event parameters.
5. In GA4, mark `form_submit`, `phone_click` and `whatsapp_click` as **key events**.
6. Test in GTM *Preview* mode: before consent, no tags should fire; after *Accetta*, they should.

Use **either** GTM **or** `GA_MEASUREMENT_ID` (direct gtag.js), not both. With GTM, configure GA4 inside the container.

## 4. Google Ads conversions (optional)

Import the GA4 key events into Google Ads (Ads → Goals → Conversions → Import → Google Analytics 4), or add a *Google Ads Conversion Tracking* tag in GTM triggered by `form_submit`. Both respect the *Marketing* consent. Do not enable "enhanced conversions": they would require sending email/phone, which this site deliberately never does.

## 5. Google Search Console

1. Add a **Domain property** for `dottoressazocaro.com`, verified via a DNS TXT record. This also covers `www` and http/https.
2. After cut-over (and only once `ALLOW_INDEXING=true` is live), submit `https://dottoressazocaro.com/sitemap.xml`.
3. Remove old sitemap submissions (`sitemap_index.xml`, `post-sitemap.xml`, `page-sitemap.xml`). These URLs now redirect to `/sitemap.xml`.
4. Watch *Pages → Not found (404)* for a few weeks. Add any missed legacy URL in the admin under **Redirect**.

## 6. What the privacy and cookie policies must mention

The drafts in the CMS contain placeholders. The final text must be written or approved by the owner's privacy advisor. It should cover at least: the data controller; the contact form (data collected, purpose, legal basis, retention period as set in the admin, Resend as processor if used, hosting providers and their location); the technical cookie `zocaro_consent`; and, if analytics is enabled, the Google cookies, Consent Mode and how to withdraw consent.

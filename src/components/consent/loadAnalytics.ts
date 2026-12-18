import type { ConsentState } from '@/lib/analytics/consent'

let loaded = false

const ID_PATTERN = /^(GTM-[A-Z0-9]+|G-[A-Z0-9]+)$/

/**
 * Injects Google Tag Manager (preferred) or GA4 only after consent, with
 * Google Consent Mode v2 signals matching the visitor's choice.
 */
export function loadAnalytics({
  gtmId,
  gaId,
  consent,
}: {
  gtmId?: string
  gaId?: string
  consent: ConsentState
}) {
  window.dataLayer = window.dataLayer || []
  const gtag = function gtag(..._args: unknown[]) {
    // gtag.js requires the original Arguments object, not an array.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments)
  }

  const consentSignals = {
    analytics_storage: consent.statistics ? 'granted' : 'denied',
    ad_storage: consent.marketing ? 'granted' : 'denied',
    ad_user_data: consent.marketing ? 'granted' : 'denied',
    ad_personalization: consent.marketing ? 'granted' : 'denied',
  }

  if (loaded) {
    gtag('consent', 'update', consentSignals)
    return
  }
  if (!consent.statistics && !consent.marketing) return

  gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  })
  gtag('consent', 'update', consentSignals)
  gtag('set', 'ads_data_redaction', true)

  const script = document.createElement('script')
  script.async = true
  if (gtmId && ID_PATTERN.test(gtmId)) {
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
    script.src = `https://www.googletagmanager.com/gtm.js?id=${gtmId}`
  } else if (gaId && ID_PATTERN.test(gaId)) {
    script.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`
    gtag('js', new Date())
    gtag('config', gaId, { anonymize_ip: true })
  } else {
    return
  }
  document.head.appendChild(script)
  loaded = true
}

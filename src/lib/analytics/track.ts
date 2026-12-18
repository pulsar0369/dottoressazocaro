/**
 * Privacy-safe analytics events. Never pass names, emails, phone numbers,
 * message contents or other personal data in `params`.
 */
export type AnalyticsEvent =
  | 'form_submit'
  | 'phone_click'
  | 'whatsapp_click'
  | 'email_click'
  | 'appointment_cta_click'
  | 'treatment_view'
  | 'cta_click'

type Params = Record<string, string | number | boolean | undefined>

declare global {
  interface Window {
    dataLayer?: unknown[]
    __zocaroStatisticsConsent?: boolean
  }
}

const ALLOWED_PARAM = /^(label|location|treatment|category|page_path|form)$/

export function track(event: AnalyticsEvent, params: Params = {}): void {
  if (typeof window === 'undefined' || !window.__zocaroStatisticsConsent) return
  const safe: Params = {}
  for (const [k, v] of Object.entries(params)) {
    if (ALLOWED_PARAM.test(k) && v !== undefined)
      safe[k] = typeof v === 'string' ? v.slice(0, 100) : v
  }
  window.dataLayer = window.dataLayer || []
  window.dataLayer.push({ event, ...safe })
}

/**
 * First-party consent record. Necessary cookies need no consent; statistics and
 * marketing are off until the visitor opts in (Garante Privacy guidelines, 2021).
 */
export const CONSENT_COOKIE = 'zocaro_consent'
export const CONSENT_VERSION = 1
/** Garante guidance: do not ask again for at least 6 months after a choice. */
export const CONSENT_MAX_AGE_DAYS = 180

export type ConsentState = {
  v: number
  statistics: boolean
  marketing: boolean
  /** ISO timestamp of the choice */
  ts: string
}

export const parseConsent = (raw: string | undefined | null): ConsentState | null => {
  if (!raw) return null
  try {
    const data = JSON.parse(decodeURIComponent(raw)) as Partial<ConsentState>
    if (data.v !== CONSENT_VERSION) return null
    return {
      v: CONSENT_VERSION,
      statistics: !!data.statistics,
      marketing: !!data.marketing,
      ts: String(data.ts ?? ''),
    }
  } catch {
    return null
  }
}

export const readConsentCookie = (): ConsentState | null => {
  if (typeof document === 'undefined') return null
  const match = document.cookie.split('; ').find((c) => c.startsWith(`${CONSENT_COOKIE}=`))
  return parseConsent(match?.split('=').slice(1).join('='))
}

export const writeConsentCookie = (state: Omit<ConsentState, 'v' | 'ts'>): ConsentState => {
  const full: ConsentState = { v: CONSENT_VERSION, ...state, ts: new Date().toISOString() }
  const secure = location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `${CONSENT_COOKIE}=${encodeURIComponent(JSON.stringify(full))}; Max-Age=${
    CONSENT_MAX_AGE_DAYS * 86400
  }; Path=/; SameSite=Lax${secure}`
  return full
}

export const OPEN_PREFERENCES_EVENT = 'zocaro:open-consent'

/**
 * Deletes Google cookies set under a consent that has since been withdrawn
 * (statistics: _ga, _ga_*, _gid, _gat*; marketing: _gcl_*). Cookies may have
 * been written on the host or on a parent domain, so every level is cleared.
 */
export const clearTrackingCookies = ({
  statistics,
  marketing,
}: Omit<ConsentState, 'v' | 'ts'>): void => {
  const patterns = [
    ...(statistics ? [] : [/^_ga($|_)/, /^_gid$/, /^_gat/]),
    ...(marketing ? [] : [/^_gcl_/]),
  ]
  if (!patterns.length) return
  const parts = location.hostname.split('.')
  const domains = ['', ...parts.slice(0, -1).map((_, i) => `; Domain=.${parts.slice(i).join('.')}`)]
  for (const name of document.cookie.split('; ').map((c) => c.split('=')[0])) {
    if (!patterns.some((re) => re.test(name))) continue
    for (const domain of domains) document.cookie = `${name}=; Max-Age=0; Path=/${domain}`
  }
}

'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { buttonClasses } from '@/components/ui/Button'
import {
  OPEN_PREFERENCES_EVENT,
  clearTrackingCookies,
  readConsentCookie,
  writeConsentCookie,
  type ConsentState,
} from '@/lib/analytics/consent'
import { track } from '@/lib/analytics/track'
import { COOKIE_POLICY_PATH } from '@/lib/utilities/paths'
import { loadAnalytics } from './loadAnalytics'

type Props = { gtmId?: string; gaId?: string }

/**
 * Cookie banner + preferences dialog + consent-gated analytics loader.
 * Nothing non-essential is loaded until the visitor opts in; closing the banner
 * (X) counts as refusal. Choices can be changed at any time from the footer.
 */
export function ConsentManager({ gtmId, gaId }: Props) {
  const analyticsConfigured = Boolean(gtmId || gaId)
  const [consent, setConsent] = useState<ConsentState | null | undefined>(undefined)
  const [prefsOpen, setPrefsOpen] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const pathname = usePathname()

  // The cookie is only readable on the client; reading it after hydration keeps
  // server and client markup identical (banner hidden until consent is known).
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setConsent(readConsentCookie()), [])

  useEffect(() => {
    const open = () => setPrefsOpen(true)
    window.addEventListener(OPEN_PREFERENCES_EVENT, open)
    return () => window.removeEventListener(OPEN_PREFERENCES_EVENT, open)
  }, [])

  useEffect(() => {
    const d = dialogRef.current
    if (!d) return
    if (prefsOpen && !d.open) d.showModal()
    if (!prefsOpen && d.open) d.close()
  }, [prefsOpen])

  // Apply consent: load analytics only after statistics opt-in.
  useEffect(() => {
    window.__zocaroStatisticsConsent = Boolean(consent?.statistics && analyticsConfigured)
    if (consent && analyticsConfigured) loadAnalytics({ gtmId, gaId, consent })
  }, [consent, analyticsConfigured, gtmId, gaId])

  // Delegated, PII-free click tracking for calls, WhatsApp and CTAs.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>('a,button')
      if (!el) return
      const href = el.getAttribute('href') ?? ''
      const explicit = el.dataset.track as Parameters<typeof track>[0] | undefined
      const label = el.dataset.trackLabel
      if (explicit) track(explicit, { label, page_path: location.pathname })
      else if (href.startsWith('tel:')) track('phone_click', { page_path: location.pathname })
      else if (href.includes('wa.me/')) track('whatsapp_click', { page_path: location.pathname })
      else if (href.startsWith('mailto:')) track('email_click', { page_path: location.pathname })
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  const save = useCallback((statistics: boolean, marketing: boolean) => {
    setConsent(writeConsentCookie({ statistics, marketing }))
    clearTrackingCookies({ statistics, marketing })
    setPrefsOpen(false)
    // Withdrawing consent after analytics loaded: reload so no script keeps running.
    if (window.__zocaroStatisticsConsent && !statistics) window.location.reload()
  }, [])

  // With only technical cookies no banner is required (Garante, linee guida 2021):
  // the banner appears only once statistics/marketing tools are configured.
  const showBanner = analyticsConfigured && consent === null && pathname !== COOKIE_POLICY_PATH

  return (
    <>
      {showBanner ? (
        <section
          aria-label="Informativa sui cookie"
          className="border-sand bg-ivory fixed inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-50 mx-auto max-w-3xl border p-5 shadow-[0_24px_60px_-20px_rgba(42,38,36,0.35)] sm:bottom-5 sm:p-6"
        >
          <button
            type="button"
            onClick={() => save(false, false)}
            className="text-stone hover:bg-cream absolute top-2 right-2 inline-flex size-10 items-center justify-center rounded-full"
            aria-label="Chiudi e rifiuta i cookie non necessari"
          >
            <X aria-hidden className="size-5" />
          </button>
          <h2 className="pr-10 font-serif text-xl sm:text-2xl">Rispettiamo la tua privacy</h2>
          <p className="text-graphite mt-2 text-sm sm:text-[0.95rem]">
            Usiamo cookie tecnici necessari al funzionamento del sito.
            {analyticsConfigured
              ? ' Con il tuo consenso useremmo anche cookie statistici per capire come migliorare il sito.'
              : ' Al momento non utilizziamo cookie statistici o di profilazione.'}{' '}
            Puoi cambiare idea in qualsiasi momento da “Preferenze cookie” in fondo alla pagina.{' '}
            <Link href={COOKIE_POLICY_PATH} className="link-underline text-charcoal">
              Cookie policy
            </Link>
          </p>
          <div className="mt-4 grid grid-cols-3 gap-2 sm:mt-5 sm:gap-3">
            <button
              type="button"
              className={buttonClasses('secondary', 'sm', 'px-2 sm:min-h-12')}
              onClick={() => save(false, false)}
            >
              Rifiuta
            </button>
            <button
              type="button"
              className={buttonClasses('secondary', 'sm', 'px-2 sm:min-h-12')}
              onClick={() => setPrefsOpen(true)}
            >
              Personalizza
            </button>
            <button
              type="button"
              className={buttonClasses('primary', 'sm', 'px-2 sm:min-h-12')}
              onClick={() => save(true, true)}
            >
              Accetta
            </button>
          </div>
        </section>
      ) : null}

      <dialog
        ref={dialogRef}
        onClose={() => setPrefsOpen(false)}
        aria-labelledby="consent-title"
        className="bg-ivory text-charcoal backdrop:bg-charcoal/50 m-auto w-[min(36rem,calc(100%-2rem))] p-0"
      >
        {prefsOpen ? (
          <PreferencesForm
            initial={consent ?? null}
            analyticsConfigured={analyticsConfigured}
            onSave={save}
            onCancel={() => setPrefsOpen(false)}
          />
        ) : null}
      </dialog>
    </>
  )
}

function PreferencesForm({
  initial,
  analyticsConfigured,
  onSave,
  onCancel,
}: {
  initial: ConsentState | null
  analyticsConfigured: boolean
  onSave: (s: boolean, m: boolean) => void
  onCancel: () => void
}) {
  const [statistics, setStatistics] = useState(initial?.statistics ?? false)
  const [marketing, setMarketing] = useState(initial?.marketing ?? false)
  return (
    <form
      className="p-6 sm:p-8"
      onSubmit={(e) => {
        e.preventDefault()
        onSave(statistics, marketing)
      }}
    >
      <h2 id="consent-title" className="font-serif text-[1.9rem]">
        Preferenze cookie
      </h2>
      <p className="text-graphite mt-2 text-[0.95rem]">
        Scegli quali categorie di cookie autorizzare. I cookie necessari non possono essere
        disattivati.
      </p>
      <fieldset className="divide-sand border-sand mt-6 divide-y border-y">
        <legend className="sr-only">Categorie di cookie</legend>
        <Row
          title="Necessari"
          description="Funzionamento del sito, sicurezza e memorizzazione delle tue preferenze."
          checked
          disabled
        />
        <Row
          title="Statistici"
          description={
            analyticsConfigured
              ? 'Misurazione anonima e aggregata delle visite (Google Analytics), senza dati personali dei moduli.'
              : 'Attualmente non utilizzati.'
          }
          checked={statistics}
          disabled={!analyticsConfigured}
          onChange={setStatistics}
        />
        <Row
          title="Marketing"
          description={
            analyticsConfigured
              ? 'Misurazione delle campagne pubblicitarie (es. Google Ads), se attivate dallo studio.'
              : 'Attualmente non utilizzati.'
          }
          checked={marketing}
          disabled={!analyticsConfigured}
          onChange={setMarketing}
        />
      </fieldset>
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} className={buttonClasses('ghost', 'md')}>
          Annulla
        </button>
        <button
          type="button"
          onClick={() => onSave(false, false)}
          className={buttonClasses('secondary', 'md')}
        >
          Rifiuta tutti
        </button>
        <button type="submit" className={buttonClasses('primary', 'md')}>
          Salva preferenze
        </button>
      </div>
    </form>
  )
}

function Row({
  title,
  description,
  checked,
  disabled,
  onChange,
}: {
  title: string
  description: string
  checked: boolean
  disabled?: boolean
  onChange?: (v: boolean) => void
}) {
  const id = `consent-${title.toLowerCase()}`
  return (
    <div className="flex items-start justify-between gap-6 py-4">
      <div>
        <label htmlFor={id} className="text-charcoal font-medium">
          {title}
        </label>
        <p id={`${id}-desc`} className="text-stone mt-1 text-sm">
          {description}
        </p>
      </div>
      <input
        id={id}
        type="checkbox"
        role="switch"
        aria-describedby={`${id}-desc`}
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.checked)}
        className="accent-espresso mt-1 size-5 shrink-0 disabled:opacity-50"
      />
    </div>
  )
}

'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useActionState, useEffect, useId, useRef } from 'react'
import { AlertCircle, CheckCircle2, ShieldAlert } from 'lucide-react'
import { submitContact } from '@/app/(frontend)/contatti-medico-estetico-torino/actions'
import { buttonClasses } from '@/components/ui/Button'
import { track } from '@/lib/analytics/track'
import { cn } from '@/lib/utilities/cn'
import { PRIVACY_PATH } from '@/lib/utilities/paths'
import type { ContactField, ContactState } from '@/lib/validation/contact'

const initial: ContactState = { status: 'idle' }

export function ContactForm({ topics }: { topics: string[] }) {
  const [state, action, pending] = useActionState(submitContact, initial)
  const startedAtRef = useRef<HTMLInputElement>(null)
  const search = useSearchParams()
  const preselected = search.get('trattamento') ?? ''
  const summaryRef = useRef<HTMLDivElement>(null)
  const successRef = useRef<HTMLDivElement>(null)
  const uid = useId()

  const startedAtMs = useRef<number | null>(null)

  // First-render timestamp for the anti-spam minimum fill time. Written to the DOM
  // directly and re-applied after each action result (React resets the form).
  useEffect(() => {
    startedAtMs.current ??= Date.now()
    if (startedAtRef.current) startedAtRef.current.value = String(startedAtMs.current)
  }, [state])

  useEffect(() => {
    if (state.status === 'error') summaryRef.current?.focus()
    if (state.status === 'success') {
      successRef.current?.focus()
      track('form_submit', { form: 'contact' }) // no personal data
    }
  }, [state])

  if (state.status === 'success') {
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        className="border-sand bg-cream/70 border p-8 focus:outline-none"
      >
        <CheckCircle2 aria-hidden className="text-success size-8" />
        <h2 className="text-h3 mt-4">Richiesta inviata</h2>
        <p className="text-graphite mt-3">
          Grazie, abbiamo ricevuto il tuo messaggio. Ti risponderemo il prima possibile, di norma
          entro la giornata lavorativa.
        </p>
      </div>
    )
  }

  const errors = state.status === 'error' ? (state.fieldErrors ?? {}) : {}
  const values = state.status === 'error' ? (state.values ?? {}) : {}
  const topicOptions =
    preselected && !topics.includes(preselected) ? [preselected, ...topics] : topics

  const fieldProps = (name: ContactField) => ({
    id: `${uid}-${name}`,
    name,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `${uid}-${name}-error` : undefined,
  })

  return (
    <form action={action} noValidate className="space-y-6" aria-describedby={`${uid}-health`}>
      {state.status === 'error' ? (
        <div
          ref={summaryRef}
          tabIndex={-1}
          role="alert"
          className="border-danger bg-cream text-charcoal flex gap-3 border-l-2 p-4 text-sm focus:outline-none"
        >
          <AlertCircle aria-hidden className="text-danger mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-medium">{state.message}</p>
            {Object.keys(errors).length ? (
              <ul className="mt-2 list-disc pl-4">
                {Object.entries(errors).map(([k, msg]) => (
                  <li key={k}>
                    <a href={`#${uid}-${k}`} className="underline">
                      {msg}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      ) : null}

      <div id={`${uid}-health`} className="bg-cream/70 text-graphite flex gap-3 p-4 text-sm">
        <ShieldAlert aria-hidden className="text-taupe-deep mt-0.5 size-4 shrink-0" />
        <p>
          <strong className="text-charcoal">Non inserire dati sanitari</strong> (diagnosi, terapie,
          storia clinica) in questo modulo: verranno raccolti, se necessari, durante la visita.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field
          label="Nome e cognome"
          required
          error={errors.name}
          htmlFor={`${uid}-name`}
          errorId={`${uid}-name-error`}
        >
          <input
            {...fieldProps('name')}
            type="text"
            autoComplete="name"
            required
            defaultValue={values.name}
            className={inputClass(errors.name)}
          />
        </Field>
        <Field
          label="Email"
          required
          error={errors.email}
          htmlFor={`${uid}-email`}
          errorId={`${uid}-email-error`}
        >
          <input
            {...fieldProps('email')}
            type="email"
            autoComplete="email"
            required
            defaultValue={values.email}
            className={inputClass(errors.email)}
          />
        </Field>
        <Field
          label="Telefono"
          hint="Facoltativo"
          error={errors.phone}
          htmlFor={`${uid}-phone`}
          errorId={`${uid}-phone-error`}
        >
          <input
            {...fieldProps('phone')}
            type="tel"
            autoComplete="tel"
            defaultValue={values.phone}
            className={inputClass(errors.phone)}
          />
        </Field>
        <Field
          label="Argomento"
          hint="Facoltativo"
          error={errors.topic}
          htmlFor={`${uid}-topic`}
          errorId={`${uid}-topic-error`}
        >
          <select
            {...fieldProps('topic')}
            defaultValue={values.topic ?? preselected}
            className={inputClass(errors.topic)}
          >
            <option value="">Seleziona…</option>
            {topicOptions.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field
        label="Messaggio"
        required
        error={errors.message}
        htmlFor={`${uid}-message`}
        errorId={`${uid}-message-error`}
      >
        <textarea
          {...fieldProps('message')}
          rows={6}
          required
          maxLength={3000}
          defaultValue={values.message}
          className={cn(inputClass(errors.message), 'min-h-40 py-3')}
        />
      </Field>

      {/* Honeypot: hidden from people and assistive technology. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Lascia vuoto questo campo
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <input ref={startedAtRef} type="hidden" name="startedAt" defaultValue="" />

      <div>
        <div className="flex gap-3">
          <input
            {...fieldProps('privacy')}
            type="checkbox"
            required
            defaultChecked={values.privacy === 'on'}
            className="accent-espresso mt-1 size-5 shrink-0"
          />
          <label htmlFor={`${uid}-privacy`} className="text-graphite text-sm">
            Dichiaro di aver letto l’
            <Link href={PRIVACY_PATH} className="link-underline text-charcoal" target="_blank">
              informativa privacy
            </Link>{' '}
            e acconsento al trattamento dei miei dati per ricevere una risposta alla richiesta.{' '}
            <span aria-hidden className="text-danger">
              *
            </span>
          </label>
        </div>
        {errors.privacy ? (
          <p id={`${uid}-privacy-error`} className="text-danger mt-2 text-sm">
            {errors.privacy}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-stone text-xs">
          I campi contrassegnati con{' '}
          <span aria-hidden className="text-danger">
            *
          </span>
          <span className="sr-only">asterisco</span> sono obbligatori.
        </p>
        <button type="submit" disabled={pending} className={buttonClasses('primary', 'lg')}>
          {pending ? 'Invio in corso…' : 'Invia la richiesta'}
        </button>
      </div>
    </form>
  )
}

const inputClass = (error?: string) =>
  cn(
    'block min-h-12 w-full rounded-sm border bg-ivory px-4 text-[1rem] text-charcoal transition-colors placeholder:text-stone focus:border-charcoal focus:outline-2 focus:outline-offset-2 focus:outline-taupe-deep',
    error ? 'border-danger' : 'border-linen',
  )

function Field({
  label,
  required,
  hint,
  error,
  htmlFor,
  errorId,
  children,
}: {
  label: string
  required?: boolean
  hint?: string
  error?: string
  htmlFor: string
  errorId: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="text-charcoal mb-2 flex items-baseline justify-between text-sm font-medium"
      >
        <span>
          {label}
          {required ? (
            <>
              {' '}
              <span aria-hidden className="text-danger">
                *
              </span>
            </>
          ) : null}
        </span>
        {hint ? <span className="text-stone text-xs font-normal">{hint}</span> : null}
      </label>
      {children}
      {error ? (
        <p id={errorId} className="text-danger mt-2 text-sm">
          {error}
        </p>
      ) : null}
    </div>
  )
}

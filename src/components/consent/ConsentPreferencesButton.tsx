'use client'

import { OPEN_PREFERENCES_EVENT } from '@/lib/analytics/consent'

export function ConsentPreferencesButton({
  className,
  label = 'Preferenze cookie',
}: {
  className?: string
  label?: string
}) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => window.dispatchEvent(new Event(OPEN_PREFERENCES_EVENT))}
    >
      {label}
    </button>
  )
}

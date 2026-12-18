'use client'

import { useEffect } from 'react'
import { track, type AnalyticsEvent } from '@/lib/analytics/track'

/** Sends a PII-free page-level event once (e.g. treatment_view). No-op without consent. */
export function TrackView({
  event,
  params,
}: {
  event: AnalyticsEvent
  params?: Record<string, string>
}) {
  const key = JSON.stringify(params)
  useEffect(() => {
    // Wait a tick so the consent manager has applied the stored choice.
    const t = setTimeout(() => track(event, { ...params, page_path: location.pathname }), 300)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event, key])
  return null
}

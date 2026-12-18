'use client'

import dynamic from 'next/dynamic'
import { useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/utilities/cn'

// three.js reads `window` on import, so the scene is loaded only in the browser,
// in its own chunk, after the page is interactive.
const HeroScene = dynamic(() => import('./HeroScene'), { ssr: false })

function canRender3D() {
  if (typeof window === 'undefined') return false
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean }
    deviceMemory?: number
  }
  if (nav.connection?.saveData) return false
  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory < 2) return false
  try {
    const c = document.createElement('canvas')
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

/**
 * Static CSS orb, shown on first paint, as the fallback for reduced motion /
 * no WebGL / data saver, and underneath the 3D scene while it loads.
 */
function StaticOrb({ hidden }: { hidden?: boolean }) {
  return (
    <div
      aria-hidden
      className={cn(
        'absolute inset-0 grid place-items-center transition-opacity duration-1000',
        hidden && 'opacity-0',
      )}
    >
      <div className="relative aspect-square w-[62%]">
        <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_32%_28%,#ffffff_0%,#bfeae3_18%,#5fbfb2_48%,#0e4a58_100%)] shadow-[0_40px_80px_-30px_rgba(14,74,88,0.55)]" />
        <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_75%_80%,rgba(243,217,207,0.85),transparent_45%)] mix-blend-screen" />
      </div>
    </div>
  )
}

export function HeroVisual({ className }: { className?: string }) {
  const reduce = useReducedMotion()
  const [enabled, setEnabled] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (reduce) return
    // Defer until the browser is idle so the 3D chunk never competes with LCP.
    const start = () => setEnabled(canRender3D())
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number
      cancelIdleCallback?: (id: number) => void
    }
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(start, { timeout: 1500 })
      return () => w.cancelIdleCallback?.(id)
    }
    const t = setTimeout(start, 400)
    return () => clearTimeout(t)
  }, [reduce])

  return (
    <div className={cn('isolate', className ?? 'relative')}>
      <StaticOrb hidden={ready} />
      {enabled && !reduce ? (
        <div
          className={cn(
            'absolute inset-0 transition-opacity duration-1000',
            ready ? 'opacity-100' : 'opacity-0',
          )}
        >
          <HeroScene onReady={() => setReady(true)} />
        </div>
      ) : null}
    </div>
  )
}

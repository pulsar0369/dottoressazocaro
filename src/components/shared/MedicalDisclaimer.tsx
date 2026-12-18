import { Info } from 'lucide-react'

export function MedicalDisclaimer({ text }: { text?: string | null }) {
  if (!text) return null
  return (
    <aside className="mt-14 flex gap-3 border-l-2 border-taupe bg-cream/70 p-5 text-sm text-graphite" aria-label="Avvertenza">
      <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-taupe-deep" />
      <p>{text}</p>
    </aside>
  )
}

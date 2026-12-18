import { Info } from 'lucide-react'

export function MedicalDisclaimer({ text }: { text?: string | null }) {
  if (!text) return null
  return (
    <aside
      className="border-accent bg-tint/70 text-ink-soft mt-14 flex gap-3 border-l-2 p-5 text-sm"
      aria-label="Avvertenza"
    >
      <Info aria-hidden className="text-accent-deep mt-0.5 size-4 shrink-0" />
      <p>{text}</p>
    </aside>
  )
}

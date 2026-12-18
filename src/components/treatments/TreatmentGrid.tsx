import type { Treatment } from '@/payload-types'
import { TreatmentCard } from './TreatmentCard'

export function TreatmentGrid({
  treatments,
  headingLevel,
}: {
  treatments: Treatment[]
  headingLevel?: 'h2' | 'h3'
}) {
  if (!treatments.length) {
    return (
      <p className="text-ink-soft">I trattamenti di questa sezione saranno pubblicati a breve.</p>
    )
  }
  return (
    <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {treatments.map((t) => (
        <li key={t.id}>
          <TreatmentCard treatment={t} headingLevel={headingLevel} />
        </li>
      ))}
    </ul>
  )
}

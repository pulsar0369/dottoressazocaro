import { draftMode } from 'next/headers'

/** Shown to CMS staff while previewing unpublished drafts. */
export async function PreviewBanner() {
  const { isEnabled } = await draftMode()
  if (!isEnabled) return null
  return (
    <div
      role="status"
      className="bg-accent-deep text-surface sticky top-0 z-50 flex items-center justify-center gap-4 px-4 py-2 text-sm"
    >
      <span>Anteprima: stai vedendo anche i contenuti in bozza.</span>
      <form action="/next/exit-preview/" method="post">
        <button type="submit" className="underline underline-offset-4">
          Esci dall’anteprima
        </button>
      </form>
    </div>
  )
}

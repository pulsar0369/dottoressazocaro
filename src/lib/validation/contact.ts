import { z } from 'zod'

/** Shared by the client form (instant feedback) and the server action (authoritative). */
export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Inserisci il tuo nome.').max(120, 'Il nome è troppo lungo.'),
  email: z.string().trim().max(200).email('Inserisci un indirizzo email valido.'),
  phone: z
    .string()
    .trim()
    .max(30)
    .refine(
      (v) => v === '' || /^[+(\d][\d\s().-]{5,}$/.test(v),
      'Inserisci un numero di telefono valido.',
    )
    .optional()
    .default(''),
  topic: z.string().trim().max(120).optional().default(''),
  message: z
    .string()
    .trim()
    .min(10, 'Scrivi un messaggio di almeno 10 caratteri.')
    .max(3000, 'Il messaggio può contenere al massimo 3000 caratteri.'),
  privacy: z.literal('on', {
    error: 'Per inviare la richiesta devi dichiarare di aver letto l’informativa privacy.',
  }),
})

export type ContactInput = z.input<typeof contactSchema>
export type ContactField = keyof ContactInput

export type ContactState =
  | { status: 'idle' }
  | { status: 'success' }
  | {
      status: 'error'
      message: string
      fieldErrors?: Partial<Record<ContactField, string>>
      values?: Partial<Record<ContactField, string>>
    }

/** Minimum time a human needs to fill the form (anti-bot). */
export const MIN_FILL_MS = 3000
/** Max enquiries per visitor in the rate-limit window. */
export const RATE_LIMIT = { max: 3, windowMinutes: 30 }

const dateFormatter = new Intl.DateTimeFormat('it-IT', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

export const formatDate = (iso?: string | null): string =>
  iso ? dateFormatter.format(new Date(iso)) : ''

export const telHref = (phone: string): string => `tel:${phone.replace(/[^\d+]/g, '')}`

export const whatsappHref = (phone: string, text?: string): string =>
  `https://wa.me/${phone.replace(/\D/g, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`

/** Reading time in minutes for plain text. */
export const readingMinutes = (text: string): number =>
  Math.max(1, Math.round(text.split(/\s+/).length / 200))

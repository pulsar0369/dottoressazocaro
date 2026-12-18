import 'server-only'
import { getCategories, getSiteSettings } from '@/lib/data'
import { categoryPath, CONTACT_PATH } from '@/lib/utilities/paths'
import { telHref, whatsappHref } from '@/lib/utilities/format'
import type { NavData } from './types'

export async function getNavData(): Promise<NavData> {
  const [settings, categories] = await Promise.all([getSiteSettings(), getCategories()])
  return {
    items: (settings.navigation ?? []).map((n) => ({
      label: n.label,
      href: n.href,
      showTreatmentsMenu: n.showTreatmentsMenu,
    })),
    categories: categories
      .filter((c) => c.showInNavigation && c.urlPlacement === 'nested')
      .map((c) => ({ name: c.name, href: categoryPath(c), description: c.shortDescription })),
    cta: {
      label: settings.primaryCta?.label || 'Prenota una visita',
      href: settings.primaryCta?.href || CONTACT_PATH,
    },
    phone: settings.phone
      ? { href: telHref(settings.phone), display: settings.phoneDisplay }
      : null,
    whatsappHref: settings.whatsapp ? whatsappHref(settings.whatsapp) : null,
    brand: { name: settings.doctorName, tagline: 'Medicina estetica · Terapia del dolore' },
  }
}

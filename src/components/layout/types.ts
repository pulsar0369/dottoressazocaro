export type NavCategory = { name: string; href: string; description: string }
export type NavItem = { label: string; href: string; showTreatmentsMenu?: boolean | null }
export type NavData = {
  items: NavItem[]
  categories: NavCategory[]
  cta: { label: string; href: string }
  phone?: { href: string; display: string } | null
  whatsappHref?: string | null
  brand: { name: string; tagline: string }
}

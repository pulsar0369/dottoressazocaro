import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CategoryTemplate } from '@/components/templates/CategoryTemplate'
import { getCategoryBySlug, getCategories, getSiteSettings } from '@/lib/data'
import { buildMetadata } from '@/lib/seo/metadata'
import { categoryPath } from '@/lib/utilities/paths'

export const revalidate = 3600

type Props = { params: Promise<{ category: string }> }

export async function generateStaticParams() {
  try {
    const categories = await getCategories()
    return categories.filter((c) => c.urlPlacement === 'nested').map((c) => ({ category: c.slug }))
  } catch {
    return []
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category: slug } = await params
  const [category, settings] = await Promise.all([
    getCategoryBySlug(slug, 'nested'),
    getSiteSettings(),
  ])
  if (!category) return { title: 'Pagina non trovata', robots: { index: false } }
  return buildMetadata({
    title: category.name,
    description: category.shortDescription,
    path: categoryPath(category),
    meta: category.meta,
    fallbackImage: category.image,
    settings,
  })
}

export default async function CategoryPage({ params }: Props) {
  const { category: slug } = await params
  const category = await getCategoryBySlug(slug, 'nested')
  if (!category) notFound()
  return <CategoryTemplate category={category} />
}

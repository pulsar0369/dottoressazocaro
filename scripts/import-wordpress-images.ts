/**
 * Imports images from the old WordPress site into the Media library and attaches them
 * to the content that used them, matched by slug:
 *
 * - treatments / articles  → featured image = first usable image in the WP post
 * - treatment categories   → image = first usable image in the WP category page
 * - doctor profile         → portrait = the doctor's photo used on the old site
 * - homepage               → hero image = the same portrait
 *
 * Images are NOT used when they are (docs/AUDIT.md §3):
 * - before/after comparisons (healthcare advertising rules, patient consent);
 * - files apparently taken from other clinics' websites;
 * - theme demo/template images, logos, signatures, quote images, screenshots of text.
 *
 * Every imported file records its original URL in "Fonte / licenza", and AI-generated
 * images are flagged. Fields that already have an image are left untouched unless
 * --overwrite is passed. Re-running never uploads the same file twice.
 *
 *   npm run import:images
 *   npm run import:images -- --overwrite
 *   npm run import:images -- --reupload   (send the files to storage again)
 */
import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config'

const WP = process.env.WORDPRESS_URL || 'https://dottoressazocaro.com'
const overwrite = process.argv.includes('--overwrite')
const reupload = process.argv.includes('--reupload')

/** The doctor's portrait on the old site ("Dott.ssa Gaia Zocaro, medico estetico Torino"). */
const PORTRAIT = '2025/11/4bbf4c16-fd7d-449d-803c-99bd6e532ce3.jpg'

const EXCLUDE: Array<[RegExp, string]> = [
  [/prima-e-dopo/i, 'prima/dopo'],
  // AI images laid out as before/after comparisons (checked by eye; the names don't say so).
  [
    /ChatGPT-Image-(9-nov-2025-11_49_02|10-ott-2025-11_10_00|3-nov-2025-15_12_53|7-nov-2025-17_54_55)/i,
    'prima/dopo',
  ],
  [/IMG_49(4[89]|5\d)\./i, 'prima/dopo (criolipolisi)'],
  [/rimozione-macchie-post-acne-a-torino/i, 'prima/dopo'],
  [/parma|eur-torrino|mezzzocammino/i, 'da un altro sito'],
  [/-1110x630-|-1024x502-|-1200x800/i, 'da un altro sito'],
  [/lesc-1024x833/i, 'da un altro sito'],
  [/lotus-spa|neve-doctors|woocommerce|elementor\//i, 'immagine demo del tema'],
  [/logo|favicon|signature|Voltaire|Schermata-2025-11-(09|20)/i, 'logo/testo, non una foto'],
  [/\.svg$|\.pdf$/i, 'formato non supportato'],
]

type WPItem = { slug: string; title: { rendered: string }; content: { rendered: string } }
type WPMedia = { source_url: string; alt_text: string }

const decode = (s: string) =>
  s
    .replace(/<[^>]+>/g, '')
    .replace(/&#8217;|&rsquo;/g, '’')
    .replace(/&amp;/g, '&')
    .replace(/&#8211;/g, '–')
    .replace(/&[a-z0-9#]+;/gi, ' ')
    .trim()

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`)
  return (await res.json()) as T
}

async function fetchAll<T>(type: string, fields: string): Promise<T[]> {
  const out: T[] = []
  for (let page = 1; page < 20; page++) {
    const items = await fetchJson<T[]>(
      `${WP}/wp-json/wp/v2/${type}?per_page=100&page=${page}&_fields=${fields}`,
    )
    out.push(...items)
    if (items.length < 100) break
  }
  return out
}

/** "2025/11/foo-1024x683.png" → "2025/11/foo.png" (original upload instead of a WP thumbnail). */
const original = (url: string) =>
  url
    .replace(/^.*\/wp-content\/uploads\//, '')
    .replace(/\?.*$/, '')
    .replace(/-\d{2,4}x\d{2,4}(\.\w+)$/, '$1')

const excluded = (p: string) => EXCLUDE.find(([re]) => re.test(p))?.[1]

function usableImages(html: string): string[] {
  const out: string[] = []
  for (const m of html.matchAll(/<img[^>]+src="([^"]+\/wp-content\/uploads\/[^"]+)"/g)) {
    const p = original(m[1])
    if (!excluded(p) && !out.includes(p)) out.push(p)
  }
  return out
}

async function main() {
  // Download everything before initialising Payload (it replaces the global fetch dispatcher).
  console.log(`[images] reading ${WP}`)
  const [posts, pages, media] = await Promise.all([
    fetchAll<WPItem>('posts', 'slug,title,content'),
    fetchAll<WPItem>('pages', 'slug,title,content'),
    fetchAll<WPMedia>('media', 'source_url,alt_text'),
  ])
  const altByPath = new Map(media.map((m) => [original(m.source_url), m.alt_text]))

  const plan = new Map<string, string>() // "collection:slug" → image path
  for (const p of posts) {
    const img = usableImages(p.content.rendered)[0]
    if (img) plan.set(`post:${p.slug}`, img)
  }
  for (const p of pages) {
    const img = usableImages(p.content.rendered)[0]
    if (img) plan.set(`page:${p.slug}`, img)
  }
  const titleBySlug = new Map([...posts, ...pages].map((p) => [p.slug, decode(p.title.rendered)]))

  const needed = new Set([...plan.values(), PORTRAIT])
  const files = new Map<string, Buffer>()
  for (const p of needed) {
    const res = await fetch(`${WP}/wp-content/uploads/${p}`)
    if (res.ok) files.set(p, Buffer.from(await res.arrayBuffer()))
    else console.warn(`[images] download failed (${res.status}): ${p}`)
  }
  console.log(`[images] ${files.size} files downloaded`)

  const payload = await getPayload({ config })
  const log = (m: string) => payload.logger.info(`[images] ${m}`)
  // A fresh object every call: the cloud-storage plugin caches the incoming
  // file on `context`, so a shared object makes every later upload a no-op.
  const ctx = () => ({ disableRevalidate: true })

  const mediaIds = new Map<string, number>()
  async function mediaFor(p: string, fallbackAlt: string): Promise<number | undefined> {
    if (mediaIds.has(p)) return mediaIds.get(p)
    const source = `${WP}/wp-content/uploads/${p}`
    const found = await payload.find({
      collection: 'media',
      where: { credit: { contains: source } },
      limit: 1,
      overrideAccess: true,
    })
    let id = found.docs[0]?.id as number | undefined
    const data = files.get(p)
    const name = p.split('/').pop()!
    const mimetype = name.endsWith('.png')
      ? 'image/png'
      : name.endsWith('.webp')
        ? 'image/webp'
        : 'image/jpeg'
    const alt = (p === PORTRAIT ? fallbackAlt : altByPath.get(p) || fallbackAlt).slice(0, 200)
    if (id && data && reupload) {
      await payload.update({
        collection: 'media',
        id,
        data: { alt },
        file: { data, name, size: data.length, mimetype },
        overrideAccess: true,
        context: ctx(),
      })
      log(`re-uploaded ${name}`)
    }
    if (!id && data) {
      const ai = /ChatGPT-Image/i.test(name)
      const created = await payload.create({
        collection: 'media',
        data: {
          alt,
          credit: `${ai ? 'Generata con IA' : 'Licenza da verificare'} – dal sito precedente: ${source}`,
          isAIGenerated: ai,
        },
        file: {
          data,
          name,
          size: data.length,
          mimetype,
        },
        overrideAccess: true,
        context: ctx(),
      })
      id = created.id as number
      log(`uploaded ${name}`)
    }
    if (id) mediaIds.set(p, id)
    return id
  }

  const summary: string[] = []

  if (reupload) {
    for (const [key, p] of plan) {
      await mediaFor(p, titleBySlug.get(key.split(':')[1]) ?? 'Immagine')
    }
  }

  async function attach(
    collection: 'treatments' | 'articles' | 'treatment-categories',
    field: 'featuredImage' | 'image',
    slug: string,
    img: string,
  ) {
    const found = await payload.find({
      collection,
      where: { slug: { equals: slug } },
      limit: 1,
      draft: true,
      overrideAccess: true,
    })
    const doc = found.docs[0] as unknown as Record<string, unknown> | undefined
    if (!doc) return
    if (doc[field] && !overwrite) return
    const id = await mediaFor(img, titleBySlug.get(slug) || slug)
    if (!id) return
    const published = doc._status === 'published'
    await payload.update({
      collection,
      id: doc.id as number,
      data: { [field]: id } as never,
      // Drafts stay drafts; published docs stay published (the status is not changed).
      draft: collection !== 'treatment-categories' && !published,
      overrideAccess: true,
      context: { ...ctx(), skipClinicalReview: published },
    })
    summary.push(`${collection}/${slug} ← ${img}`)
  }

  for (const [key, img] of plan) {
    const [kind, slug] = key.split(':') as ['post' | 'page', string]
    if (kind === 'post') {
      await attach('treatments', 'featuredImage', slug, img)
      await attach('articles', 'featuredImage', slug, img)
    } else {
      await attach('treatment-categories', 'image', slug, img)
    }
  }
  // Category pages whose images were all excluded/missing: use a treatment's image instead.
  const categoryFallback: Record<string, string> = {
    'terapia-del-dolore': 'post:terapia-del-dolore',
    criolipolisi: 'post:criolipolisi',
  }
  for (const [slug, key] of Object.entries(categoryFallback)) {
    const img = plan.get(key)
    if (img) await attach('treatment-categories', 'image', slug, img)
  }

  // Doctor portrait + homepage hero.
  const portrait = await mediaFor(PORTRAIT, 'Dott.ssa Gaia Zocaro, medico estetico a Torino')
  if (portrait) {
    const doctor = (await payload.findGlobal({ slug: 'doctor-profile', overrideAccess: true })) as {
      portrait?: unknown
    }
    if (!doctor.portrait || overwrite) {
      await payload.updateGlobal({
        slug: 'doctor-profile',
        data: { portrait } as never,
        overrideAccess: true,
        context: ctx(),
      })
      summary.push(`doctor-profile.portrait ← ${PORTRAIT}`)
    }
    const home = (await payload.findGlobal({ slug: 'homepage', overrideAccess: true })) as {
      hero?: { image?: unknown }
    }
    if (!home.hero?.image || overwrite) {
      await payload.updateGlobal({
        slug: 'homepage',
        data: { hero: { ...home.hero, image: portrait } } as never,
        overrideAccess: true,
        context: ctx(),
      })
      summary.push(`homepage.hero.image ← ${PORTRAIT}`)
    }
  }

  log(`${mediaIds.size} images in use, ${summary.length} fields updated`)
  for (const s of summary) console.log(`  ${s}`)
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error('[images] failed:', e)
    process.exit(1)
  })

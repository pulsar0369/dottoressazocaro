/**
 * Imports the existing WordPress content (public REST API) into Payload.
 *
 * - Preserves every slug, so URLs stay identical (docs/AUDIT.md §6).
 * - Imports the current Rank Math <title> and meta description as SEO fields.
 * - Cleans Elementor markup and normalises headings (the H1 is the page title).
 * - Flags wording that needs the doctor's attention (guarantees, prices, etc.)
 *   in each document's "Note interne di revisione" and in docs/import-report.md.
 * - Imports everything as DRAFT with "Da revisionare": nothing clinical is
 *   published without the doctor's approval. Images are NOT imported
 *   (licensing/provenance must be confirmed first, see the audit).
 *
 * Usage:
 *   npm run import:wordpress                      # drafts only (default, safe for production)
 *   npm run import:wordpress -- --overwrite       # also refresh docs already imported but not yet approved
 *   npm run import:wordpress -- --publish-for-local-preview
 *        # LOCAL DATABASES ONLY: publishes imported content so the redesign can be
 *        # previewed and tested with realistic content. Refuses to run against a
 *        # non-local DATABASE_URL.
 */
import 'dotenv/config'
import fs from 'node:fs/promises'
import path from 'node:path'
// jsdom is loaded lazily: importing it replaces Node's global fetch dispatcher (breaks proxies).
let JSDOM: typeof import('jsdom').JSDOM
import { getPayload, type Payload } from 'payload'
import { convertHTMLToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'
import config from '../src/payload.config'

const WP = process.env.WORDPRESS_URL || 'https://dottoressazocaro.com'
const args = new Set(process.argv.slice(2))
const overwrite = args.has('--overwrite')
const publishLocal = args.has('--publish-for-local-preview')

if (publishLocal && !/@(localhost|127\.0\.0\.1)(:\d+)?\//.test(process.env.DATABASE_URL || '')) {
  console.error('--publish-for-local-preview can only be used with a local database.')
  process.exit(1)
}

/* -------------------------------------------------------------------------- */
/* Classification (proposed in docs/AUDIT.md / url-inventory.csv)             */
/* -------------------------------------------------------------------------- */

const ARTICLE_SLUGS = new Set(
  `dopo-quanto-vedo-risultati-del-prp-capelli prp-capelli-funziona come-eliminare-le-macchie-sul-viso
  come-eliminare-le-cicatrici-da-acne il-botox-fa-male macchie-solari-sul-viso prp-o-biorivitalizzazione
  rughe-sotto-gli-occhi occhiaie-filler-o-biorivitalizzazione filler-labbra-naturale quanto-dura-il-filler-labbra
  filler-labbra-fa-male filler-labbra-prima-e-dopo russian-lips-quanto-costa laser-co2-recupero
  laser-co2-quanto-costa laser-co2-prima-e-dopo il-filler-labbra-quanto-costa il-botox-quanto-costa
  il-botox-e-pericoloso rinofiller-prima-e-dopo`.split(/\s+/),
)

const TREATMENT_CATEGORY: Record<string, string> = {
  // Iniettabili
  'filler-labbra-torino': 'trattamenti-iniettabili',
  'filler-labbra-torino-2': 'trattamenti-iniettabili',
  'filler-labbra': 'trattamenti-iniettabili',
  'russian-lips': 'trattamenti-iniettabili',
  'filler-zigomi': 'trattamenti-iniettabili',
  'filler-mento': 'trattamenti-iniettabili',
  'filler-mento-e-mandibola': 'trattamenti-iniettabili',
  rinofiller: 'trattamenti-iniettabili',
  'acido-ialuronico-torino': 'trattamenti-iniettabili',
  'acido-polilattico': 'trattamenti-iniettabili',
  'acido-polilattico-2': 'trattamenti-iniettabili',
  'botox-benefici-della-tossina-botulinica': 'trattamenti-iniettabili',
  'botox-fronte-a-torino': 'trattamenti-iniettabili',
  'botox-fronte': 'trattamenti-iniettabili',
  'botox-contorno-occhi': 'trattamenti-iniettabili',
  'bleferoplastica-non-chirurgica': 'trattamenti-iniettabili',
  'trattamento-full-face': 'trattamenti-viso-di-medicina-estetica',
  // Peeling e biorivitalizzazione
  'biorivitalizzazione-viso': 'peeling-biorivitalizzazione',
  'biorivitalizzazione-viso-2': 'peeling-biorivitalizzazione',
  'biorivitalizzazione-viso-torino': 'peeling-biorivitalizzazione',
  'biorivitalizzazione-e-skinbooster': 'peeling-biorivitalizzazione',
  skinbooster: 'peeling-biorivitalizzazione',
  'peeling-chimico-viso-torino': 'peeling-biorivitalizzazione',
  // Laser
  'carbon-peeling': 'trattamenti-laser',
  'laser-co2-rughe-torino': 'trattamenti-laser',
  'laser-co2-rughe-viso': 'trattamenti-laser',
  'laser-co2-sotto-gli-occhi': 'trattamenti-laser',
  'laser-co2-bleferoplastica': 'trattamenti-laser',
  'laser-co2-per-verruche': 'trattamenti-laser',
  'laser-co2-cicatrici-acne': 'trattamenti-laser',
  'rimozione-delle-cicatrici-post-acne-a-torino': 'trattamenti-laser',
  'laser-per-macchie-del-viso': 'trattamenti-laser',
  'epilazione-laser-medicale': 'trattamenti-laser',
  'rimozione-dei-tatuaggi': 'trattamenti-laser',
  // Altre
  'mesoterapia-viso-corpo-torino': 'mesoterapia',
  'carbossiterapia-torino': 'carbossiterapia',
  'prp-viso-a-torino': 'trattamenti-prp',
  'prp-viso': 'trattamenti-prp',
  'prp-capelli': 'trattamenti-prp',
  ozonoterapia: 'terapia-del-dolore',
  'criolipolisi-addome': 'criolipolisi',
  'criolipolisi-fianchi': 'criolipolisi',
}

/** Article → related treatment slugs (by keyword in the slug). */
const RELATED_BY_KEYWORD: [RegExp, string[]][] = [
  [/prp-capelli/, ['prp-capelli']],
  [/prp/, ['prp-viso-a-torino']],
  [/botox/, ['botox-benefici-della-tossina-botulinica', 'botox-fronte-a-torino']],
  [/filler-labbra|russian/, ['filler-labbra-torino', 'russian-lips']],
  [/rinofiller/, ['rinofiller']],
  [/laser-co2/, ['laser-co2-rughe-torino', 'laser-co2-cicatrici-acne']],
  [/macchie/, ['laser-per-macchie-del-viso']],
  [/cicatrici/, ['rimozione-delle-cicatrici-post-acne-a-torino', 'laser-co2-cicatrici-acne']],
  [/occhi|occhiaie/, ['bleferoplastica-non-chirurgica', 'biorivitalizzazione-viso-torino']],
  [/biorivitalizzazione/, ['biorivitalizzazione-viso-torino', 'skinbooster']],
]

/** WordPress pages whose content becomes a category's (draft) introduction. */
const CATEGORY_PAGES: Record<string, string> = {
  'trattamenti-iniettabili': 'trattamenti-iniettabili',
  'trattamenti-viso-di-medicina-estetica': 'trattamenti-viso-di-medicina-estetica',
  'peeling-biorivitalizzazione': 'peeling-biorivitalizzazione',
  'trattamenti-laser': 'trattamenti-laser',
  mesoterapia: 'mesoterapia',
  carbossiterapia: 'carbossiterapia',
  'trattamenti-prp': 'trattamenti-prp',
  'terapia-del-dolore': 'terapia-del-dolore',
  criolipolisi: 'criolipolisi',
}

/** Posts hidden on WordPress by a page with the same slug (audit §2). Saved for reference only. */
const SHADOWED_POST_SLUGS = new Set(['criolipolisi', 'terapia-del-dolore'])

/* -------------------------------------------------------------------------- */
/* Review flags                                                                */
/* -------------------------------------------------------------------------- */

const FLAGS: [RegExp, string][] = [
  [/garantit|garanzia|garantisc/i, 'Promessa o garanzia di risultato'],
  [/indolor|senza dolore|zero dolore/i, 'Affermazione su assenza di dolore'],
  [
    /senza (alcun )?rischi|nessun rischio|rischio zero|sicur(o|a|i|e) al 100/i,
    'Affermazione su assenza di rischi',
  ],
  [/definitiv|permanent/i, 'Risultato definitivo/permanente (verificare formulazione)'],
  [
    /€|\beuro\b|\bprezz[oi]|\bcost[oai]\b|\btariff/i,
    'Prezzi o costi pubblicati (verificare se aggiornati e approvati)',
  ],
  [
    /prima e dopo|before.?after/i,
    'Riferimento a "prima e dopo" (immagini solo con consenso e verifica normativa)',
  ],
  [/miracol|rivoluzionari|il migliore|i migliori/i, 'Linguaggio promozionale enfatico'],
  [/risultat[oi] immediat/i, 'Risultati immediati (verificare formulazione)'],
]

const flagText = (text: string): string[] => {
  const notes: string[] = []
  // Blocks are newline-separated (see cleanHtml), so a "sentence" never spans sections.
  const sentences = text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((x) => x.trim())
    .filter(Boolean)
  for (const [re, label] of FLAGS) {
    const hits = sentences.filter((x) => re.test(x))
    if (!hits.length) continue
    const first = hits[0]
    const at = first.search(re)
    const start = Math.max(0, at - 90)
    const end = Math.min(first.length, at + 110)
    const snippet = `${start > 0 ? '…' : ''}${first.slice(start, end).trim()}${end < first.length ? '…' : ''}`
    notes.push(`• ${label}: «${snippet}»${hits.length > 1 ? ` (+${hits.length - 1})` : ''}`)
  }
  return notes
}

/* -------------------------------------------------------------------------- */
/* HTML cleaning                                                               */
/* -------------------------------------------------------------------------- */

const ALLOWED = new Set([
  'P',
  'UL',
  'OL',
  'LI',
  'STRONG',
  'B',
  'EM',
  'I',
  'A',
  'H2',
  'H3',
  'H4',
  'H5',
  'BR',
  'BLOCKQUOTE',
])
const BOILERPLATE =
  /^(serve una valutazione rapida\??|whatsapp|chiama ora|scegli il tuo trattamento personalizzato)$/i

/**
 * Returns clean HTML with only editorial tags, headings normalised to h2–h4,
 * internal links made relative, and the duplicated in-content title removed.
 */
export function cleanHtml(html: string, title: string): { html: string; text: string } {
  const dom = new JSDOM(`<body>${html}</body>`)
  const d = dom.window.document
  d.querySelectorAll('script,style,noscript,img,figure,iframe,svg,form,button,video').forEach((n) =>
    n.remove(),
  )

  // Unwrap every non-allowed element, keeping its children.
  const unwrap = (el: Element) => {
    for (const child of Array.from(el.children)) unwrap(child)
    if (!ALLOWED.has(el.tagName) && el.tagName !== 'BODY') {
      // Block-level wrappers become paragraph breaks only if they hold bare text.
      el.replaceWith(...Array.from(el.childNodes))
    }
  }
  unwrap(d.body)

  // Strip attributes except href.
  d.body.querySelectorAll('*').forEach((el) => {
    for (const attr of Array.from(el.attributes))
      if (attr.name !== 'href') el.removeAttribute(attr.name)
  })

  // Links: relative for internal, drop empty/javascript links.
  d.body.querySelectorAll('a').forEach((a) => {
    const href = a.getAttribute('href') || ''
    if (!href || href.startsWith('javascript:') || href.startsWith('#'))
      return a.replaceWith(...Array.from(a.childNodes))
    if (href.startsWith(WP)) a.setAttribute('href', href.slice(WP.length) || '/')
  })

  // Remove boilerplate widgets and empty blocks.
  d.body.querySelectorAll('h2,h3,h4,h5,p,li').forEach((el) => {
    const t = (el.textContent || '').replace(/\s+/g, ' ').trim()
    if (!t || BOILERPLATE.test(t)) el.remove()
  })

  // Elementor posts open with the title as a heading: it is now the page H1.
  const firstEl = d.body.firstElementChild
  if (firstEl && /^H[2-5]$/.test(firstEl.tagName)) {
    const firstWord = title.toLowerCase().split(/\s+/)[0]
    if ((firstEl.textContent || '').toLowerCase().includes(firstWord)) firstEl.remove()
  }

  // Normalise heading levels: the highest level used becomes h2, next h3, the rest h4.
  const levels = Array.from(
    new Set(Array.from(d.body.querySelectorAll('h2,h3,h4,h5')).map((h) => Number(h.tagName[1]))),
  ).sort()
  const map = new Map(levels.map((lvl, i) => [lvl, Math.min(2 + i, 4)]))
  d.body.querySelectorAll('h2,h3,h4,h5').forEach((h) => {
    const n = d.createElement(`h${map.get(Number(h.tagName[1])) ?? 3}`)
    n.innerHTML = h.innerHTML
    h.replaceWith(n)
  })

  // Wrap stray top-level text nodes into paragraphs.
  for (const node of Array.from(d.body.childNodes)) {
    if (node.nodeType === 3 && node.textContent?.trim()) {
      const p = d.createElement('p')
      p.textContent = node.textContent.trim()
      node.replaceWith(p)
    } else if (node.nodeType === 3) node.remove()
  }

  const out = d.body.innerHTML.replace(/\s{2,}/g, ' ').replace(/>\s+</g, '><')
  const blocks = [...d.body.querySelectorAll('p, li, h2, h3, h4, blockquote')]
    .filter((el) => !el.querySelector('p, li'))
    .map((el) => (el.textContent || '').replace(/\s+/g, ' ').trim())
    .filter(Boolean)
  const text = blocks.length
    ? blocks.join('\n')
    : (d.body.textContent || '').replace(/\s+/g, ' ').trim()
  return { html: out, text }
}

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  hellip: '…',
  ndash: '–',
  mdash: '—',
  rsquo: '’',
  lsquo: '‘',
  ldquo: '“',
  rdquo: '”',
  laquo: '«',
  raquo: '»',
  egrave: 'è',
  eacute: 'é',
  agrave: 'à',
  ograve: 'ò',
  ugrave: 'ù',
  igrave: 'ì',
}
const decode = (s: string) =>
  s
    .replace(/<[^>]+>/g, '')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m)
    .replace(/\s+/g, ' ')
    .trim()

/* -------------------------------------------------------------------------- */
/* Fetching                                                                    */
/* -------------------------------------------------------------------------- */

type WPItem = {
  id: number
  slug: string
  link: string
  date_gmt: string
  modified_gmt: string
  title: { rendered: string }
  content: { rendered: string }
  excerpt?: { rendered: string }
}

async function fetchAll(type: 'posts' | 'pages'): Promise<WPItem[]> {
  const out: WPItem[] = []
  for (let page = 1; page < 20; page++) {
    const res = await fetch(`${WP}/wp-json/wp/v2/${type}?per_page=100&page=${page}&status=publish`)
    if (!res.ok) throw new Error(`WordPress API ${type} page ${page}: HTTP ${res.status}`)
    const items = (await res.json()) as WPItem[]
    out.push(...items)
    if (items.length < 100) break
  }
  return out
}

async function fetchSeo(url: string): Promise<{ title?: string; description?: string }> {
  const res = await fetch(url)
  if (!res.ok) return {}
  const html = await res.text()
  const title = html.match(/<title>([^<]*)<\/title>/i)?.[1]
  const description = html.match(/<meta name="description" content="([^"]*)"/i)?.[1]
  return {
    title: title ? decode(title) : undefined,
    description: description ? decode(description) : undefined,
  }
}

/* -------------------------------------------------------------------------- */
/* Import                                                                      */
/* -------------------------------------------------------------------------- */

type ReportRow = { slug: string; kind: string; category?: string; result: string; flags: string[] }

async function upsert(
  payload: Payload,
  collection: 'treatments' | 'articles',
  legacyId: number,
  data: Record<string, unknown>,
): Promise<{ id: number; result: string }> {
  const existing = await payload.find({
    collection,
    where: { or: [{ legacyWordPressId: { equals: legacyId } }, { slug: { equals: data.slug } }] },
    limit: 1,
    draft: true,
    overrideAccess: true,
  })
  const doc = existing.docs[0] as { id: number; clinicalReview?: string } | undefined
  const ctx = { disableRevalidate: true, skipClinicalReview: publishLocal }
  const status = publishLocal ? 'published' : 'draft'
  if (!doc) {
    const created = await payload.create({
      collection,
      data: { ...data, _status: status } as never,
      draft: !publishLocal,
      context: ctx,
    })
    return { id: created.id as number, result: `creato (${status})` }
  }
  if (doc.clinicalReview === 'approved')
    return { id: doc.id, result: 'già approvato: non modificato' }
  if (!overwrite) return { id: doc.id, result: 'già presente: non modificato' }
  await payload.update({
    collection,
    id: doc.id,
    data: { ...data, _status: status } as never,
    draft: !publishLocal,
    context: ctx,
  })
  return { id: doc.id, result: `aggiornato (${status})` }
}

async function main() {
  // Download everything before initialising Payload (it replaces the global fetch dispatcher,
  // which would bypass an HTTPS proxy configured through environment variables).
  console.log(`[import] fetching content from ${WP}`)
  const [posts, pages] = await Promise.all([fetchAll('posts'), fetchAll('pages')])
  const seoByLink = new Map<string, { title?: string; description?: string }>()
  for (const post of posts) seoByLink.set(post.link, await fetchSeo(post.link))
  console.log(`[import] ${posts.length} posts, ${pages.length} pages downloaded`)
  JSDOM = (await import('jsdom')).JSDOM

  const payload = await getPayload({ config })
  const editorConfig = await editorConfigFactory.default({ config: payload.config })
  const toLexical = (html: string) => convertHTMLToLexical({ editorConfig, html, JSDOM })
  const log = (m: string) => payload.logger.info(`[import] ${m}`)

  const categories = await payload.find({
    collection: 'treatment-categories',
    limit: 100,
    draft: true,
    overrideAccess: true,
  })
  const categoryId = new Map(categories.docs.map((c) => [c.slug, c.id]))
  if (!categoryId.size) throw new Error('No categories found: run `npm run seed` first.')

  const report: ReportRow[] = []
  const treatmentIds = new Map<string, number>()
  const legacyDir = path.resolve('docs/legacy')
  await fs.mkdir(legacyDir, { recursive: true })

  // Treatments first, so articles can reference them.
  const ordered = [...posts].sort(
    (a, b) => Number(ARTICLE_SLUGS.has(a.slug)) - Number(ARTICLE_SLUGS.has(b.slug)),
  )

  for (const post of ordered) {
    const title = decode(post.title.rendered)
    const { html, text } = cleanHtml(post.content.rendered, title)

    if (SHADOWED_POST_SLUGS.has(post.slug)) {
      await fs.writeFile(
        path.join(legacyDir, `post-${post.slug}.html`),
        `<!-- ${post.link} (post nascosto da una pagina con lo stesso slug) -->\n<h1>${title}</h1>\n${html}\n`,
      )
      report.push({
        slug: post.slug,
        kind: 'post nascosto',
        result: `salvato in docs/legacy/post-${post.slug}.html da integrare nella categoria`,
        flags: flagText(text),
      })
      continue
    }

    const seo = seoByLink.get(post.link) ?? {}
    const flags = flagText(text)
    const excerptSource = seo.description || decode(post.excerpt?.rendered || '').slice(0, 300)
    const excerpt = excerptSource.length > 320 ? `${excerptSource.slice(0, 317)}…` : excerptSource
    const reviewNotes = [
      `Importato da ${post.link} il ${new Date().toISOString().slice(0, 10)}.`,
      flags.length
        ? 'Frasi da verificare:'
        : 'Nessuna frase segnalata automaticamente: rileggere comunque il testo.',
      ...flags,
    ].join('\n')
    const common = {
      title,
      slug: post.slug,
      excerpt,
      clinicalReview: 'pending',
      reviewNotes,
      legacyWordPressId: post.id,
      meta: { title: seo.title, description: seo.description },
    }

    if (ARTICLE_SLUGS.has(post.slug)) {
      const related = RELATED_BY_KEYWORD.filter(([re]) => re.test(post.slug))
        .flatMap(([, slugs]) => slugs)
        .map((s) => treatmentIds.get(s))
        .filter((id): id is number => typeof id === 'number')
      const { result } = await upsert(payload, 'articles', post.id, {
        ...common,
        content: toLexical(html),
        publishedAt: `${post.date_gmt}Z`,
        authorName: 'Dott.ssa Gaia Zocaro',
        relatedTreatments: Array.from(new Set(related)).slice(0, 3),
      })
      report.push({ slug: post.slug, kind: 'articolo', result, flags })
    } else {
      const catSlug = TREATMENT_CATEGORY[post.slug]
      const cat = catSlug ? categoryId.get(catSlug) : undefined
      if (!cat) {
        report.push({
          slug: post.slug,
          kind: 'trattamento',
          result: 'SALTATO: categoria non mappata',
          flags,
        })
        continue
      }
      const { id, result } = await upsert(payload, 'treatments', post.id, {
        ...common,
        category: cat,
        body: toLexical(html),
      })
      treatmentIds.set(post.slug, id)
      report.push({ slug: post.slug, kind: 'trattamento', category: catSlug, result, flags })
    }
    log(`${post.slug}`)
  }

  // Related treatments: same category, max 3.
  for (const [slug, id] of treatmentIds) {
    const cat = TREATMENT_CATEGORY[slug]
    const siblings = [...treatmentIds]
      .filter(([s, i]) => i !== id && TREATMENT_CATEGORY[s] === cat)
      .slice(0, 3)
      .map(([, i]) => i)
    if (siblings.length) {
      await payload.update({
        collection: 'treatments',
        id,
        data: { relatedTreatments: siblings },
        draft: !publishLocal,
        context: { disableRevalidate: true, skipClinicalReview: publishLocal },
      })
    }
  }

  // Category pages: old content becomes a DRAFT introduction (published version untouched).
  for (const page of pages) {
    const catSlug = CATEGORY_PAGES[page.slug]
    const id = catSlug ? categoryId.get(catSlug) : undefined
    if (!id) continue
    const title = decode(page.title.rendered)
    const { html, text } = cleanHtml(page.content.rendered, title)
    await fs.writeFile(
      path.join(legacyDir, `page-${page.slug}.html`),
      `<!-- ${page.link} -->\n<h1>${title}</h1>\n${html}\n`,
    )
    await payload.update({
      collection: 'treatment-categories',
      id,
      data: { intro: toLexical(html), _status: publishLocal ? 'published' : 'draft' } as never,
      draft: !publishLocal,
      context: { disableRevalidate: true },
    })
    report.push({
      slug: page.slug,
      kind: 'categoria (testo introduttivo)',
      result: publishLocal ? 'pubblicato (locale)' : 'bozza',
      flags: flagText(text),
    })
  }

  /* Report for the doctor's review */
  const lines = [
    '# Report importazione WordPress',
    '',
    `Generato il ${new Date().toLocaleString('it-IT')} da \`npm run import:wordpress\`. Fonte: ${WP}`,
    '',
    'Tutti i contenuti sono stati importati come **bozze "Da revisionare"**. Per pubblicarli, il medico deve rileggerli nel pannello, correggere le frasi segnalate e impostare "Revisione clinica: Approvato dal medico".',
    '',
    '| Slug | Tipo | Categoria | Esito | Segnalazioni |',
    '|---|---|---|---|---|',
    ...report.map(
      (r) =>
        `| \`/${r.slug}/\` | ${r.kind} | ${r.category ?? ''} | ${r.result} | ${r.flags.length ? r.flags.map((f) => f.replace(/\|/g, '/')).join('<br>') : '—'} |`,
    ),
    '',
  ]
  await fs.writeFile(path.resolve('docs/import-report.md'), lines.join('\n'))
  log(`report written to docs/import-report.md (${report.length} rows)`)
  process.exit(0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})

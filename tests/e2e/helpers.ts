import { readFileSync } from 'node:fs'
import path from 'node:path'

/** Representative page of each template, used by the a11y/responsive/SEO suites. */
export const KEY_PAGES = {
  home: '/',
  treatmentsIndex: '/trattamenti-medicina-estetica-torino/',
  nestedCategory: '/trattamenti-medicina-estetica-torino/trattamenti-iniettabili/',
  rootCategory: '/criolipolisi/',
  treatment: '/filler-labbra/',
  article: '/prp-capelli-funziona/',
  blog: '/blog-di-medicina-estetica/',
  doctor: '/medico-estetico-torino/',
  contact: '/contatti-medico-estetico-torino/',
  legal: '/privacy-e-policy-ue/',
} as const

export type InventoryRow = { path: string; action: string }

/** Parses docs/url-inventory.csv (simple CSV with quoted fields). */
export function readInventory(): InventoryRow[] {
  const csv = readFileSync(path.join(process.cwd(), 'docs/url-inventory.csv'), 'utf8')
  const [header, ...lines] = csv.trim().split(/\r?\n/)
  const cols = header.split(',')
  const urlIdx = cols.indexOf('url')
  const actionIdx = cols.indexOf('action')
  return lines.map((line) => {
    const cells: string[] = []
    let cur = ''
    let quoted = false
    for (let i = 0; i < line.length; i++) {
      const ch = line[i]
      if (ch === '"') {
        if (quoted && line[i + 1] === '"') {
          cur += '"'
          i++
        } else quoted = !quoted
      } else if (ch === ',' && !quoted) {
        cells.push(cur)
        cur = ''
      } else cur += ch
    }
    cells.push(cur)
    return { path: new URL(cells[urlIdx]).pathname, action: cells[actionIdx] }
  })
}

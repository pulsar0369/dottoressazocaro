/**
 * Minimal builders for Lexical rich-text JSON, used by the seed script for
 * simple editorial content (paragraphs, headings, lists).
 */
type Node = Record<string, unknown>

const text = (t: string, format = 0): Node => ({
  type: 'text',
  text: t,
  format,
  detail: 0,
  mode: 'normal',
  style: '',
  version: 1,
})

const block = (type: string, children: Node[], extra: Node = {}): Node => ({
  type,
  children,
  direction: 'ltr',
  format: '',
  indent: 0,
  version: 1,
  ...extra,
})

/** Supports **bold** spans inside a string. */
const inline = (s: string): Node[] =>
  s
    .split(/(\*\*[^*]+\*\*)/g)
    .filter(Boolean)
    .map((part) => (part.startsWith('**') ? text(part.slice(2, -2), 1) : text(part)))

export const p = (s: string) => block('paragraph', inline(s), { textFormat: 0, textStyle: '' })
export const h = (tag: 'h2' | 'h3' | 'h4', s: string) => block('heading', inline(s), { tag })
export const ul = (items: string[]) =>
  block(
    'list',
    items.map((it, i) => block('listitem', inline(it), { value: i + 1 })),
    { listType: 'bullet', start: 1, tag: 'ul' },
  )

export const doc = (...children: Node[]) => ({ root: block('root', children) }) as never

import { postgresAdapter } from '@payloadcms/db-postgres'
import { resendAdapter } from '@payloadcms/email-resend'
import { redirectsPlugin } from '@payloadcms/plugin-redirects'
import { seoPlugin } from '@payloadcms/plugin-seo'
import {
  BlockquoteFeature,
  BoldFeature,
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  ItalicFeature,
  LinkFeature,
  OrderedListFeature,
  ParagraphFeature,
  UnderlineFeature,
  UnorderedListFeature,
  UploadFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { it } from '@payloadcms/translations/languages/it'
import { en } from '@payloadcms/translations/languages/en'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { isAdmin, anyone } from './access'
import { Articles } from './collections/Articles'
import { Enquiries } from './collections/Enquiries'
import { Faqs } from './collections/Faqs'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { TreatmentCategories } from './collections/TreatmentCategories'
import { Treatments } from './collections/Treatments'
import { Users } from './collections/Users'
import { DoctorProfile } from './globals/DoctorProfile'
import { Homepage } from './globals/Homepage'
import { SiteSettings } from './globals/SiteSettings'
import { revalidateAfterChange, revalidateAfterDelete } from './hooks/revalidate'
import { absoluteUrl, articlePath, categoryPath, treatmentPath } from './lib/utilities/paths'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

if (process.env.NODE_ENV === 'production' && !process.env.PAYLOAD_SECRET) {
  throw new Error('PAYLOAD_SECRET is required in production.')
}

const useBlobStorage = Boolean(process.env.BLOB_READ_WRITE_TOKEN)

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SITE_URL || undefined,
  admin: {
    user: Users.slug,
    // Built-in avatar: the Gravatar default would send a hash of the user's email to a third party.
    avatar: 'default',
    importMap: { baseDir: path.resolve(dirname) },
    meta: {
      titleSuffix: ' · Pannello Dott.ssa Zocaro',
      robots: 'noindex, nofollow',
    },
    dateFormat: 'dd/MM/yyyy HH:mm',
  },
  i18n: { supportedLanguages: { it, en }, fallbackLanguage: 'it' },
  collections: [Treatments, TreatmentCategories, Articles, Pages, Faqs, Media, Enquiries, Users],
  globals: [Homepage, DoctorProfile, SiteSettings],
  editor: lexicalEditor({
    features: () => [
      ParagraphFeature(),
      HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
      BoldFeature(),
      ItalicFeature(),
      UnderlineFeature(),
      UnorderedListFeature(),
      OrderedListFeature(),
      BlockquoteFeature(),
      LinkFeature({
        enabledCollections: ['treatments', 'articles', 'pages', 'treatment-categories'],
      }),
      UploadFeature({ collections: { media: { fields: [] } } }),
      FixedToolbarFeature(),
      InlineToolbarFeature(),
    ],
  }),
  secret: process.env.PAYLOAD_SECRET || 'dev-only-insecure-secret',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || '' },
    migrationDir: path.resolve(dirname, 'migrations'),
    // Schema changes in production only through migrations (npm run migrate).
    // Schema auto-sync ("push") only on a local development database. Remote
    // databases (staging/production) change exclusively through migrations, even
    // when a seed or import script is run against them from a laptop.
    push:
      process.env.PAYLOAD_DB_PUSH !== 'false' &&
      process.env.NODE_ENV !== 'production' &&
      /@(localhost|127\.0\.0\.1)(:\d+)?\//.test(process.env.DATABASE_URL || ''),
  }),
  email: process.env.RESEND_API_KEY
    ? resendAdapter({
        apiKey: process.env.RESEND_API_KEY,
        defaultFromAddress: process.env.EMAIL_FROM_ADDRESS || 'noreply@dottoressazocaro.com',
        defaultFromName: process.env.EMAIL_FROM_NAME || 'Sito Dott.ssa Zocaro',
      })
    : undefined, // Without a key Payload logs emails to the console (development fallback).
  sharp,
  graphQL: { disable: true },
  cors: [process.env.NEXT_PUBLIC_SITE_URL || ''].filter(Boolean),
  csrf: [process.env.NEXT_PUBLIC_SITE_URL || ''].filter(Boolean),
  plugins: [
    seoPlugin({
      collections: ['treatments', 'articles', 'pages', 'treatment-categories'],
      globals: ['homepage', 'doctor-profile'],
      uploadsCollection: 'media',
      generateTitle: ({ doc }) => `${doc?.title ?? doc?.name ?? ''} | Dott.ssa Gaia Zocaro`,
      generateDescription: ({ doc }) => doc?.excerpt ?? doc?.shortDescription ?? doc?.intro ?? '',
      generateURL: ({ doc, collectionConfig }) => {
        if (!doc?.slug) return absoluteUrl('/')
        if (collectionConfig?.slug === 'treatment-categories') return absoluteUrl(categoryPath(doc))
        if (collectionConfig?.slug === 'articles') return absoluteUrl(articlePath(doc))
        return absoluteUrl(treatmentPath(doc))
      },
      fields: ({ defaultFields }) => [
        ...defaultFields,
        {
          name: 'noIndex',
          label: 'Escludi dai motori di ricerca (noindex)',
          type: 'checkbox',
        },
      ],
    }),
    redirectsPlugin({
      collections: ['treatments', 'articles', 'pages'],
      redirectTypes: ['301', '302'],
      overrides: {
        labels: { singular: 'Redirect', plural: 'Redirect' },
        admin: {
          group: 'Impostazioni',
          description:
            'Reindirizzamenti permanenti (301) da vecchi indirizzi a nuove pagine. Il percorso "Da" deve iniziare e finire con "/".',
        },
        access: { read: anyone, create: isAdmin, update: isAdmin, delete: isAdmin },
        hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
      },
    }),
    vercelBlobStorage({
      enabled: useBlobStorage,
      collections: { media: true },
      token: process.env.BLOB_READ_WRITE_TOKEN || '',
      clientUploads: true,
    }),
  ],
})

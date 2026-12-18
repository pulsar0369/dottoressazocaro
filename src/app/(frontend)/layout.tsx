import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, Inter } from 'next/font/google'
import type { ReactNode } from 'react'

import { ConsentManager } from '@/components/consent/ConsentManager'
import { Footer } from '@/components/layout/Footer'
import { getNavData } from '@/components/layout/getNavData'
import { Header } from '@/components/layout/Header'
import { MobileActionBar } from '@/components/layout/MobileActionBar'
import { PreviewBanner } from '@/components/layout/PreviewBanner'
import { SkipLink } from '@/components/layout/SkipLink'
import { JsonLd } from '@/components/shared/JsonLd'
import { getCategories, getDoctorProfile, getSiteSettings } from '@/lib/data'
import { siteJsonLd } from '@/lib/seo/jsonld'
import { getSiteUrl } from '@/lib/utilities/paths'
import './globals.css'

// Both families are SIL Open Font License, self-hosted by next/font (no request to Google at runtime).
const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
})
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  applicationName: 'Dott.ssa Gaia Zocaro',
  formatDetection: { telephone: false },
}

export const viewport: Viewport = { themeColor: '#faf7f2', width: 'device-width', initialScale: 1 }

export default async function FrontendLayout({ children }: { children: ReactNode }) {
  const [nav, settings, categories, doctor] = await Promise.all([
    getNavData(),
    getSiteSettings(),
    getCategories(),
    getDoctorProfile(),
  ])
  return (
    <html lang="it" className={`${cormorant.variable} ${inter.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <SkipLink />
        <PreviewBanner />
        <Header nav={nav} />
        <main id="contenuto" className="flex-1" tabIndex={-1}>
          {children}
        </main>
        <Footer settings={settings} categories={categories} />
        <MobileActionBar nav={nav} />
        <ConsentManager
          gtmId={process.env.GOOGLE_TAG_MANAGER_ID || undefined}
          gaId={process.env.GA_MEASUREMENT_ID || undefined}
        />
        <JsonLd data={siteJsonLd(settings, doctor)} />
      </body>
    </html>
  )
}

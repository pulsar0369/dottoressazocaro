import { ArrowRight, MapPin } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { MediaImage } from '@/components/ui/MediaImage'
import type { Homepage, SiteSetting } from '@/payload-types'

export function Hero({ hero, settings }: { hero: Homepage['hero']; settings: SiteSetting }) {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden">
      <Container className="grid items-center gap-12 pt-10 pb-16 md:pt-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:pt-20 lg:pb-24">
        <div className="max-w-2xl">
          {hero.eyebrow ? <p className="eyebrow">{hero.eyebrow}</p> : null}
          <h1 id="hero-title" className="mt-5 text-display">
            {hero.heading}
          </h1>
          <p className="mt-7 max-w-xl text-lead text-graphite">{hero.subheading}</p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            {hero.primaryCta?.label && hero.primaryCta.href ? (
              <ButtonLink href={hero.primaryCta.href} size="lg" data-track="appointment_cta_click" data-track-label="hero">
                {hero.primaryCta.label}
              </ButtonLink>
            ) : null}
            {hero.secondaryCta?.label && hero.secondaryCta.href ? (
              <ButtonLink href={hero.secondaryCta.href} variant="secondary" size="lg" data-track="cta_click" data-track-label="hero_secondary">
                {hero.secondaryCta.label} <ArrowRight aria-hidden className="size-4" />
              </ButtonLink>
            ) : null}
          </div>
          {hero.highlights?.length ? (
            <ul className="mt-12 grid gap-4 border-t border-sand pt-8 sm:grid-cols-3">
              {hero.highlights.map((h) => (
                <li key={h.id ?? h.text} className="text-sm leading-snug text-graphite">
                  <span aria-hidden className="mb-3 block h-px w-8 bg-taupe" />
                  {h.text}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <div className="relative">
          <MediaImage
            media={hero.image}
            size="hero"
            priority
            sizes="(min-width: 1024px) 42vw, 100vw"
            aspect="aspect-[4/5]"
            placeholderLabel="Ritratto professionale della Dott.ssa da fornire"
          />
          <div className="absolute -bottom-6 left-4 max-w-[17rem] border border-sand bg-ivory p-5 shadow-[0_20px_50px_-25px_rgba(42,38,36,0.35)] sm:left-auto sm:-left-8">
            <p className="flex items-start gap-2.5 text-sm text-graphite">
              <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-taupe-deep" />
              <span>
                {settings.address.street}, {settings.address.city}
                {settings.availabilityNote ? (
                  <>
                    <br />
                    <span className="text-stone">{settings.availabilityNote}</span>
                  </>
                ) : null}
              </span>
            </p>
          </div>
        </div>
      </Container>
    </section>
  )
}

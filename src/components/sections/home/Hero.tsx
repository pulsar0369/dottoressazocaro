import { ArrowRight, MapPin, ShieldCheck, Stethoscope } from 'lucide-react'
import { HeroVisual } from '@/components/three/HeroVisual'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { MediaImage } from '@/components/ui/MediaImage'
import type { Homepage, SiteSetting } from '@/payload-types'

export function Hero({ hero, settings }: { hero: Homepage['hero']; settings: SiteSetting }) {
  const hasImage = Boolean(hero.image && typeof hero.image === 'object' && hero.image.url)
  return (
    <section aria-labelledby="hero-title" className="bg-aurora relative isolate overflow-hidden">
      <div
        aria-hidden
        className="bg-dots absolute inset-0 -z-10 [mask-image:radial-gradient(70%_60%_at_70%_40%,black,transparent)] opacity-60"
      />
      <Container className="grid items-center gap-10 pt-10 pb-16 md:pt-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:pt-16 lg:pb-24">
        <div className="max-w-2xl">
          {hero.eyebrow ? (
            <p className="glass text-accent-deep inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold tracking-[0.12em] uppercase">
              <Stethoscope aria-hidden className="size-4" />
              {hero.eyebrow}
            </p>
          ) : null}
          <h1 id="hero-title" className="text-display mt-6">
            {hero.heading}
          </h1>
          <p className="text-lead text-ink-soft mt-6 max-w-xl">{hero.subheading}</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            {hero.primaryCta?.label && hero.primaryCta.href ? (
              <ButtonLink
                href={hero.primaryCta.href}
                size="lg"
                data-track="appointment_cta_click"
                data-track-label="hero"
              >
                {hero.primaryCta.label} <ArrowRight aria-hidden className="size-4" />
              </ButtonLink>
            ) : null}
            {hero.secondaryCta?.label && hero.secondaryCta.href ? (
              <ButtonLink
                href={hero.secondaryCta.href}
                variant="secondary"
                size="lg"
                data-track="cta_click"
                data-track-label="hero_secondary"
              >
                {hero.secondaryCta.label}
              </ButtonLink>
            ) : null}
          </div>
          {hero.highlights?.length ? (
            <ul className="mt-12 grid gap-3 sm:grid-cols-3">
              {hero.highlights.map((h) => (
                <li
                  key={h.id ?? h.text}
                  className="glass text-ink-soft flex items-start gap-2.5 rounded-2xl p-4 text-sm leading-snug"
                >
                  <ShieldCheck aria-hidden className="text-accent-deep mt-0.5 size-4 shrink-0" />
                  {h.text}
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-[34rem]">
          <HeroVisual className="absolute inset-0" />
          {hasImage ? (
            <div className="absolute right-[6%] bottom-[4%] w-[42%] overflow-hidden rounded-[2rem] border-4 border-white shadow-(--shadow-lift)">
              <MediaImage
                media={hero.image}
                size="hero"
                priority
                sizes="(min-width: 1024px) 15rem, 40vw"
                aspect="aspect-[4/5]"
              />
            </div>
          ) : null}
          <div className="glass animate-float absolute bottom-[8%] left-0 max-w-[16rem] rounded-2xl p-4 sm:left-[2%]">
            <p className="text-ink-soft flex items-start gap-3 text-sm">
              <span className="bg-primary text-surface grid size-9 shrink-0 place-items-center rounded-xl">
                <MapPin aria-hidden className="size-4" />
              </span>
              <span>
                <span className="text-ink block font-medium">
                  {settings.address.street}, {settings.address.city}
                </span>
                {settings.availabilityNote ? (
                  <span className="text-muted">{settings.availabilityNote}</span>
                ) : null}
              </span>
            </p>
          </div>
        </div>
      </Container>
    </section>
  )
}

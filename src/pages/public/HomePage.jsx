import { Link, useLocation } from 'react-router-dom'
import { useEffect, useMemo } from 'react'
import { ArrowRight, ShieldCheck, Sparkles, CarFront, ClipboardCheck, Timer, Star } from 'lucide-react'
import { HomeJourneySection } from '../../components/home/HomeJourneySection'
import { HomeHolidayPromotion } from '../../components/home/HomeHolidayPromotion'
import { HeroImageSlider } from '../../components/home/HeroImageSlider'
import { useVehicles } from '../../context/VehicleContext'
import { useLanguage } from '../../i18n/LanguageContext'
import { VehicleCard } from '../../components/vehicle/VehicleCard'
import { Seo } from '../../components/Seo'
import { SafeImage } from '../../components/SafeImage'
import { SectionHeader } from '../../components/PageHeader'
import { FaqAccordion } from '../../components/FaqAccordion'
import { HOME_IMAGES } from '../../data/homeImages'
import { SITE } from '../../lib/config'
import { getVehicleImages } from '../../lib/vehicleMedia'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

export default function HomePage() {
  const { vehicles } = useVehicles()
  const { t } = useLanguage()
  const location = useLocation()
  const featured = vehicles.filter((vehicle) => vehicle.featured).slice(0, 3)

  useEffect(() => {
    if (location.hash !== '#faq') return
    document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [location.hash])

  const testimonials = [1, 2, 3].map((id) => ({
    id,
    name: t(`home.review${id}Name`),
    title: t(`home.review${id}Title`),
    text: t(`home.review${id}Text`),
    date: t(`home.review${id}Date`),
    avatar: [
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=96&h=96&fit=crop',
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=96&h=96&fit=crop',
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=96&h=96&fit=crop',
    ][id - 1],
  }))

  const pillars = [
    { image: HOME_IMAGES.pillarSelection, icon: CarFront, title: 'home.performance', desc: 'home.performanceDesc' },
    { image: HOME_IMAGES.pillarTrust, icon: ClipboardCheck, title: 'home.trust', desc: 'home.trustDesc' },
    { image: HOME_IMAGES.pillarPremium, icon: Sparkles, title: 'home.premium', desc: 'home.premiumDesc' },
  ]

  const promises = [
    { image: 'inspection', icon: ClipboardCheck, title: 'home.inspection', desc: 'home.inspectionDesc', alt: 'home.inspectionAlt' },
    { image: 'warranty', icon: ShieldCheck, title: 'home.warranty', desc: 'home.warrantyDesc', alt: 'home.warrantyAlt' },
    { image: 'delivery', icon: Timer, title: 'home.delivery', desc: 'home.deliveryDesc', alt: 'home.deliveryAlt' },
  ]

  const heroSlides = useMemo(() => {
    const fromCatalog = featured.flatMap((vehicle) => {
      const image = getVehicleImages(vehicle)[0]
      if (!image) return []
      return [{
        src: image,
        alt: `${vehicle.brand} ${vehicle.model}`,
      }]
    })

    const curated = HOME_IMAGES.heroSlides.map((src, slideIndex) => ({
      src,
      alt: `${SITE.name} — ${slideIndex + 1}`,
    }))

    const seen = new Set()
    return [...fromCatalog, ...curated].filter((slide) => {
      if (seen.has(slide.src)) return false
      seen.add(slide.src)
      return true
    }).slice(0, 6)
  }, [featured])

  return (
    <div>
      <Seo title={t('seo.home')} description={t('seo.homeDesc')} />

      <HomeHolidayPromotion />

      <section className="relative overflow-hidden border-b border-border/80" data-reveal>
        <div className="mx-auto grid max-w-7xl lg:grid-cols-2 lg:items-center">
          <div className="order-2 flex flex-col justify-center px-4 py-12 sm:px-5 sm:py-16 md:px-8 md:py-20 lg:order-1 lg:py-24">
            <p className="section-kicker">{t('home.pillarsKicker')}</p>
            <p className="page-title mt-4 max-w-xl">{SITE.name}</p>
            <h2 className="section-subtitle mt-4 max-w-xl">{t('home.title')}</h2>
            <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground md:text-lg">
              {t('home.subtitle')}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button size="lg" className="h-11 w-full px-6 sm:w-auto" asChild>
                <Link to="/vehicles">
                  {t('home.browseVehicles')} <ArrowRight />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="h-11 w-full px-6 sm:w-auto" asChild>
                <Link to="/vehicles/new">{t('home.newVehicles')}</Link>
              </Button>
            </div>
            <dl className="mt-10 grid grid-cols-3 gap-2 border-t border-border/80 pt-8 sm:gap-4">
              <div className="min-w-0">
                <dt className="truncate text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground sm:text-[11px] sm:tracking-[0.16em]">{t('nav.vehicles')}</dt>
                <dd className="mt-1 font-display text-xl font-semibold tracking-tight sm:text-2xl">{vehicles.length}+</dd>
              </div>
              <div className="min-w-0">
                <dt className="truncate text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground sm:text-[11px] sm:tracking-[0.16em]">{t('nav.new')}</dt>
                <dd className="mt-1 font-display text-xl font-semibold tracking-tight sm:text-2xl">
                  {vehicles.filter((v) => v.category === 'new').length}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="truncate text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground sm:text-[11px] sm:tracking-[0.16em]">{t('nav.used')}</dt>
                <dd className="mt-1 font-display text-xl font-semibold tracking-tight sm:text-2xl">
                  {vehicles.filter((v) => v.category === 'used').length}
                </dd>
              </div>
            </dl>
          </div>

          <div className="order-1 px-4 pt-6 sm:px-5 md:px-8 lg:order-2 lg:px-8 lg:py-8">
            <HeroImageSlider
              slides={heroSlides}
              className="h-[min(72vw,28rem)] w-full lg:h-[min(36rem,85vh)]"
            />
          </div>
        </div>
      </section>

      <section className="section-band" data-reveal>
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-5 sm:py-20 md:px-8 md:py-28">
        <SectionHeader
          kicker={t('home.pillarsKicker')}
          title={t('home.pillarsTitle')}
          subtitle={t('home.pillarsSubtitle')}
        />
        <div className="grid gap-4 md:grid-cols-3">
          {pillars.map(({ image, icon: Icon, title, desc }, index) => (
            <article key={title} className="premium-card group overflow-hidden">
              <div className="section-media h-44 sm:h-48">
                <SafeImage
                  src={image}
                  alt={t(title)}
                  className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-foreground/15 to-transparent" aria-hidden="true" />
                <span className="absolute left-4 top-4 flex h-8 min-w-8 items-center justify-center rounded-[6px] bg-gold px-2 text-xs font-semibold text-primary-foreground">
                  0{index + 1}
                </span>
                <div className="absolute bottom-4 left-4 flex h-10 w-10 items-center justify-center rounded-[6px] border border-white/25 bg-white/15 text-white backdrop-blur-sm">
                  <Icon size={18} />
                </div>
              </div>
              <div className="p-6 sm:p-7">
                <h3 className="text-xl font-semibold tracking-tight">{t(title)}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">{t(desc)}</p>
              </div>
            </article>
          ))}
        </div>
        </div>
      </section>

      <HomeJourneySection />

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-5 md:px-8 md:py-20" data-reveal>
        <SectionHeader
          title={t('home.ourSelection')}
          subtitle={t('home.exceptional')}
          action={(
            <Button variant="outline" className="hidden md:inline-flex" asChild>
              <Link to="/vehicles">{t('home.seeAll')}</Link>
            </Button>
          )}
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 md:gap-8">
          {featured.map((vehicle) => (
            <VehicleCard key={vehicle.id} vehicle={vehicle} />
          ))}
        </div>
        <Button variant="outline" className="mt-8 w-full sm:w-auto md:hidden" asChild>
          <Link to="/vehicles">{t('home.seeAll')}</Link>
        </Button>
      </section>

      <section className="section-band" data-reveal>
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-5 sm:py-20 md:px-8 md:py-28">
        <SectionHeader
          kicker={t('home.promisesKicker')}
          title={t('home.promisesTitle')}
          subtitle={t('home.promisesSubtitle')}
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {promises.map(({ image, icon: Icon, title, desc, alt }, index) => (
            <article key={image} className={`relative min-h-[22rem] overflow-hidden rounded-[6px] border border-foreground/10 sm:min-h-[26rem] ${index === 2 ? 'sm:col-span-2 lg:col-span-1' : ''}`}>
              <SafeImage src={HOME_IMAGES[image]} alt={t(alt)} className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/95 via-foreground/40 to-foreground/10" />
              <div className="relative z-10 flex h-full min-h-[22rem] flex-col justify-end p-6 sm:min-h-[26rem] sm:p-7">
                <div className="mb-4 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
                  <Icon size={14} />
                  0{index + 1}
                </div>
                <h3 className="text-2xl font-semibold tracking-tight text-primary-foreground">{t(title)}</h3>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-primary-foreground/75">{t(desc)}</p>
              </div>
            </article>
          ))}
        </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-5 sm:py-20 md:px-8 md:py-28" data-reveal>
        <SectionHeader center title={t('home.testimonials')} subtitle={t('home.customerReviews')} />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 md:gap-8">
          {testimonials.map((testimonial) => (
            <article key={testimonial.id} className="premium-card p-6 sm:p-7">
              <div className="flex items-center gap-4">
                <Avatar className="size-11 border border-border">
                  <AvatarImage src={testimonial.avatar} alt={testimonial.name} />
                  <AvatarFallback>{testimonial.name.slice(0, 1)}</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold">{testimonial.name}</h3>
                  <p className="text-sm text-muted-foreground">{testimonial.title}</p>
                </div>
              </div>
              <div className="mt-5">
                <div className="mb-4 flex gap-1">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star key={index} size={14} className="fill-gold text-gold" />
                  ))}
                </div>
                <p className="mb-5 text-sm leading-relaxed text-muted-foreground">&ldquo;{testimonial.text}&rdquo;</p>
                <p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">{testimonial.date}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="faq" className="section-band scroll-mt-24 md:scroll-mt-28" data-reveal>
        <div className="mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-5 md:px-8 md:pb-32 md:pt-20">
        <SectionHeader center title={t('home.faq')} subtitle={t('home.findAnswers')} />
        <div className="mx-auto max-w-3xl">
          <FaqAccordion />
        </div>
        </div>
      </section>
    </div>
  )
}

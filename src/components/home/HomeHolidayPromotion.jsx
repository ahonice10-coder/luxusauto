import { ArrowRight, Gift, MessageCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../i18n/LanguageContext'
import { HOME_IMAGES } from '../../data/homeImages'
import { SafeImage } from '../SafeImage'
import { Button } from '@/components/ui/button'

export function HomeHolidayPromotion() {
  const { t } = useLanguage()

  return (
    <section className="holiday-promotion relative overflow-hidden border-b border-gold/30" aria-labelledby="holiday-promotion-title">
      <SafeImage
        src={HOME_IMAGES.hero}
        alt=""
        loading="eager"
        fetchPriority="high"
        className="absolute inset-0 h-full w-full object-cover object-[center_38%]"
      />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(7,30,22,.97)_0%,rgba(7,30,22,.88)_48%,rgba(7,30,22,.42)_100%)]" aria-hidden="true" />
      <div className="holiday-promotion-glow absolute inset-0" aria-hidden="true" />

      <div className="relative mx-auto grid min-h-[min(560px,calc(100dvh-72px))] max-w-7xl items-center px-4 py-16 sm:min-h-[min(680px,calc(100dvh-72px))] sm:px-5 sm:py-20 md:px-8 lg:min-h-[640px]">
        <div className="max-w-3xl">
          <div className="holiday-promotion-kicker inline-flex items-center gap-2 rounded-full border border-gold/45 bg-black/20 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#f4d799] backdrop-blur-sm">
            <Gift size={15} aria-hidden="true" />
            {t('home.holidayKicker')}
          </div>
          <h1 id="holiday-promotion-title" className="holiday-promotion-title mt-6 max-w-3xl text-[clamp(2.45rem,7vw,5.6rem)] font-semibold leading-[0.94] tracking-[-0.055em] text-white">
            {t('home.holidayTitle')}
          </h1>
          <p className="holiday-promotion-subtitle mt-5 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg md:text-xl">
            {t('home.holidaySubtitle')}
          </p>
          <div className="holiday-promotion-actions mt-8 flex flex-col gap-3 sm:flex-row">
            <Button
              size="lg"
              className="holiday-primary-button h-12 w-full bg-[#b01f27] px-6 text-white hover:bg-[#981923] sm:w-auto"
              asChild
            >
              <Link to="/vehicles">
                {t('home.holidayOffers')} <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-12 w-full border-white/55 bg-white/10 px-6 text-white backdrop-blur-sm hover:bg-white hover:text-[#0b2d22] sm:w-auto"
              asChild
            >
              <Link to="/contact">
                <MessageCircle aria-hidden="true" />
                {t('home.holidayContact')}
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}

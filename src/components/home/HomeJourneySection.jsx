import { Compass, Heart, MessageCircle, CreditCard, KeyRound } from 'lucide-react'
import { useLanguage } from '../../i18n/LanguageContext'
import { HOME_IMAGES } from '../../data/homeImages'
import { SafeImage } from '../SafeImage'
import { SectionHeader } from '../PageHeader'
import { cn } from '@/lib/utils'

const steps = [
  { icon: Compass, image: HOME_IMAGES.journeyExplore, title: 'home.valet', desc: 'home.valetDesc' },
  { icon: Heart, image: HOME_IMAGES.journeyFavorites, title: 'home.favorites', desc: 'home.favoritesDesc' },
  { icon: MessageCircle, image: HOME_IMAGES.journeyAdvisor, title: 'home.whatsapp', desc: 'home.whatsappDesc' },
  { icon: CreditCard, image: HOME_IMAGES.journeyReserve, title: 'home.buyOnline', desc: 'home.buyOnlineDesc' },
  { icon: KeyRound, image: HOME_IMAGES.journeyPickup, title: 'home.pickup', desc: 'home.pickupDesc' },
]

export function HomeJourneySection() {
  const { t } = useLanguage()

  return (
    <section className="section-band relative overflow-hidden py-14 sm:py-20 md:py-28" data-reveal>
      <div className="relative mx-auto max-w-7xl px-4 sm:px-5 md:px-8">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:items-start lg:gap-14 xl:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
          <div className="lg:sticky lg:top-28">
            <SectionHeader
              className="!mb-0 md:!mb-0"
              kicker={t('home.journeyKicker')}
              title={t('home.dailyVehicle')}
              subtitle={t('home.simplicity')}
            />

            <ol className="mt-8 hidden space-y-3 lg:block" aria-label={t('home.dailyVehicle')}>
              {steps.map(({ title }, index) => (
                <li key={title} className="flex items-center gap-3 text-sm">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] bg-foreground text-xs font-semibold text-primary-foreground">
                    {index + 1}
                  </span>
                  <span className="text-muted-foreground">{t(title)}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {steps.map(({ icon: Icon, image, title, desc }, index) => (
              <article
                key={title}
                className={cn(
                  'premium-card group overflow-hidden',
                  index === 0 && 'sm:col-span-2',
                )}
              >
                <div
                  className={cn(
                    'grid overflow-hidden',
                    index === 0 ? 'sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]' : '',
                  )}
                >
                  <div
                    className={cn(
                      'section-media relative',
                      index === 0 ? 'min-h-[12rem] sm:min-h-[14rem]' : 'h-40 sm:h-44',
                    )}
                  >
                    <SafeImage src={image} alt={t(title)} className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]" />
                    <div className="absolute inset-0 bg-gradient-to-t from-foreground/55 via-foreground/10 to-transparent" aria-hidden="true" />
                    <span className="absolute left-4 top-4 flex h-8 min-w-8 items-center justify-center rounded-[6px] bg-foreground px-2 text-xs font-semibold text-primary-foreground">
                      0{index + 1}
                    </span>
                    <div className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-[6px] border border-white/25 bg-white/15 text-white backdrop-blur-sm">
                      <Icon size={18} />
                    </div>
                  </div>

                  <div className="flex flex-col justify-center p-5 sm:p-6">
                    <h3 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">{t(title)}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">{t(desc)}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="mt-8 flex gap-2 overflow-x-auto pb-1 lg:hidden scrollbar-none" aria-hidden="true">
          {steps.map((_, index) => (
            <span key={index} className="h-1.5 min-w-[3rem] flex-1 rounded-full bg-border first:bg-foreground" />
          ))}
        </div>
      </div>
    </section>
  )
}

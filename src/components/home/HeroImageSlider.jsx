import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { SafeImage } from '../SafeImage'
import { useLanguage } from '../../i18n/LanguageContext'
import { cn } from '@/lib/utils'

export function HeroImageSlider({ slides = [], className }) {
  const { t } = useLanguage()
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const touchStartX = useRef(0)
  const reducedMotion = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  )

  const slideKey = slides.map((slide) => slide.src).join('|')

  useEffect(() => {
    setIndex(0)
  }, [slideKey])

  const goTo = (nextIndex) => {
    if (!slides.length) return
    setIndex(((nextIndex % slides.length) + slides.length) % slides.length)
  }

  useEffect(() => {
    if (slides.length <= 1 || paused || reducedMotion) return undefined
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length)
    }, 5000)
    return () => window.clearInterval(timer)
  }, [slides.length, paused, reducedMotion])

  const handleTouchEnd = (event) => {
    if (slides.length <= 1) return
    const delta = event.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(delta) > 40) {
      goTo(index + (delta < 0 ? 1 : -1))
    }
  }

  if (!slides.length) {
    return (
      <div className={cn('hero-frame flex items-center justify-center bg-muted', className)}>
        <span className="text-xs uppercase tracking-[0.16em] text-muted-foreground">LuxusAuto</span>
      </div>
    )
  }

  const hasMultiple = slides.length > 1

  return (
    <div
      className={cn('hero-frame group', className)}
      role="region"
      aria-roledescription="carousel"
      aria-label={slides[index]?.alt}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(event) => {
        touchStartX.current = event.touches[0].clientX
      }}
      onTouchEnd={handleTouchEnd}
    >
      {slides.map((slide, slideIndex) => (
        <SafeImage
          key={slide.src}
          src={slide.src}
          alt={slide.alt}
          loading={slideIndex === 0 ? 'eager' : 'lazy'}
          fetchPriority={slideIndex === 0 ? 'high' : undefined}
          aria-hidden={slideIndex !== index}
          className={cn(
            'absolute inset-0 h-full w-full transition-opacity duration-700 ease-in-out',
            slideIndex === index ? 'opacity-100' : 'opacity-0',
          )}
        />
      ))}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-foreground/45 via-foreground/5 to-transparent" aria-hidden="true" />

      {hasMultiple && (
        <>
          <button
            type="button"
            className="absolute left-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-[6px] border border-white/25 bg-foreground/35 text-primary-foreground opacity-100 backdrop-blur-sm transition-opacity focus-visible:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:opacity-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100"
            onClick={() => goTo(index - 1)}
            aria-label={t('vehicle.previousPhoto')}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            className="absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-[6px] border border-white/25 bg-foreground/35 text-primary-foreground opacity-100 backdrop-blur-sm transition-opacity focus-visible:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:opacity-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100"
            onClick={() => goTo(index + 1)}
            aria-label={t('vehicle.nextPhoto')}
          >
            <ChevronRight size={18} />
          </button>

          <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 gap-2">
            {slides.map((slide, slideIndex) => (
              <button
                key={slide.src}
                type="button"
                className={cn(
                  'h-1.5 rounded-full transition-all duration-300',
                  slideIndex === index ? 'w-8 bg-primary-foreground' : 'w-3 bg-primary-foreground/45 hover:bg-primary-foreground/70',
                )}
                onClick={() => goTo(slideIndex)}
                aria-label={`${slideIndex + 1} / ${slides.length}`}
                aria-current={slideIndex === index}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

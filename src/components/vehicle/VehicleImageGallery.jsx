import { useEffect, useRef, useState } from 'react'
import { Camera, ChevronLeft, ChevronRight, LayoutGrid, Play, ZoomIn } from 'lucide-react'
import { SafeImage } from '../SafeImage'
import { useLanguage } from '../../i18n/LanguageContext'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

const actionPillClass =
  'inline-flex min-w-0 items-center justify-center gap-1 rounded-full border border-primary/35 bg-background/90 px-2 py-1.5 text-[11px] font-medium text-foreground backdrop-blur-sm transition-colors hover:bg-background sm:gap-2 sm:px-4 sm:py-2 sm:text-sm'

export function VehicleImageGallery({
  images = [],
  video = '',
  alt = '',
}) {
  const { t } = useLanguage()
  const slides = images.filter(Boolean)
  const hasVideo = Boolean(String(video || '').trim())
  const [index, setIndex] = useState(0)
  const [showVideo, setShowVideo] = useState(false)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [galleryOpen, setGalleryOpen] = useState(false)
  const touchStartX = useRef(0)
  const slidesKey = slides.join('|')

  useEffect(() => {
    setIndex(0)
    setShowVideo(false)
  }, [slidesKey, video])

  const goTo = (nextIndex) => {
    if (!slides.length) return
    setShowVideo(false)
    setIndex(((nextIndex % slides.length) + slides.length) % slides.length)
  }

  const openLightbox = (slideIndex = index) => {
    if (showVideo) return
    goTo(slideIndex)
    setLightboxOpen(true)
  }

  const handleTouchEnd = (event) => {
    if (showVideo || slides.length <= 1) return
    const delta = event.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(delta) > 40) {
      goTo(index + (delta < 0 ? 1 : -1))
    }
  }

  if (!slides.length && !hasVideo) {
    return (
      <div className="flex aspect-[16/10] w-full items-center justify-center rounded-[6px] bg-muted">
        <SafeImage src="" alt={alt} className="h-full w-full object-cover" />
      </div>
    )
  }

  const current = slides[index]
  const hasMultiple = slides.length > 1
  const totalMedia = slides.length + (hasVideo ? 1 : 0)
  const mediaPosition = showVideo ? slides.length + 1 : index + 1

  return (
    <div className="min-w-0 w-full space-y-3">
      <div className="relative overflow-hidden rounded-[6px] bg-neutral-200/80">
        <div
          className="relative aspect-[16/10] w-full min-w-0 sm:aspect-[5/3] md:aspect-[16/10] lg:aspect-[16/10]"
          onTouchStart={(event) => {
            touchStartX.current = event.touches[0].clientX
          }}
          onTouchEnd={handleTouchEnd}
        >
          {showVideo && hasVideo ? (
            <video
              src={video}
              controls
              playsInline
              className="absolute inset-0 h-full w-full bg-black object-contain"
            />
          ) : slides.length ? (
            <SafeImage
              key={`${current}-${index}`}
              src={current}
              alt={index === 0 ? alt : `${alt} ${index + 1}`}
              loading={index === 0 ? 'eager' : 'lazy'}
              widths={[768, 1200, 1600]}
              sizes="(max-width: 767px) 100vw, (max-width: 1279px) 70vw, 860px"
              className="absolute inset-0 h-full w-full bg-white object-contain p-4 transition-opacity duration-400 sm:p-2"
            />
          ) : (
            <video
              src={video}
              controls
              playsInline
              className="absolute inset-0 h-full w-full bg-black object-contain"
            />
          )}

          <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/25 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/35 to-transparent" />

          {totalMedia > 1 ? (
            <div className="absolute left-3 top-3 z-10 flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
              {showVideo ? <Play size={14} aria-hidden="true" /> : <Camera size={14} aria-hidden="true" />}
              {mediaPosition}/{totalMedia}
            </div>
          ) : null}

          {!showVideo && hasMultiple ? (
            <>
              <Button
                type="button"
                variant="secondary"
                size="icon"
                className="absolute left-2 top-1/2 z-10 h-9 w-9 -translate-y-1/2 rounded-full border-0 bg-white/95 text-foreground hover:bg-white sm:left-3 sm:h-10 sm:w-10"
                aria-label={t('vehicle.previousPhoto')}
                onClick={() => goTo(index - 1)}
              >
                <ChevronLeft />
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="icon"
                className="absolute right-2 top-1/2 z-10 h-9 w-9 -translate-y-1/2 rounded-full border-0 bg-white/95 text-foreground hover:bg-white sm:right-3 sm:h-10 sm:w-10"
                aria-label={t('vehicle.nextPhoto')}
                onClick={() => goTo(index + 1)}
              >
                <ChevronRight />
              </Button>
            </>
          ) : null}

          <div className="vehicle-gallery-actions absolute bottom-2 left-2 right-2 z-10 grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
            {hasMultiple ? (
              <button type="button" className={actionPillClass} onClick={() => setGalleryOpen(true)}>
                <LayoutGrid size={16} aria-hidden="true" />
                {t('vehicle.viewAllPhotos')}
              </button>
            ) : null}
            {hasVideo ? (
              <button
                type="button"
                className={actionPillClass}
                onClick={() => setShowVideo((current) => !current)}
              >
                <Play size={16} aria-hidden="true" />
                {showVideo ? t('vehicle.viewPhotos') : t('vehicle.watchVideo')}
              </button>
            ) : null}
            {!showVideo && slides.length ? (
              <button type="button" className={actionPillClass} onClick={() => openLightbox(index)}>
                <ZoomIn size={16} aria-hidden="true" />
                {t('vehicle.enlarge')}
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {(hasMultiple || hasVideo) ? (
        <div className="scrollbar-none flex gap-2 overflow-x-auto pb-0.5">
          {slides.map((src, slideIndex) => (
            <button
              key={`thumb-${src}-${slideIndex}`}
              type="button"
              onClick={() => {
                setShowVideo(false)
                goTo(slideIndex)
              }}
              className={cn(
                'relative h-[3.25rem] w-[4.75rem] shrink-0 overflow-hidden rounded-[6px] sm:h-[4.5rem] sm:w-[6.5rem] md:h-20 md:w-[7.25rem]',
                !showVideo && slideIndex === index
                  ? 'ring-2 ring-primary ring-offset-2 ring-offset-background'
                  : 'opacity-80 hover:opacity-100',
              )}
            >
              <SafeImage
                src={src}
                alt=""
                widths={[160, 320]}
                sizes="(max-width: 639px) 76px, 116px"
                className="h-full w-full object-cover"
              />
            </button>
          ))}
          {hasVideo ? (
            <button
              type="button"
              onClick={() => setShowVideo(true)}
              className={cn(
                'relative flex h-[3.25rem] w-[4.75rem] shrink-0 items-center justify-center overflow-hidden rounded-[6px] bg-foreground sm:h-[4.5rem] sm:w-[6.5rem] md:h-20 md:w-[7.25rem]',
                showVideo
                  ? 'ring-2 ring-primary ring-offset-2 ring-offset-background'
                  : 'opacity-80 hover:opacity-100',
              )}
              aria-label={t('vehicle.watchVideo')}
            >
              <Play size={22} className="text-primary-foreground" />
            </button>
          ) : null}
        </div>
      ) : null}

      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent
          showCloseButton
          className="max-w-[min(96vw,1200px)] gap-0 overflow-hidden border-none bg-black/95 p-2 text-white sm:p-4"
        >
          <div className="relative flex min-h-[50vh] items-center justify-center">
            <SafeImage
              src={current}
              alt={alt}
              widths={[1200, 1600, 2000]}
              sizes="96vw"
              className="max-h-[min(85vh,900px)] w-auto max-w-full object-contain"
            />
            {hasMultiple ? (
              <>
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full"
                  aria-label={t('vehicle.previousPhoto')}
                  onClick={() => goTo(index - 1)}
                >
                  <ChevronLeft />
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full"
                  aria-label={t('vehicle.nextPhoto')}
                  onClick={() => goTo(index + 1)}
                >
                  <ChevronRight />
                </Button>
                <p className="absolute bottom-2 left-1/2 -translate-x-1/2 text-xs text-white/70">
                  {index + 1} / {slides.length}
                </p>
              </>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={galleryOpen} onOpenChange={setGalleryOpen}>
        <DialogContent className="max-w-4xl gap-4">
          <DialogHeader>
            <DialogTitle>{t('vehicle.viewAllPhotos')}</DialogTitle>
          </DialogHeader>
          <div className="grid max-h-[70vh] grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-3">
            {slides.map((src, slideIndex) => (
              <button
                key={`grid-${src}-${slideIndex}`}
                type="button"
                onClick={() => {
                  setShowVideo(false)
                  goTo(slideIndex)
                  setGalleryOpen(false)
                  setLightboxOpen(true)
                }}
                className={cn(
                  'overflow-hidden rounded-[6px] bg-muted transition-all hover:ring-2 hover:ring-primary/30',
                  !showVideo && slideIndex === index ? 'ring-2 ring-primary' : '',
                )}
              >
                <SafeImage
                  src={src}
                  alt={`${alt} ${slideIndex + 1}`}
                  widths={[320, 480]}
                  sizes="(max-width: 639px) 50vw, 300px"
                  className="aspect-[4/3] w-full object-cover"
                />
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'
import { getResponsiveImageSources } from '../lib/vehicleMedia'

export function SafeImage({
  src,
  alt,
  className = '',
  fetchPriority,
  loading = 'lazy',
  sizes,
  widths,
  ...props
}) {
  const [failed, setFailed] = useState(false)
  const [shouldLoad, setShouldLoad] = useState(loading !== 'lazy')
  const imageRef = useRef(null)
  const responsive = getResponsiveImageSources(src, widths)

  useEffect(() => {
    if (loading !== 'lazy' || shouldLoad || !imageRef.current) return undefined

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setShouldLoad(true)
        observer.disconnect()
      },
      { rootMargin: '700px 0px' },
    )
    observer.observe(imageRef.current)
    return () => observer.disconnect()
  }, [loading, shouldLoad])

  useEffect(() => {
    setFailed(false)
    setShouldLoad(loading !== 'lazy')
  }, [src, loading])

  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-muted text-xs uppercase tracking-[0.16em] text-muted-foreground ${className}`}
        role="img"
        aria-label={alt}
      >
        LuxusAuto
      </div>
    )
  }

  if (!shouldLoad) {
    return (
      <div
        ref={imageRef}
        className={`image-loading bg-muted ${className}`}
        role="img"
        aria-label={alt}
      />
    )
  }

  return (
    <img
      src={responsive.src}
      srcSet={responsive.srcSet}
      alt={alt}
      loading={loading}
      sizes={sizes}
      className={className}
      // React 18 renders this DOM attribute correctly only in lowercase.
      // eslint-disable-next-line react/no-unknown-property
      fetchpriority={fetchPriority}
      onError={() => setFailed(true)}
      {...props}
    />
  )
}

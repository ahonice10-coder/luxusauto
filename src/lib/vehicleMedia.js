export function getVehicleImages(vehicle) {
  if (!vehicle) return []
  const fromGallery = Array.isArray(vehicle.images) ? vehicle.images : []
  const list = [vehicle.image, ...fromGallery]
    .map((item) => String(item || '').trim())
    .filter(Boolean)
  return [...new Set(list)]
}

export function getOptimizedImageUrl(src, { width = 1200, quality = 82 } = {}) {
  const value = String(src || '').trim()
  if (!value) return ''

  try {
    const url = new URL(value, window.location.origin)
    if (/images\.unsplash\.com/i.test(url.hostname)) {
      url.searchParams.set('auto', 'format')
      url.searchParams.set('fit', 'crop')
      url.searchParams.set('w', String(width))
      url.searchParams.set('q', String(quality))
    }
    return url.toString()
  } catch {
    return value
  }
}

export function getResponsiveImageSources(src, widths = [480, 768, 1200]) {
  const value = String(src || '').trim()
  if (!value) return { src: '', srcSet: undefined }

  if (/\/storage\/v1\/object\/public\//i.test(value)) {
    return { src: value, srcSet: undefined }
  }

  const uniqueWidths = [...new Set(widths.filter((width) => Number(width) > 0))]
  const srcSet = uniqueWidths
    .map((width) => `${getOptimizedImageUrl(value, { width })} ${width}w`)
    .join(', ')

  return {
    src: getOptimizedImageUrl(value, { width: uniqueWidths.at(-1) || 1200 }),
    srcSet: srcSet || undefined,
  }
}

import { describe, expect, it } from 'vitest'
import { getOptimizedImageUrl, getResponsiveImageSources, getVehicleImages } from './vehicleMedia'

describe('getVehicleImages', () => {
  it('merges cover and gallery without duplicates', () => {
    expect(getVehicleImages({
      image: 'a.jpg',
      images: ['a.jpg', 'b.jpg', ''],
    })).toEqual(['a.jpg', 'b.jpg'])
  })

  describe('vehicle image optimization', () => {
    it('keeps Supabase public vehicle files on their reliable original endpoint', () => {
      const result = getOptimizedImageUrl(
        'https://example.supabase.co/storage/v1/object/public/vehicles/images/car.jpg',
        { width: 768, quality: 82, format: 'webp' },
      )

      expect(result).toBe('https://example.supabase.co/storage/v1/object/public/vehicles/images/car.jpg')
    })

    it('creates a responsive source set without changing the original URL', () => {
      const result = getResponsiveImageSources(
        'https://example.supabase.co/storage/v1/object/public/vehicles/images/car.jpg',
        [480, 768, 1200],
      )

      expect(result.src).toBe('https://example.supabase.co/storage/v1/object/public/vehicles/images/car.jpg')
      expect(result.srcSet).toBeUndefined()
    })
  })

  it('falls back to the cover image', () => {
    expect(getVehicleImages({ image: 'cover.jpg' })).toEqual(['cover.jpg'])
  })
})

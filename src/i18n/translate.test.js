import { describe, expect, it } from 'vitest'
import { translations } from './translations'
import { translate } from './translate'

describe('translate', () => {
  it('returns nested French strings', () => {
    expect(translate(translations, 'fr', 'nav.home')).toBe('Accueil')
    expect(translate(translations, 'fr', 'language.italian')).toBe('Italiano')
  })

  it('uses Spanish as a supported, complete locale', () => {
    expect(translate(translations, 'es', 'nav.home')).toBe('Inicio')
    expect(translate(translations, 'es', 'language.spanish')).toBe('Español')
    expect(translate(translations, 'es', 'vehicle.confirmReservation')).toBe('Confirmar reserva')
    expect(translate(translations, 'es', 'admin.reservationClientDetails')).toBe(
      'Datos de contacto del cliente y detalles de la reserva.',
    )
  })

  it('provides Spanish translations for every English key', () => {
    const getMissingPaths = (source, target, prefix = '') => Object.entries(source).flatMap(([key, value]) => {
      const path = prefix ? `${prefix}.${key}` : key
      if (typeof value === 'string') return typeof target?.[key] === 'string' ? [] : [path]
      return getMissingPaths(value, target?.[key], path)
    })

    expect(getMissingPaths(translations.en, translations.es)).toEqual([])
  })

  it('falls back to the path when a key is missing', () => {
    expect(translate(translations, 'fr', 'does.not.exist')).toBe('does.not.exist')
  })
})

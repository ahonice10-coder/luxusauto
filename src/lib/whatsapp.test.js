import { describe, expect, it } from 'vitest'
import { buildGeneralWhatsAppMessage, buildVehicleWhatsAppMessage } from './whatsapp'
import { SITE, whatsappUrl } from './config'

const t = (key) => key

const vehicle = {
  name: 'Porsche 911',
  brand: 'Porsche',
  price: 245000,
  year: 2024,
  mileage: 1200,
  engine: 'V6 4.0L',
  transmission: 'PDK',
  power: '518 ch',
  location: 'Paris',
  description: 'Sport d’exception.',
}

describe('whatsapp', () => {
  it('uses the updated contact number for display and WhatsApp links', () => {
    expect(SITE.phone).toBe('+33 6 30 52 84 90')
    expect(whatsappUrl('Bonjour')).toContain('https://wa.me/33630528490?')
  })

  it('builds a localized vehicle message', () => {
    const message = buildVehicleWhatsAppMessage(vehicle, t, 'fr-FR', 'https://luxusauto.fr/vehicle/v-101')
    expect(message).toContain('vehicle.whatsappIntro')
    expect(message).toContain('Porsche 911 (Porsche)')
    expect(message).toContain('https://luxusauto.fr/vehicle/v-101')
  })

  it('builds a general contact message', () => {
    expect(buildGeneralWhatsAppMessage(t)).toBe('contact.whatsappMessage')
  })
})

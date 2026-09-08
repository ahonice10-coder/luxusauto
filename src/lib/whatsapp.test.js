import { describe, expect, it } from 'vitest'
import { buildGeneralWhatsAppMessage, buildVehicleWhatsAppMessage } from './whatsapp'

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

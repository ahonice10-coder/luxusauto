import { describe, expect, it } from 'vitest'
import { mapReservation, mapVehicle } from './supabaseApi'

describe('mapReservation', () => {
  it('maps reservation contact fields from Supabase rows', () => {
    expect(mapReservation({
      id: 'reservation-1',
      user_id: 'user-1',
      vehicle_id: 'vehicle-1',
      customer: 'Marie Dupont',
      customer_first_name: 'Marie',
      customer_last_name: 'Dupont',
      customer_phone: '+33 6 12 34 56 78',
      customer_email: 'marie@example.com',
      amount: '950',
      status: 'confirmed',
    })).toMatchObject({
      id: 'reservation-1',
      userId: 'user-1',
      customer: 'Marie Dupont',
      customerFirstName: 'Marie',
      customerLastName: 'Dupont',
      customerPhone: '+33 6 12 34 56 78',
      customerEmail: 'marie@example.com',
      amount: 950,
    })

  })

  it('keeps older reservations valid when contact columns are empty', () => {
    expect(mapReservation({ id: 'legacy-reservation' })).toMatchObject({
      customerFirstName: '',
      customerLastName: '',
      customerPhone: '',
    })
  })

  describe('mapVehicle', () => {
    it('maps an optional original price for year-end promotions', () => {
      expect(mapVehicle({
        id: 'vehicle-promo',
        price: '185000',
        original_price: '205000',
      })).toMatchObject({
        price: 185000,
        originalPrice: 205000,
      })
    })
  })

  it('recovers the phone from reservations created with the legacy schema', () => {
    expect(mapReservation({
      customer: 'Marie Dupont [tel:+33 6 12 34 56 78]',
    })).toMatchObject({
      customer: 'Marie Dupont',
      customerPhone: '+33 6 12 34 56 78',
    })
  })
})

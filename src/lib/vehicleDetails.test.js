import { describe, expect, it } from 'vitest'
import { buildTechnicalRows, getSimilarVehicles, inferFuelType, inferOwners } from './vehicleDetails'

const vehicle = {
  id: 'v-1',
  name: 'BMW M5',
  brand: 'BMW',
  category: 'used',
  price: 100000,
  year: 2022,
  mileage: 18000,
  engine: 'V8 4.4L Diesel',
  transmission: 'Automatique',
  power: '617 ch',
  location: 'Lyon',
  status: 'used',
}

describe('vehicleDetails', () => {
  it('infers diesel fuel from engine text', () => {
    expect(inferFuelType(vehicle)).toBe('diesel')
  })

  it('returns two owners for used vehicles without explicit value', () => {
    expect(inferOwners(vehicle)).toBe(2)
  })

  it('uses explicit previous owners when provided', () => {
    expect(inferOwners({ ...vehicle, previousOwners: 3 })).toBe(3)
  })

  it('uses explicit fuel when provided', () => {
    expect(inferFuelType({ ...vehicle, fuel: 'electric' })).toBe('electric')
  })

  it('sorts similar vehicles by brand and price proximity', () => {
    const vehicles = [
      vehicle,
      { ...vehicle, id: 'v-2', brand: 'BMW', price: 105000 },
      { ...vehicle, id: 'v-3', brand: 'Audi', price: 101000 },
    ]
    const similar = getSimilarVehicles(vehicles, vehicle, 2)
    expect(similar.map((item) => item.id)).toEqual(['v-2', 'v-3'])
  })

  it('builds technical rows with translated labels', () => {
    const t = (key) => key
    const rows = buildTechnicalRows(vehicle, t, 'fr-FR')
    expect(rows.length).toBeGreaterThan(5)
    expect(rows.some((row) => row.label === 'vehicle.mileage')).toBe(true)
  })
})

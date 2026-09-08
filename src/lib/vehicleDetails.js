export function inferFuelType(vehicle) {
  if (vehicle?.fuel) return vehicle.fuel
  const engine = `${vehicle?.engine || ''} ${vehicle?.brand || ''} ${vehicle?.name || ''}`.toLowerCase()
  if (engine.includes('élect') || engine.includes('elect') || vehicle?.brand?.toLowerCase() === 'tesla') {
    return 'electric'
  }
  if (engine.includes('diesel') || engine.includes('tdi') || engine.includes('d ')) {
    return 'diesel'
  }
  if (engine.includes('hybrid') || engine.includes('hybride') || engine.includes('phev')) {
    return 'hybrid'
  }
  return 'petrol'
}

export function inferOwners(vehicle) {
  if (vehicle?.previousOwners !== undefined && vehicle?.previousOwners !== null && vehicle?.previousOwners !== '') {
    return Number(vehicle.previousOwners)
  }
  if (vehicle?.category === 'new' || vehicle?.status === 'new' || Number(vehicle?.mileage || 0) < 500) {
    return 1
  }
  return 2
}

export function formatRegistrationDate(year, locale, month = 1) {
  if (!year) return '—'
  const safeMonth = Math.min(12, Math.max(1, Number(month) || 1))
  const monthLabel = String(safeMonth).padStart(2, '0')
  if (locale?.startsWith('en')) return `${monthLabel}/${year}`
  return `${monthLabel}/${year}`
}

export function getSimilarVehicles(vehicles, current, limit = 4) {
  if (!current) return []

  return [...vehicles]
    .filter((item) => item.id !== current.id)
    .map((item) => {
      let score = 0
      if (item.brand === current.brand) score += 4
      if (item.category === current.category) score += 2
      score -= Math.abs(Number(item.price || 0) - Number(current.price || 0)) / 10000
      return { item, score }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ item }) => item)
}

export function buildTechnicalRows(vehicle, t, locale) {
  const fuelKey = inferFuelType(vehicle)
  const fuelLabels = {
    electric: t('vehicle.fuelElectric'),
    diesel: t('vehicle.fuelDiesel'),
    hybrid: t('vehicle.fuelHybrid'),
    petrol: t('vehicle.fuelPetrol'),
  }

  return [
    {
      label: t('vehicle.vehicleStatus'),
      value: `${vehicle.category === 'new' ? t('vehicle.newBadge') : t('vehicle.usedBadge')}, ${t('vehicle.notAccidented')}`,
    },
    {
      label: t('vehicle.category'),
      value: vehicle.brand,
    },
    {
      label: t('vehicle.mileage'),
      value: `${Number(vehicle.mileage || 0).toLocaleString(locale)} km`,
    },
    {
      label: t('vehicle.displacement'),
      value: vehicle.engine || '—',
    },
    {
      label: t('vehicle.power'),
      value: vehicle.power || '—',
    },
    {
      label: t('vehicle.motorization'),
      value: fuelKey === 'electric' ? t('vehicle.electricMotor') : t('vehicle.combustionEngine'),
    },
    {
      label: t('vehicle.fuel'),
      value: fuelLabels[fuelKey],
    },
    {
      label: t('vehicle.transmission'),
      value: vehicle.transmission || '—',
    },
    {
      label: t('vehicle.registrationDate'),
      value: formatRegistrationDate(vehicle.year, locale, vehicle.registrationMonth),
    },
    {
      label: t('vehicle.previousOwners'),
      value: String(inferOwners(vehicle)),
    },
    {
      label: t('vehicle.location'),
      value: vehicle.location || '—',
    },
  ]
}

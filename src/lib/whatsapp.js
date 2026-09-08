import { formatPrice, whatsappUrl } from './config'

export function buildVehicleWhatsAppMessage(vehicle, t, locale, pageUrl = '') {
  const url = pageUrl || (typeof window !== 'undefined' ? window.location.href : '')
  const lines = [
    t('vehicle.whatsappIntro'),
    '',
    `${vehicle.name} (${vehicle.brand})`,
    `${t('vehicles.price')}: ${formatPrice(vehicle.price, locale)}`,
  ]

  if (vehicle.year) lines.push(`${t('vehicle.year')}: ${vehicle.year}`)
  lines.push(`${t('vehicle.mileage')}: ${Number(vehicle.mileage || 0).toLocaleString(locale)} km`)
  if (vehicle.engine) lines.push(`${t('vehicle.engine')}: ${vehicle.engine}`)
  if (vehicle.transmission) lines.push(`${t('vehicle.transmission')}: ${vehicle.transmission}`)
  if (vehicle.power) lines.push(`${t('vehicle.power')}: ${vehicle.power}`)
  if (vehicle.location) lines.push(`${t('vehicle.location')}: ${vehicle.location}`)
  if (vehicle.description) {
    lines.push('', `${t('vehicle.whatsappDescription')}:`, vehicle.description)
  }
  if (url) lines.push('', url)

  return lines.join('\n')
}

export function buildGeneralWhatsAppMessage(t) {
  return t('contact.whatsappMessage')
}

export function openWhatsApp(text) {
  window.open(whatsappUrl(text), '_blank', 'noopener,noreferrer')
}

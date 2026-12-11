import { formatPrice } from '../../lib/config'
import { useLanguage } from '../../i18n/LanguageContext'

export function hasVehiclePromotion(vehicle) {
  const originalPrice = Number(vehicle?.originalPrice || 0)
  const price = Number(vehicle?.price || 0)
  return originalPrice > price && price > 0
}

export function VehiclePromotionPrice({ vehicle, className = '' }) {
  const { t, language } = useLanguage()
  const locale = language === 'en' ? 'en-GB' : `${language}-${language.toUpperCase()}`

  if (!hasVehiclePromotion(vehicle)) {
    return <p className={className}>{formatPrice(vehicle.price, locale)}</p>
  }

  return (
    <div className={className}>
      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#a51d24]">
        {t('vehicle.yearEndPromotion')}
      </p>
      <p className="mt-1 text-xs text-muted-foreground line-through">
        {formatPrice(vehicle.originalPrice, locale)}
      </p>
      <p className="font-display text-lg font-semibold tracking-tight text-[#0d4b37]">
        {formatPrice(vehicle.price, locale)}
      </p>
    </div>
  )
}

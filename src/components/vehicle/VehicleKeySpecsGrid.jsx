import { Calendar, Fuel, Gauge, Settings2, Users, Zap } from 'lucide-react'
import { useLanguage } from '../../i18n/LanguageContext'
import { inferFuelType, inferOwners, formatRegistrationDate } from '../../lib/vehicleDetails'
import { Card } from '@/components/ui/card'

const iconWrapClass =
  'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-[#e65100]'

export function VehicleKeySpecsGrid({ vehicle }) {
  const { t, language } = useLanguage()
  const locale = language === 'en' ? 'en-GB' : `${language}-${language.toUpperCase()}`
  const fuelKey = inferFuelType(vehicle)
  const fuelLabels = {
    electric: t('vehicle.fuelElectric'),
    diesel: t('vehicle.fuelDiesel'),
    hybrid: t('vehicle.fuelHybrid'),
    petrol: t('vehicle.fuelPetrol'),
  }

  const items = [
    {
      icon: Gauge,
      label: t('vehicle.mileage'),
      value: `${Number(vehicle.mileage || 0).toLocaleString(locale)} km`,
    },
    {
      icon: Zap,
      label: t('vehicle.power'),
      value: vehicle.power || '—',
    },
    {
      icon: Fuel,
      label: t('vehicle.fuel'),
      value: fuelLabels[fuelKey],
    },
    {
      icon: Settings2,
      label: t('vehicle.transmission'),
      value: vehicle.transmission || '—',
    },
    {
      icon: Calendar,
      label: t('vehicle.registrationDate'),
      value: formatRegistrationDate(vehicle.year, locale, vehicle.registrationMonth),
    },
    {
      icon: Users,
      label: t('vehicle.previousOwners'),
      value: String(inferOwners(vehicle)),
    },
  ]

  return (
    <Card className="gap-0 overflow-hidden border-border/80 p-0">
      <div className="grid sm:grid-cols-2 lg:grid-cols-3">
        {items.map(({ icon: Icon, label, value }) => (
          <div
            key={label}
            className="flex items-start gap-3 border-b border-r border-border/60 p-4 sm:p-5 last:border-b-0 sm:[&:nth-child(2n)]:border-r-0 lg:[&:nth-child(2n)]:border-r lg:[&:nth-child(3n)]:border-r-0 lg:[&:nth-last-child(-n+3)]:border-b-0"
          >
            <div className={iconWrapClass}>
              <Icon size={20} />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">{label}</p>
              <p className="mt-0.5 text-sm font-semibold text-foreground">{value}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}

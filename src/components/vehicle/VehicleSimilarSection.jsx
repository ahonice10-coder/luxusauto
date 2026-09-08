import { useLanguage } from '../../i18n/LanguageContext'
import { getSimilarVehicles } from '../../lib/vehicleDetails'
import { VehicleSimilarCard } from './VehicleSimilarCard'

export function VehicleSimilarSection({ vehicles, currentVehicle }) {
  const { t } = useLanguage()
  const similar = getSimilarVehicles(vehicles, currentVehicle, 4)

  if (!similar.length) return null

  return (
    <section className="mt-12 border-t border-border/70 pt-10 sm:mt-16">
      <h1 className="section-title">{t('vehicle.similarVehicles')}</h1>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-2">
        {similar.map((vehicle) => (
          <VehicleSimilarCard key={vehicle.id} vehicle={vehicle} />
        ))}
      </div>
    </section>
  )
}

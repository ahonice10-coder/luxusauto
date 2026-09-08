import { useNavigate, useParams, useLocation } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useVehicles } from '../../context/VehicleContext'
import { useAuth } from '../../context/AuthContext'
import { useReservations } from '../../context/ReservationContext'
import { useNotifications } from '../../context/NotificationContext'
import { useToast } from '../../context/ToastContext'
import { useLanguage } from '../../i18n/LanguageContext'
import { DEPOSIT_RATE, formatPrice } from '../../lib/config'
import { getVehicleImages } from '../../lib/vehicleMedia'
import { Seo } from '../../components/Seo'
import { VehicleImageGallery } from '../../components/vehicle/VehicleImageGallery'
import { VehiclePurchaseCard } from '../../components/vehicle/VehiclePurchaseCard'
import { VehicleKeySpecsGrid } from '../../components/vehicle/VehicleKeySpecsGrid'
import { VehicleTechnicalTable } from '../../components/vehicle/VehicleTechnicalTable'
import { VehicleFeaturesSection } from '../../components/vehicle/VehicleFeaturesSection'
import { VehicleSimilarSection } from '../../components/vehicle/VehicleSimilarSection'
import { Button } from '@/components/ui/button'

export default function VehicleDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { vehicles, getVehicleById } = useVehicles()
  const { isAuthenticated, user } = useAuth()
  const { addReservation } = useReservations()
  const { addNotification } = useNotifications()
  const { toast } = useToast()
  const { t, language } = useLanguage()
  const locale = language === 'en' ? 'en-GB' : `${language}-${language.toUpperCase()}`
  const vehicle = getVehicleById(id)

  if (!vehicle) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-24 text-center text-muted-foreground">
        <Seo title={t('vehicle.notFound')} />
        {t('vehicle.notFound')}
      </div>
    )
  }

  const deposit = Math.round(vehicle.price * DEPOSIT_RATE)
  const specs = Array.isArray(vehicle.specs) ? vehicle.specs : []

  const requireAuth = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location.pathname } })
      return false
    }
    return true
  }

  const handleReserve = async () => {
    if (!requireAuth()) return

    const result = await addReservation({
      vehicleId: vehicle.id,
      vehicleName: vehicle.name,
      status: 'confirmed',
      date: new Date().toISOString().slice(0, 10),
      customer: user.name,
      customerEmail: user.email,
      userId: user.id,
      amount: deposit,
    })
    if (!result?.ok) {
      toast(t('common.error'), 'danger')
      return
    }
    if (!result.remote) {
      addNotification({
        type: 'reservation',
        title: t('user.reservationsTitle'),
        body: `${vehicle.name} · ${formatPrice(deposit, locale)}`,
        vehicleId: vehicle.id,
        read: false,
      })
    }
    toast(t('user.reservationsTitle'), 'success')
    navigate('/reservations')
  }

  return (
    <div className="page-shell max-w-6xl">
      <Seo title={vehicle.name} description={vehicle.description} />

      <Button type="button" variant="ghost" className="mb-6 px-0" onClick={() => navigate(-1)}>
        <ArrowLeft /> {t('common.back')}
      </Button>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-8">
        <div className="order-1 lg:col-start-1 lg:row-start-1">
          <VehicleImageGallery images={getVehicleImages(vehicle)} video={vehicle.video} alt={vehicle.name} />
        </div>

        <aside className="order-2 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:sticky lg:top-24">
          <VehiclePurchaseCard vehicle={vehicle} onReserve={handleReserve} />
        </aside>

        <div className="order-3 space-y-6 lg:col-start-1 lg:row-start-2">
          <VehicleKeySpecsGrid vehicle={vehicle} />
          {vehicle.description ? (
            <p className="rounded-[6px] border border-border/80 bg-card px-5 py-4 text-sm leading-relaxed text-muted-foreground sm:px-6">
              {vehicle.description}
            </p>
          ) : null}
          <VehicleTechnicalTable vehicle={vehicle} />
          <VehicleFeaturesSection specs={specs} />
        </div>
      </div>

      <VehicleSimilarSection vehicles={vehicles} currentVehicle={vehicle} />
    </div>
  )
}

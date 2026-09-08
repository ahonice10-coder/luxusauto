import { useNavigate, useParams, useLocation } from 'react-router-dom'
import { ArrowLeft, MessageCircle } from 'lucide-react'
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
import { buildVehicleWhatsAppMessage, openWhatsApp } from '../../lib/whatsapp'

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

  const handleWhatsApp = () => {
    openWhatsApp(buildVehicleWhatsAppMessage(vehicle, t, locale))
  }

  return (
    <div className="page-shell max-w-6xl pb-28 md:pb-0">
      <Seo title={vehicle.name} description={vehicle.description} />

      <Button type="button" variant="ghost" className="mb-6 px-0" onClick={() => navigate(-1)}>
        <ArrowLeft /> {t('common.back')}
      </Button>

      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_min(100%,320px)] md:items-start md:gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="order-1 md:col-start-1 md:row-start-1">
          <VehicleImageGallery images={getVehicleImages(vehicle)} video={vehicle.video} alt={vehicle.name} />
        </div>

        <aside className="order-2 md:sticky md:top-24 md:col-start-2 md:row-span-2 md:row-start-1 lg:top-24">
          <VehiclePurchaseCard vehicle={vehicle} onReserve={handleReserve} />
        </aside>

        <div className="order-3 space-y-6 md:col-start-1 md:row-start-2">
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

      <div className="fixed inset-x-0 bottom-[calc(3.75rem+env(safe-area-inset-bottom))] z-40 border-t border-border bg-background/95 p-3 backdrop-blur-md md:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-foreground">{vehicle.name}</p>
            <p className="text-lg font-bold tracking-tight">{formatPrice(vehicle.price, locale)}</p>
          </div>
          <Button
            type="button"
            onClick={handleWhatsApp}
            className="h-11 shrink-0 rounded-[6px] bg-[#e65100] px-4 text-sm font-semibold text-white hover:bg-[#d84300]"
          >
            <MessageCircle />
            WhatsApp
          </Button>
        </div>
      </div>
    </div>
  )
}

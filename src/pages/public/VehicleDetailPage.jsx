import { Link, useNavigate, useParams, useLocation } from 'react-router-dom'
import { useState } from 'react'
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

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
  const [authPromptOpen, setAuthPromptOpen] = useState(false)
  const [reservationFormOpen, setReservationFormOpen] = useState(false)
  const [reservationSubmitting, setReservationSubmitting] = useState(false)
  const [reservationContact, setReservationContact] = useState({ firstName: '', lastName: '', phone: '' })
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

  const handleReserve = async () => {
    if (!isAuthenticated) {
      setAuthPromptOpen(true)
      return
    }

    const [firstName = '', ...lastNameParts] = String(user?.name || '').trim().split(/\s+/)
    setReservationContact({ firstName, lastName: lastNameParts.join(' '), phone: '' })
    setReservationFormOpen(true)
  }

  const submitReservation = async (event) => {
    event.preventDefault()
    if (reservationSubmitting) return

    const firstName = reservationContact.firstName.trim()
    const lastName = reservationContact.lastName.trim()
    const phone = reservationContact.phone.trim()
    if (!firstName || !lastName || !phone) return

    setReservationSubmitting(true)

    let result
    try {
      result = await addReservation({
        vehicleId: vehicle.id,
        vehicleName: vehicle.name,
        status: 'confirmed',
        date: new Date().toISOString().slice(0, 10),
        customer: `${firstName} ${lastName}`,
        customerFirstName: firstName,
        customerLastName: lastName,
        customerPhone: phone,
        customerEmail: user.email,
        userId: user.id,
        amount: deposit,
      })
    } catch {
      toast(t('common.error'), 'danger')
      return
    } finally {
      setReservationSubmitting(false)
    }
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
    setReservationFormOpen(false)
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

      <div className="grid min-w-0 grid-cols-1 gap-6 md:gap-8 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start">
        <div className="order-1 min-w-0 xl:col-start-1 xl:row-start-1">
          <VehicleImageGallery images={getVehicleImages(vehicle)} video={vehicle.video} alt={vehicle.name} />
        </div>

        <aside className="order-2 min-w-0 xl:sticky xl:top-24 xl:col-start-2 xl:row-span-2 xl:row-start-1">
          <VehiclePurchaseCard vehicle={vehicle} onReserve={handleReserve} />
        </aside>

        <div className="order-3 min-w-0 space-y-6 xl:col-start-1 xl:row-start-2">
          <VehicleKeySpecsGrid vehicle={vehicle} />
          {vehicle.description ? (
            <p className="rounded-[6px] border border-border/80 bg-card px-4 py-4 text-sm leading-relaxed text-muted-foreground sm:px-6">
              {vehicle.description}
            </p>
          ) : null}
          <VehicleTechnicalTable vehicle={vehicle} />
          <VehicleFeaturesSection specs={specs} />
        </div>
      </div>

      <Dialog open={authPromptOpen} onOpenChange={setAuthPromptOpen}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-md">
          <DialogHeader>
            <DialogTitle>{t('vehicle.reserveAuthTitle')}</DialogTitle>
            <DialogDescription>
              {t('vehicle.reserveAuthDescription').replace('{vehicle}', vehicle.name)}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" asChild>
              <Link to="/login" state={{ from: location.pathname }} onClick={() => setAuthPromptOpen(false)}>
                {t('nav.login')}
              </Link>
            </Button>
            <Button asChild>
              <Link to="/register" state={{ from: location.pathname, fresh: true }} onClick={() => setAuthPromptOpen(false)}>
                {t('nav.createAccount')}
              </Link>
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={reservationFormOpen} onOpenChange={setReservationFormOpen}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-md">
          <DialogHeader>
            <DialogTitle>{t('vehicle.reservationContactTitle')}</DialogTitle>
            <DialogDescription>
              {t('vehicle.reservationContactDescription').replace('{vehicle}', vehicle.name)}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submitReservation} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="reservation-last-name">{t('vehicle.customerLastName')}</Label>
              <Input
                id="reservation-last-name"
                autoComplete="family-name"
                value={reservationContact.lastName}
                onChange={(event) => setReservationContact((current) => ({ ...current, lastName: event.target.value }))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reservation-first-name">{t('vehicle.customerFirstName')}</Label>
              <Input
                id="reservation-first-name"
                autoComplete="given-name"
                value={reservationContact.firstName}
                onChange={(event) => setReservationContact((current) => ({ ...current, firstName: event.target.value }))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reservation-phone">{t('vehicle.customerPhone')}</Label>
              <Input
                id="reservation-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={reservationContact.phone}
                onChange={(event) => setReservationContact((current) => ({ ...current, phone: event.target.value }))}
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={reservationSubmitting}>
              {reservationSubmitting ? t('common.loading') : t('vehicle.confirmReservation')}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <VehicleSimilarSection vehicles={vehicles} currentVehicle={vehicle} />

      <div className="fixed inset-x-0 bottom-[calc(3.75rem+env(safe-area-inset-bottom))] z-40 border-t border-border bg-background/95 p-3 backdrop-blur-md md:hidden">
        <div className="mx-auto flex max-w-lg flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-foreground">{vehicle.name}</p>
            <p className="truncate text-lg font-bold tracking-tight">{formatPrice(vehicle.price, locale)}</p>
          </div>
          <Button
            type="button"
            onClick={handleWhatsApp}
            className="h-11 w-full rounded-[6px] bg-[#e65100] px-4 text-sm font-semibold text-white hover:bg-[#d84300] sm:w-auto"
          >
            <MessageCircle />
            WhatsApp
          </Button>
        </div>
      </div>
    </div>
  )
}

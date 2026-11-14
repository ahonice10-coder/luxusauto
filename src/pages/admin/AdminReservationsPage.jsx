import { useEffect, useState } from 'react'
import { Mail, Phone } from 'lucide-react'
import { useReservations } from '../../context/ReservationContext'
import { useVehicles } from '../../context/VehicleContext'
import { useLanguage } from '../../i18n/LanguageContext'
import { useToast } from '../../context/ToastContext'
import { useNotifications } from '../../context/NotificationContext'
import { Seo } from '../../components/Seo'
import { EmptyState } from '../../components/EmptyState'
import { formatPrice } from '../../lib/config'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

const statusTone = {
  confirmed: 'bg-primary/15 text-primary',
  completed: 'bg-success/15 text-success',
  cancelled: 'bg-destructive/15 text-destructive',
  pending: 'bg-warning/15 text-warning',
}

export default function AdminReservationsPage() {
  const { reservations, updateReservationStatus, loadError } = useReservations()
  const { getVehicleById } = useVehicles()
  const { t, language } = useLanguage()
  const { toast } = useToast()
  const { notifications, markAsRead } = useNotifications()
  const [selectedReservation, setSelectedReservation] = useState(null)
  const locale = language === 'en' ? 'en-GB' : `${language}-${language.toUpperCase()}`

  useEffect(() => {
    notifications
      .filter((item) => !item.read && item.type === 'reservation')
      .forEach((item) => { markAsRead(item.id) })
  }, [notifications, markAsRead])

  return (
    <div data-reveal>
      <Seo title={t('admin.reservations')} />
      <h1 className="text-2xl font-black text-foreground sm:text-3xl">{t('admin.reservations')}</h1>
      {loadError ? (
        <p className="mt-4 text-sm text-destructive">{t('admin.schemaMissing')}</p>
      ) : null}
      <div className="mt-8 space-y-3">
        {reservations.length === 0 ? (
          <EmptyState title={t('admin.emptyReservations')} />
        ) : reservations.map((reservation) => {
          const vehicle = getVehicleById(reservation.vehicleId)
          return (
            <div
              key={reservation.id}
              role="button"
              tabIndex={0}
              onClick={() => setSelectedReservation(reservation)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  setSelectedReservation(reservation)
                }
              }}
              className="glass-panel flex cursor-pointer flex-col gap-4 p-5 transition hover:border-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:flex-row md:items-center md:justify-between"
            >
              <div className="min-w-0">
                <p className="text-lg font-bold text-foreground">{vehicle?.name || reservation.vehicleName || reservation.vehicleId}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {reservation.customerLastName || reservation.customerFirstName
                    ? `${reservation.customerLastName} ${reservation.customerFirstName}`.trim()
                    : reservation.customer || reservation.customerEmail}
                  {reservation.customerEmail ? ` · ${reservation.customerEmail}` : ''}
                  {` · ${reservation.date} · ${formatPrice(reservation.amount, locale)}`}
                </p>
                {reservation.customerPhone ? (
                  <a
                    href={`tel:${reservation.customerPhone.replace(/[^\d+]/g, '')}`}
                    onClick={(event) => event.stopPropagation()}
                    className="mt-2 inline-flex min-h-10 items-center gap-2 rounded-md border border-primary/20 bg-primary/5 px-3 text-sm font-semibold text-primary hover:bg-primary/10 hover:underline"
                  >
                    <Phone size={14} aria-hidden="true" />
                    <span>{t('vehicle.phone')} :</span>
                    <span dir="ltr">{reservation.customerPhone}</span>
                  </a>
                ) : null}
              </div>
              <div className="flex flex-wrap items-center gap-2" onClick={(event) => event.stopPropagation()}>
                <span className={`rounded px-2 py-1 text-[10px] font-bold uppercase tracking-[0.14em] ${statusTone[reservation.status] || statusTone.pending}`}>
                  {reservation.status}
                </span>
                {reservation.status === 'confirmed' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => { updateReservationStatus(reservation.id, 'completed'); toast(t('admin.saved'), 'success') }}
                      className="rounded border border-border px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground transition hover:border-success hover:text-success"
                    >
                      {t('admin.completed')}
                    </button>
                    <button
                      type="button"
                      onClick={() => { updateReservationStatus(reservation.id, 'cancelled'); toast(t('user.cancelled'), 'success') }}
                      className="rounded border border-border px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground transition hover:border-destructive hover:text-destructive"
                    >
                      {t('user.cancelReservation')}
                    </button>
                  </>
                ) : null}
              </div>
            </div>
          )
        })}
      </div>

      <Dialog open={Boolean(selectedReservation)} onOpenChange={(open) => !open && setSelectedReservation(null)}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {selectedReservation?.vehicleName
                || getVehicleById(selectedReservation?.vehicleId)?.name
                || selectedReservation?.vehicleId}
            </DialogTitle>
            <DialogDescription>{t('admin.reservationClientDetails')}</DialogDescription>
          </DialogHeader>
          {selectedReservation ? (
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t('vehicle.customerLastName')} / {t('vehicle.customerFirstName')}</dt>
                <dd className="mt-1 font-medium text-foreground">
                  {selectedReservation.customerLastName || selectedReservation.customerFirstName
                    ? `${selectedReservation.customerLastName || ''} ${selectedReservation.customerFirstName || ''}`.trim()
                    : selectedReservation.customer || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t('auth.email')}</dt>
                <dd className="mt-1 break-all font-medium text-foreground">{selectedReservation.customerEmail || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t('vehicle.customerPhone')}</dt>
                <dd className="mt-1">
                  {selectedReservation.customerPhone ? (
                    <a
                      href={`tel:${selectedReservation.customerPhone.replace(/[^\d+]/g, '')}`}
                      className="inline-flex items-center gap-2 font-semibold text-primary hover:underline"
                    >
                      <Phone size={15} aria-hidden="true" />
                      <span dir="ltr">{selectedReservation.customerPhone}</span>
                    </a>
                  ) : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t('user.date')}</dt>
                <dd className="mt-1 font-medium text-foreground">{selectedReservation.date}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t('vehicle.deposit')}</dt>
                <dd className="mt-1 font-medium text-foreground">{formatPrice(selectedReservation.amount, locale)}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t('admin.userStatus')}</dt>
                <dd className="mt-1 font-medium text-foreground">{selectedReservation.status}</dd>
              </div>
            </dl>
          ) : null}
          {selectedReservation?.customerEmail ? (
            <Button asChild variant="outline" className="w-full sm:w-auto">
              <a href={`mailto:${selectedReservation.customerEmail}`}>
                <Mail aria-hidden="true" />
                {t('admin.contactClient')}
              </a>
            </Button>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}

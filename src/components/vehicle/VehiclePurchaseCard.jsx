import { Heart, MapPin, MessageCircle, Share2 } from 'lucide-react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useFavorites } from '../../context/FavoritesContext'
import { useToast } from '../../context/ToastContext'
import { useLanguage } from '../../i18n/LanguageContext'
import { SITE, formatPrice, whatsappUrl } from '../../lib/config'
import { buildVehicleWhatsAppMessage, openWhatsApp } from '../../lib/whatsapp'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

export function VehiclePurchaseCard({ vehicle, onReserve }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated } = useAuth()
  const { isFavorite, toggleFavorite } = useFavorites()
  const { toast } = useToast()
  const { t, language } = useLanguage()
  const locale = language === 'en' ? 'en-GB' : `${language}-${language.toUpperCase()}`
  const favorite = isFavorite(vehicle.id)

  const subtitle = [vehicle.engine, vehicle.transmission].filter(Boolean).join(' · ')

  const handleFavorite = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location.pathname } })
      return
    }
    toggleFavorite(vehicle.id)
    toast(favorite ? t('vehicle.removeFavorite') : t('vehicle.addFavorite'), 'success')
  }

  const handleShare = async () => {
    const url = window.location.href
    const shareData = {
      title: vehicle.name,
      text: `${vehicle.name} — ${formatPrice(vehicle.price, locale)}`,
      url,
    }
    try {
      if (navigator.share) {
        await navigator.share(shareData)
        return
      }
      await navigator.clipboard.writeText(url)
      toast(t('vehicle.shareCopied'), 'success')
    } catch {
      toast(t('vehicle.shareFailed'), 'danger')
    }
  }

  const handleWhatsApp = () => {
    openWhatsApp(buildVehicleWhatsAppMessage(vehicle, t, locale))
  }

  return (
    <Card className="gap-0 overflow-hidden border-border/80 p-0">
      <div className="space-y-4 p-5 sm:p-6">
        <div>
          <h1 className="text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-[1.65rem]">
            {vehicle.name}
          </h1>
          {subtitle ? (
            <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
          ) : null}
        </div>

        <div>
          <p className="text-3xl font-bold tracking-tight text-foreground">{formatPrice(vehicle.price, locale)}</p>
          <div className="mt-2 flex items-center gap-2">
            <div className="flex gap-0.5" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, index) => (
                <span
                  key={index}
                  className={`h-2.5 w-1 rounded-sm ${index < 4 ? 'bg-emerald-500' : 'bg-muted'}`}
                />
              ))}
            </div>
            <span className="text-sm font-medium text-emerald-700">{t('vehicle.veryGoodPrice')}</span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">{t('vehicle.negotiablePrice')}</p>
        </div>

        <div className="space-y-2 border-t border-border/70 pt-4 text-sm">
          <p className="font-semibold text-foreground">{t('vehicle.professional')}</p>
          <p className="flex items-center gap-1.5 text-muted-foreground">
            <MapPin size={15} className="shrink-0" />
            {vehicle.location}
          </p>
          <p className="text-muted-foreground">
            {t('vehicle.phone')}:{' '}
            <a
              href={whatsappUrl(buildVehicleWhatsAppMessage(vehicle, t, locale))}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-foreground underline-offset-2 hover:underline"
            >
              {SITE.phone}
            </a>
          </p>
        </div>

        <Button
          type="button"
          onClick={handleWhatsApp}
          className="h-12 w-full rounded-[6px] bg-[#e65100] text-base font-semibold text-white hover:bg-[#d84300]"
        >
          <MessageCircle />
          {t('vehicle.contactWhatsApp')}
        </Button>

        <div className="grid grid-cols-2 gap-2 sm:gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={handleFavorite}
            className="h-11 rounded-[6px] border-violet-700/70 px-2 text-violet-900 hover:bg-violet-50 sm:px-4"
          >
            <Heart className={favorite ? 'fill-violet-800' : ''} />
            <span className="truncate">{t('vehicle.save')}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={handleShare}
            className="h-11 rounded-[6px] border-violet-700/70 px-2 text-violet-900 hover:bg-violet-50 sm:px-4"
          >
            <Share2 />
            <span className="truncate">{t('vehicle.share')}</span>
          </Button>
        </div>

        <Button type="button" variant="secondary" onClick={onReserve} className="h-11 w-full rounded-[6px]">
          {t('vehicle.reserve')}
        </Button>
      </div>
    </Card>
  )
}

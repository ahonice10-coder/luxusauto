import { Heart, ArrowRight } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useFavorites } from '../../context/FavoritesContext'
import { useToast } from '../../context/ToastContext'
import { useLanguage } from '../../i18n/LanguageContext'
import { getVehicleImages } from '../../lib/vehicleMedia'
import { VehicleImageSlider } from './VehicleImageSlider'
import { VehiclePromotionPrice, hasVehiclePromotion } from './VehiclePromotionPrice'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export function VehicleCard({ vehicle }) {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const { isFavorite, toggleFavorite } = useFavorites()
  const { toast } = useToast()
  const { t, language } = useLanguage()
  const locale = language === 'en' ? 'en-GB' : `${language}-${language.toUpperCase()}`
  const favorite = isFavorite(vehicle.id)
  const images = getVehicleImages(vehicle)

  const handleFavorite = (event) => {
    event.preventDefault()
    event.stopPropagation()
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/vehicle/${vehicle.id}` } })
      return
    }
    toggleFavorite(vehicle.id)
    toast(favorite ? t('vehicle.removeFavorite') : t('vehicle.addFavorite'), 'success')
  }

  return (
    <article className="premium-card card-hover group overflow-hidden">
      <div className="relative overflow-hidden bg-foreground">
        <Link to={`/vehicle/${vehicle.id}`} className="block">
          <VehicleImageSlider
            images={images}
            alt={vehicle.name}
            interval={3000}
            className="h-52 w-full transition-transform duration-500 group-hover:scale-[1.02] sm:h-56 md:h-60"
          />
        </Link>
        <Button
          type="button"
          variant="secondary"
          size="icon-sm"
          onClick={handleFavorite}
          className="absolute right-3 top-3 z-20 border border-border/80 bg-card/95"
          aria-label={favorite ? t('vehicle.removeFavorite') : t('vehicle.addFavorite')}
          aria-pressed={favorite}
        >
          <Heart className={favorite ? 'fill-gold text-gold' : ''} />
        </Button>
        {vehicle.featured ? (
          <Badge className="absolute left-3 top-3 z-20 border-0 bg-gold text-primary-foreground">{t('vehicle.featured')}</Badge>
        ) : null}
        {hasVehiclePromotion(vehicle) ? (
          <Badge className="absolute bottom-3 left-3 z-20 border border-white/30 bg-[#a51d24] text-white">
            🎄 {t('vehicle.yearEndPromotion')}
          </Badge>
        ) : null}
      </div>

      <div className="space-y-4 p-5">
        <div className="flex min-w-0 items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-base font-semibold tracking-tight sm:text-lg">
              <Link to={`/vehicle/${vehicle.id}`} className="hover:text-gold">{vehicle.name}</Link>
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">{vehicle.brand} · {vehicle.year}</p>
          </div>
          <VehiclePromotionPrice vehicle={vehicle} className="shrink-0 text-right" />
        </div>

        <div className="flex flex-wrap gap-2 border-t border-border/70 pt-4">
          <Badge variant="secondary" className="rounded-[6px] font-normal">{vehicle.power}</Badge>
          <Badge variant="secondary" className="rounded-[6px] font-normal">{Number(vehicle.mileage || 0).toLocaleString(locale)} km</Badge>
          <Badge variant="secondary" className="rounded-[6px] font-normal">{vehicle.location}</Badge>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <Button variant="link" className="h-auto justify-start px-0" asChild>
            <Link to={`/vehicle/${vehicle.id}`}>
              {t('vehicle.seeVehicle')} <ArrowRight />
            </Link>
          </Button>
          <Button size="sm" className="w-full sm:w-auto" asChild>
            <Link to={`/vehicle/${vehicle.id}`}>{t('vehicle.reserve')}</Link>
          </Button>
        </div>
      </div>
    </article>
  )
}

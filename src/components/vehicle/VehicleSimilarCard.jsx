import { Heart, MapPin } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useFavorites } from '../../context/FavoritesContext'
import { useToast } from '../../context/ToastContext'
import { useLanguage } from '../../i18n/LanguageContext'
import { inferFuelType } from '../../lib/vehicleDetails'
import { getVehicleImages } from '../../lib/vehicleMedia'
import { SafeImage } from '../SafeImage'
import { VehiclePromotionPrice, hasVehiclePromotion } from './VehiclePromotionPrice'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export function VehicleSimilarCard({ vehicle }) {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const { isFavorite, toggleFavorite } = useFavorites()
  const { toast } = useToast()
  const { t, language } = useLanguage()
  const locale = language === 'en' ? 'en-GB' : `${language}-${language.toUpperCase()}`
  const favorite = isFavorite(vehicle.id)
  const image = getVehicleImages(vehicle)[0]
  const fuelKey = inferFuelType(vehicle)
  const fuelLabels = {
    electric: t('vehicle.fuelElectric'),
    diesel: t('vehicle.fuelDiesel'),
    hybrid: t('vehicle.fuelHybrid'),
    petrol: t('vehicle.fuelPetrol'),
  }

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
    <article className="group">
      <Link to={`/vehicle/${vehicle.id}`} className="block">
        <div className="relative overflow-hidden rounded-[6px] bg-muted">
          <SafeImage
            src={image}
            alt={vehicle.name}
            widths={[480, 768]}
            sizes="(max-width: 639px) 100vw, (max-width: 1024px) 50vw, 420px"
            className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
          <Button
            type="button"
            variant="secondary"
            size="icon-sm"
            onClick={handleFavorite}
            className="absolute right-3 top-3 z-10 rounded-full bg-white/95"
            aria-label={favorite ? t('vehicle.removeFavorite') : t('vehicle.addFavorite')}
          >
            <Heart className={favorite ? 'fill-violet-700 text-violet-700' : 'text-violet-700'} />
          </Button>
          {hasVehiclePromotion(vehicle) ? (
            <Badge className="absolute bottom-3 left-3 z-10 border-0 bg-[#a51d24] text-white">
              🎄 {t('vehicle.yearEndPromotion')}
            </Badge>
          ) : null}
        </div>

        <div className="mt-3 space-y-2">
          <h3 className="text-base font-bold text-foreground">{vehicle.name}</h3>
          <p className="line-clamp-1 text-sm text-muted-foreground">
            {vehicle.engine} · {vehicle.transmission}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <VehiclePromotionPrice vehicle={vehicle} />
            <div className="flex items-center gap-1.5">
              <div className="flex gap-0.5" aria-hidden="true">
                {Array.from({ length: 5 }).map((_, index) => (
                  <span
                    key={index}
                    className={`h-2 w-0.5 rounded-sm ${index < 3 ? 'bg-emerald-500' : 'bg-muted'}`}
                  />
                ))}
              </div>
              <span className="text-xs font-medium text-emerald-700">{t('vehicle.goodPrice')}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" className="rounded-md font-normal">{vehicle.year}</Badge>
            <Badge variant="secondary" className="rounded-md font-normal">
              {Number(vehicle.mileage || 0).toLocaleString(locale)} km
            </Badge>
            <Badge variant="secondary" className="rounded-md font-normal">{vehicle.power}</Badge>
            <Badge variant="secondary" className="rounded-md font-normal">{fuelLabels[fuelKey]}</Badge>
          </div>

          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin size={13} />
            {vehicle.location}
          </p>
        </div>
      </Link>
    </article>
  )
}

import { useState } from 'react'
import { Check } from 'lucide-react'
import { useLanguage } from '../../i18n/LanguageContext'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

const VISIBLE_FEATURES = 8

export function VehicleFeaturesSection({ specs = [] }) {
  const { t } = useLanguage()
  const [expanded, setExpanded] = useState(false)
  const features = specs.filter(Boolean)

  if (!features.length) return null

  const visibleFeatures = expanded ? features : features.slice(0, VISIBLE_FEATURES)

  return (
    <Card className="gap-0 overflow-hidden border-border/80 p-0">
      <div className="border-b border-border/70 px-5 py-4 sm:px-6">
        <h1 className="section-title">{t('vehicle.features')}</h1>
      </div>
      <div className="grid sm:grid-cols-2">
        {visibleFeatures.map((feature, index) => (
          <div
            key={`${feature}-${index}`}
            className={`flex items-center justify-between gap-3 px-5 py-3 text-sm sm:px-6 ${
              Math.floor(index / 2) % 2 === 0 ? 'bg-muted/35' : 'bg-background'
            }`}
          >
            <span className="text-foreground">{feature}</span>
            <Check size={16} className="shrink-0 text-emerald-600" aria-hidden="true" />
          </div>
        ))}
      </div>
      {features.length > VISIBLE_FEATURES ? (
        <div className="border-t border-border/70 px-5 py-3 sm:px-6">
          <Button
            type="button"
            variant="link"
            className="h-auto px-0 text-sm font-semibold text-violet-800"
            onClick={() => setExpanded((current) => !current)}
          >
            {expanded ? t('vehicle.showLess') : t('vehicle.showMore')}
          </Button>
        </div>
      ) : null}
    </Card>
  )
}

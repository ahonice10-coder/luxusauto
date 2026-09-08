import { useState } from 'react'
import { useLanguage } from '../../i18n/LanguageContext'
import { buildTechnicalRows } from '../../lib/vehicleDetails'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

const VISIBLE_ROWS = 6

export function VehicleTechnicalTable({ vehicle }) {
  const { t, language } = useLanguage()
  const locale = language === 'en' ? 'en-GB' : `${language}-${language.toUpperCase()}`
  const [expanded, setExpanded] = useState(false)
  const rows = buildTechnicalRows(vehicle, t, locale)
  const visibleRows = expanded ? rows : rows.slice(0, VISIBLE_ROWS)

  return (
    <Card className="gap-0 overflow-hidden border-border/80 p-0">
      <div className="border-b border-border/70 px-5 py-4 sm:px-6">
        <h1 className="section-title">{t('vehicle.technicalData')}</h1>
      </div>
      <dl>
        {visibleRows.map((row, index) => (
          <div
            key={row.label}
            className={`grid grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] gap-4 px-5 py-3.5 text-sm sm:px-6 ${
              index % 2 === 0 ? 'bg-muted/35' : 'bg-background'
            }`}
          >
            <dt className="font-medium text-foreground">{row.label}</dt>
            <dd className="text-right text-muted-foreground">{row.value}</dd>
          </div>
        ))}
      </dl>
      {rows.length > VISIBLE_ROWS ? (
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

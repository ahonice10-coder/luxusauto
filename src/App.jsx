import { AppRoutes } from './routes/AppRoutes'
import { ErrorBoundary } from './components/ErrorBoundary'
import { SkipLink } from './components/SkipLink'
import { HolidayThemeDecorations } from './components/HolidayThemeDecorations'
import { HOLIDAY_THEME_ENABLED } from './lib/config'

function App() {
  return (
    <ErrorBoundary>
      <div className={HOLIDAY_THEME_ENABLED ? 'holiday-theme' : undefined}>
        <SkipLink />
        {HOLIDAY_THEME_ENABLED ? <HolidayThemeDecorations /> : null}
        <AppRoutes />
      </div>
    </ErrorBoundary>
  )
}

export default App

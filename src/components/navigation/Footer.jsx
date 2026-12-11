import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../i18n/LanguageContext'
import { SITE, whatsappUrl } from '../../lib/config'
import { buildGeneralWhatsAppMessage } from '../../lib/whatsapp'
import { Separator } from '@/components/ui/separator'

export function Footer() {
  const { t } = useLanguage()
  const { isAuthenticated } = useAuth()
  const year = new Date().getFullYear()

  return (
    <footer className="mt-8 border-t border-sidebar-border bg-sidebar pb-[calc(5.25rem+env(safe-area-inset-bottom))] text-sidebar-foreground md:pb-10">
      <span className="holiday-garland holiday-garland-footer" aria-hidden="true" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-5 md:gap-12 md:px-8 md:py-20 lg:grid-cols-4">
        <div className="md:pr-6">
          <Link to="/" className="font-display text-xl font-semibold tracking-tight text-sidebar-foreground">
            <span className="text-gold">◆</span> {SITE.name}
          </Link>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-sidebar-foreground/70">{t('footer.tagline')}</p>
          <a
            href={whatsappUrl(buildGeneralWhatsAppMessage(t))}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-block text-sm font-medium text-gold underline-offset-2 hover:underline"
          >
            {SITE.phone}
          </a>
        </div>
        <div>
          <h3 className="mb-5 text-xs font-semibold uppercase tracking-[0.16em] text-gold">{t('footer.navigation')}</h3>
          <ul className="space-y-3 text-sm text-sidebar-foreground/75">
            <li><Link className="transition-colors hover:text-sidebar-foreground" to="/">{t('nav.home')}</Link></li>
            <li><Link className="transition-colors hover:text-sidebar-foreground" to="/vehicles">{t('nav.vehicles')}</Link></li>
            <li><Link className="transition-colors hover:text-sidebar-foreground" to="/vehicles/new">{t('nav.new')}</Link></li>
            <li><Link className="transition-colors hover:text-sidebar-foreground" to="/vehicles/used">{t('nav.used')}</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-5 text-xs font-semibold uppercase tracking-[0.16em] text-gold">{t('footer.company')}</h3>
          <ul className="space-y-3 text-sm text-sidebar-foreground/75">
            <li><Link className="transition-colors hover:text-sidebar-foreground" to="/about">{t('nav.about')}</Link></li>
            <li><Link className="transition-colors hover:text-sidebar-foreground" to="/#faq">{t('nav.faq')}</Link></li>
            <li><Link className="transition-colors hover:text-sidebar-foreground" to="/contact">{t('nav.contact')}</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-5 text-xs font-semibold uppercase tracking-[0.16em] text-gold">{t('footer.account')}</h3>
          <ul className="space-y-3 text-sm text-sidebar-foreground/75">
            {isAuthenticated ? (
              <>
                <li><Link className="transition-colors hover:text-sidebar-foreground" to="/dashboard">{t('user.mySpace')}</Link></li>
                <li><Link className="transition-colors hover:text-sidebar-foreground" to="/reservations">{t('nav.reservations')}</Link></li>
                <li><Link className="transition-colors hover:text-sidebar-foreground" to="/favorites">{t('nav.favorites')}</Link></li>
              </>
            ) : (
              <>
                <li><Link className="transition-colors hover:text-sidebar-foreground" to="/login">{t('nav.login')}</Link></li>
                <li><Link className="transition-colors hover:text-sidebar-foreground" to="/register" state={{ fresh: true }}>{t('nav.createAccount')}</Link></li>
              </>
            )}
          </ul>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 pb-6 sm:px-5 md:px-8 md:pb-0">
        <Separator className="mb-6 bg-sidebar-border" />
        <p className="text-xs text-sidebar-foreground/60">
          © {year} {SITE.name}. {t('footer.rights')}
        </p>
      </div>
    </footer>
  )
}

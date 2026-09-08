import { NavLink } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'
import { cn } from '@/lib/utils'

export function AccountNav() {
  const { t } = useLanguage()

  const links = [
    { to: '/dashboard', label: t('user.dashboard') },
    { to: '/reservations', label: t('nav.reservations') },
    { to: '/favorites', label: t('nav.favorites') },
    { to: '/notifications', label: t('nav.notifications') },
    { to: '/messages', label: t('nav.messages') },
    { to: '/profile', label: t('nav.profile') },
  ]

  return (
    <nav
      className="mb-8 grid grid-cols-2 gap-1 rounded-[6px] border border-border bg-muted/30 p-1 sm:mb-10 sm:flex sm:overflow-x-auto sm:rounded-none sm:border-0 sm:border-b sm:bg-transparent sm:p-0 sm:scrollbar-none"
      aria-label={t('user.mySpace')}
    >
      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          className={({ isActive }) =>
            cn(
              'rounded-[4px] px-3 py-2.5 text-center text-xs font-medium transition-colors sm:whitespace-nowrap sm:rounded-none sm:px-4 sm:py-3 sm:text-sm',
              isActive
                ? 'bg-background text-foreground shadow-sm sm:border-b-2 sm:border-foreground sm:bg-transparent sm:shadow-none'
                : 'text-muted-foreground hover:text-foreground sm:border-b-2 sm:border-transparent',
            )
          }
        >
          {link.label}
        </NavLink>
      ))}
    </nav>
  )
}

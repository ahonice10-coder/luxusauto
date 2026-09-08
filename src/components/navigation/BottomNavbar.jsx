import { Link, useLocation } from 'react-router-dom'
import { Bell, CarFront, Heart, Home, LogIn, User } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'
import { useLanguage } from '../../i18n/LanguageContext'
import { cn } from '@/lib/utils'

export function BottomNavbar() {
  const location = useLocation()
  const { isAuthenticated } = useAuth()
  const { unreadCount } = useNotifications()
  const { t } = useLanguage()

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname === path || location.pathname.startsWith(`${path}/`)
  }

  const navItems = isAuthenticated
    ? [
        { path: '/', icon: Home, label: t('nav.home') },
        { path: '/vehicles', icon: CarFront, label: t('nav.vehicles') },
        { path: '/favorites', icon: Heart, label: t('nav.favorites') },
        { path: '/notifications', icon: Bell, label: t('nav.notifications'), badge: unreadCount },
        { path: '/dashboard', icon: User, label: t('user.mySpace') },
      ]
    : [
        { path: '/', icon: Home, label: t('nav.home') },
        { path: '/vehicles', icon: CarFront, label: t('nav.vehicles') },
        { path: '/login', icon: LogIn, label: t('nav.login') },
      ]

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
      aria-label="Mobile"
    >
      <div className="flex items-stretch justify-around px-0.5">
        {navItems.map(({ path, icon: Icon, label, badge }) => (
          <Link
            key={path}
            to={path}
            className={cn(
              'relative flex min-h-[3.75rem] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-0.5 py-2 text-[10px] font-medium leading-tight transition-colors sm:text-[11px]',
              isActive(path) ? 'text-foreground' : 'text-muted-foreground',
            )}
            aria-label={label}
            aria-current={isActive(path) ? 'page' : undefined}
          >
            <Icon size={20} className="sm:h-[22px] sm:w-[22px]" />
            <span className="max-w-full truncate px-0.5">{label}</span>
            {badge > 0 ? (
              <span className="absolute right-[calc(50%-1.25rem)] top-2 h-2 w-2 rounded-full bg-destructive" aria-hidden="true" />
            ) : null}
          </Link>
        ))}
      </div>
    </nav>
  )
}

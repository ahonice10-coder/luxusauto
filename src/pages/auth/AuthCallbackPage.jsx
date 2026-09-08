import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import supabase from '../../lib/supabaseClient'
import { useLanguage } from '../../i18n/LanguageContext'
import { Seo } from '../../components/Seo'
import { PageLoader } from '../../components/PageLoader'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function AuthCallbackPage() {
  const navigate = useNavigate()
  const { t } = useLanguage()
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    if (!supabase) {
      setStatus('error')
      return undefined
    }

    let active = true
    const finish = (nextStatus) => {
      if (!active) return
      setStatus(nextStatus)
      if (nextStatus === 'success') {
        window.setTimeout(() => navigate('/dashboard', { replace: true }), 1200)
      }
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        finish('success')
        return
      }

      const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
        if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') && nextSession) {
          listener?.subscription?.unsubscribe()
          finish('success')
        }
      })

      window.setTimeout(() => {
        listener?.subscription?.unsubscribe()
        supabase.auth.getSession().then(({ data: { session: retrySession } }) => {
          finish(retrySession ? 'success' : 'pending')
        })
      }, 2500)
    })

    return () => {
      active = false
    }
  }, [navigate])

  if (status === 'loading') {
    return (
      <>
        <Seo title={t('auth.emailConfirmation')} />
        <PageLoader />
      </>
    )
  }

  return (
    <div className="flex min-h-[80dvh] items-center justify-center px-4 py-10">
      <Seo title={t('auth.emailConfirmation')} />
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <CardTitle className="text-2xl">
            {status === 'success' ? t('auth.emailConfirmed') : t('auth.emailConfirmation')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm leading-relaxed text-muted-foreground">
            {status === 'success'
              ? t('auth.emailConfirmedBody')
              : t('auth.confirmEmailPending')}
          </p>
          <Button asChild className="w-full">
            <Link to="/login">{t('nav.login')}</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

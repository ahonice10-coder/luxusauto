import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../i18n/LanguageContext'
import { useToast } from '../../context/ToastContext'
import { writeStorage, STORAGE_KEYS } from '../../lib/storage'
import { isValidOtpFormat, normalizeOtpInput, OTP_MAX_LENGTH } from '../../lib/authOtp'
import { Seo } from '../../components/Seo'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'

function resolveRegisterStep(location) {
  if (location.state?.fresh) {
    return { step: 'form', email: '' }
  }
  if (location.state?.verifyEmail && location.state?.pendingEmail) {
    return { step: 'verify', email: location.state.pendingEmail }
  }
  try {
    const savedEmail = sessionStorage.getItem(STORAGE_KEYS.pendingVerification)
    if (savedEmail) {
      return { step: 'verify', email: savedEmail }
    }
  } catch {
    // ignore
  }
  return { step: 'form', email: '' }
}

export default function RegisterPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const initial = resolveRegisterStep(location)
  const {
    register,
    verifySignupOtp,
    resendSignupOtp,
    isAuthenticated,
    user,
  } = useAuth()
  const { t } = useLanguage()
  const { toast } = useToast()
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [step, setStep] = useState(initial.step)
  const [pendingEmail, setPendingEmail] = useState(initial.email)
  const [otpCode, setOtpCode] = useState('')
  const [resendCooldown, setResendCooldown] = useState(0)
  const cooldownRef = useRef(null)

  useEffect(() => () => {
    if (cooldownRef.current) window.clearInterval(cooldownRef.current)
  }, [])

  useEffect(() => {
    if (location.state?.fresh) {
      writeStorage(STORAGE_KEYS.pendingVerification, null)
      try { sessionStorage.removeItem(STORAGE_KEYS.pendingVerification) } catch { /* ignore */ }
      setStep('form')
      setPendingEmail('')
      setOtpCode('')
      setError('')
      navigate(location.pathname, {
        replace: true,
        state: location.state?.from ? { from: location.state.from } : {},
      })
      return
    }
    if (location.state?.verifyEmail && location.state?.pendingEmail) {
      setStep('verify')
      setPendingEmail(location.state.pendingEmail)
      setOtpCode('')
      setError('')
      try {
        sessionStorage.setItem(STORAGE_KEYS.pendingVerification, location.state.pendingEmail)
      } catch { /* ignore */ }
      navigate(location.pathname, { replace: true, state: {} })
    }
  }, [location.pathname, location.state, navigate])

  const showSignupForm = () => {
    writeStorage(STORAGE_KEYS.pendingVerification, null)
    try { sessionStorage.removeItem(STORAGE_KEYS.pendingVerification) } catch { /* ignore */ }
    setStep('form')
    setPendingEmail('')
    setOtpCode('')
    setError('')
  }

  const startResendCooldown = () => {
    setResendCooldown(60)
    if (cooldownRef.current) window.clearInterval(cooldownRef.current)
    cooldownRef.current = window.setInterval(() => {
      setResendCooldown((current) => {
        if (current <= 1) {
          window.clearInterval(cooldownRef.current)
          return 0
        }
        return current - 1
      })
    }, 1000)
  }

  if (isAuthenticated && user?.emailVerified !== false) {
    return (
      <Navigate to={location.state?.from || (user?.role === 'admin' ? '/admin' : '/dashboard')} replace />
    )
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submitting) return
    setError('')
    if (form.password.length < 8) {
      setError(t('auth.passwordMin'))
      return
    }
    if (form.password !== form.confirmPassword) {
      setError(t('auth.passwordMismatch'))
      return
    }
    setSubmitting(true)
    const result = await register(form)
    setSubmitting(false)
    if (!result.ok) {
      const label = t(`auth.${result.error}`)
      setError(
        result.detail && result.error === 'serverError'
          ? `${label} ${result.detail}`
          : label === `auth.${result.error}` && result.detail
            ? result.detail
            : label,
      )
      return
    }
    if (result.needsEmailConfirmation) {
      const email = result.email || form.email
      try { sessionStorage.setItem(STORAGE_KEYS.pendingVerification, email) } catch { /* ignore */ }
      setStep('verify')
      setPendingEmail(email)
      setOtpCode('')
      startResendCooldown()
      return
    }
    toast(t('auth.accountCreated'), 'success')
    navigate(location.state?.from || '/dashboard', { replace: true })
  }

  const handleVerifyOtp = async (event) => {
    event.preventDefault()
    if (submitting || !pendingEmail) return
    const token = normalizeOtpInput(otpCode)
    if (!isValidOtpFormat(token)) {
      setError(t('auth.invalidCode'))
      return
    }
    setError('')
    setSubmitting(true)
    const result = await verifySignupOtp(pendingEmail, token)
    setSubmitting(false)
    if (!result.ok) {
      setError(t(`auth.${result.error || 'invalidCode'}`))
      return
    }
    toast(t('auth.codeVerified'), 'success')
    try { sessionStorage.removeItem(STORAGE_KEYS.pendingVerification) } catch { /* ignore */ }
    navigate(location.state?.from || '/dashboard', { replace: true })
  }

  const handleResend = async () => {
    if (!pendingEmail || resendCooldown > 0 || submitting) return
    setError('')
    setSubmitting(true)
    const result = await resendSignupOtp(pendingEmail)
    setSubmitting(false)
    if (!result.ok) {
      setError(t(`auth.${result.error || 'serverError'}`))
      return
    }
    toast(t('auth.codeResent'), 'success')
    startResendCooldown()
  }

  if (step === 'verify' && pendingEmail) {
    return (
      <div className="flex min-h-[80dvh] items-center justify-center px-4 py-10 sm:px-5 sm:py-16">
        <Seo title={t('auth.emailConfirmation')} />
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl sm:text-3xl">{t('auth.confirmEmailSentTitle')}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-6 text-center text-sm leading-relaxed text-muted-foreground">
              {t('auth.confirmCodeSent').replace('{email}', pendingEmail)}
            </p>
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="register-otp">{t('auth.confirmationCode')}</Label>
                <Input
                  id="register-otp"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={OTP_MAX_LENGTH}
                  value={otpCode}
                  onChange={(event) => {
                    setOtpCode(normalizeOtpInput(event.target.value).slice(0, OTP_MAX_LENGTH))
                    setError('')
                  }}
                  placeholder="00000000"
                  className="h-11 text-center text-lg tracking-[0.2em] sm:tracking-[0.28em]"
                  required
                />
              </div>
              {error ? (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              ) : null}
              <Button type="submit" className="w-full" size="lg" disabled={submitting}>
                {submitting ? t('common.loading') : t('auth.verifyCode')}
              </Button>
            </form>
            <p className="mt-4 text-center text-xs text-muted-foreground">{t('auth.checkSpam')}</p>
            <div className="mt-6 flex flex-col gap-3">
              <Button
                type="button"
                variant="outline"
                className="w-full"
                disabled={resendCooldown > 0 || submitting}
                onClick={handleResend}
              >
                {resendCooldown > 0
                  ? t('auth.resendCodeWait').replace('{seconds}', String(resendCooldown))
                  : t('auth.resendCode')}
              </Button>
              <Button type="button" variant="ghost" className="w-full" onClick={showSignupForm}>
                {t('auth.createAnotherAccount')}
              </Button>
              <p className="text-center text-sm text-muted-foreground">
                {t('auth.alreadyHave')}{' '}
                <Link to="/login" state={{ from: location.state?.from }} className="font-medium text-foreground underline-offset-4 hover:underline">
                  {t('nav.login')}
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex min-h-[80dvh] items-center justify-center px-4 py-10 sm:px-5 sm:py-16">
      <Seo title={t('seo.register')} />
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">LuxusAuto</p>
          <CardTitle className="mt-2 text-2xl sm:text-3xl">{t('auth.createAccount')}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="register-name">{t('auth.fullName')}</Label>
              <Input id="register-name" required name="name" value={form.name} onChange={handleChange} type="text" autoComplete="name" className="h-11" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="register-email">{t('auth.email')}</Label>
              <Input id="register-email" required name="email" value={form.email} onChange={handleChange} type="email" autoComplete="email" className="h-11" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="register-password">{t('auth.password')}</Label>
              <Input id="register-password" required name="password" value={form.password} onChange={handleChange} type="password" autoComplete="new-password" minLength={8} className="h-11" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="register-confirm">{t('auth.confirmPassword')}</Label>
              <Input id="register-confirm" required name="confirmPassword" value={form.confirmPassword} onChange={handleChange} type="password" autoComplete="new-password" minLength={8} className="h-11" />
            </div>
            {error ? (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            ) : null}
            <Button type="submit" className="w-full" size="lg" disabled={submitting}>
              {submitting ? t('common.loading') : t('auth.signup')}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {t('auth.alreadyHave')}{' '}
            <Link to="/login" state={{ from: location.state?.from }} className="font-medium text-foreground underline-offset-4 hover:underline">
              {t('nav.login')}
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

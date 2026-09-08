import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useEffect,
} from 'react'
import {
  createId,
  readStorage,
  STORAGE_KEYS,
  writeStorage,
} from '../lib/storage'
import supabase from '../lib/supabaseClient'
import { SITE } from '../lib/config'
import { sendSignupConfirmationViaResend } from '../lib/authEmail'
import { isValidOtpFormat, normalizeOtpInput } from '../lib/authOtp'
import { getProfile, listProfiles, upsertProfile, updateProfileStatus, deleteProfile } from '../lib/supabaseApi'

const AuthContext = createContext(null)

const ADMIN_EMAIL = (import.meta.env.VITE_ADMIN_EMAIL || '').trim().toLowerCase()
const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || ''

function isEmailVerified(authUser) {
  if (!authUser) return false
  return Boolean(authUser.email_confirmed_at || authUser.confirmed_at)
}

function sanitizeUser(record) {
  if (!record) return null
  let emailVerified = true
  if (record.emailVerified !== undefined) {
    emailVerified = Boolean(record.emailVerified)
  } else if (record.email_confirmed_at || record.confirmed_at) {
    emailVerified = isEmailVerified(record)
  }
  return {
    id: record.id,
    name: record.user_metadata?.name || record.name || null,
    email: record.email,
    role: record.role || record.user_metadata?.role || 'user',
    status: record.status || 'active',
    createdAt: record.createdAt || record.created_at || null,
    emailVerified,
  }
}

function isAccountBlocked(status) {
  return status === 'suspended' || status === 'deleted'
}

function isAdminEmail(email) {
  return Boolean(ADMIN_EMAIL && String(email || '').trim().toLowerCase() === ADMIN_EMAIL)
}

function mapSignUpError(error) {
  const msg = String(error?.message || error?.error_description || '')
  const code = String(error?.code || '')
  if (error?.status === 429 || /429|rate limit|too many/i.test(msg)) return 'tooManyRequests'
  if (/already|exists|registered/i.test(msg) || code === 'user_already_exists') return 'emailExists'
  if (/leaked|pwned|compromised|weak_password|weak password/i.test(msg) || code === 'weak_password') {
    return 'weakPassword'
  }
  if (/database error/i.test(msg)) return 'databaseError'
  if (/signups? not allowed|signup is disabled/i.test(msg)) return 'signupDisabled'
  if (/confirm/i.test(msg)) return 'confirmEmail'
  return 'serverError'
}

async function dispatchSignupConfirmationEmail(email) {
  if (!supabase) return { ok: true }

  const viaResend = await sendSignupConfirmationViaResend(email)
  if (viaResend.ok) return { ok: true }

  const { error } = await supabase.auth.resend({
    type: 'signup',
    email,
    options: {
      emailRedirectTo: `${SITE.url}/auth/callback`,
    },
  })
  if (error) {
    console.error('[auth] resend signup', error)
    return {
      ok: false,
      error,
      detail: viaResend.detail || error.message,
    }
  }
  return { ok: true }
}

function loadUsers() {
  return readStorage(STORAGE_KEYS.users, [])
}

async function hydrateUser(authUser, forceRole) {
  if (!authUser) return null
  let role = forceRole || authUser.user_metadata?.role || 'user'
  if (isAdminEmail(authUser.email)) role = 'admin'

  let name = authUser.user_metadata?.name || null
  let status = 'active'
  if (supabase) {
    const profile = await getProfile(authUser.id)
    if (isAccountBlocked(profile.data?.status)) return null
    if (profile.data?.role === 'admin') role = 'admin'
    if (profile.data?.name) name = profile.data.name
    if (profile.data?.status) status = profile.data.status
    await upsertProfile({
      id: authUser.id,
      email: authUser.email,
      name: name || (role === 'admin' ? 'Admin' : authUser.email),
    })
  }

  return {
    id: authUser.id,
    email: authUser.email,
    name: name || (role === 'admin' ? 'Admin' : authUser.email),
    role,
    status,
    emailVerified: isEmailVerified(authUser),
  }
}

export function AuthProvider({ children }) {
  const [user, setUserState] = useState(() =>
    sanitizeUser(readStorage(STORAGE_KEYS.session, null)),
  )
  const [users, setUsers] = useState(() => loadUsers().map(sanitizeUser))

  const persistSession = useCallback((nextUser) => {
    const safe = nextUser ? {
      id: nextUser.id,
      name: nextUser.name,
      email: nextUser.email,
      role: nextUser.role || 'user',
      emailVerified: nextUser.emailVerified !== false,
    } : null
    setUserState(safe)
    writeStorage(STORAGE_KEYS.session, safe)
  }, [])

  useEffect(() => {
    if (!supabase) return
    const saved = readStorage(STORAGE_KEYS.session, null)
    if (saved?.id === 'admin-1') persistSession(null)
  }, [persistSession])

  const refreshUsers = useCallback(async () => {
    if (supabase && user?.role === 'admin') {
      const result = await listProfiles()
      if (result.ok) {
        setUsers(result.data)
        return
      }
    }
    setUsers(loadUsers().map(sanitizeUser))
  }, [user?.role])

  useEffect(() => {
    if (!supabase) return undefined
    let mounted = true

    const applySession = async (sessionUser) => {
      if (!mounted || !sessionUser) return
      if (!isAdminEmail(sessionUser.email) && !isEmailVerified(sessionUser)) {
        await supabase.auth.signOut()
        if (mounted) persistSession(null)
        return
      }
      const hydrated = await hydrateUser(sessionUser)
      if (mounted) persistSession(hydrated)
    }

    supabase.auth.getSession().then(async ({ data }) => {
      if (data?.session?.user) await applySession(data.session.user)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) applySession(session.user)
      else if (mounted) persistSession(null)
    })

    return () => {
      mounted = false
      listener?.subscription?.unsubscribe()
    }
  }, [persistSession])

  useEffect(() => {
    refreshUsers()
  }, [refreshUsers])

  const login = useCallback(
    async (credentials) => {
      const email = String(credentials?.email || '').trim().toLowerCase()
      const password = String(credentials?.password || '')
      const adminAttempt = isAdminEmail(email) && password === ADMIN_PASSWORD

      if (supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password })
        if (!error && data?.user) {
          if (!adminAttempt && !isEmailVerified(data.user)) {
            await supabase.auth.signOut()
            return { ok: false, error: 'confirmEmail', email }
          }
          const profile = await getProfile(data.user.id)
          if (isAccountBlocked(profile.data?.status)) {
            await supabase.auth.signOut()
            return { ok: false, error: profile.data?.status === 'deleted' ? 'accountDeleted' : 'accountSuspended' }
          }
          const hydrated = await hydrateUser(data.user, adminAttempt ? 'admin' : undefined)
          if (!hydrated) {
            await supabase.auth.signOut()
            return { ok: false, error: 'accountSuspended' }
          }
          persistSession(hydrated)
          return { ok: true, user: hydrated }
        }

        const signInMessage = String(error?.message || '')
        if (/confirm|not confirmed/i.test(signInMessage)) {
          return { ok: false, error: 'confirmEmail' }
        }

        if (adminAttempt) {
          const signed = await supabase.auth.signUp({
            email,
            password,
            options: { data: { name: 'Admin', role: 'admin' } },
          })
          if (signed.data?.user && signed.data?.session) {
            const hydrated = await hydrateUser(signed.data.user, 'admin')
            persistSession(hydrated)
            return { ok: true, user: hydrated }
          }
          if (signed.data?.user && !signed.data?.session) {
            return { ok: false, error: 'confirmEmail' }
          }
          if (/already|registered|exists/i.test(String(signed.error?.message || ''))) {
            return { ok: false, error: 'confirmEmail' }
          }
          return { ok: false, error: 'wrongCredentials' }
        }

        return { ok: false, error: 'wrongCredentials' }
      }

      if (adminAttempt) {
        const admin = {
          id: 'admin-1',
          name: 'Admin',
          email: ADMIN_EMAIL,
          role: 'admin',
        }
        persistSession(admin)
        return { ok: true, user: admin }
      }

      const stored = loadUsers()
      const found = stored.find(
        (item) => item.email.toLowerCase() === email && item.password === password,
      )
      if (!found) return { ok: false, error: 'wrongCredentials' }
      if (isAccountBlocked(found.status)) {
        return { ok: false, error: found.status === 'deleted' ? 'accountDeleted' : 'accountSuspended' }
      }

      const safe = sanitizeUser(found)
      if (safe.emailVerified === false) {
        return { ok: false, error: 'confirmEmail', email }
      }
      persistSession(safe)
      return { ok: true, user: safe }
    },
    [persistSession],
  )

  const loginAdmin = useCallback(
    (email, password) => login({ email, password }),
    [login],
  )

  const register = useCallback(
    async (payload) => {
      const name = String(payload?.name || '').trim()
      const email = String(payload?.email || '').trim().toLowerCase()
      const password = String(payload?.password || '')

      if (!name || !email || password.length < 8) {
        return { ok: false, error: 'passwordMin' }
      }

      if (isAdminEmail(email)) {
        return { ok: false, error: 'emailExists' }
      }

      if (supabase) {
        try {
          const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
              data: { name, role: 'user' },
              emailRedirectTo: `${SITE.url}/auth/callback`,
            },
          })

          if (error) {
            console.error('[auth] signUp', error)
            return { ok: false, error: mapSignUpError(error), detail: error.message }
          }

          if (data.user && data.session && isEmailVerified(data.user)) {
            await supabase.auth.signOut()
            return { ok: false, error: 'confirmEmailDisabled' }
          }

          if (data.session) {
            await supabase.auth.signOut()
          }

          if (data.user) {
            const isNewSignup = (data.user.identities?.length ?? 0) > 0
            if (!isNewSignup) {
              const sent = await dispatchSignupConfirmationEmail(email)
              if (!sent.ok) {
                return {
                  ok: false,
                  error: /rate limit|too many|429/i.test(String(sent.error?.message || sent.detail || ''))
                    ? 'tooManyRequests'
                    : 'emailNotSent',
                  detail: sent.detail || sent.error?.message,
                }
              }
            }

            writeStorage(STORAGE_KEYS.pendingVerification, { email, createdAt: Date.now() })
            return { ok: true, needsEmailConfirmation: true, email }
          }

          return { ok: false, error: 'serverError' }
        } catch (caught) {
          console.error('[auth] register', caught)
          return { ok: false, error: 'serverError', detail: caught?.message }
        }
      }

      const stored = loadUsers()
      if (stored.some((item) => item.email.toLowerCase() === email)) {
        return { ok: false, error: 'emailExists' }
      }

      const code = String(Math.floor(100000 + Math.random() * 900000))
      writeStorage(STORAGE_KEYS.pendingVerification, {
        email,
        name,
        password,
        code,
        createdAt: Date.now(),
      })

      return { ok: true, needsEmailConfirmation: true, email }
    },
    [persistSession],
  )

  const verifySignupOtp = useCallback(async (email, token) => {
    const normalizedEmail = String(email || '').trim().toLowerCase()
    const otp = normalizeOtpInput(token)
    if (!normalizedEmail || !isValidOtpFormat(otp)) {
      return { ok: false, error: 'invalidCode' }
    }

    if (supabase) {
      const { data, error } = await supabase.auth.verifyOtp({
        email: normalizedEmail,
        token: otp,
        type: 'signup',
      })
      if (error) {
        const fallback = await supabase.auth.verifyOtp({
          email: normalizedEmail,
          token: otp,
          type: 'email',
        })
        if (fallback.error) {
          return { ok: false, error: 'invalidCode', detail: error.message }
        }
        const hydrated = await hydrateUser(fallback.data.user)
        if (!hydrated) return { ok: false, error: 'accountSuspended' }
        writeStorage(STORAGE_KEYS.pendingVerification, null)
        persistSession(hydrated)
        return { ok: true, user: hydrated }
      }
      const hydrated = await hydrateUser(data.user)
      if (!hydrated) return { ok: false, error: 'accountSuspended' }
      writeStorage(STORAGE_KEYS.pendingVerification, null)
      persistSession(hydrated)
      return { ok: true, user: hydrated }
    }

    const pending = readStorage(STORAGE_KEYS.pendingVerification, null)
    if (!pending || pending.email !== normalizedEmail || pending.code !== otp) {
      return { ok: false, error: 'invalidCode' }
    }

    const record = {
      id: createId('u'),
      name: pending.name,
      email: normalizedEmail,
      password: pending.password,
      role: 'user',
      emailVerified: true,
    }
    const stored = loadUsers()
    writeStorage(STORAGE_KEYS.users, [record, ...stored])
    writeStorage(STORAGE_KEYS.pendingVerification, null)
    const safe = sanitizeUser(record)
    persistSession(safe)
    return { ok: true, user: safe }
  }, [persistSession])

  const resendSignupOtp = useCallback(async (email) => {
    const normalizedEmail = String(email || '').trim().toLowerCase()
    if (!normalizedEmail) return { ok: false, error: 'serverError' }

    if (supabase) {
      const sent = await dispatchSignupConfirmationEmail(normalizedEmail)
      if (!sent.ok) {
        return {
          ok: false,
          error: /rate limit|too many|429/i.test(String(sent.error?.message || ''))
            ? 'tooManyRequests'
            : 'emailNotSent',
          detail: sent.error?.message,
        }
      }
      return { ok: true }
    }

    const pending = readStorage(STORAGE_KEYS.pendingVerification, null)
    if (!pending || pending.email !== normalizedEmail) {
      return { ok: false, error: 'serverError' }
    }
    const code = String(Math.floor(100000 + Math.random() * 900000))
    writeStorage(STORAGE_KEYS.pendingVerification, { ...pending, code, createdAt: Date.now() })
    return { ok: true }
  }, [])

  const logout = useCallback(async () => {
    if (supabase) {
      try {
        await supabase.auth.signOut()
      } catch {
        // ignore
      }
    }
    persistSession(null)
  }, [persistSession])

  const setUser = useCallback((next) => persistSession(next), [persistSession])

  const suspendUser = useCallback(async (userId) => {
    const target = users.find((item) => item.id === userId)
    const nextStatus = target?.status === 'suspended' ? 'active' : 'suspended'
    const result = await updateProfileStatus(userId, nextStatus)
    if (!result.ok) return result
    await refreshUsers()
    return result
  }, [users, refreshUsers])

  const removeUser = useCallback(async (userId) => {
    const result = await deleteProfile(userId)
    if (!result.ok) return result
    await refreshUsers()
    return result
  }, [refreshUsers])

  const value = useMemo(
    () => ({
      user,
      users,
      isAuthenticated: Boolean(user) && user?.emailVerified !== false,
      isAdmin: user?.role === 'admin',
      login,
      loginAdmin,
      register,
      verifySignupOtp,
      resendSignupOtp,
      logout,
      setUser,
      refreshUsers,
      suspendUser,
      removeUser,
    }),
    [user, users, login, loginAdmin, register, verifySignupOtp, resendSignupOtp, logout, setUser, refreshUsers, suspendUser, removeUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}

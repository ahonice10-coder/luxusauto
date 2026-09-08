import supabase from './supabaseClient'

export async function sendSignupConfirmationViaResend(email) {
  if (!supabase) return { ok: false, error: 'no_supabase' }

  const { data, error } = await supabase.functions.invoke('resend-signup-code', {
    body: { email: String(email || '').trim().toLowerCase() },
  })

  if (error) {
    console.error('[auth] resend-signup-code invoke', error)
    return { ok: false, error, detail: error.message }
  }

  if (data?.error) {
    console.error('[auth] resend-signup-code', data)
    return { ok: false, error: data.error, detail: data.detail }
  }

  return { ok: true }
}

import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

function buildSignupEmailHtml(token: string, actionLink: string) {
  return `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><title>LuxusAuto</title></head>
<body style="margin:0;padding:0;background-color:#F7F6F4;font-family:Inter,Arial,Helvetica,sans-serif;color:#2A2622;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F7F6F4;padding:32px 16px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#FFFFFF;border:1px solid #E6E2DC;border-radius:6px;">
        <tr><td style="padding:28px 32px 20px;border-bottom:1px solid #E6E2DC;">
          <p style="margin:0;font-size:12px;letter-spacing:0.18em;text-transform:uppercase;color:#B8956B;font-weight:600;">L'essentiel</p>
          <p style="margin:8px 0 0;font-size:28px;font-weight:700;color:#2A2622;">◆ LuxusAuto</p>
        </td></tr>
        <tr><td style="padding:32px;">
          <h1 style="margin:0 0 12px;font-size:22px;font-weight:700;color:#2A2622;">Confirmez votre adresse e-mail</h1>
          <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#6B6560;">Saisissez ce code sur la page d'inscription LuxusAuto pour activer votre compte.</p>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 24px;">
            <tr><td align="center" style="padding:20px 24px;background-color:#F7F6F4;border:1px solid #E6E2DC;border-radius:6px;">
              <p style="margin:0 0 8px;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#6B6560;font-weight:600;">Votre code</p>
              <p style="margin:0;font-size:36px;font-weight:700;letter-spacing:0.35em;color:#2A2622;">${token}</p>
            </td></tr>
          </table>
          <p style="margin:0 0 16px;font-size:13px;color:#6B6560;">Ou confirmez en un clic :</p>
          <a href="${actionLink}" style="display:inline-block;padding:14px 28px;background:#2A2622;color:#FAFAF8;text-decoration:none;border-radius:6px;font-weight:600;">Confirmer mon e-mail</a>
        </td></tr>
        <tr><td style="padding:20px 32px;background:#F7F6F4;border-top:1px solid #E6E2DC;">
          <p style="margin:0;font-size:12px;color:#6B6560;">LuxusAuto · <a href="https://www.luxus-auto.fr" style="color:#B8956B;">luxus-auto.fr</a></p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (req.method !== 'POST') {
    return json({ error: 'method_not_allowed' }, 405)
  }

  try {
    const { email } = await req.json()
    const normalizedEmail = String(email || '').trim().toLowerCase()
    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return json({ error: 'invalid_email' }, 400)
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    const resendKey = Deno.env.get('RESEND_API_KEY')
    const fromEmail = Deno.env.get('RESEND_FROM') || 'LuxusAuto <contact@luxus-auto.fr>'
    const siteUrl = (Deno.env.get('SITE_URL') || 'https://www.luxus-auto.fr').replace(/\/$/, '')

    if (!supabaseUrl || !serviceKey || !resendKey) {
      return json({ error: 'missing_secrets' }, 500)
    }

    const admin = createClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })

    const redirectTo = `${siteUrl}/auth/callback`
    const { data: linkData, error: linkError } = await admin.auth.admin.generateLink({
      type: 'magiclink',
      email: normalizedEmail,
      options: { redirectTo },
    })

    if (linkError) {
      console.error('generateLink', linkError)
      return json({ error: 'generate_link_failed', detail: linkError.message }, 400)
    }

    const token = linkData?.properties?.email_otp
    const actionLink = linkData?.properties?.action_link

    if (!token) {
      return json({ error: 'no_otp_generated' }, 500)
    }

    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [normalizedEmail],
        subject: 'Votre code LuxusAuto',
        html: buildSignupEmailHtml(token, actionLink || redirectTo),
      }),
    })

    if (!resendRes.ok) {
      const detail = await resendRes.text()
      console.error('Resend API', resendRes.status, detail)
      return json({ error: 'resend_failed', detail }, 502)
    }

    return json({ ok: true })
  } catch (err) {
    console.error(err)
    return json({ error: 'server_error', detail: String(err?.message || err) }, 500)
  }
})

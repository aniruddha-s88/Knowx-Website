// This file runs in Supabase Edge Functions (Deno), not in the Vite browser app.
// @ts-ignore Deno/Supabase resolves the npm: specifier at Edge Function runtime.
import { createClient } from 'npm:@supabase/supabase-js@2'
import { sendApplicationWhatsAppTemplate } from '../whatsapp.ts'

type ApplicationPayload = {
  submissionId?: unknown
  name?: unknown
  email?: unknown
  phone?: unknown
  college?: unknown
  yearOfStudy?: unknown
  branch?: unknown
  interestedDomain?: unknown
  duration?: unknown
  whatsappOptIn?: unknown
  website?: unknown
}

type StudentLead = {
  id: string
  submission_id: string
  email_automation_mode: 'app' | 'n8n'
  welcome_email_status: 'pending' | 'sending' | 'sent' | 'failed'
  course_email_status: 'pending' | 'sending' | 'sent' | 'failed'
  email_status_updated_at: string
  whatsapp_opt_in: boolean
  whatsapp_opt_out_at: string | null
  whatsapp_initial_status: 'pending' | 'sending' | 'sent' | 'failed' | 'skipped'
}

const getEnv = (name: string) =>
  (globalThis as { Deno?: { env: { get(key: string): string | undefined } } }).Deno?.env.get(name)

const text = (value: unknown, max: number) => String(value ?? '').trim().slice(0, max)
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
function configuredOrigins() {
  const values = (getEnv('WEBSITE_ORIGIN') ||'https://knowx-crm-platform.vercel.app')
    .split(',')
    .map(value => value.trim())
    .filter(Boolean)
  return values.length ? values : ['https://knowx-crm-platform.vercel.app']
}

function isAllowedOrigin(origin: string | null) {
  if (!origin) return true
  const isLocalOrigin = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
  return configuredOrigins().includes(origin) || isLocalOrigin
}

const json = (body: Record<string, unknown>, status = 200, requestOrigin: string | null = null) => {
  const configuredOrigin = configuredOrigins()[0]
  const allowedOrigin = requestOrigin && isAllowedOrigin(requestOrigin) ? requestOrigin : configuredOrigin
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Access-Control-Allow-Origin': allowedOrigin,
      'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Vary': 'Origin',
      'Content-Type': 'application/json',
    },
  })
}

function base64(bytes: Uint8Array) {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary)
}

function base64Url(value: string) {
  return base64(new TextEncoder().encode(value))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
}

async function hashRateKey(value: string, secret: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${secret}:${value}`))
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('')
}

function formatEmail(sender: string, recipient: string, subject: string, body: string) {
  const encodedSubject = base64(new TextEncoder().encode(subject))
  const encodedBody = base64(new TextEncoder().encode(body)).match(/.{1,76}/g)?.join('\r\n') || ''
  const raw = [
    `From: ${sender}`,
    `To: ${recipient}`,
    `Subject: =?UTF-8?B?${encodedSubject}?=`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    encodedBody,
  ].join('\r\n')
  return base64Url(raw)
}

async function getGmailAccessToken() {
  const clientId = getEnv('GMAIL_CLIENT_ID')
  const clientSecret = getEnv('GMAIL_CLIENT_SECRET')
  const refreshToken = getEnv('GMAIL_REFRESH_TOKEN')
  const sender = getEnv('GMAIL_SENDER_EMAIL')
  if (!clientId || !clientSecret || !refreshToken || !sender || !emailPattern.test(sender)) {
    throw new Error('Gmail sender configuration is incomplete.')
  }

  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  })
  if (!response.ok) throw new Error(`Google OAuth returned ${response.status}.`)
  const result = await response.json() as { access_token?: unknown }
  if (typeof result.access_token !== 'string' || !result.access_token) {
    throw new Error('Google OAuth did not return an access token.')
  }
  return { accessToken: result.access_token, sender }
}

async function sendGmail(accessToken: string, sender: string, recipient: string, subject: string, body: string) {
  const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ raw: formatEmail(sender, recipient, subject, body) }),
  })
  if (!response.ok) throw new Error(`Gmail returned ${response.status}.`)
}

function courseDetailsEmail(name: string, domain: string, duration: string, branch: string) {
  return [
    `Hi ${name},`,
    '',
    'Here is a little more about the internship you asked about:',
    `Area of interest: ${domain}`,
    `Requested duration: ${duration}`,
    `Branch shared in your application: ${branch}`,
    '',
    'The programme is designed around hands-on product development, guided mini-projects, and a capstone project. The exact syllabus and weekly plan depend on the selected track. Eligibility, batch availability, schedule, location, and fees are confirmed by the internship counsellor.',
    'Your application is an enquiry and does not guarantee selection or a place in a particular batch.',
    '',
    'Our internship counsellor will follow up by email or phone to answer your questions and share the details for your track.',
    '',
    'Regards,',
    'KnowX Internship Team',
  ].join('\n')
}

async function updateEmailStatus(
  supabase: ReturnType<typeof createClient>,
  leadId: string,
  column: 'welcome_email_status' | 'course_email_status',
  status: StudentLead['welcome_email_status'],
) {
  const { error } = await supabase.from('student_leads')
    .update({ [column]: status, email_status_updated_at: new Date().toISOString() })
    .eq('id', leadId)
  if (error) throw new Error(`Could not update ${column}: ${error.message}`)
}

async function sendApplicationEmails(
  supabase: ReturnType<typeof createClient>,
  lead: StudentLead,
  application: { name: string; email: string; domain: string; duration: string; branch: string },
) {
  const email = {
    column: 'course_email_status' as const,
    subject: 'Your KnowX internship course details',
    body: courseDetailsEmail(application.name, application.domain, application.duration, application.branch),
  }
  let access: { accessToken: string; sender: string } | null = null
  const currentStatus = lead.course_email_status
  if (currentStatus !== 'sent') {
    const staleSending = currentStatus === 'sending'
      && Date.now() - Date.parse(lead.email_status_updated_at) > 5 * 60 * 1000
    if (currentStatus !== 'sending' || staleSending) {
      const { data: claimed, error: claimError } = await supabase
        .from('student_leads')
        .update({ [email.column]: 'sending', email_status_updated_at: new Date().toISOString() })
        .eq('id', lead.id)
        .in(email.column, staleSending ? ['pending', 'failed', 'sending'] : ['pending', 'failed'])
        .select('id')
        .maybeSingle()
      if (claimError) {
        console.error(`Could not claim ${email.column}:`, claimError.message)
      } else if (claimed) {
        try {
          if (!access) access = await getGmailAccessToken()
          await sendGmail(access.accessToken, access.sender, application.email, email.subject, email.body)
          await updateEmailStatus(supabase, lead.id, email.column, 'sent')
        } catch (error) {
          console.error(`${email.column} delivery failed:`, error instanceof Error ? error.message : 'Unexpected email error.')
          try {
            await updateEmailStatus(supabase, lead.id, email.column, 'failed')
          } catch (statusError) {
            console.error('Could not record email delivery failure:', statusError instanceof Error ? statusError.message : 'Unexpected database error.')
          }
        }
      }
    }
  }

  const { data: current, error } = await supabase
    .from('student_leads')
    .select('course_email_status')
    .eq('id', lead.id)
    .single()
  if (error || !current) {
    console.error('Could not confirm applicant email status:', error?.message || 'Lead not found.')
    return 'partial' as const
  }
  return current.course_email_status === 'sent' ? 'sent' as const : 'failed' as const
}

async function sendInitialWhatsApp(
  supabase: ReturnType<typeof createClient>,
  lead: StudentLead,
  application: { name: string; phone: string; domain: string; duration: string; branch: string },
) {
  if (getEnv('WHATSAPP_ENABLED') !== 'true' || !lead.whatsapp_opt_in || lead.whatsapp_opt_out_at) {
    if (lead.whatsapp_initial_status === 'pending' || lead.whatsapp_initial_status === 'failed') {
      const { error } = await supabase.from('student_leads')
        .update({ whatsapp_initial_status: 'skipped', email_status_updated_at: new Date().toISOString() })
        .eq('id', lead.id)
        .in('whatsapp_initial_status', ['pending', 'failed'])
      if (error) console.error('Could not record WhatsApp opt-out:', error.message)
    }
    return 'skipped' as const
  }
  if (lead.whatsapp_initial_status === 'sent') return 'sent' as const
  const staleSending = lead.whatsapp_initial_status === 'sending'
    && Date.now() - Date.parse(lead.email_status_updated_at) > 5 * 60 * 1000
  if (lead.whatsapp_initial_status === 'sending' && !staleSending) return 'pending' as const

  const { data: claimed, error: claimError } = await supabase.from('student_leads')
    .update({ whatsapp_initial_status: 'sending', email_status_updated_at: new Date().toISOString() })
    .eq('id', lead.id)
    .in('whatsapp_initial_status', staleSending ? ['pending', 'failed', 'sending'] : ['pending', 'failed'])
    .select('id')
    .maybeSingle()
  if (claimError) {
    console.error('Could not claim initial WhatsApp delivery:', claimError.message)
    return 'failed' as const
  }
  if (!claimed) return 'pending' as const

  try {
    await sendApplicationWhatsAppTemplate({
      TWILIO_ACCOUNT_SID: getEnv('TWILIO_ACCOUNT_SID') || '',
      TWILIO_AUTH_TOKEN: getEnv('TWILIO_AUTH_TOKEN') || '',
      TWILIO_WHATSAPP_FROM: getEnv('TWILIO_WHATSAPP_FROM') || '',
      TWILIO_WHATSAPP_APPLICATION_CONTENT_SID: getEnv('TWILIO_WHATSAPP_APPLICATION_CONTENT_SID') || '',
    }, {
      phone: application.phone,
      name: application.name,
      domain: application.domain,
      duration: application.duration,
      branch: application.branch,
    })
    const { error } = await supabase.from('student_leads')
      .update({ whatsapp_initial_status: 'sent', email_status_updated_at: new Date().toISOString() })
      .eq('id', lead.id)
    if (error) throw new Error(`Could not record WhatsApp delivery: ${error.message}`)
    return 'sent' as const
  } catch (error) {
    console.error('Initial WhatsApp delivery failed:', error instanceof Error ? error.message : 'Unexpected WhatsApp error.')
    const { error: statusError } = await supabase.from('student_leads')
      .update({ whatsapp_initial_status: 'failed', email_status_updated_at: new Date().toISOString() })
      .eq('id', lead.id)
    if (statusError) console.error('Could not record WhatsApp delivery failure:', statusError.message)
    return 'failed' as const
  }
}

export async function handleWebsiteForm(req: Request): Promise<Response> {
  const origin = req.headers.get('origin')
  if (!isAllowedOrigin(origin)) return json({ error: 'This website origin is not allowed.' }, 403, origin)
  if (req.method === 'OPTIONS') return json({ ok: true }, 200, origin)
  if (req.method !== 'POST') return json({ error: 'Method not allowed.' }, 405, origin)

  const body = await req.json().catch(() => null) as ApplicationPayload | null
  if (!body) return json({ error: 'Invalid JSON body.' }, 400, origin)
  if (text(body.website, 100)) return json({ ok: true }, 200, origin)

  const submissionId = text(body.submissionId, 36)
  const name = text(body.name, 120)
  const email = text(body.email, 254).toLowerCase()
  const phone = text(body.phone, 30)
  const college = text(body.college, 160)
  const yearOfStudy = text(body.yearOfStudy, 40)
  const branch = text(body.branch, 40)
  const interestedDomain = text(body.interestedDomain, 40)
  const duration = text(body.duration, 40)
  const whatsappOptIn = getEnv('WHATSAPP_ENABLED') === 'true' && body.whatsappOptIn === true
  if (!uuidPattern.test(submissionId)) return json({ error: 'The application submission ID is invalid.' }, 400, origin)
  if (name.length < 2) return json({ error: 'Please provide your name.' }, 400, origin)
  if (!emailPattern.test(email)) return json({ error: 'Please provide a valid email address.' }, 400, origin)
  if (!/^\+?\d{10,15}$/.test(phone.replace(/[\s()-]/g, ''))) return json({ error: 'Please provide a valid phone number.' }, 400, origin)
  if (!college || !yearOfStudy || !branch || !interestedDomain || !duration) {
    return json({ error: 'Please complete all application fields.' }, 400, origin)
  }

  const supabaseUrl = getEnv('SUPABASE_URL')
  const serviceRoleKey = getEnv('SUPABASE_SERVICE_ROLE_KEY')
  if (!supabaseUrl || !serviceRoleKey) {
    console.error('Missing Supabase Edge Function secrets.')
    return json({ error: 'The application service is not configured.' }, 500, origin)
  }

  const emailAutomationMode = getEnv('STUDENT_EMAIL_AUTOMATION_MODE') || 'app'
  if (emailAutomationMode !== 'app' && emailAutomationMode !== 'n8n') {
    console.error('Invalid STUDENT_EMAIL_AUTOMATION_MODE configuration.')
    return json({ error: 'The application email service is misconfigured.' }, 500, origin)
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, { auth: { autoRefreshToken: false, persistSession: false } })
  const ipRateLimit = Number(getEnv('STUDENT_LEAD_IP_RATE_LIMIT') || '50')
  if (!Number.isInteger(ipRateLimit) || ipRateLimit < 1 || ipRateLimit > 1000) {
    console.error('Invalid STUDENT_LEAD_IP_RATE_LIMIT configuration.')
    return json({ error: 'The application service is misconfigured.' }, 500, origin)
  }

  const { data: existingLead, error: existingError } = await supabase
    .from('student_leads')
    .select('id')
    .eq('submission_id', submissionId)
    .maybeSingle()
  if (existingError) {
    console.error('Could not check application submission ID:', existingError.message)
    return json({ error: 'Could not verify the application submission.' }, 500, origin)
  }
  if (!existingLead) {
    const forwardedFor = req.headers.get('x-forwarded-for') || ''
    const clientIp = req.headers.get('cf-connecting-ip')
      || req.headers.get('x-real-ip')
      || forwardedFor.split(',').pop()?.trim()
      || 'unknown'
    const [ipRateKey, emailRateKey] = await Promise.all([
      hashRateKey(`ip:${clientIp}`, serviceRoleKey),
      hashRateKey(`email:${email}`, serviceRoleKey),
    ])
    const [ipRate, emailRate] = await Promise.all([
      supabase.rpc('check_student_lead_submission_rate', {
        p_rate_keys: [ipRateKey],
        p_max_requests: ipRateLimit,
      }),
      supabase.rpc('check_student_lead_submission_rate', {
        p_rate_keys: [emailRateKey],
        p_max_requests: 5,
      }),
    ])

    if (ipRate.error || emailRate.error) {
      console.error('Application rate limit check failed:', ipRate.error?.message || emailRate.error?.message)
      return json({ error: 'The application service is temporarily unavailable. Please try again later.' }, 503, origin)
    }
    if (ipRate.data !== true || emailRate.data !== true) {
      return json({ error: 'Too many applications were submitted recently. Please try again later.' }, 429, origin)
    }
  }

  const { error: insertError } = await supabase.from('student_leads').upsert({
    submission_id: submissionId,
    full_name: name,
    email_address: email,
    whatsapp_number: phone,
    college_university: college,
    year_of_study: yearOfStudy,
    engineering_branch: branch,
    interested_domain: interestedDomain,
    duration,
    email_automation_mode: emailAutomationMode,
    whatsapp_opt_in: whatsappOptIn,
  }, { onConflict: 'submission_id', ignoreDuplicates: true })
  if (insertError) {
    console.error('Application persistence failed:', insertError.message)
    return json({ error: 'Could not save your application.' }, 500, origin)
  }

  const { data: lead, error: lookupError } = await supabase
    .from('student_leads')
    .select('id,submission_id,email_automation_mode,welcome_email_status,course_email_status,email_status_updated_at,whatsapp_opt_in,whatsapp_opt_out_at,whatsapp_initial_status')
    .eq('submission_id', submissionId)
    .single()
  if (lookupError || !lead) {
    console.error('Could not load saved application:', lookupError?.message || 'Lead not found.')
    return json({ error: 'Your application was saved, but its email status could not be loaded. Please contact our internship counsellor.' }, 500, origin)
  }

  const savedLead = lead as StudentLead
  const emailStatus = savedLead.email_automation_mode === 'n8n'
    ? savedLead.course_email_status === 'sent' ? 'sent' : 'queued'
    : await sendApplicationEmails(supabase, savedLead, {
      name,
      email,
      domain: interestedDomain,
      duration,
      branch,
    })
  const whatsappStatus = await sendInitialWhatsApp(supabase, savedLead, {
    name,
    phone,
    domain: interestedDomain,
    duration,
    branch,
  })
  return json({ ok: true, emailStatus, whatsappStatus }, 200, origin)
}

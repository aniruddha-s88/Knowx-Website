import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { sendApplicationWhatsAppTemplate } from '../whatsapp.ts'

type LocalRequest = AsyncIterable<Uint8Array | string> & {
  method?: string
  headers: Record<string, string | string[] | undefined>
  socket?: { remoteAddress?: string }
}

type LocalResponse = {
  statusCode: number
  setHeader(name: string, value: string): void
  end(body?: string): void
}

type Application = {
  submissionId: string
  name: string
  email: string
  phone: string
  college: string
  yearOfStudy: string
  branch: string
  interestedDomain: string
  duration: string
  whatsappOptIn: boolean
}

type EmailStatus = 'pending' | 'sending' | 'sent' | 'failed'
type StudentLead = {
  id: string
  email_automation_mode: 'app' | 'n8n'
  welcome_email_status: EmailStatus
  course_email_status: EmailStatus
  email_status_updated_at: string
  whatsapp_opt_in: boolean
  whatsapp_opt_out_at: string | null
  whatsapp_initial_status: 'pending' | 'sending' | 'sent' | 'failed' | 'skipped'
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const json = (response: LocalResponse, status: number, body: Record<string, unknown>) => {
  response.statusCode = status
  response.setHeader('Content-Type', 'application/json')
  response.end(JSON.stringify(body))
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isLocalRequest(request: LocalRequest) {
  const host = String(request.headers.host || '')
  const address = request.socket?.remoteAddress || ''
  return /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(host)
    && (!address || address === '::1' || address === '127.0.0.1' || address === '::ffff:127.0.0.1')
}

async function readJson(request: LocalRequest): Promise<unknown> {
  const chunks: Uint8Array[] = []
  let length = 0
  for await (const chunk of request) {
    const bytes = typeof chunk === 'string' ? new TextEncoder().encode(chunk) : chunk
    length += bytes.length
    if (length > 32 * 1024) throw new Error('Application request is too large.')
    chunks.push(bytes)
  }
  const body = new Uint8Array(length)
  let offset = 0
  for (const chunk of chunks) {
    body.set(chunk, offset)
    offset += chunk.length
  }
  return JSON.parse(new TextDecoder().decode(body))
}

function toApplication(value: unknown, env: Record<string, string>): Application {
  if (!isRecord(value)) throw new Error('Invalid application request.')
  const text = (key: string, max: number) => String(value[key] ?? '').trim().slice(0, max)
  const application = {
    submissionId: text('submissionId', 36),
    name: text('name', 120),
    email: text('email', 254).toLowerCase(),
    phone: text('phone', 30),
    college: text('college', 160),
    yearOfStudy: text('yearOfStudy', 40),
    branch: text('branch', 40),
    interestedDomain: text('interestedDomain', 40),
    duration: text('duration', 40),
    whatsappOptIn: env.WHATSAPP_ENABLED === 'true' && value.whatsappOptIn === true,
  }
  if (!uuidPattern.test(application.submissionId)) throw new Error('The application submission ID is invalid.')
  if (application.name.length < 2) throw new Error('Please provide your name.')
  if (!emailPattern.test(application.email)) throw new Error('Please provide a valid email address.')
  if (!/^\+?\d{10,15}$/.test(application.phone.replace(/[\s()-]/g, ''))) {
    throw new Error('Please provide a valid phone number.')
  }
  if (!application.college || !application.yearOfStudy || !application.branch
    || !application.interestedDomain || !application.duration) {
    throw new Error('Please complete all application fields.')
  }
  return application
}

function base64(value: string) {
  const bytes = new TextEncoder().encode(value)
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary)
}

function gmailMessage(sender: string, recipient: string, subject: string, body: string) {
  const encodedBody = base64(body).match(/.{1,76}/g)?.join('\r\n') || ''
  const message = [
    `From: ${sender}`,
    `To: ${recipient}`,
    `Subject: =?UTF-8?B?${base64(subject)}?=`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    encodedBody,
  ].join('\r\n')
  return base64(message).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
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

async function sendGmail(
  env: Record<string, string>,
  recipient: string,
  subject: string,
  body: string,
) {
  const clientId = env.GMAIL_CLIENT_ID
  const clientSecret = env.GMAIL_CLIENT_SECRET
  const refreshToken = env.GMAIL_REFRESH_TOKEN
  const sender = env.GMAIL_SENDER_EMAIL
  if (!clientId || !clientSecret || !refreshToken || !sender || !emailPattern.test(sender)) {
    throw new Error('Gmail is not configured. Add the Gmail OAuth variables to apps/crm/.env.')
  }

  const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  })
  const tokenResult: unknown = await tokenResponse.json().catch(() => null)
  if (!tokenResponse.ok || !isRecord(tokenResult) || typeof tokenResult.access_token !== 'string') {
    throw new Error(`Gmail authorization failed (${tokenResponse.status}). Check the OAuth credentials and refresh token.`)
  }

  const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${tokenResult.access_token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ raw: gmailMessage(sender, recipient, subject, body) }),
  })
  if (!response.ok) throw new Error(`Gmail rejected the message (${response.status}).`)
}

async function sendInitialWhatsApp(
  supabase: SupabaseClient<any, string, any>,
  env: Record<string, string>,
  lead: StudentLead,
  application: Application,
) {
  if (env.WHATSAPP_ENABLED !== 'true' || !lead.whatsapp_opt_in || lead.whatsapp_opt_out_at) {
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
    await sendApplicationWhatsAppTemplate(env, {
      phone: application.phone,
      name: application.name,
      domain: application.interestedDomain,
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

export function createLocalWebsiteFormHandler(env: Record<string, string>) {
  return async (request: LocalRequest, response: LocalResponse) => {
    if (!isLocalRequest(request)) return json(response, 403, { error: 'This local endpoint is available only on this computer.' })
    if (request.method !== 'POST') return json(response, 405, { error: 'Method not allowed.' })

    let application: Application
    try {
      application = toApplication(await readJson(request), env)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Invalid application request.'
      return json(response, 400, { error: message })
    }

    const supabaseUrl = String(env.SUPABASE_URL || env.VITE_SUPABASE_URL || '')
      .trim().replace(/\/rest\/v1\/?$/, '').replace(/\/$/, '')
    const serviceRoleKey = String(env.SUPABASE_SERVICE_ROLE_KEY || '')
    if (!/^https:\/\/[^/]+\.supabase\.co$/.test(supabaseUrl) || !serviceRoleKey) {
      return json(response, 500, { error: 'Local form testing needs SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in apps/crm/.env.' })
    }
    const emailAutomationMode = String(env.STUDENT_EMAIL_AUTOMATION_MODE || 'app')
    if (emailAutomationMode !== 'app' && emailAutomationMode !== 'n8n') {
      return json(response, 500, { error: 'STUDENT_EMAIL_AUTOMATION_MODE must be either app or n8n.' })
    }

    try {
      const supabase = createClient(supabaseUrl, serviceRoleKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      })
      const { error: upsertError } = await supabase.from('student_leads').upsert({
        submission_id: application.submissionId,
        full_name: application.name,
        email_address: application.email,
        whatsapp_number: application.phone,
        college_university: application.college,
        year_of_study: application.yearOfStudy,
        engineering_branch: application.branch,
        interested_domain: application.interestedDomain,
        duration: application.duration,
        email_automation_mode: emailAutomationMode,
        whatsapp_opt_in: application.whatsappOptIn,
      }, { onConflict: 'submission_id', ignoreDuplicates: true })
      if (upsertError) throw new Error(`Could not save your application: ${upsertError.message}`)

      const { data: lead, error: lookupError } = await supabase.from('student_leads')
        .select('id, email_automation_mode, welcome_email_status, course_email_status, email_status_updated_at, whatsapp_opt_in, whatsapp_opt_out_at, whatsapp_initial_status')
        .eq('submission_id', application.submissionId)
        .single()
      if (lookupError || !lead) throw new Error(`Could not load saved application: ${lookupError?.message || 'Lead not found.'}`)

      const currentLead = lead as StudentLead
      if (currentLead.email_automation_mode === 'n8n') {
        const emailStatus = currentLead.course_email_status === 'sent' ? 'sent' : 'queued'
        const whatsappStatus = emailStatus === 'sent'
          ? await sendInitialWhatsApp(supabase, env, currentLead, application)
          : currentLead.whatsapp_initial_status
        return json(response, 200, { ok: true, emailStatus, whatsappStatus })
      }

      const email = {
        column: 'course_email_status' as const,
        subject: 'Your KnowX internship course details',
        body: courseDetailsEmail(application.name, application.interestedDomain, application.duration, application.branch),
      }
      const status = currentLead.course_email_status
      if (status !== 'sent') {
        const staleSending = status === 'sending'
          && Date.now() - Date.parse(currentLead.email_status_updated_at) > 5 * 60 * 1000
        if (status !== 'sending' || staleSending) {
          const { data: claimed, error: claimError } = await supabase.from('student_leads')
            .update({ [email.column]: 'sending', email_status_updated_at: new Date().toISOString() })
            .eq('id', currentLead.id)
            .in(email.column, staleSending ? ['pending', 'failed', 'sending'] : ['pending', 'failed'])
            .select('id')
            .maybeSingle()
          if (claimError) throw new Error(`Could not claim ${email.column}: ${claimError.message}`)
          if (claimed) {
            try {
              await sendGmail(env, application.email, email.subject, email.body)
              const { error: statusError } = await supabase.from('student_leads')
                .update({ [email.column]: 'sent', email_status_updated_at: new Date().toISOString() })
                .eq('id', currentLead.id)
              if (statusError) throw new Error(`Could not record ${email.column}: ${statusError.message}`)
              currentLead[email.column] = 'sent'
              currentLead.email_status_updated_at = new Date().toISOString()
            } catch (error) {
              const { error: statusError } = await supabase.from('student_leads')
                .update({ [email.column]: 'failed', email_status_updated_at: new Date().toISOString() })
                .eq('id', currentLead.id)
              if (statusError) console.error(`Could not record ${email.column} failure:`, statusError.message)
              console.error(`${email.column} delivery failed:`, error)
            }
          }
        }
      }

      const { data: finalStatus, error: statusError } = await supabase.from('student_leads')
        .select('course_email_status')
        .eq('id', currentLead.id)
        .single()
      if (statusError || !finalStatus) throw new Error(`Could not confirm email status: ${statusError?.message || 'Lead not found.'}`)
      const emailStatus = finalStatus.course_email_status === 'sent' ? 'sent' : 'failed'
      const whatsappStatus = emailStatus === 'sent'
        ? await sendInitialWhatsApp(supabase, env, currentLead, application)
        : currentLead.whatsapp_initial_status
      return json(response, 200, { ok: true, emailStatus, whatsappStatus })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected local application service error.'
      console.error('Local website form failed:', message)
      return json(response, 500, { error: message })
    }
  }
}

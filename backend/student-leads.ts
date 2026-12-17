import { createClient } from '@supabase/supabase-js'

export type StudentLead = {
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

export type EmailStatus = 'sent' | 'partial' | 'failed' | 'queued'
export type WhatsAppStatus = 'sent' | 'pending' | 'failed' | 'skipped'

const url = String(import.meta.env.VITE_SUPABASE_URL ?? '')
  .trim()
  .replace(/\/rest\/v1\/?$/, '')
  .replace(/\/$/, '')
const anonKey = String(import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim()
const whatsappEnabled = import.meta.env.VITE_WHATSAPP_ENABLED === 'true'

function getSupabase() {
  if (!/^https:\/\/[^/]+\.supabase\.co$/.test(url)) {
    throw new Error('Invalid VITE_SUPABASE_URL. Use your Supabase project URL, for example https://your-project-ref.supabase.co.')
  }
  if (anonKey.length < 20 || anonKey.startsWith('sb_secret_')) {
    throw new Error('Invalid VITE_SUPABASE_ANON_KEY. Use the public anon/publishable key; never use the secret/service-role key in a Vite app.')
  }
  return createClient(url, anonKey)
}

function shouldUseLocalFormEndpoint() {
  const hostname = window.location.hostname.toLowerCase()
  const isLoopback = ['localhost', '127.0.0.1', '::1', '[::1]'].includes(hostname)
  return import.meta.env.DEV && isLoopback
}

export async function createStudentLead(lead: StudentLead, submissionId: string): Promise<{ emailStatus: EmailStatus; whatsappStatus: WhatsAppStatus }> {
  const body = {
    submissionId,
    name: lead.name,
    email: lead.email,
    phone: lead.phone,
    college: lead.college,
    yearOfStudy: lead.yearOfStudy,
    branch: lead.branch,
    interestedDomain: lead.interestedDomain,
    duration: lead.duration,
    whatsappOptIn: whatsappEnabled && lead.whatsappOptIn,
  }

  if (shouldUseLocalFormEndpoint()) {
    const response = await fetch('/api/website-form', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const data: unknown = await response.json().catch(() => null)
    if (!response.ok) {
      const message = data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
        ? data.error
        : `Local application service returned ${response.status}.`
      throw new Error(message)
    }
    return parseResponse(data)
  }

  const { data, error } = await getSupabase().functions.invoke('website-form', { body })
  if (error) {
    const detail = [error.message, error.details, error.hint, error.code].filter(Boolean).join(' | ')
    throw new Error(detail || 'Could not submit the application.')
  }
  return parseResponse(data)
}

function parseResponse(data: unknown): { emailStatus: EmailStatus; whatsappStatus: WhatsAppStatus } {
  if (!data || typeof data !== 'object' || !('ok' in data) || data.ok !== true
    || !('emailStatus' in data)
    || !(['sent', 'partial', 'failed', 'queued'] as unknown[]).includes(data.emailStatus)
    || !('whatsappStatus' in data)
    || !(['sent', 'pending', 'failed', 'skipped'] as unknown[]).includes(data.whatsappStatus)) {
    throw new Error('The application service returned an unexpected response.')
  }
  return { emailStatus: data.emailStatus as EmailStatus, whatsappStatus: data.whatsappStatus as WhatsAppStatus }
}

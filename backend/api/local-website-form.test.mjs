import assert from 'node:assert/strict'
import { Readable } from 'node:stream'
import { test } from 'node:test'
import { createLocalWebsiteFormHandler } from './local-website-form.ts'

function createResponse() {
  return {
    statusCode: 200,
    headers: {},
    body: '',
    setHeader(name, value) {
      this.headers[name] = value
    },
    end(value = '') {
      this.body = value
    },
  }
}

test('does not save opt-in or send WhatsApp when the feature is disabled', async () => {
  const originalFetch = globalThis.fetch
  const calls = []
  let savedLead
  globalThis.fetch = async (input, options = {}) => {
    const url = String(input)
    calls.push(url)
    if (url.includes('/rest/v1/student_leads?on_conflict=')) {
      savedLead = JSON.parse(options.body)
      return new Response(null, { status: 201 })
    }
    if (url.includes('/rest/v1/student_leads?select=')) {
      return new Response(JSON.stringify({
        id: '9b7c8f70-6c2d-4ed1-beb9-2ab4cfae7b44',
        email_automation_mode: 'app',
        welcome_email_status: 'sent',
        course_email_status: 'sent',
        email_status_updated_at: new Date().toISOString(),
        whatsapp_opt_in: false,
        whatsapp_opt_out_at: null,
        whatsapp_initial_status: 'pending',
      }))
    }
    if (url.includes('/rest/v1/student_leads?id=eq.')) return new Response(null, { status: 204 })
    throw new Error(`Unexpected request: ${url}`)
  }

  try {
    const handler = createLocalWebsiteFormHandler({
      SUPABASE_URL: 'https://example.supabase.co',
      SUPABASE_SERVICE_ROLE_KEY: 'test-service-key',
      GMAIL_CLIENT_ID: 'not-needed',
      WHATSAPP_ENABLED: 'false',
    })
    const request = Readable.from([JSON.stringify({
      submissionId: 'b6f7a359-324a-42ef-8230-80fbb24835d5',
      name: 'Student',
      email: 'student@example.com',
      phone: '+919876543210',
      college: 'Test University',
      yearOfStudy: '3rd year',
      branch: 'ECE',
      interestedDomain: 'AI',
      duration: '12 Weeks',
      whatsappOptIn: true,
    })])
    request.method = 'POST'
    request.headers = { host: 'localhost:5173' }
    request.socket = { remoteAddress: '127.0.0.1' }
    const response = createResponse()
    await handler(request, response)

    assert.equal(response.statusCode, 200, response.body)
    assert.equal(savedLead.whatsapp_opt_in, false)
    assert.deepEqual(JSON.parse(response.body), {
      ok: true,
      emailStatus: 'sent',
      whatsappStatus: 'skipped',
    })
    assert.equal(calls.some(url => url.includes('api.twilio.com')), false)
  } finally {
    globalThis.fetch = originalFetch
  }
})

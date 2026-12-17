import assert from 'node:assert/strict'
import { test } from 'node:test'
import { sendApplicationWhatsAppTemplate, sendWhatsAppFollowupTemplate } from './whatsapp.ts'

test('sends an approved Twilio application template with the selected track details', async () => {
  const originalFetch = globalThis.fetch
  let request
  globalThis.fetch = async (input, options) => {
    request = { url: String(input), options }
    return new Response(JSON.stringify({ sid: 'SM-template' }))
  }
  try {
    const messageId = await sendApplicationWhatsAppTemplate({
      TWILIO_ACCOUNT_SID: `AC${'1'.repeat(32)}`,
      TWILIO_AUTH_TOKEN: 'test-token',
      TWILIO_WHATSAPP_FROM: '+14155550123',
      TWILIO_WHATSAPP_APPLICATION_CONTENT_SID: `HX${'2'.repeat(32)}`,
    }, {
      phone: '+91 98765 43210',
      name: 'Student',
      domain: 'AI',
      duration: '12 Weeks',
      branch: 'ECE',
    })
    assert.equal(messageId, 'SM-template')
    assert.equal(request.url, `https://api.twilio.com/2010-04-01/Accounts/AC${'1'.repeat(32)}/Messages.json`)
    const payload = new URLSearchParams(request.options.body)
    assert.equal(payload.get('From'), 'whatsapp:+14155550123')
    assert.equal(payload.get('To'), 'whatsapp:+919876543210')
    assert.equal(payload.get('ContentSid'), `HX${'2'.repeat(32)}`)
    assert.deepEqual(JSON.parse(payload.get('ContentVariables')), {
      '1': 'Student', '2': 'AI', '3': '12 Weeks', '4': 'ECE',
    })
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('does not send an initial WhatsApp message without template configuration', async () => {
  const originalFetch = globalThis.fetch
  globalThis.fetch = async () => {
    throw new Error('WhatsApp should not be called.')
  }
  try {
    await assert.rejects(
      sendApplicationWhatsAppTemplate({}, {
        phone: '+919876543210',
        name: 'Student',
        domain: 'AI',
        duration: '12 Weeks',
        branch: 'ECE',
      }),
      /Twilio WhatsApp template is not configured/,
    )
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('sends an approved Twilio follow-up template with course and follow-up details', async () => {
  const originalFetch = globalThis.fetch
  let request
  globalThis.fetch = async (input, options) => {
    request = { url: String(input), options }
    return new Response(JSON.stringify({ sid: 'SM-followup' }))
  }
  try {
    const messageId = await sendWhatsAppFollowupTemplate({
      TWILIO_ACCOUNT_SID: `AC${'1'.repeat(32)}`,
      TWILIO_AUTH_TOKEN: 'test-token',
      TWILIO_WHATSAPP_FROM: 'whatsapp:+14155550123',
      TWILIO_WHATSAPP_FOLLOWUP_CONTENT_SID: `HX${'3'.repeat(32)}`,
    }, {
      phone: '+91 98765 43210',
      name: 'Student',
      domain: 'AI',
      duration: '12 Weeks',
    }, 'Do you have any questions about the course?')
    assert.equal(messageId, 'SM-followup')
    const payload = new URLSearchParams(request.options.body)
    assert.equal(payload.get('ContentSid'), `HX${'3'.repeat(32)}`)
    assert.deepEqual(JSON.parse(payload.get('ContentVariables')), {
      '1': 'Student',
      '2': 'AI',
      '3': '12 Weeks',
      '4': 'Do you have any questions about the course?',
    })
  } finally {
    globalThis.fetch = originalFetch
  }
})

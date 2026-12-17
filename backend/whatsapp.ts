type ApplicationTemplate = {
  phone: string
  name: string
  domain: string
  duration: string
  branch: string
}

type FollowupTemplate = {
  phone: string
  name: string
  domain: string
  duration: string
}

function getTwilioConfig(env: Record<string, string>) {
  const accountSid = env.TWILIO_ACCOUNT_SID || ''
  const authToken = env.TWILIO_AUTH_TOKEN || ''
  const configuredFrom = env.TWILIO_WHATSAPP_FROM || ''
  const from = configuredFrom.startsWith('whatsapp:') ? configuredFrom : `whatsapp:${configuredFrom}`
  if (!/^AC[a-f\d]{32}$/i.test(accountSid) || !authToken || !/^whatsapp:\+\d{8,15}$/.test(from)) {
    throw new Error('Twilio WhatsApp is not configured. Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_WHATSAPP_FROM.')
  }
  return { accountSid, authToken, from }
}

function normalizeRecipient(phone: string) {
  const recipient = phone.replace(/\D/g, '')
  if (recipient.length < 8 || recipient.length > 15) {
    throw new Error('The student does not have a valid international WhatsApp number.')
  }
  return `whatsapp:+${recipient}`
}

async function sendContentTemplate(
  env: Record<string, string>,
  contentSid: string,
  phone: string,
  contentVariables: string[],
) {
  if (!/^HX[a-f\d]{32}$/i.test(contentSid)) {
    throw new Error('Twilio WhatsApp template is not configured. Set the approved Twilio Content SID.')
  }
  const config = getTwilioConfig(env)
  const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${config.accountSid}/Messages.json`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${btoa(`${config.accountSid}:${config.authToken}`)}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      From: config.from,
      To: normalizeRecipient(phone),
      ContentSid: contentSid,
      ContentVariables: JSON.stringify(
        Object.fromEntries(contentVariables.map((value, index) => [String(index + 1), value])),
      ),
    }).toString(),
  })
  const result: unknown = await response.json().catch(() => null)
  if (!response.ok) {
    const message = result && typeof result === 'object' && 'message' in result && typeof result.message === 'string'
      ? result.message
      : `Twilio returned ${response.status}.`
    throw new Error(`Twilio WhatsApp template delivery failed: ${message}`)
  }
  if (!result || typeof result !== 'object' || !('sid' in result) || typeof result.sid !== 'string' || !result.sid) {
    throw new Error('Twilio accepted the WhatsApp template request but returned no message ID.')
  }
  return result.sid
}

export async function sendApplicationWhatsAppTemplate(
  env: Record<string, string>,
  application: ApplicationTemplate,
) {
  return sendContentTemplate(env, env.TWILIO_WHATSAPP_APPLICATION_CONTENT_SID || '', application.phone, [
    application.name,
    application.domain,
    application.duration,
    application.branch,
  ])
}

export async function sendWhatsAppFollowupTemplate(
  env: Record<string, string>,
  followup: FollowupTemplate,
  prompt: string,
) {
  return sendContentTemplate(env, env.TWILIO_WHATSAPP_FOLLOWUP_CONTENT_SID || '', followup.phone, [
    followup.name,
    followup.domain,
    followup.duration,
    prompt,
  ])
}

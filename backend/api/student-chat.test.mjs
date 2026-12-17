import assert from 'node:assert/strict'
import { test } from 'node:test'
import { handleStudentChatRequest } from './student-chat.ts'

test('answers student questions through Groq using published website content', async () => {
  const originalFetch = globalThis.fetch
  let request
  globalThis.fetch = async (url, options) => {
    request = { url, options, body: JSON.parse(options.body) }
    return new Response(JSON.stringify({
      choices: [{ message: { content: 'The internship offers 12-week and 16-week tracks.' } }],
    }))
  }

  try {
    const result = await handleStudentChatRequest('POST', {
      messages: [{ role: 'user', content: 'How long is the internship?' }],
    }, { GROQ_API_KEY: 'test-groq-key' })

    assert.equal(result.status, 200)
    assert.deepEqual(result.body, { answer: 'The internship offers 12-week and 16-week tracks.' })
    assert.equal(request.url, 'https://api.groq.com/openai/v1/chat/completions')
    assert.equal(request.options.headers.Authorization, 'Bearer test-groq-key')
    assert.match(request.body.messages[0].content, /not a human counsellor/)
    assert.match(request.body.messages[1].content, /Electronics & IoT/)
    assert.equal(request.body.messages.at(-1).content, 'How long is the internship?')
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('does not call Groq when the website deployment has no Groq key', async () => {
  const originalFetch = globalThis.fetch
  let called = false
  globalThis.fetch = async () => {
    called = true
    throw new Error('Fetch must not be called.')
  }

  try {
    const result = await handleStudentChatRequest('POST', {
      messages: [{ role: 'user', content: 'What tracks are available?' }],
    }, {})
    assert.equal(result.status, 503)
    assert.match(result.body.error, /GROQ_API_KEY/)
    assert.equal(called, false)
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('does not substitute a canned answer when Groq fails', async () => {
  const originalFetch = globalThis.fetch
  globalThis.fetch = async () => new Response(JSON.stringify({
    error: { message: 'Temporary provider failure.' },
  }), { status: 503 })

  try {
    const result = await handleStudentChatRequest('POST', {
      messages: [{ role: 'user', content: 'What are the fees?' }],
    }, { GROQ_API_KEY: 'test-groq-key' })
    assert.equal(result.status, 502)
    assert.equal('answer' in result.body, false)
    assert.match(result.body.error, /Temporary provider failure/)
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('requires a final user question and bounds conversation history', async () => {
  const originalFetch = globalThis.fetch
  let requestBody
  globalThis.fetch = async (_url, options) => {
    requestBody = JSON.parse(options.body)
    return new Response(JSON.stringify({ choices: [{ message: { content: 'Answer.' } }] }))
  }

  try {
    const invalid = await handleStudentChatRequest('POST', {
      messages: [{ role: 'assistant', content: 'Not a question.' }],
    }, { GROQ_API_KEY: 'test-groq-key' })
    assert.equal(invalid.status, 400)

    const result = await handleStudentChatRequest('POST', {
      messages: [
        ...Array.from({ length: 10 }, (_, index) => ({ role: 'user', content: `Question ${index}` })),
        { role: 'user', content: 'x'.repeat(1400) },
      ],
    }, { GROQ_API_KEY: 'test-groq-key' })
    assert.equal(result.status, 200)
    const submitted = requestBody.messages.slice(2)
    assert.equal(submitted.length, 8)
    assert.equal(submitted.at(-1).content.length, 1200)
  } finally {
    globalThis.fetch = originalFetch
  }
})

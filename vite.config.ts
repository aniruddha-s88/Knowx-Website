import { loadEnv, defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { createLocalWebsiteFormHandler } from './backend/api/local-website-form'
import { handleStudentChatRequest } from './backend/api/student-chat'

const crmEnvDirectory = fileURLToPath(new URL('../crm', import.meta.url))

function localWebsiteForm(env: Record<string, string>): Plugin {
  return {
    name: 'local-website-form',
    configureServer(server) {
      const handler = createLocalWebsiteFormHandler(env)
      server.middlewares.use((request, response, next) => {
        if (request.url?.split('?')[0] !== '/api/website-form') return next()
        void handler(request, response).catch(next)
      })
    },
  }
}

function localStudentChat(env: Record<string, string>): Plugin {
  return {
    name: 'local-student-chat',
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        if (request.url?.split('?')[0] !== '/api/student-chat') return next()
        const chunks: Buffer[] = []
        let length = 0
        try {
          for await (const chunk of request) {
            const bytes = Buffer.from(chunk)
            length += bytes.length
            if (length > 20 * 1024) {
              response.statusCode = 413
              response.setHeader('Content-Type', 'application/json')
              response.end(JSON.stringify({ error: 'The conversation is too large.' }))
              return
            }
            chunks.push(bytes)
          }
          let body: unknown
          try {
            body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')
          } catch {
            response.statusCode = 400
            response.setHeader('Content-Type', 'application/json')
            response.end(JSON.stringify({ error: 'Request body must be valid JSON.' }))
            return
          }
          const result = await handleStudentChatRequest(request.method, body, env)
          response.statusCode = result.status
          response.setHeader('Content-Type', 'application/json')
          response.end(JSON.stringify(result.body))
        } catch (error) {
          next(error)
        }
      })
    },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    localWebsiteForm(loadEnv(mode, crmEnvDirectory, '')),
    localStudentChat(loadEnv(mode, crmEnvDirectory, '')),
  ],
}))

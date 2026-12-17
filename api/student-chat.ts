import { handleStudentChatRequest } from '../backend/api/student-chat.ts'

export default async function handler(req: any, res: any) {
  const result = await handleStudentChatRequest(req.method, req.body)
  return res.status(result.status).json(result.body)
}

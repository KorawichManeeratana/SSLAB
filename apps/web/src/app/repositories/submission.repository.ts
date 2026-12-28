import 'server-only'
import { serializable } from './TeachingRepository'
import { canAttempt } from './exercise.repository'
import { prisma } from '@sslab/db'
import type { Verdict } from '@/type/grading'

export async function createSubmission(input: {
  userId: number
  exerciseId: number
  version: Date
  code: string
  verdict: Verdict
  score: number
  result: object
  execTimeMs: number
}) {
  return serializable(prisma, async (tx) => {
    if (!(await canAttempt(input.userId, input.exerciseId, tx, input.version)))
      return null
    const previous = await tx.user_exercise.aggregate({
      where: { user_id: input.userId, exercise_id: input.exerciseId },
      _max: { attempt_number: true },
    })
    return tx.user_exercise.create({
      data: {
        user_id: input.userId,
        exercise_id: input.exerciseId,
        code: input.code,
        verdict: input.verdict,
        status: input.verdict === 'ACCEPTED' ? 'complete' : 'ongoing',
        score: input.score,
        result: input.result,
        exec_time: input.execTimeMs,
        graded_at: new Date(),
        attempt_number: (previous._max.attempt_number ?? 0) + 1,
      },
      select: { id: true, attempt_number: true },
    })
  })
}

export async function getLatestCode(userId: number, exerciseId: number) {
  const last = await prisma.user_exercise.findFirst({
    where: { user_id: userId, exercise_id: exerciseId },
    orderBy: { created_at: 'desc' },
    select: { code: true },
  })
  return last?.code ?? null
}

/* เอาข้อมูลก่อนไปหน้าผลลัพธ์การตรวจ */
export function getSubmissionForView(id: number, userId: number) {
  return prisma.user_exercise.findFirst({
    // ต้องมี user_id ใน where ด้วย ไม่งั้นนักศึกษาเปลี่ยนเลขใน URL แล้วดูงานของคนอื่นได้
    where: { id, user_id: userId },
    select: {
      id: true,
      code: true,
      verdict: true,
      score: true,
      result: true,
      attempt_number: true,
      ai_feedback: true,
      exec_time: true,
      created_at: true,
      exercise: { select: { id: true, exc_name: true, exc_type: true } },
    },
  })
}

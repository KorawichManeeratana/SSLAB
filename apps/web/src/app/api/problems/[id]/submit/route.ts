import { canAttempt } from '@/app/repositories/exercise.repository'
import { sessionId } from '@/lib/current-user'
import { NextResponse } from 'next/server'
import { getExerciseForGrading } from '@/app/repositories/exercise.repository'
import { createSubmission } from '@/app/repositories/submission.repository'
import { runQuerySubmission, runHttpSubmission, toHttpProblem, toScore, toVerdict } from '@/app/services/gradingService'


export const runtime = 'nodejs'




export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const exerciseId = Number(id)
  if (!Number.isInteger(exerciseId)) {
    return NextResponse.json({ error: 'invalid id' }, { status: 400 })
  }

  const body = await req.json().catch(() => null)
  const code = body?.code
  if (typeof code !== 'string' || code.length === 0 || code.length > 50_000) {
    return NextResponse.json({ error: 'Incorrect Code' }, { status: 400 })
  }

  const userId = await sessionId(req)
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!(await canAttempt(userId, exerciseId))) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const exercise = await getExerciseForGrading(exerciseId)
  if (!exercise) {
    return NextResponse.json({ error: 'Problems Not Found' }, { status: 404 })
  }



  const startedAt = Date.now()

  const result = exercise.exc_engine === 'HTTP'
    ? await runHttpSubmission(code, toHttpProblem(exercise))
    : await runQuerySubmission(code, {
      name: exercise.exc_name,
      schema: exercise.exc_schema,
      seed: exercise.exc_seed,
      solution: exercise.exc_solution,
      orderMatters: exercise.order_matters,
    })
  const execTimeMs = Date.now() - startedAt

  const verdict = toVerdict(result)
  const score = toScore(result)

  if (verdict === 'SYSTEM_ERROR') {
    return NextResponse.json(
      { error: 'Submission System ERROR. Please Retry...' },
      { status: 503 },
    )
  }

  const saved = await createSubmission({
    version: exercise.exc_update,
    userId: userId,
    exerciseId,
    code,
    verdict,
    score,
    result,
    execTimeMs,
  })

  if (!saved) return NextResponse.json({error:'โจทย์หรือสิทธิ์เปลี่ยนระหว่างตรวจ กรุณาโหลดใหม่'}, {status:409})
  return NextResponse.json({
    submissionId: saved.id,
    attempt: saved.attempt_number,
    verdict,
    score,
  })
}
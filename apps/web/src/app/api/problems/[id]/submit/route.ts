import { NextResponse } from 'next/server'
import { getExerciseForGrading } from '@/app/repositories/exercise.repository'
import { createSubmission } from '@/app/repositories/submission.repository'
import { runQuerySubmission, runHttpSubmission, toHttpProblem, toRunOutput, toHttpRunOutput, toScore, toVerdict } from '@/app/services/gradingService'
import { getCurrentUserId } from '@/lib/current-user'
import { isPastDeadline } from '@/lib/deadline'

export const runtime = 'nodejs'



export async function POST(

  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const receivedAt = new Date()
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

  const exercise = await getExerciseForGrading(exerciseId)
  if (!exercise) {
    return NextResponse.json({ error: 'Problems Not Found' }, { status: 404 })
  }

  if (isPastDeadline(exercise.exc_deadline, receivedAt)) {
    return NextResponse.json({ error: 'The deadline has passed. Submissions are closed.' }, { status: 403 })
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
      { error: 'Submission System ERROR. Please Retry...', result },
      { status: 503 },
    )
  }
  // TODO: เปลี่ยนเป็น userId จาก session ตอนทำ login — ห้าม merge เข้า main ทั้งแบบนี้
  const userId = await getCurrentUserId()
  const saved = await createSubmission({
    userId: userId,
    exerciseId,
    code,
    verdict,
    score,
    result,
    execTimeMs,
    submittedAt: receivedAt,
  })

  return NextResponse.json({
    submissionId: saved.id,
    attempt: saved.attempt_number,
    verdict,
    score,
    result,
  })
}
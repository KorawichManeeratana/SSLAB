import { canAttempt } from '@/app/repositories/exercise.repository'
import { sessionId } from '@/lib/current-user'
import { NextResponse } from 'next/server'
import { getExerciseForGrading } from '../../../../repositories/exercise.repository'
import { runQuerySubmission, runHttpSubmission, toHttpProblem, toRunOutput, toHttpRunOutput } from '@/app/services/gradingService'

export const runtime = 'nodejs'

export async function POST(
    req: Request,
    { params }: { params: Promise<{ id: string }> },
) {

    /* เดวต้องมีการเช็ค session ด้วยแต่ไว้ก่อนตอนนี้ลอง */
    const { id } = await params
    const exerciseId = Number(id)
    const startedAt = Date.now()

    if (!Number.isInteger(exerciseId)) {
        return NextResponse.json({ error: 'invalid id' }, { status: 400 })
    }


    const body = await req.json().catch(() => null)
    const code = body?.code
    if (typeof code !== 'string' || code.length === 0 || code.length > 50_000) {
        return NextResponse.json({ error: 'code ไม่ถูกต้อง' }, { status: 400 })
    }


    const userId = await sessionId(req)
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!(await canAttempt(userId, exerciseId))) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const exercise = await getExerciseForGrading(exerciseId)
    if (!exercise) {
        return NextResponse.json({ error: 'ไม่พบโจทย์' }, { status: 404 })
    }

    if (exercise.exc_engine === 'HTTP') {
        const result = await runHttpSubmission(code, toHttpProblem(exercise))
        const output = toHttpRunOutput(result, Date.now() - startedAt)
        return NextResponse.json({ ...output, cases: [], logs: [] })
    }

    const result = await runQuerySubmission(code, {
        name: exercise.exc_name,
        schema: exercise.exc_schema,
        seed: exercise.exc_seed,
        solution: exercise.exc_solution,
        orderMatters: exercise.order_matters,
    })

    return NextResponse.json(toRunOutput(result, Date.now() - startedAt))
}
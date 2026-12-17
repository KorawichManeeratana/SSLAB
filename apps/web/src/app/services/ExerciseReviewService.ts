import 'server-only'
import type { ExerciseReviewData, ReviewCase } from '@/type/review'
import { deadlineView, formatDateTime } from '@/lib/datetime'
import {
  countSubmissions,
  getCountedSubmission,
  getExerciseForReview,
} from '../repositories/exercise.repository'
import type { Verdict } from '@/type/grading'


export type ReviewOutcome =
  | { kind: 'not_found' }                          // ไม่มีโจทย์ หรือยังไม่เปิด
  | { kind: 'not_closed'; exerciseId: number }     // ยังไม่หมดเขต → ให้ page redirect
  | { kind: 'ok'; data: ExerciseReviewData }

export async function getExerciseReview(
  exerciseId: number,
  userId: number,
  now: Date = new Date(),
): Promise<ReviewOutcome> {
  const exercise = await getExerciseForReview(exerciseId)
  if (!exercise || exercise.exc_status === 'unavailable') return { kind: 'not_found' }

  // ไม่มี deadline = ไม่มีวันปิด จึงไม่มีหน้าผลตรวจ
  const deadline = exercise.exc_deadline
  if (!deadline || now.getTime() <= deadline.getTime()) {
    return { kind: 'not_closed', exerciseId }
  }

  const [submission, totalAttempts] = await Promise.all([
    getCountedSubmission(exerciseId, userId, deadline),
    countSubmissions(exerciseId, userId, deadline),
  ])
  const course = exercise.lecture.course

  function gradedVerdict(v: Verdict | 'PENDING'): Verdict {
  if (v === 'PENDING') throw new Error('PENDING submissions should be filtered out by the repository')
  return v   // หลัง if นี้ TypeScript รู้แล้วว่า v ไม่ใช่ PENDING
}

  return {
    kind: 'ok',
    data: {
      exercise: {
        id: exercise.id,
        title: exercise.exc_name,
        description: exercise.exc_description ?? '',
        engine: exercise.exc_engine,
        type: exercise.exc_type,
        deadline: deadlineView(deadline, now),
        course: { id: course.id, name: course.course_name, code: course.slug ?? `#${course.id}` },
      },
      score: submission?.score ?? 0,
      runError: asResult(submission?.result)?.error ?? null,
      submission: submission && {
        verdict: gradedVerdict(submission.verdict),
        attempt: submission.attempt_number,
        totalAttempts,
        submittedAt: formatDateTime(submission.created_at),
        execTimeMs: submission.exec_time,
        code: submission.code ?? '',
      },
      cases: toCaseResults(exercise, submission?.result ?? null, !!submission),
      solution: exercise.exc_solution,
    },
  }
}

// TODO(2B): แปลง result JSON ของระบบตรวจเป็นรายการกรณีทดสอบ — รอดูรูปแบบจริงก่อน
type RawCase = {
  name?: string
  pass?: boolean
  reason?: string
  error?: string
  // QUERY
  actual?: unknown
  actualRows?: number
  expectedRows?: number
  // HTTP
  status?: number
  body?: unknown
  expectedStatus?: number
  request?: { method?: string; path?: string }
}

type RawResult = { ok?: boolean; error?: string; cases?: RawCase[] }

function asResult(value: unknown): RawResult | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as RawResult) : null
}

type ReviewExercise = NonNullable<Awaited<ReturnType<typeof getExerciseForReview>>>

function toCaseResults(exercise: ReviewExercise, raw: unknown, submitted: boolean): ReviewCase[] {
  const rawCases = asResult(raw)?.cases ?? []

  if (exercise.exc_engine === 'HTTP') {
    // ใช้ Testcase เป็นหลัก: กรณีที่ไม่ได้รัน (ไม่ได้ส่ง / หยุดกลางทาง) ยังแสดงอยู่
    return exercise.testcases.map((tc, i): ReviewCase => {
      const rc = rawCases.find((c) => c.name === tc.case_name) ?? rawCases[i]
      const base = {
        name: tc.case_name,
        request: `${tc.method} ${tc.path}`,
        expected: { status: tc.expected_status, body: tc.expected_body ?? undefined },
      }
      if (!rc) return { ...base, status: 'not_run' }
      return {
        ...base,
        status: rc.pass ? 'pass' : 'fail',
        reason: rc.reason,
        error: rc.error,
        actual: rc.status !== undefined ? { status: rc.status, body: rc.body } : undefined,
      }
    })
  }

  // QUERY: มีกรณีเดียวเสมอ (เทียบผลกับเฉลย)
  const name = 'Result matches the expected rows'
  const rc = rawCases[0]
  if (!rc) return [{ name, status: submitted ? 'fail' : 'not_run' }]
  return [
    {
      name,
      status: rc.pass ? 'pass' : 'fail',
      reason: rc.reason,
      error: rc.error,
      actual: rc.actual,
    },
  ]
}
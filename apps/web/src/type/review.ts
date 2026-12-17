import type { Verdict } from '@/type/grading'
import type { DeadlineView } from './exercise'
export type ReviewCaseStatus = 'pass' | 'fail' | 'not_run'

export interface ReviewCase {
  name: string
  request?: string        // HTTP: "GET /api/books?maxPrice=500"
  status: ReviewCaseStatus
  reason?: string
  error?: string
  expected?: unknown
  actual?: unknown
}

export interface ExerciseReviewData {
  exercise: {
    id: number
    title: string
    description: string
    engine: 'QUERY' | 'HTTP'
    type: 'practice' | 'exam'
    deadline: DeadlineView
    course: { id: number; name: string; code: string }
  }
  score: number                      // ไม่ได้ส่ง = 0
  runError: string | null
  submission: null | {
    verdict: Verdict
    attempt: number                  // ครั้งที่ถูกนับ
    totalAttempts: number
    submittedAt: string              // "2026-06-10 21:42"
    execTimeMs: number | null
    code: string
  }
  cases: ReviewCase[]
  solution: string                   // ว่างได้ (ดูหมายเหตุ HTTP ด้านล่าง)
}
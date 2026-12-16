import type { Verdict } from '@/type/grading'
import type { Difficulty, Engine, ExerciseState } from '@/type/exercise'

export const ENGINE_LABEL: Record<Engine, string> = {
  QUERY: 'SQL Query',
  HTTP: 'HTTP API',
}

export const DIFFICULTY: Record<Difficulty, { label: string; level: 1 | 2 | 3 }> = {
  novice: { label: 'Novice', level: 1 },
  adept: { label: 'Adept', level: 2 },
  expert: { label: 'Expert', level: 3 },
}

export const VERDICT: Record<Verdict, { label: string; badge: string }> = {
  ACCEPTED: { label: 'Accepted', badge: 'status-pass' },
  WRONG_ANSWER: { label: 'Wrong answer', badge: 'status-fail' },
  RUNTIME_ERROR: { label: 'Runtime error', badge: 'status-fail' },
  TLE: { label: 'Time limit', badge: 'status-fail' },
  MLE: { label: 'Memory limit', badge: 'status-fail' },
  SYSTEM_ERROR: { label: 'System error', badge: 'status-fail' },
}

export const isOpen = (s: ExerciseState) => s === 'open_not_started' || s === 'open_submitted'
export const isClosed = (s: ExerciseState) => s === 'closed_submitted' || s === 'closed_not_submitted'

/** เปลี่ยน path ที่นี่ที่เดียวถ้า route จริงต่างจากนี้ */
export const routes = {
  exercise: (id: number) => `/problems/${id}`,
  review: (id: number) => `/problems/${id}/review`,
  lecture: (lectureId: number) => `/lectures/${lectureId}`,
}

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

/** รวม className แบบไม่ต้องลงไลบรารีเพิ่ม */
export const cx = (...parts: Array<string | false | null | undefined>) =>
  parts.filter(Boolean).join(' ')

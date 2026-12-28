import 'server-only'
import type { Verdict } from '@/type/grading'
import type {
  CourseInfo,
  ExerciseCardData,
  ExerciseHubData,
  ExerciseState,
  HubStats,
  WeekGroup,
} from '@/type/exercise'
import { getCountedSubmissions, getCourseExercises } from '../repositories/exercise.repository'
import { getCourseHeader } from '../repositories/CourseRepository'

const TIME_ZONE = 'Asia/Bangkok'
const DAY_MS = 24 * 60 * 60 * 1000

/* ------------------------------------------------------------------ */
/* Input shapes (ตรงกับ select ใน repository)                          */
/* ------------------------------------------------------------------ */

export interface ExerciseRow {
  id: number
  exc_name: string
  exc_description: string | null
  exc_difficulty: 'novice' | 'adept' | 'expert'
  exc_engine: 'QUERY' | 'HTTP'
  exc_type: 'practice' | 'exam'
  exc_status: 'available' | 'unavailable'
  exc_deadline: Date | null
  lecture: { id: number; lecture_name: string; lecture_week: string }
  _count: { testcases: number }
}

export interface SubmissionRow {
  exercise_id: number
  score: number
  verdict: Verdict
  exec_time: number | null
  created_at: Date
  attempts: bigint | number
}

export interface CourseRow {
  id: number
  course_name: string
  slug: string | null
  user: { first_name: string; last_name: string }
}

/* ------------------------------------------------------------------ */
/* Entry point ที่ page.tsx เรียก                                        */
/* ------------------------------------------------------------------ */

/** คืน null ถ้าไม่พบคอร์ส (ให้ page เรียก notFound()) */
export async function getExerciseHub(courseId: number, userId: number): Promise<ExerciseHubData | null> {
  const [course, exercises, submissions] = await Promise.all([
    getCourseHeader(courseId, userId),
    getCourseExercises(courseId),
    getCountedSubmissions(userId, courseId),
  ])
  if (!course) return null
  return buildExerciseHub(course, exercises, submissions, new Date())
}

/* ------------------------------------------------------------------ */
/* Pure function: ไม่เรียกฐานข้อมูล ทดสอบได้ด้วยการส่ง now เข้าไปเอง     */
/* ------------------------------------------------------------------ */

export function buildExerciseHub(
  course: CourseRow,
  exercises: ExerciseRow[],
  submissions: SubmissionRow[],
  now: Date,
): ExerciseHubData {
  const byExercise = new Map(submissions.map((s) => [s.exercise_id, s]))

  // เรียงตามสัปดาห์ (เป็นตัวเลข) แล้วตาม id — lecture_week เก็บเป็น String
  const sorted = [...exercises].sort(
    (a, b) => weekNumber(a.lecture.lecture_week) - weekNumber(b.lecture.lecture_week) || a.id - b.id,
  )

  const cards = sorted.map((ex, i) => toCard(ex, byExercise.get(ex.id), i, now))

  return {
    course: toCourseInfo(course),
    stats: computeStats(cards),
    weeks: groupByLecture(sorted, cards),
  }
}

/* ------------------------------------------------------------------ */
/* Card                                                                */
/* ------------------------------------------------------------------ */

function toCard(ex: ExerciseRow, sub: SubmissionRow | undefined, index: number, now: Date): ExerciseCardData {
  const state = exerciseState(ex, sub, now)
  const locked = state === 'locked'

  return {
    id: ex.id,
    code: `LAB_${String(index + 1).padStart(2, '0')}`, // ยังไม่มีคอลัมน์รหัสโจทย์ ใช้ลำดับในคอร์สแทน
    title: ex.exc_name,
    description: ex.exc_description ?? '',
    type: ex.exc_type,
    engine: ex.exc_engine,
    difficulty: ex.exc_difficulty,
    testCaseCount: ex._count.testcases,
    state,
    deadline: locked || !ex.exc_deadline ? null : deadlineView(ex.exc_deadline, now),
    result:
      locked || !sub
        ? null
        : {
            score: sub.score,
            verdict: sub.verdict,
            attempts: Number(sub.attempts), // COUNT(*) เป็น bigint
            execTimeMs: sub.exec_time ?? 0,
            submittedOn: formatDate(sub.created_at),
          },
  }
}

/** deadline = null ถือว่ายังไม่หมดเขตเสมอ; now == deadline ยังส่งได้ */
export function exerciseState(ex: ExerciseRow, sub: SubmissionRow | undefined, now: Date): ExerciseState {
  if (ex.exc_status === 'unavailable') return 'locked'
  const closed = ex.exc_deadline !== null && now.getTime() > ex.exc_deadline.getTime()
  if (closed) return sub ? 'closed_submitted' : 'closed_not_submitted'
  return sub ? 'open_submitted' : 'open_not_started'
}

/* ------------------------------------------------------------------ */
/* Stats                                                               */
/* ------------------------------------------------------------------ */

function computeStats(cards: ExerciseCardData[]): HubStats {
  const published = cards.filter((c) => c.state !== 'locked')

  // คะแนนที่นำมาเฉลี่ย: โจทย์ที่หมดเขตแล้ว (ไม่ได้ส่ง = 0) + โจทย์ที่ยังเปิดแต่ส่งแล้ว
  const scores = published.flatMap((c) => {
    if (c.state === 'closed_not_submitted') return [0]
    if (c.state === 'closed_submitted' || c.state === 'open_submitted') return [c.result!.score]
    return []
  })

  return {
    completed: published.filter((c) => c.result?.verdict === 'ACCEPTED').length,
    published: published.length,
    open: published.filter((c) => c.state === 'open_not_started' || c.state === 'open_submitted').length,
    averageScore: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null,
    submissions: published.reduce((n, c) => n + (c.result?.attempts ?? 0), 0),
  }
}

/* ------------------------------------------------------------------ */
/* Week groups                                                         */
/* ------------------------------------------------------------------ */

function groupByLecture(sorted: ExerciseRow[], cards: ExerciseCardData[]): WeekGroup[] {
  const groups: WeekGroup[] = []
  sorted.forEach((ex, i) => {
    let group = groups.find((g) => g.lectureId === ex.lecture.id)
    if (!group) {
      group = {
        week: weekNumber(ex.lecture.lecture_week),
        title: ex.lecture.lecture_name,
        lectureId: ex.lecture.id,
        isCurrent: false,
        exercises: [],
      }
      groups.push(group)
    }
    group.exercises.push(cards[i])
  })

  // "This week" = บทที่มีโจทย์ยังเปิดอยู่และใกล้หมดเขตที่สุด
  const nextDue = cards
    .filter((c) => (c.state === 'open_not_started' || c.state === 'open_submitted') && c.deadline)
    .sort((a, b) => a.deadline!.iso.localeCompare(b.deadline!.iso))[0]
  if (nextDue) {
    const current = groups.find((g) => g.exercises.includes(nextDue))
    if (current) current.isCurrent = true
  }

  return groups
}

/** "3" -> 3, "Week 10" -> 10; อ่านไม่ได้ให้ไปท้ายสุด */
function weekNumber(raw: string): number {
  const n = Number.parseInt(raw.replace(/\D+/g, ' ').trim(), 10)
  return Number.isNaN(n) ? Number.MAX_SAFE_INTEGER : n
}

/* ------------------------------------------------------------------ */
/* Course header                                                       */
/* ------------------------------------------------------------------ */

function toCourseInfo(course: CourseRow): CourseInfo {
  return {
    code: course.slug ?? `#${course.id}`,
    name: course.course_name,
    term: '', // TODO: ยังไม่มีคอลัมน์ภาคเรียนใน Courses
    instructor: `${course.user.first_name} ${course.user.last_name}`,
  }
}

/* ------------------------------------------------------------------ */
/* Date formatting — ระบุ Asia/Bangkok เสมอ เพราะเซิร์ฟเวอร์อาจเป็น UTC   */
/* ------------------------------------------------------------------ */

// sv-SE ให้รูปแบบ YYYY-MM-DD HH:mm
const dateTimeFmt = new Intl.DateTimeFormat('sv-SE', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})
const dateFmt = new Intl.DateTimeFormat('sv-SE', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})
const relativeFmt = new Intl.RelativeTimeFormat('en', { numeric: 'always' })

const formatDate = (d: Date) => dateFmt.format(d)

function deadlineView(deadline: Date, now: Date) {
  const left = deadline.getTime() - now.getTime()
  const view = { iso: deadline.toISOString(), label: dateTimeFmt.format(deadline) }
  if (left < 0) return view // หมดเขตแล้ว: แสดงแค่ "Closed <label>"
  return { ...view, relative: relativeLabel(left), dueSoon: left < DAY_MS }
}

function relativeLabel(ms: number): string {
  const minutes = Math.floor(ms / 60_000)
  if (minutes < 60) return relativeFmt.format(Math.max(minutes, 1), 'minute')
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return relativeFmt.format(hours, 'hour')
  return relativeFmt.format(Math.floor(hours / 24), 'day')
}
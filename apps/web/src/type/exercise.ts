import type { Verdict } from '@/type/grading'

/** สถานะของโจทย์ 1 ข้อ สำหรับผู้เรียน 1 คน (คำนวณที่เซิร์ฟเวอร์) */
export type ExerciseState =
  | 'locked' //               อาจารย์ยังไม่เปิดโจทย์
  | 'open_not_started' //     ยังไม่หมดเขต · ยังไม่ส่ง
  | 'open_submitted' //       ยังไม่หมดเขต · ส่งแล้ว
  | 'closed_submitted' //     หมดเขตแล้ว · ส่งแล้ว
  | 'closed_not_submitted' // หมดเขตแล้ว · ไม่ได้ส่ง (คิดเป็น 0 คะแนน)

export type Engine = 'QUERY' | 'HTTP'
export type ExerciseType = 'practice' | 'exam'
export type Difficulty = 'novice' | 'adept' | 'expert'

export type HubFilter = 'all' | 'open' | 'closed'

/** ข้อความเวลาที่จัดรูปแบบแล้ว (Asia/Bangkok) — คำนวณที่เซิร์ฟเวอร์ ไม่คำนวณในไคลเอนต์ */
export interface DeadlineView {
  iso: string // ใส่ใน <time dateTime>
  label: string // "2026-06-10 23:59"
  relative?: string // "in 18 hours" (เฉพาะโจทย์ที่ยังไม่หมดเขต)
  dueSoon?: boolean // เหลือน้อยกว่า 24 ชั่วโมง
}

/** ผลการส่งที่ถูกนับเป็นคะแนน: คะแนนสูงสุด ถ้าเท่ากันใช้ครั้งล่าสุด */
export interface CountedResult {
  score: number
  verdict: Verdict
  attempts: number
  execTimeMs: number
  submittedOn: string // "2026-06-09"
}

export interface ExerciseCardData {
  id: number
  code: string // "LAB_01"
  title: string
  description: string
  type: ExerciseType
  engine: Engine
  difficulty: Difficulty
  testCaseCount: number
  state: ExerciseState
  deadline: DeadlineView | null // null เมื่อ state = locked
  result: CountedResult | null // null เมื่อยังไม่ส่ง / ไม่ได้ส่ง
}

export interface WeekGroup {
  week: number
  title: string
  lectureId: number
  isCurrent: boolean
  exercises: ExerciseCardData[]
}

export interface HubStats {
  completed: number // จำนวนข้อที่ ACCEPTED
  published: number // จำนวนข้อที่เปิดแล้ว (ไม่นับ locked)
  open: number // จำนวนข้อที่ยังส่งได้
  averageScore: number | null // null = ยังไม่มีคะแนนให้เฉลี่ย
  submissions: number // จำนวนครั้งที่ตรวจแล้วทั้งหมด
}

export interface CourseInfo {
  code: string
  name: string
  term: string
  instructor: string
}

export interface ExerciseHubData {
  course: CourseInfo
  stats: HubStats
  weeks: WeekGroup[]
}

export type CountedRow = {
  exercise_id: number
  score: number
  verdict: Verdict
  exec_time: number | null
  created_at: Date
  attempts: bigint        // COUNT(*) ใน PostgreSQL คืนค่าเป็น bigint
}



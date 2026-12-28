import 'server-only'
import { prisma } from '@sslab/db'
import { CountedRow } from '@/type/exercise'
import { Verdict } from '@sslab/db'


export function getExerciseById(id: number) {
  return prisma.exercises.findUnique({
    where: { id },
    // เลือกเฉพาะ field ที่หน้าเว็บต้องใช้
    // ห้ามส่ง exc_solution ไปหน้าเว็บ ไม่งั้นนักศึกษาเปิด DevTools ก็เห็นเฉลย
    select: {
      id: true,
      exc_name: true,
      exc_difficulty: true,
      exc_description: true,
      exc_schema: true,
      exc_anwser_field: true,
      exc_engine: true,

    },
  })
}

// Only the server-side database explorer needs the seed.
export function getExplorerInput(id: number) {
  return prisma.exercises.findUnique({
    where: { id },
    select: { exc_schema: true, exc_seed: true },
  })
}

export function getExerciseForGrading(id: number) {
  return prisma.exercises.findUnique({
    where: { id },
    select: {
      exc_name: true,
      exc_engine: true,
      exc_schema: true,
      exc_update: true,
      exc_seed: true,
      exc_solution: true,
      order_matters: true,
      // โจทย์ QUERY จะได้ [] เพราะไม่มี testcase
      testcases: {
        orderBy: { sort_order: 'asc' },
        select: {
          case_name: true,
          method: true,
          path: true,
          body: true,
          expected_status: true,
          expected_body: true,
          order_matters: true,
        },
      },
    },
  })
}

export function getCourseExercises(courseId: number) {
  return prisma.exercises.findMany({
    where: { lecture: { course_id: courseId, published: true } },
    orderBy: { id: 'asc' },                 // เรียงสัปดาห์เป็นตัวเลขใน service
    select: {
      id: true,
      exc_name: true,
      exc_description: true,
      exc_difficulty: true,
      exc_engine: true,
      exc_type: true,
      exc_status: true,                     // available / unavailable → locked
      exc_deadline: true,
      lecture: { select: { id: true, lecture_name: true, lecture_week: true } },
      _count: { select: { testcases: true } },
    },
  })
}

export function getCountedSubmissions(userId: number, courseId: number) {
  return prisma.$queryRaw<CountedRow[]>`
    SELECT DISTINCT ON (ue.exercise_id)
           ue.exercise_id, ue.score, ue.verdict, ue.exec_time, ue.created_at,
           COUNT(*) OVER (PARTITION BY ue.exercise_id) AS attempts
    FROM user_exercise ue
    JOIN "Exercises" e ON e.id = ue.exercise_id
    JOIN "Lectures"  l ON l.id = e.lecture_id
    WHERE ue.user_id = ${userId}
      AND l.course_id = ${courseId}
      AND ue.verdict NOT IN ('PENDING', 'SYSTEM_ERROR')
      AND (e.exc_deadline IS NULL OR ue.created_at <= e.exc_deadline)
    ORDER BY ue.exercise_id, ue.score DESC, ue.created_at DESC`
}

export function getExerciseForAI(id: number) {
  return prisma.exercises.findUnique({
    where: { id },
    select: {
      id: true,
      exc_name: true,
      exc_description: true,
      exc_schema: true,
      exc_anwser_field: true,
      exc_engine: true,
      exc_type: true,
      exc_status: true,
      order_matters: true,
    }
  })
}

export function getExerciseForReview(exerciseId: number) {
  return prisma.exercises.findUnique({
    where: { id: exerciseId },
    select: {
      id: true,
      exc_name: true,
      exc_description: true,
      exc_engine: true,
      exc_type: true,
      exc_status: true,
      exc_deadline: true,
      exc_solution: true, // ⚠️ service ต้องเช็กว่าหมดเขตแล้วก่อนส่งค่านี้ออกไป
      lecture: {
        select: {
          id: true,
          course: { select: { id: true, course_name: true, slug: true } },
        },
      },
      testcases: {
        orderBy: { sort_order: 'asc' },
        select: {
          id: true,
          case_name: true,
          method: true,
          path: true,
          expected_status: true,
          expected_body: true,
        },
      },
    },
  })
}


function countedWhere(exerciseId: number, userId: number, deadline: Date | null) {
  return {
    exercise_id: exerciseId,
    user_id: userId,
    verdict: { notIn: [Verdict.PENDING, Verdict.SYSTEM_ERROR] },
    ...(deadline ? { created_at: { lte: deadline } } : {}),
  }
}


export function getCountedSubmission(exerciseId: number, userId: number, deadline: Date | null) {
  return prisma.user_exercise.findFirst({
    where: countedWhere(exerciseId, userId, deadline),
    orderBy: [{ score: 'desc' }, { created_at: 'desc' }], // คะแนนสูงสุด ถ้าเท่ากันเอาล่าสุด
    select: {
      id: true,
      score: true,
      verdict: true,
      code: true,
      result: true,
      attempt_number: true,
      exec_time: true,
      created_at: true,
    },
  })
}

export function countSubmissions(exerciseId: number, userId: number, deadline: Date | null) {
  return prisma.user_exercise.count({ where: countedWhere(exerciseId, userId, deadline) })
}



export type ExerciseView = NonNullable<Awaited<ReturnType<typeof getExerciseById>>>
export async function canAttempt(
  userId: number, id: number,
  db: import('@sslab/db').Prisma.TransactionClient = prisma,
  exc_update?: Date,
) {
  if (!Number.isSafeInteger(id) || id <= 0 || id > 2147483647) return false
  return !!await db.exercises.findFirst({
    where: {
      id, exc_update, exc_status: 'available',
      lecture: { published: true, course: {
        archived_at: null, course_status: 'available',
        enrolls: { some: { user_id: userId, enroll_status: 'active',
          user: { user_status: 'available', role: 'student' } } },
      } },
    },
    select: { id: true },
  })
}

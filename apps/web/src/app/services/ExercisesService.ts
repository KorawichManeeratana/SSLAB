import 'server-only'
import { DatabaseSync } from 'node:sqlite'
import { getCourseExercises, getCountedSubmissions } from '../repositories/exercise.repository'
import { buildExerciseHub } from './ExerciseHubService'
import { getCourseHeader } from '../repositories/CourseRepository'



export async function getExerciseHub(courseId: number, userId: number) {
  const [course, exercises, submissions] = await Promise.all([
    getCourseHeader(courseId, userId),
    getCourseExercises(courseId),
    getCountedSubmissions(userId, courseId),
  ])
  if (!course) return null            // ไม่มีก็ไม่มีปัญหา แต่ขัดใจที่มันบอกผิดเพราะอาจเป็น null แล้วขีดแดงใส่
  return buildExerciseHub(course, exercises, submissions, new Date())
}
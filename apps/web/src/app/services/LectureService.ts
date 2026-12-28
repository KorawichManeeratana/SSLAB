import type { TeachingRepository } from '../repositories/TeachingRepository'
import type { LectureInput } from '../schemas/lecture.schema'
import { access, lessonAccess, ensure } from './CourseAccessService'

export class LectureService {
    constructor(private readonly repository: TeachingRepository) { }
    getLectures(userId: number, courseId: number) {
        return this.repository.run(async (r) => {
            await access(r, userId, courseId, 'read')
            const rows = await r.lectures.list(courseId)
            return rows.sort((a, b) =>
                a.lecture_week.localeCompare(b.lecture_week, 'en', { numeric: true }),
            )
        })
    }
    getLectureById(userId: number, courseId: number, lectureId: number) {
        return this.repository.run((r) =>
            lessonAccess(r, userId, courseId, lectureId, false),
        )
    }
    createLecture(userId: number, courseId: number, input: LectureInput) {
        return this.repository.run(async (r) => {
            await access(r, userId, courseId, 'content')
            const lecture = await r.lectures.create(courseId, input)
            await r.audit(userId, courseId, 'lecture.create', 'Lectures', lecture.id)
            return lecture
        })
    }
    updateLecture(
        userId: number,
        courseId: number,
        lectureId: number,
        input: LectureInput,
    ) {
        return this.repository.run(async (r) => {
            await lessonAccess(r, userId, courseId, lectureId, true)
            const result = await r.lectures.update(courseId, lectureId, input)
            await r.audit(userId, courseId, 'lecture.update', 'Lectures', lectureId)
            return result
        })
    }
    deleteLecture(userId: number, courseId: number, lectureId: number) {
        return this.repository.run(async (r) => {
            const lecture = await lessonAccess(r, userId, courseId, lectureId, true)
            ensure(
                !lecture._count.exercises && !lecture._count.files,
                409,
                'ยังมีโจทย์หรือไฟล์ในบทเรียน',
            )
            const result = await r.lectures.remove(courseId, lectureId)
            await r.audit(userId, courseId, 'lecture.delete', 'Lectures', lectureId)
            return result
        })
    }
}

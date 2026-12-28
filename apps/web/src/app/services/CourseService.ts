import type { TeachingRepository } from '../repositories/TeachingRepository'
import type { NewCourse, EditCourse } from '../schemas/course.schema'
import { actor, access, ensure } from './CourseAccessService'

export class CourseService {
    constructor(private readonly repository: TeachingRepository) { }
    getCourses(userId: number, page = 1, archived = false) {
        return this.repository.run(async (r) => {
            const user = await actor(r, userId)

            const rows = await r.courses.list(
                userId,
                user.role === 'admin',
                archived,
                page
            )

            return rows.map(({ courseMember, ...course }) => ({
                ...course,

                permissions: {
                    canManageStudents:
                        user.role === 'admin' ||
                        courseMember[0]?.course_role === 'Teacher',

                    canEditCourse:
                        !course.archived_at &&
                        (
                            user.role === 'admin' ||
                            (
                                course.creator_id === userId &&
                                courseMember[0]?.course_role === 'Teacher'
                            )
                        )
                }
            }))
        })
    }
    getCourseById(userId: number, courseId: number) {
        return this.repository.run((r) => access(r, userId, courseId, 'read'))
    }
    createCourse(userId: number, input: NewCourse) {
        const lectures =
            input.lectures ??
            Array.from({ length: 16 }, (_, index) => ({
                lecture_week: String(index + 1),
                lecture_name: 'Week ' + (index + 1),
                published: false,
            }))
        ensure(
            lectures.length === 16 && lectures.every(l => Number(l.lecture_week) <= 16) && new Set(lectures.map((l) => l.lecture_week)).size === 16,
            409,
            'ต้องมีสัปดาห์ที่ 1 ถึง 16 ครบและไม่ซ้ำ',
        )
        return this.repository.run(async (r) => {
            const user = await actor(r, userId)
            ensure(
                user.role === 'teacher' || user.role === 'admin',
                403,
                'ไม่มีสิทธิ์สร้างคอร์ส',
            )
            const duplicate = await r.courses.findDuplicate(
                userId,
                input.course_name,
                input.academic_year ?? null,
                input.semester ?? null,
            )
            ensure(!duplicate, 409, 'มีชื่อคอร์สนี้ในเทอมเดียวกันแล้ว')
            const course = await r.courses.createCourse(userId, input, lectures)
            await r.audit(userId, course.id, 'course.create', 'Courses', course.id)
            return course
        })
    }
    updateCourse(userId: number, courseId: number, input: EditCourse) {
        return this.repository.run(async (r) => {
            const course = await access(r, userId, courseId, 'course')
            const duplicate = await r.courses.findDuplicate(
                course.creator_id,
                input.course_name,
                course.academic_year,
                course.semester,
                courseId,
            )
            ensure(!duplicate, 409, 'มีชื่อคอร์สนี้ในเทอมเดียวกันแล้ว')
            const result = await r.courses.update(courseId, input)
            await r.audit(
                userId,
                courseId,
                'course.update.' + input.course_status,
                'Courses',
                courseId,
            )
            return result
        })
    }
    // DELETE เก็บคอร์สเปล่าเข้าประวัติ ส่วน POST archive ใช้เมื่อจบเทอม
    deleteCourse(userId: number, courseId: number) {
        return this.retire(userId, courseId, true)
    }
    archiveCourse(userId: number, courseId: number) {
        return this.retire(userId, courseId, false)
    }
    private retire(userId: number, courseId: number, emptyOnly: boolean) {
        return this.repository.run(async (r) => {
            const course = await access(r, userId, courseId, 'course')
            ensure(course.course_status === 'unavailable', 409, 'ปิดคอร์สก่อน')
            if (emptyOnly)
                ensure(
                    !(await r.courses.hasEnrollment(courseId)),
                    409,
                    'มีประวัติการลงทะเบียน ให้ใช้ archive',
                )
            ensure(
                !(await r.courses.hasAttempt(courseId, !emptyOnly)),
                409,
                emptyOnly ? 'มีประวัติการส่งงาน' : 'มีงานรอตรวจ',
            )
            const result = await r.courses.archive(courseId)
            await r.audit(
                userId,
                courseId,
                emptyOnly ? 'course.remove' : 'course.archive',
                'Courses',
                courseId,
            )
            return result
        })
    }
}

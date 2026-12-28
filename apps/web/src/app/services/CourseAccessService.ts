import type { Repositories } from '../repositories/TeachingRepository'
export class TeachingError extends Error {
    constructor(
        public readonly status: number,
        message: string,
    ) {
        super(message)
    }
}
export function ensure(
    value: unknown,
    status: number,
    message: string,
): asserts value {
    if (!value) throw new TeachingError(status, message)
}
export async function actor(r: Repositories, userId: number) {
    const user = await r.courses.findActor(userId)
    ensure(user, 403, 'บัญชีถูกระงับหรือไม่มีสิทธิ์')
    return user
}
export async function access(
    r: Repositories,
    userId: number,
    courseId: number,
    mode: 'read' | 'course' | 'content',
) {
    const user = await actor(r, userId)
    const row = await r.courses.findById(courseId, userId)
    ensure(row, 404, 'ไม่พบคอร์ส')
    const { courseMember, ...course } = row
    const role = courseMember[0]?.course_role
    const owner = course.creator_id === userId && role === 'Teacher'
    const manager = user.role === 'admin' || owner
    ensure(manager || role === 'Teacher' || role === 'TA', 403, 'ไม่มีสิทธิ์ในคอร์สนี้')
    if (course.archived_at) {
        ensure(manager, 403, 'ไม่มีสิทธิ์ดูประวัติคอร์สนี้')
        ensure(mode === 'read', 409, 'คอร์สที่เก็บเข้าประวัติแล้วอ่านได้อย่างเดียว')
    }
    if (mode === 'course') ensure(manager, 403, 'เฉพาะเจ้าของคอร์สหรือ Admin')
    return {
        ...course,
        permissions: {
            canManageStudents:
                user.role === 'admin' ||
                role === 'Teacher',

            canEditCourse: manager && !course.archived_at,
            canArchiveCourse: manager && !course.archived_at && course.course_status === 'unavailable',
            canDeleteCourse: manager && !course.archived_at && course.course_status === 'unavailable',
            canManageLecture: !course.archived_at
        }
    }
}
export async function lessonAccess(
    r: Repositories,
    userId: number,
    courseId: number,
    lectureId: number,
    write: boolean,
) {
    await access(r, userId, courseId, write ? 'content' : 'read')
    const lecture = await r.lectures.findById(courseId, lectureId)
    ensure(lecture, 404, 'ไม่พบบทเรียนในคอร์สนี้')
    return lecture
}

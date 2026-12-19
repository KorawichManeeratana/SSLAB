import type { Course } from '@/type/course'
import type { Viewer } from '@/type/user'

export function manager(
    user: Viewer,
    course: Course
): boolean {

    if (course.archived_at) {
        return false
    }

    if (course.permissions) {
        return course.permissions.canEditCourse
    }

    return (
        user.role === 'admin' ||
        user.id === course.creator_id
    )
}
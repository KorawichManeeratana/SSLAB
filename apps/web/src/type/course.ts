export type CourseStatus = 'available' | 'unavailable'

export type CoursePermissions = {
    canEditCourse: boolean
    canManageStudents?: boolean
    canDeleteCourse?: boolean
    canArchiveCourse?: boolean
    canManageLecture?: boolean
}

export type Course = {
    id: number
    course_name: string
    course_status: CourseStatus
    creator_id: number
    academic_year: number | null
    semester: string | null
    created_at: string
    archived_at: string | null

    _count: {
        lectures: number
        enrolls: number
    }

    permissions?: CoursePermissions
}
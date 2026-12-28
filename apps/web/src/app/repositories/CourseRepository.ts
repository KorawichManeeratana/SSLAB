import { prisma } from '@sslab/db'
import type { Prisma } from '@sslab/db'
import type { NewCourse, EditCourse } from '../schemas/course.schema'
import type { LectureInput } from '../schemas/lecture.schema'

const overview = {
    id: true,
    course_name: true,
    course_status: true,
    creator_id: true,
    created_at: true,
    academic_year: true,
    semester: true,
    archived_at: true,
    _count: {
        select: { lectures: true, enrolls: { where: { enroll_status: 'active' } } },
    },
} as const

export class CourseRepository {
    constructor(private readonly db: Prisma.TransactionClient) { }
    findActor(userId: number) {
        return this.db.users.findFirst({
            where: { id: userId, user_status: 'available' },
            select: { id: true, role: true },
        })
    }
    list(userId: number, admin: boolean, archived: boolean, page: number) {
        return this.db.courses.findMany({
            where: {
                archived_at: archived ? { not: null } : null,
                ...(!admin
                    ? {
                        courseMember: { some: { user_id: userId, status: 'accepted' } },
                        ...(archived ? { creator_id: userId } : {}),
                    }
                    : {}),
            },
            select: {
                ...overview,
                courseMember: {
                    where: { user_id: userId, status: 'accepted' },
                    select: { course_role: true },
                },
            },
            orderBy: { id: 'desc' },
            take: 50,
            skip: (page - 1) * 50,
        })
    }
    findById(id: number, userId: number) {
        return this.db.courses.findUnique({
            where: { id },
            select: {
                ...overview,
                courseMember: {
                    where: { user_id: userId, status: 'accepted' },
                    select: { course_role: true },
                },
            },
        })
    }
    findDuplicate(
        creator_id: number,
        course_name: string,
        academic_year: number | null,
        semester: string | null,
        except?: number,
    ) {
        return this.db.courses.findFirst({
            where: {
                creator_id,
                course_name: { equals: course_name, mode: 'insensitive' },
                academic_year,
                semester,
                archived_at: null,
                ...(except ? { id: { not: except } } : {}),
            },
            select: { id: true },
        })
    }
    createCourse(creator_id: number, input: NewCourse, lectures: LectureInput[]) {
        return this.db.courses.create({
            data: {
                course_name: input.course_name,
                course_status: input.course_status,
                creator_id,
                academic_year: input.academic_year ?? null,
                semester: input.semester ?? null,
                courseMember: {
                    create: {
                        user_id: creator_id,
                        course_role: 'Teacher',
                        status: 'accepted',
                    },
                },
                ...(lectures.length
                    ? { lectures: { createMany: { data: lectures } } }
                    : {}),
            },
            select: overview,
        })
    }
    update(id: number, data: EditCourse) {
        return this.db.courses.update({
            where: { id, archived_at: null },
            data,
            select: overview,
        })
    }
    hasEnrollment(course_id: number) {
        return this.db.enrolls.findFirst({
            where: { course_id },
            select: { id: true },
        })
    }
    hasAttempt(course_id: number, pendingOnly: boolean) {
        return this.db.user_exercise.findFirst({
            where: {
                exercise: { lecture: { course_id } },
                ...(pendingOnly ? { verdict: 'PENDING' as const } : {}),
            },
            select: { id: true },
        })
    }
    archive(id: number) {
        return this.db.courses.update({
            where: { id, archived_at: null, course_status: 'unavailable' },
            data: { archived_at: new Date() },
            select: overview,
        })
    }
}

export function getCourseHeader(id: number, user_id: number) {
    return prisma.courses.findFirst({
        where: { id, archived_at: null, course_status: 'available',
            enrolls: { some: { user_id, enroll_status: 'active', user: { user_status: 'available', role: 'student' } } } },
        select: { id: true, slug: true, course_name: true,
            user: { select: { first_name: true, last_name: true } } },
    })
}

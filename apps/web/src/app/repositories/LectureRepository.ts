import type { Prisma } from '@sslab/db'
import type { LectureInput } from '../schemas/lecture.schema'
const fields = {
    id: true,
    course_id: true,
    lecture_name: true,
    lecture_week: true,
    published: true,
    update: true,
    _count: { select: { files: true, exercises: true } },
} as const
export class LectureRepository {
    constructor(private readonly db: Prisma.TransactionClient) { }
    list(course_id: number) {
        return this.db.lectures.findMany({
            where: { course_id },
            select: fields,
            orderBy: { id: 'asc' },
        })
    }
    findById(course_id: number, id: number) {
        return this.db.lectures.findUnique({
            where: { id, course_id },
            select: fields,
        })
    }
    create(course_id: number, input: LectureInput) {
        return this.db.lectures.create({
            data: { course_id, ...input },
            select: fields,
        })
    }
    update(course_id: number, id: number, input: LectureInput) {
        return this.db.lectures.update({
            where: { id, course_id },
            data: input,
            select: fields,
        })
    }
    remove(course_id: number, id: number) {
        return this.db.lectures.delete({
            where: { id, course_id },
            select: { id: true },
        })
    }
}

import type { PrismaClient, Prisma } from '@sslab/db'
import { CourseRepository } from './CourseRepository'
import { LectureRepository } from './LectureRepository'

// Repository ทุกตัวในคำขอเดียวกันใช้ transaction client ตัวเดียวกัน
function scope(tx: Prisma.TransactionClient) {
    return {
        courses: new CourseRepository(tx),
        lectures: new LectureRepository(tx),
        audit(
            actor_id: number,
            course_id: number,
            action: string,
            resource: string,
            target_id: number,
        ) {
            return tx.auditLog.create({
                data: { actor_id, course_id, action, resource, target_id },
                select: { id: true },
            })
        },
    }
}
export type Repositories = ReturnType<typeof scope>
export class TeachingRepository {
    constructor(private readonly client: PrismaClient) { }
    run<T>(work: (r: Repositories) => Promise<T>) {
        return this.client.$transaction((tx) => work(scope(tx)), {
            isolationLevel: 'Serializable',
            timeout: 8000,
        })
    }
}

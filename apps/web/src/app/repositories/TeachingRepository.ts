import { RosterRepository } from './RosterRepository'
import { AuthorRepository } from './AuthorRepository'
import type { PrismaClient, Prisma } from '@sslab/db'
import { CourseRepository } from './CourseRepository'
import { LectureRepository } from './LectureRepository'

// Repository ทุกตัวในคำขอเดียวกันใช้ transaction client ตัวเดียวกัน
function scope(tx: Prisma.TransactionClient) {
  return {
    roster: new RosterRepository(tx),
    author: new AuthorRepository(tx),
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
  constructor(private readonly client: PrismaClient) {}
  // Work must be database-only. Prisma rolls back the entire transaction on P2034.
  async run<T>(work: (r: Repositories) => Promise<T>) {
    return serializable(this.client, (tx) => work(scope(tx)))
  }
}
export async function serializable<T>(
  client: PrismaClient,
  work: (tx: Prisma.TransactionClient) => Promise<T>,
) {
  for (let retry = 0; ; retry++) {
    try {
      return await client.$transaction(work, {
        isolationLevel: 'Serializable',
        timeout: 8000,
      })
    } catch (error) {
      if ((error as { code?: string })?.code !== 'P2034' || retry >= 3)
        throw error
      await new Promise((resolve) =>
        setTimeout(resolve, (10 + Math.random() * 20) * 2 ** retry),
      )
    }
  }
}

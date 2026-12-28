import type { Prisma } from '@sslab/db'
import type { Filters } from '../schemas/manage.schema'
const person = {
  id: true,
  student_code: true,
  first_name: true,
  last_name: true,
  user_status: true,
} as const
export class RosterRepository {
  constructor(private db: Prisma.TransactionClient) {}
  search(course_id: number, student_code: string) {
    return this.db.users.findMany({
      where: {
        student_code,
        role: 'student',
        user_status: 'available',
        courseMember: { none: { course_id, status: 'accepted' } },
      },
      select: {
        ...person,
        enrolls: { where: { course_id }, select: { enroll_status: true } },
      },
      take: 10,
    })
  }
  list(course_id: number, { page, q, status }: Filters) {
    const match = { contains: q, mode: 'insensitive' as const }
    return this.db.enrolls.findMany({
      where: {
        course_id,
        ...(status === 'all' ? {} : { enroll_status: status }),
        ...(q
          ? {
              user: {
                OR: [
                  { student_code: match },
                  { first_name: match },
                  { last_name: match },
                ],
              },
            }
          : {}),
      },
      select: { id: true, enroll_status: true, user: { select: person } },
      orderBy: { id: 'desc' },
      skip: (page - 1) * 25,
      take: 26,
    })
  }
  eligible(course_id: number, id: number) {
    return this.db.users.findFirst({
      where: {
        id,
        role: 'student',
        user_status: 'available',
        courseMember: { none: { course_id, status: 'accepted' } },
      },
      select: { id: true },
    })
  }
  find(course_id: number, user_id: number) {
    return this.db.enrolls.findUnique({
      where: { user_id_course_id: { user_id, course_id } },
    })
  }
  change(
    course_id: number,
    user_id: number,
    enroll_status: 'active' | 'unactive',
    existing: boolean,
  ) {
    return existing
      ? this.db.enrolls.update({
          where: { user_id_course_id: { user_id, course_id } },
          data: { enroll_status },
        })
      : this.db.enrolls.create({ data: { user_id, course_id, enroll_status } })
  }
}

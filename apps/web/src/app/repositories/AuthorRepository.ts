import { Prisma } from '@sslab/db'
import type { ExerciseInput, Filters } from '../schemas/manage.schema'
export class AuthorRepository {
  constructor(private db: Prisma.TransactionClient) {}
  list(course_id: number, { lecture, page, q }: Filters) {
    return this.db.exercises.findMany({
      where: {
        lecture: { course_id },
        lecture_id: lecture,
        exc_name: { contains: q, mode: 'insensitive' },
      },
      orderBy: { id: 'desc' },
      skip: (page - 1) * 25,
      take: 26,
      select: {
        id: true,
        exc_name: true,
        exc_type: true,
        exc_engine: true,
        exc_status: true,
        exc_difficulty: true,
        lecture: { select: { lecture_week: true } },
        _count: { select: { userExercise: true, testcases: true } },
      },
    })
  }
  find(course_id: number, id: number) {
    return this.db.exercises.findFirst({
      where: { id, lecture: { course_id } },
      include: {
        testcases: {
          select: {
            case_name: true,
            method: true,
            path: true,
            headers: true,
            body: true,
            expected_body: true,
            expected_status: true,
            order_matters: true,
          },
          orderBy: { sort_order: 'asc' },
        },
        _count: { select: { userExercise: true } },
      },
    })
  }
  history(exercise_id: number, page: number) {
    return this.db.user_exercise.findMany({
      where: { exercise_id },
      orderBy: { id: 'desc' },
      skip: (page - 1) * 25,
      take: 26,
      select: {
        id: true,
        attempt_number: true,
        created_at: true,
        score: true,
        verdict: true,
        code: true,
        user: { select: { student_code: true } },
      },
    })
  }
  save(author_id: number, input: ExerciseInput, id?: number, stamp?: Date) {
    const { testcases, ...data } = input
    const create = testcases.map(
      ({ body, headers, expected_body, ...item }, sort_order) => ({
        ...item,
        sort_order,
        body: body ?? Prisma.DbNull,
        headers: headers ?? Prisma.DbNull,
        expected_body: expected_body ?? Prisma.DbNull,
      }),
    )
    if (id)
      return this.db.exercises.update({
        where: { id, exc_update: stamp },
        data: { ...data, exc_update: new Date(Math.max(Date.now(), stamp!.getTime() + 1)), testcases: { deleteMany: {}, create } },
      })
    return this.db.exercises.create({
      data: { ...data, author_id, testcases: { create } },
    })
  }
  metadata(id: number, stamp: Date, x: ExerciseInput) {
    return this.db.exercises.update({
      where: { id, exc_update: stamp },
      data: {
        exc_update: new Date(Math.max(Date.now(), stamp.getTime() + 1)),
        exc_status: x.exc_status,
        exc_deadline: x.exc_deadline,
        exc_name: x.exc_name,
        exc_description: x.exc_description,
      },
    })
  }
  async remove(id: number, stamp: Date) {
    await this.db.testcase.deleteMany({ where: { exercise_id: id } })
    return this.db.exercises.delete({
      where: { id, exc_update: stamp },
      select: { id: true },
    })
  }
}

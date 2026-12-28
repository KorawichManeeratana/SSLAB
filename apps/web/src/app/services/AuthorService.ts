import type {
  TeachingRepository,
  Repositories,
} from '../repositories/TeachingRepository'
import { ensure, access } from './CourseAccessService'
import type { Filters, ExerciseInput } from '../schemas/manage.schema'
async function find(r: Repositories, c: number, id: number, version?: string) {
  const x = await r.author.find(c, id)
  ensure(x, 404, 'ไม่พบโจทย์ในคอร์สนี้')
  if (version)
    ensure(
      x.exc_update.toISOString() === version,
      409,
      'มีการแก้ไขแล้ว กรุณาโหลดข้อมูลใหม่',
    )
  return x
}
export class AuthorService {
  constructor(private repo: TeachingRepository) {}
  list(u: number, c: number, f: Filters) {
    return this.repo.run(async (r) => {
      await access(r, u, c, 'read')
      return r.author.list(c, f)
    })
  }
  detail(u: number, c: number, id: number) {
    return this.repo.run(async (r) => {
      await access(r, u, c, 'read')
      return find(r, c, id)
    })
  }
  history(u: number, c: number, id: number, page: number) {
    return this.repo.run(async (r) => {
      await access(r, u, c, 'read')
      await find(r, c, id)
      return r.author.history(id, page)
    })
  }
  save(
    u: number,
    c: number,
    input: ExerciseInput,
    id?: number,
    version?: string,
  ) {
    return this.repo.run(async (r) => {
      await access(r, u, c, 'content')
      ensure(
        await r.lectures.findById(c, input.lecture_id),
        404,
        'ไม่พบบทเรียนในคอร์ส',
      )
      if (id) ensure(version, 409, 'กรุณาโหลดโจทย์ใหม่')
      const old = id ? await find(r, c, id, version) : null
      let saved
      if (old?._count.userExercise) {
        ensure((old.exc_deadline?.getTime() ?? null) === (input.exc_deadline ? Date.parse(input.exc_deadline) : null), 409, 'ไม่สามารถเปลี่ยนกำหนดส่งหลังมีงานส่ง')
        const fields = [
          'lecture_id',
          'exc_type',
          'exc_difficulty',
          'exc_engine',
          'exc_schema',
          'exc_seed',
          'exc_solution',
          'exc_anwser_field',
          'order_matters',
        ] as const
        ensure(
          fields.every((k) => (old[k] ?? '') === input[k]),
          409,
          'มีงานส่งแล้ว ระบบล็อกข้อมูลตรวจคะแนน',
        )
        const { isDeepStrictEqual } = await import('node:util')
        const normalize = (x: ExerciseInput['testcases'][number]) => ({
          ...x,
          body: x.body ?? null,
          headers: x.headers ?? null,
          expected_body: x.expected_body ?? null,
        })
        const cases = old.testcases
        ensure(
          isDeepStrictEqual(cases, input.testcases.map(normalize)),
          409,
          'ไม่สามารถแก้ Test Case หลังส่งงาน',
        )
        saved = await r.author.metadata(old.id, old.exc_update, input)
      } else saved = await r.author.save(u, input, id, old?.exc_update)
      await r.audit(
        u,
        c,
        id ? 'exercise.update' : 'exercise.create',
        'Exercises',
        saved.id,
      )
      return { id: saved.id }
    })
  }
  remove(u: number, c: number, id: number, version: string) {
    return this.repo.run(async (r) => {
      await access(r, u, c, 'content')
      const x = await find(r, c, id, version)
      ensure(
        !x._count.userExercise && x.exc_status === 'unavailable',
        409,
        'ต้องซ่อนโจทย์และยังไม่มีการส่งงาน',
      )
      const result = await r.author.remove(id, x.exc_update)
      await r.audit(u, c, 'exercise.delete', 'Exercises', id)
      return result
    })
  }
}

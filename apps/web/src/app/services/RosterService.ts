import type {
  TeachingRepository,
  Repositories,
} from '../repositories/TeachingRepository'
import { ensure, access } from './CourseAccessService'
import type { Filters } from '../schemas/manage.schema'
async function teacher(r: Repositories, u: number, c: number, write: boolean) {
  const course = await access(r, u, c, write ? 'content' : 'read')
  ensure(course.permissions.canManageStudents, 403, 'เฉพาะอาจารย์ประจำวิชา')
  return course
}
export class RosterService {
  constructor(private repo: TeachingRepository) {}
  list(u: number, c: number, f: Filters) {
    return this.repo.run(async (r) => {
      await teacher(r, u, c, false)
      return r.roster.list(c, f)
    })
  }
  search(u: number, c: number, code: string) {
    return this.repo.run(async (r) => {
      await teacher(r, u, c, true)
      return r.roster.search(c, code)
    })
  }
  change(u: number, c: number, id: number, status: 'active' | 'unactive') {
    return this.repo.run(async (r) => {
      await teacher(r, u, c, true)
      const row = await r.roster.find(c, id)
      if (status === 'active')
        ensure(
          await r.roster.eligible(c, id),
          409,
          'บัญชีไม่พร้อมหรือเป็นทีมสอนในวิชานี้',
        )
      else ensure(row, 404, 'ไม่พบการลงทะเบียน')
      ensure(row?.enroll_status !== status, 409, 'สถานะนี้ถูกบันทึกแล้ว')
      const saved = await r.roster.change(c, id, status, !!row)
      await r.audit(u, c, 'enrollment.' + status, 'Enrolls', saved.id)
      return saved
    })
  }
}

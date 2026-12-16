import type { ExerciseCardData, HubFilter, WeekGroup } from '@/type/exercise'
import { isClosed, isOpen } from './labels'

export function parseFilter(value: string | undefined): HubFilter {
  return value === 'open' || value === 'closed' ? value : 'all'
}

const matchesFilter = (ex: ExerciseCardData, filter: HubFilter) =>
  filter === 'all' || (filter === 'open' ? isOpen(ex.state) : isClosed(ex.state))

const matchesQuery = (ex: ExerciseCardData, q: string) =>
  ex.title.toLowerCase().includes(q) || ex.code.toLowerCase().includes(q)

/** กรองตามแท็บและคำค้น แล้วตัดสัปดาห์ที่ไม่เหลือโจทย์ออก */
export function filterWeeks(weeks: WeekGroup[], filter: HubFilter, query?: string): WeekGroup[] {
  const q = query?.trim().toLowerCase() ?? ''
  return weeks
    .map((w) => ({
      ...w,
      exercises: w.exercises.filter((ex) => matchesFilter(ex, filter) && (!q || matchesQuery(ex, q))),
    }))
    .filter((w) => w.exercises.length > 0)
}

/** จำนวนบนแท็บ (นับจากโจทย์ทั้งหมด ไม่ขึ้นกับคำค้น) */
export function countByFilter(weeks: WeekGroup[]): Record<HubFilter, number> {
  const all = weeks.flatMap((w) => w.exercises)
  return {
    all: all.length,
    open: all.filter((ex) => isOpen(ex.state)).length,
    closed: all.filter((ex) => isClosed(ex.state)).length,
  }
}

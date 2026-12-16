import {
  FilterBar,
  HubHeader,
  StatTiles,
  WeekSection,
  countByFilter,
  filterWeeks,
  parseFilter,
} from '@/components/exercise-hub'
import { notFound } from 'next/navigation'
import { getExerciseHub } from '@/app/services/ExerciseHubService'

type PageProps = {
  params: Promise<{ courseId: string }>
  searchParams: Promise<{ filter?: string; q?: string }>
}

export default async function ExercisesPage({ params, searchParams }: PageProps) {
  const { courseId } = await params
  const { filter, q } = await searchParams

  // TODO(data): เปลี่ยนเป็น repository + service เมื่อพร้อม (ข้อมูลรูปแบบเดียวกัน)
  const id = Number(courseId)
  const userId = 1  // เอาเป็นข้อมูลตัวอย่างไว้ก่อน เดวทำ Auth แล้วมาแก้ตรงนี้
  if (!Number.isInteger(id) || id <= 0) notFound()
  if (!Number.isInteger(userId)) throw new Error('DEV_USER_ID is not set in .env')


  const hub = await getExerciseHub(id, userId)
  if (!hub) notFound()

  const active = parseFilter(filter)
  const counts = countByFilter(hub.weeks)
  const weeks = filterWeeks(hub.weeks, active, q)

  // ไล่ animation-delay ของการ์ดต่อเนื่องข้ามสัปดาห์
  const startIndexes = weeks.map((_, i) => weeks.slice(0, i).reduce((n, w) => n + w.exercises.length, 0))

  return (
    <main className="flex-1 max-w-[1400px] w-full mx-auto px-6 py-10">
      <div className="max-w-[1200px] mx-auto space-y-8">
        <HubHeader course={hub.course} />
        <StatTiles stats={hub.stats} />
        <FilterBar active={active} counts={counts} query={q} />

        {weeks.map((group, i) => (
          <WeekSection key={group.week} group={group} startIndex={startIndexes[i]} />
        ))}

        {weeks.length === 0 && (
          <div className="cyber-card p-8 text-center text-sm text-muted">No exercises match this filter.</div>
        )}
      </div>
    </main>
  )
}

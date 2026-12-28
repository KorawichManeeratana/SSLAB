import Link from 'next/link'
import type { WeekGroup } from '@/type/exercise'
import { cx, routes } from './labels'
import { ArrowRightIcon } from './icons'
import { ExerciseCard } from './ExerciseCard'

/** startIndex ใช้ไล่ animation-delay ต่อจาก section ก่อนหน้า */
export function WeekSection({ group, startIndex }: { group: WeekGroup; startIndex: number }) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-4 px-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span
            className={cx(
              'font-mono text-xs font-bold tracking-widest',
              group.isCurrent ? 'text-accent-magenta' : 'text-accent-cyan',
            )}
          >
            WEEK {String(group.week).padStart(2, '0')}
          </span>
          <h2 className="font-display text-lg font-semibold text-ink">{group.title}</h2>
          {group.isCurrent && (
            <span className="status-pill status-pill-pending py-0.5! text-[10px]!">This week</span>
          )}
        </div>
        <Link
          href={routes.lecture(group.lectureId)}
          className="hidden sm:inline-flex items-center gap-1.5 font-mono text-xs text-muted hover:text-accent-cyan transition-colors"
        >
          Lecture materials <ArrowRightIcon />
        </Link>
      </div>

      {group.exercises.map((exercise, i) => (
        <ExerciseCard key={exercise.id} exercise={exercise} delay={0.25 + (startIndex + i) * 0.05} />
      ))}
    </section>
  )
}

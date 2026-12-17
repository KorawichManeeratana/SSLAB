import Link from 'next/link'
import type { ExerciseReviewData } from '@/type/review'
import { ENGINE_LABEL, cx } from '@/components/exercise-hub/labels'
import { DeadlineIcon } from '@/components/exercise-hub/icons'

const TAG = 'font-mono text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border'

export function ReviewHeader({
  exercise,
  hasSolution,
}: {
  exercise: ExerciseReviewData['exercise']
  hasSolution: boolean
}) {
  const { course, deadline } = exercise

  return (
    <section className="space-y-4 digital-reveal">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 font-mono text-xs text-muted">
        <Link href="/courses" className="hover:text-ink transition-colors">Courses</Link>
        <span className="text-ink/20">/</span>
        <span>
          {course.code} &middot; {course.name}
        </span>
        <span className="text-ink/20">/</span>
        <Link href={`/courses/${course.id}/exercises`} className="hover:text-ink transition-colors">
          Exercises
        </Link>
        <span className="text-ink/20">/</span>
        <span className="text-accent-cyan">Review</span>
      </nav>

      <div className="flex flex-wrap items-center gap-2">
        <span className="lab-closed-tag">Closed</span>
        {exercise.type === 'exam' ? (
          <span className={cx(TAG, 'text-accent-magenta border-accent-magenta/30 bg-accent-magenta/10')}>Exam</span>
        ) : (
          <span className={cx(TAG, 'text-muted border-ink/10 bg-ink/5')}>Practice</span>
        )}
        <span className={cx(TAG, 'text-primary border-primary/25 bg-primary/10')}>{ENGINE_LABEL[exercise.engine]}</span>
      </div>

      <h1 className="font-display text-3xl md:text-4xl font-bold text-ink tracking-tight leading-tight">
        {exercise.title}
      </h1>
      {exercise.description && (
        <p className="text-muted text-base leading-relaxed max-w-3xl">{exercise.description}</p>
      )}

      <div className="font-mono text-xs">
        <span className="deadline deadline-closed">
          <DeadlineIcon />
          <span>
            Closed <time dateTime={deadline.iso}>{deadline.label}</time>
          </span>
        </span>
      </div>

      <div
        role="status"
        className="flex items-start gap-3 rounded-[var(--radius)] border border-accent-cyan/30 bg-accent-cyan/5 px-4 py-3 text-sm text-ink"
      >
        <span className="status-dot mt-1.5 shrink-0" />
        <p>
          This exercise is closed. Submissions are no longer accepted
          {hasSolution ? " and the instructor's solution is shown below." : '.'}
        </p>
      </div>
    </section>
  )
}
import Link from 'next/link'
import type { ReactNode } from 'react'
import type { DeadlineView, ExerciseCardData } from '@/type/exercise'
import { DIFFICULTY, ENGINE_LABEL, VERDICT, cx, isClosed, plural, routes } from './labels'
import {
  CheckIcon,
  DeadlineIcon,
  InProgressIcon,
  LockIcon,
  NotAcceptedIcon,
  NotStartedIcon,
  NotSubmittedIcon,
} from './icons'

/* ------------------------------------------------------------------ */
/* Card                                                                */
/* ------------------------------------------------------------------ */

export function ExerciseCard({ exercise, delay }: { exercise: ExerciseCardData; delay: number }) {
  return (
    <article
      className={cx('cyber-card p-5 md:p-6 digital-reveal', cardVariant(exercise))}
      style={{ animationDelay: `${delay.toFixed(2)}s` }}
    >
      <div className="flex flex-col md:flex-row md:items-center gap-5 md:gap-8">
        <div className="flex items-start gap-4 flex-1 min-w-0">
          <StatusIcon exercise={exercise} />
          <div className="min-w-0 space-y-2">
            <CardTags exercise={exercise} />
            <h3
              className={cx(
                'font-display text-xl font-semibold tracking-tight leading-snug',
                exercise.state === 'locked' ? 'text-muted' : 'text-ink',
              )}
            >
              {exercise.title}
            </h3>
            <p className="text-sm text-muted leading-relaxed max-w-xl">{exercise.description}</p>
            <MetaRow exercise={exercise} />
          </div>
        </div>

        <div className="w-full md:w-60 shrink-0 md:border-l md:border-ink/5 md:pl-8">
          <ResultSummary exercise={exercise} />
        </div>

        <div className="shrink-0">
          <CardAction exercise={exercise} />
        </div>
      </div>
    </article>
  )
}

/** class ของการ์ดตามสถานะ (สีแถบซ้ายและพื้นหลัง) */
function cardVariant({ state, result }: ExerciseCardData) {
  switch (state) {
    case 'locked':
      return 'locked'
    case 'closed_submitted':
    case 'closed_not_submitted':
      return 'closed'
    case 'open_submitted':
      return result?.verdict === 'ACCEPTED' ? 'completed' : 'in-progress'
    default:
      return undefined
  }
}

/* ------------------------------------------------------------------ */
/* Left column                                                         */
/* ------------------------------------------------------------------ */

const TONE = {
  cyan: 'text-accent-cyan bg-accent-cyan/10 border-accent-cyan/25',
  magenta: 'text-accent-magenta bg-accent-magenta/10 border-accent-magenta/25',
  muted: 'text-muted bg-ink/5 border-ink/10',
} as const

function StatusIcon({ exercise }: { exercise: ExerciseCardData }) {
  const { tone, title, icon } = statusIcon(exercise)
  return (
    <div
      className={cx('shrink-0 w-11 h-11 rounded-full border flex items-center justify-center', TONE[tone])}
      title={title}
    >
      {icon}
    </div>
  )
}

function statusIcon({ state, result }: ExerciseCardData): {
  tone: keyof typeof TONE
  title: string
  icon: ReactNode
} {
  if (state === 'locked') return { tone: 'muted', title: 'Unavailable', icon: <LockIcon /> }
  if (state === 'open_not_started') return { tone: 'muted', title: 'Not started', icon: <NotStartedIcon /> }
  if (state === 'closed_not_submitted') return { tone: 'muted', title: 'Not submitted', icon: <NotSubmittedIcon /> }
  if (result?.verdict === 'ACCEPTED') return { tone: 'cyan', title: 'Accepted', icon: <CheckIcon /> }
  if (state === 'open_submitted') return { tone: 'magenta', title: 'Submitted', icon: <InProgressIcon /> }
  return { tone: 'muted', title: 'Not accepted', icon: <NotAcceptedIcon /> }
}

const TAG = 'font-mono text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border'

function CardTags({ exercise }: { exercise: ExerciseCardData }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="lab-id-tag">{exercise.code}</span>
      {isClosed(exercise.state) && <span className="lab-closed-tag">Closed</span>}
      {exercise.type === 'exam' ? (
        <span className={cx(TAG, 'text-accent-magenta border-accent-magenta/30 bg-accent-magenta/10')}>Exam</span>
      ) : (
        <span className={cx(TAG, 'text-muted border-ink/10 bg-ink/5')}>Practice</span>
      )}
      <span className={cx(TAG, 'text-primary border-primary/25 bg-primary/10')}>{ENGINE_LABEL[exercise.engine]}</span>
    </div>
  )
}

function MetaRow({ exercise }: { exercise: ExerciseCardData }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 font-mono text-xs text-muted">
      <DifficultyBars difficulty={exercise.difficulty} />
      <Divider />
      <span>{plural(exercise.testCaseCount, 'test case')}</span>
      <Divider />
      {exercise.deadline ? (
        <DeadlineLabel deadline={exercise.deadline} closed={isClosed(exercise.state)} />
      ) : (
        <span>Unavailable</span>
      )}
    </div>
  )
}

const Divider = () => <span className="text-ink/15">|</span>

const BAR_HEIGHTS = [7, 10, 13] as const

function DifficultyBars({ difficulty }: { difficulty: ExerciseCardData['difficulty'] }) {
  const { label, level } = DIFFICULTY[difficulty]
  return (
    <span className="inline-flex items-center gap-2">
      <span className="inline-flex items-end gap-0.5 h-[13px]">
        {BAR_HEIGHTS.map((h, i) => (
          <span
            key={h}
            className={cx('w-1 rounded-full', i < level ? 'bg-accent-cyan' : 'bg-ink/15')}
            style={{ height: h }}
          />
        ))}
      </span>
      {label}
    </span>
  )
}

function DeadlineLabel({ deadline, closed }: { deadline: DeadlineView; closed: boolean }) {
  const time = <time dateTime={deadline.iso}>{deadline.label}</time>

  if (closed) {
    return (
      <span className="deadline deadline-closed">
        <DeadlineIcon />
        <span>Closed {time}</span>
      </span>
    )
  }

  const due = (
    <span className={cx('deadline', deadline.dueSoon && 'deadline-soon')}>
      <DeadlineIcon />
      <span>
        Due {time}
        {deadline.relative && <span className="deadline-rel"> &middot; {deadline.relative}</span>}
      </span>
    </span>
  )

  if (!deadline.dueSoon) return due

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      {due}
      <span className="status-pill status-pill-pending py-0.5! text-[10px]!">Due soon</span>
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* Result column                                                       */
/* ------------------------------------------------------------------ */

const RESULT_LABEL = 'font-mono text-[11px] text-muted uppercase tracking-widest'

function ResultSummary({ exercise }: { exercise: ExerciseCardData }) {
  const { state, result } = exercise

  if (state === 'locked') {
    return (
      <div className="space-y-1">
        <div className={RESULT_LABEL}>Result</div>
        <div className="text-sm text-muted">Opens when your instructor publishes it</div>
      </div>
    )
  }

  if (state === 'open_not_started') {
    return (
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <div className={RESULT_LABEL}>Result</div>
          <span className="status-badge status-neutral">Not started</span>
        </div>
        <div className="text-sm text-muted">No submissions yet</div>
      </div>
    )
  }

  if (state === 'closed_not_submitted' || !result) {
    return (
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <Score value={null} />
          <span className="status-badge status-neutral">Not submitted</span>
        </div>
        <ProgressBar score={0} />
        <div className="font-mono text-[11px] text-muted">No submission before the deadline</div>
      </div>
    )
  }

  const verdict = VERDICT[result.verdict]
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-3">
        <Score value={result.score} />
        <span className={cx('status-badge', verdict.badge)}>{verdict.label}</span>
      </div>
      <ProgressBar score={result.score} />
      <div className="flex justify-between gap-3 font-mono text-[11px] text-muted">
        <span>
          {plural(result.attempts, 'attempt')} &middot; {result.execTimeMs} ms
        </span>
        <span>{result.submittedOn}</span>
      </div>
    </div>
  )
}

function Score({ value }: { value: number | null }) {
  return (
    <div className="flex items-baseline gap-1">
      <span className={cx('font-display text-2xl font-bold', value === null ? 'text-muted' : 'text-ink')}>
        {value ?? '—'}
      </span>
      <span className="font-mono text-xs text-muted">/ 100</span>
    </div>
  )
}

function ProgressBar({ score }: { score: number }) {
  return (
    <div className="progress-track">
      <div
        className={score >= 100 || score === 0 ? 'progress-fill' : 'progress-fill-magenta'}
        style={{ width: `${score}%` }}
      />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Action                                                              */
/* ------------------------------------------------------------------ */

const PRIMARY = 'btn-cyber w-full md:w-36 text-xs px-6 py-3.5'
const OUTLINE = 'btn-cyber-outline w-full md:w-36'

function CardAction({ exercise }: { exercise: ExerciseCardData }) {
  switch (exercise.state) {
    case 'locked':
      return (
        <button type="button" disabled className={cx(OUTLINE, 'cursor-not-allowed')}>
          NOT_OPEN
        </button>
      )
    case 'closed_submitted':
    case 'closed_not_submitted':
      return <Link href={routes.review(exercise.id)} className={OUTLINE}>REVIEW</Link>
    case 'open_submitted':
      return <Link href={routes.exercise(exercise.id)} className={PRIMARY}>CONTINUE</Link>
    case 'open_not_started':
      return <Link href={routes.exercise(exercise.id)} className={PRIMARY}>START</Link>
  }
}

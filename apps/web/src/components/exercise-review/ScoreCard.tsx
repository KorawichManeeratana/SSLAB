import type { ExerciseReviewData } from '@/type/review'
import { VERDICT, cx } from '@/components/exercise-hub/labels'

type Props = Pick<ExerciseReviewData, 'score' | 'submission' | 'cases' | 'runError'>

export function ScoreCard({ score, submission, cases, runError }: Props) {
  const passed = cases.filter((c) => c.status === 'pass').length
  const verdict = submission ? VERDICT[submission.verdict] : null

  return (
    <section className="cyber-card digital-reveal" style={{ animationDelay: '0.1s' }}>
      <div className="card-header">
        <h2 className="card-title">Final score</h2>
        {verdict ? (
          <span className={cx('status-badge', verdict.badge)}>{verdict.label}</span>
        ) : (
          <span className="status-badge status-neutral">Not submitted</span>
        )}
      </div>

      <div className="p-6 space-y-5">
        <div className="flex items-baseline gap-2">
          <span className={cx('score-display', submission ? 'text-ink' : 'text-muted')}>{score}</span>
          <span className="font-mono text-sm text-muted">/ 100</span>
        </div>

        <div className="progress-track">
          <div
            className={score >= 100 ? 'progress-fill' : 'progress-fill-magenta'}
            style={{ width: `${score}%` }}
          />
        </div>

        {submission ? (
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
            <Stat label="Test cases" value={`${passed} / ${cases.length} passed`} />
            <Stat label="Counted attempt" value={`#${submission.attempt} of ${submission.totalAttempts}`} />
            <Stat label="Submitted" value={submission.submittedAt} />
            <Stat label="Run time" value={submission.execTimeMs != null ? `${submission.execTimeMs} ms` : '\u2014'} />
          </dl>
        ) : (
          <p className="text-sm text-muted">You did not submit before the deadline. This counts as 0 points.</p>
        )}

        {submission && (
          <p className="font-mono text-[11px] text-muted">Your highest-scoring submission is counted.</p>
        )}

        {runError && (
          <p className="font-mono text-xs break-all text-[var(--result-fail)]">{runError}</p>
        )}
      </div>
    </section>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <dt className="font-mono text-[11px] text-muted uppercase tracking-widest">{label}</dt>
      <dd className="font-mono text-sm text-ink">{value}</dd>
    </div>
  )
}
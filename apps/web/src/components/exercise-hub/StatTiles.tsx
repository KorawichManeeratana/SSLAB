import type { ReactNode } from 'react'
import type { HubStats } from '@/type/exercise'

export function StatTiles({ stats }: { stats: HubStats }) {
  const pct = stats.published === 0 ? 0 : Math.round((stats.completed / stats.published) * 100)

  return (
    <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <Tile label="Completed" delay={0.1} unit={`${pct}%`} footer={<Progress pct={pct} />}>
        {stats.completed}
        <span className="text-muted text-xl">/{stats.published}</span>
      </Tile>
      <Tile label="Open" delay={0.14} unit={stats.open === 1 ? 'exercise' : 'exercises'}>
        {stats.open}
      </Tile>
      <Tile label="Average score" delay={0.18} unit="/ 100">
        {stats.averageScore ?? '—'}
      </Tile>
      <Tile label="Submissions" delay={0.22} unit="graded">
        {stats.submissions}
      </Tile>
    </section>
  )
}

export function Tile({
  label,
  delay,
  unit,
  footer,
  children,
}: {
  label: string
  delay: number
  unit: string
  footer?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="cyber-card p-5 digital-reveal" style={{ animationDelay: `${delay}s` }}>
      <div className="font-mono text-[11px] text-muted uppercase tracking-widest">{label}</div>
      <div className="mt-3 flex items-baseline gap-2">
        <span className="font-display text-3xl font-bold text-ink tracking-tight">{children}</span>
        <span className="font-mono text-xs text-muted">{unit}</span>
      </div>
      {footer}
    </div>
  )
}

const Progress = ({ pct }: { pct: number }) => (
  <div className="progress-track mt-4">
    <div className="progress-fill" style={{ width: `${pct}%` }} />
  </div>
)

import type { ReactNode } from 'react'
import type { ReviewCase, ReviewCaseStatus } from '@/type/review'
import { cx } from '@/components/exercise-hub/labels'
import { CheckIcon, NotAcceptedIcon, NotStartedIcon } from '@/components/exercise-hub/icons'

export function TestCaseList({ cases }: { cases: ReviewCase[] }) {
  const passed = cases.filter((c) => c.status === 'pass').length

  return (
    <section className="cyber-card digital-reveal" style={{ animationDelay: '0.15s' }}>
      <div className="card-header">
        <h2 className="card-title">Test cases</h2>
        <span className="font-mono text-xs text-muted">
          {passed} / {cases.length} passed
        </span>
      </div>
      <ul>
        {cases.map((c, i) => (
          <CaseRow key={i} testCase={c} />
        ))}
      </ul>
    </section>
  )
}

/* ------------------------------------------------------------------ */

function CaseRow({ testCase: c }: { testCase: ReviewCase }) {
  const failed = c.status === 'fail'
  const isHttp = c.request !== undefined
  const showValues = failed && (c.expected !== undefined || c.actual !== undefined)
  const message = c.error ?? c.reason

  return (
    <li
      className={cx(
        'px-6 py-4 space-y-3 border-b border-[var(--card-border)] last:border-b-0',
        failed && 'bg-[color-mix(in_oklch,var(--result-fail)_6%,transparent)]',
      )}
    >
      <div className="flex items-center gap-3">
        <CaseIcon status={c.status} />
        <span className="flex-1 min-w-0 text-sm text-ink">{c.name}</span>
        {c.request && <code className="hidden sm:block shrink-0 font-mono text-xs text-muted">{c.request}</code>}
        {c.status === 'not_run' && <span className="status-badge status-neutral">Not run</span>}
      </div>

      {/* จอเล็ก: ย้าย request ลงมาใต้ชื่อ */}
      {c.request && <code className="sm:hidden block font-mono text-xs text-muted">{c.request}</code>}

      {showValues && (
        <div className={cx('grid gap-3', c.expected !== undefined && c.actual !== undefined && 'md:grid-cols-2')}>
          {c.expected !== undefined && <ValueBlock label="Expected" value={c.expected} />}
          {c.actual !== undefined && (
            <ValueBlock label={isHttp ? 'Your response' : 'Your result'} value={c.actual} tone="fail" />
          )}
        </div>
      )}

      {failed && message && (
        <p className="font-mono text-xs font-bold break-words text-[var(--result-fail)]">{message}</p>
      )}
    </li>
  )
}

const ICON: Record<ReviewCaseStatus, { label: string; className: string; icon: ReactNode }> = {
  pass: { label: 'Passed', className: 'text-[var(--result-pass)]', icon: <CheckIcon size={16} /> },
  fail: { label: 'Failed', className: 'text-[var(--result-fail)]', icon: <NotAcceptedIcon size={16} /> },
  not_run: { label: 'Not run', className: 'text-muted', icon: <NotStartedIcon size={16} /> },
}

function CaseIcon({ status }: { status: ReviewCaseStatus }) {
  const { label, className, icon } = ICON[status]
  return (
    <span className={cx('shrink-0 inline-flex', className)} title={label}>
      {icon}
      <span className="sr-only">{label}</span>
    </span>
  )
}

function ValueBlock({ label, value, tone }: { label: string; value: unknown; tone?: 'fail' }) {
  return (
    <div
      className={cx(
        'overflow-hidden rounded-[var(--radius-sm)] border bg-surface',
        tone === 'fail'
          ? 'border-[color-mix(in_oklch,var(--result-fail)_35%,transparent)]'
          : 'border-[var(--card-border)]',
      )}
    >
      <div
        className={cx(
          'px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-widest border-b',
          tone === 'fail'
            ? 'text-[var(--result-fail)] border-[color-mix(in_oklch,var(--result-fail)_25%,transparent)] bg-[color-mix(in_oklch,var(--result-fail)_8%,transparent)]'
            : 'text-muted border-[var(--card-border)] bg-surface-2',
        )}
      >
        {label}
      </div>
      <pre className="max-h-64 overflow-auto p-3 font-mono text-xs leading-relaxed text-ink whitespace-pre-wrap break-words">
        {formatValue(value)}
      </pre>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* แปลงค่าเป็นข้อความที่อ่านง่าย                                         */
/* ------------------------------------------------------------------ */

const MAX_TEXT = 400 // body ที่เป็นข้อความ เช่น หน้า HTML "Cannot GET"
const MAX_JSON = 2000

function formatValue(value: unknown): string {
  if (isHttpValue(value)) {
    const lines = [`status ${value.status}`]
    if (value.body !== undefined && value.body !== null) lines.push(stringify(value.body))
    return lines.join('\n')
  }
  return stringify(value)
}

function isHttpValue(v: unknown): v is { status: number; body?: unknown } {
  return typeof v === 'object' && v !== null && !Array.isArray(v) && 'status' in v
}

function stringify(v: unknown): string {
  if (typeof v === 'string') {
    // หน้า error ของ Express เป็น HTML: เหลือแค่ข้อความ เช่น "Error Cannot GET /api/books/4"
    const text = /^\s*</.test(v) ? v.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() : v
    return text.length > MAX_TEXT ? `${text.slice(0, MAX_TEXT)}…` : text
  }
  // แถวของตาราง: 1 แถวต่อ 1 บรรทัด อ่านง่ายกว่าแตกทุกฟิลด์
  const json =
    Array.isArray(v) && v.length > 0 && v.every(isPlainObject)
      ? `[\n${v.map((row) => `  ${JSON.stringify(row)}`).join(',\n')}\n]`
      : (JSON.stringify(v, null, 2) ?? String(v))
  return json.length > MAX_JSON ? `${json.slice(0, MAX_JSON)}\n…` : json
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}
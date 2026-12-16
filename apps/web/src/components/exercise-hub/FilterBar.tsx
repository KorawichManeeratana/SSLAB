import Link from 'next/link'
import type { HubFilter } from '@/type/exercise'
import { cx } from './labels'
import { ChevronDownIcon, SearchIcon } from './icons'

const TABS: Array<{ key: HubFilter; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'open', label: 'Open' },
  { key: 'closed', label: 'Closed' },
]

const TAB_BASE =
  'shrink-0 whitespace-nowrap flex items-center gap-2 px-3.5 py-2 rounded-md font-mono text-xs font-bold uppercase tracking-wide transition-colors'
const DROPDOWN =
  'flex items-center gap-2 px-3.5 py-2.5 rounded-lg border border-ink/10 bg-ink/[0.03] font-mono text-xs text-muted hover:text-ink hover:border-ink/20 transition-colors'

/**
 * แท็บกรองและช่องค้นหาใช้ query string (?filter=&q=) จึงทำงานที่เซิร์ฟเวอร์ ไม่ต้องใช้ client state
 */
export function FilterBar({
  active,
  counts,
  query,
}: {
  active: HubFilter
  counts: Record<HubFilter, number>
  query?: string
}) {
  const hrefFor = (filter: HubFilter) => {
    const params = new URLSearchParams()
    if (filter !== 'all') params.set('filter', filter)
    if (query) params.set('q', query)
    const qs = params.toString()
    return qs ? `?${qs}` : '?'
  }

  return (
    <section
      className="cyber-card p-3 flex flex-col lg:flex-row lg:items-center gap-3 digital-reveal"
      style={{ animationDelay: '0.2s' }}
    >
      <form role="search" className="relative flex-1 min-w-0">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">
          <SearchIcon />
        </span>
        {active !== 'all' && <input type="hidden" name="filter" value={active} />}
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder="Search exercises by name or lab id"
          aria-label="Search exercises"
          className="cyber-input w-full pl-10 pr-4 py-2.5 text-sm"
        />
      </form>

      <div className="flex flex-wrap items-center gap-3 min-w-0">
        <div className="flex items-center p-1 rounded-lg bg-ink/5 border border-ink/5 max-w-full overflow-x-auto">
          {TABS.map(({ key, label }) => {
            const isActive = key === active
            return (
              <Link
                key={key}
                href={hrefFor(key)}
                aria-current={isActive ? 'page' : undefined}
                className={cx(
                  TAB_BASE,
                  isActive ? 'bg-surface text-ink shadow-sm ring-1 ring-ink/10' : 'text-muted hover:text-ink',
                )}
              >
                {label}
                <span
                  className={cx(
                    'text-[10px] px-1.5 rounded-full',
                    isActive ? 'bg-accent-cyan/15 text-accent-cyan' : 'bg-ink/5',
                  )}
                >
                  {counts[key]}
                </span>
              </Link>
            )
          })}
        </div>

        {/* TODO: ทำ dropdown กรอง Type / Engine (ตอนนี้แสดงผลอย่างเดียว) */}
        <button type="button" className={DROPDOWN}>
          <span className="uppercase tracking-wide">Type:</span>
          <span className="text-ink font-bold">All</span>
          <ChevronDownIcon />
        </button>
        <button type="button" className={DROPDOWN}>
          <span className="uppercase tracking-wide">Engine:</span>
          <span className="text-ink font-bold">All</span>
          <ChevronDownIcon />
        </button>
      </div>
    </section>
  )
}

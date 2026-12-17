import type { DeadlineView } from '@/type/exercise' 

const TIME_ZONE = 'Asia/Bangkok'
const DAY_MS = 24 * 60 * 60 * 1000

// sv-SE ให้รูปแบบ YYYY-MM-DD HH:mm
const dateTimeFmt = new Intl.DateTimeFormat('sv-SE', {
  timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hour12: false,
})
const dateFmt = new Intl.DateTimeFormat('sv-SE', {
  timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
})
const relativeFmt = new Intl.RelativeTimeFormat('en', { numeric: 'always' })

export const formatDateTime = (d: Date) => dateTimeFmt.format(d)
export const formatDate = (d: Date) => dateFmt.format(d)

export function deadlineView(deadline: Date, now: Date): DeadlineView {
  const left = deadline.getTime() - now.getTime()
  const view = { iso: deadline.toISOString(), label: formatDateTime(deadline) }
  if (left < 0) return view
  return { ...view, relative: relativeLabel(left), dueSoon: left < DAY_MS }
}

function relativeLabel(ms: number): string {
  const minutes = Math.floor(ms / 60_000)
  if (minutes < 60) return relativeFmt.format(Math.max(minutes, 1), 'minute')
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return relativeFmt.format(hours, 'hour')
  return relativeFmt.format(Math.floor(hours / 24), 'day')
}
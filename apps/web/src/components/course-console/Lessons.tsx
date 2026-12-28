'use client'
import { useState, useRef, type ReactNode } from 'react'
import { Pencil, Plus, X } from 'lucide-react'
import { useConsole } from './ConsoleShell'
import { api } from '@/lib/api-client'

import type {
    Lecture as Lesson,
    LectureDraft as Draft
} from '@/type/lecture'
export const input = 'cyber-input w-full px-3 py-2.5 text-sm mt-1'
export const primary = 'btn-cyber px-6 py-3 text-sm gap-2'
export function Section({
    n,
    title,
    hint,
    children,
    action,
}: {
    n: number
    title: string
    hint: string
    children: ReactNode
    action?: ReactNode
}) {
    return (
        <section className="cyber-card p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center gap-3">
                <span className="size-8 shrink-0 rounded-lg bg-accent-cyan/10 accent font-mono grid place-items-center">
                    {n}
                </span>
                <div className="flex-1 min-w-36">
                    <h2 className="font-semibold text-lg">{title}</h2>
                    <p className="text-xs text-muted">{hint}</p>
                </div>
                {action}
            </div>
            {children}
        </section>
    )
}
const empty = (rows: Draft[]): Draft => ({
    lecture_week: String(
        Array.from({ length: 52 }, (_, i) => i + 1).find(
            (n) => !rows.some((l) => Number(l.lecture_week) === n),
        ) ?? 1,
    ),
    lecture_name: '',
    published: false,
})
function Fields({
    draft,
    set,
    remove,
}: {
    draft: Draft
    set: (d: Draft) => void
    remove?: () => void
}) {
    const { t } = useConsole()
    return (
        <div className="flex items-end gap-3 text-xs">
            <label className="w-20 shrink-0">
                {t('สัปดาห์', 'Week')}
                <input
                    type="number"
                    required
                    min="1"
                    max="52"
                    className={input}
                    value={draft.lecture_week}
                    onChange={(e) => set({ ...draft, lecture_week: e.target.value })}
                />
            </label>
            <label className="flex-1 min-w-0">
                {t('ชื่อบทเรียน', 'Lecture name')}
                <input
                    required
                    maxLength={200}
                    className={input}
                    value={draft.lecture_name}
                    onChange={(e) => set({ ...draft, lecture_name: e.target.value })}
                />
            </label>
            {remove && (
                <button
                    type="button"
                    className="p-2.5 text-muted hover:text-accent-magenta"
                    aria-label={t('ลบแถว', 'Remove row')}
                    onClick={remove}
                >
                    <X size={18} />
                </button>
            )}
        </div>
    )
}
export function DraftLessons({
    rows,
    set,
}: {
    rows?: Draft[]
    set: (v?: Draft[]) => void
}) {
    const { t } = useConsole()
    const previous = useRef<Draft[]>(Array.from({ length: 16 }, (_, i) => ({ lecture_week: String(i + 1), lecture_name: 'Week ' + (i + 1), published: false })))
    return (
        <Section
            n={2}
            title={t('บทเรียน', 'Lectures')}
            hint={t(
                'เพิ่มไฟล์และโจทย์ได้หลังสร้างคอร์ส',
                'Files and exercises can be added after creation.',
            )}
        >
            <label className="flex gap-3 items-center text-sm">
                <input
                    type="checkbox"
                    checked={!rows}
                    onChange={(e) => {
                        if (rows) previous.current = rows
                        set(e.target.checked ? undefined : previous.current)
                    }}
                    className="size-4 accent-accent-cyan"
                />
                {t(
                    'สร้างบทเรียน 16 สัปดาห์อัตโนมัติ',
                    'Create 16 weekly lectures automatically',
                )}
            </label>
            {rows && (
                <>
                    {rows.map((row, i) => (
                        <Fields
                            key={i}
                            draft={row}
                            set={(d) => set(rows.map((r, j) => (i === j ? d : r)))}
                            remove={() => set(rows.filter((_, j) => i !== j))}
                        />
                    ))}
                    <button
                        className="btn-cyber-outline gap-2"
                        type="button"
                        disabled={rows.length >= 16}
                        onClick={() => set([...rows, empty(rows)])}
                    >
                        <Plus size={15} />
                        {t('เพิ่มบทเรียน', 'ADD_LECTURE')}
                    </button>
                    {!rows.length && (
                        <p className="text-xs text-muted">
                            {t(
                                'หากไม่เพิ่มบทเรียน คอร์สนี้จะเริ่มต้นด้วย 0 สัปดาห์',
                                'Leave empty to start with no lectures.',
                            )}
                        </p>
                    )}
                </>
            )}
        </Section>
    )
}
export function ExistingLessons({
    id,
    initial,
    archived,
}: {
    id: number
    initial: Lesson[]
    archived: boolean
}) {
    const { t } = useConsole()
    const [rows, setRows] = useState(initial)
    const [editing, edit] = useState<number>()
    const [draft, set] = useState<Draft>(empty(rows))
    const dialog = useRef<HTMLDialogElement>(null)
    const [busy, wait] = useState(false),
        [error, fail] = useState('')
    function show(l?: Lesson) {
        fail('')
        edit(l?.id)
        set(
            l
                ? {
                    lecture_name: l.lecture_name,
                    lecture_week: l.lecture_week,
                    published: l.published,
                }
                : empty(rows),
        )
        dialog.current?.showModal()
    }
    async function save() {
        if (busy) return
        wait(true)
        fail('')
        try {
            if (!draft.lecture_name.trim())
                throw Error(t('กรุณาใส่ชื่อบทเรียน', 'Enter a lecture name'))
            if (
                rows.some(
                    (l) =>
                        l.id !== editing &&
                        Number(l.lecture_week) === Number(draft.lecture_week),
                )
            )
                throw Error(t('สัปดาห์ซ้ำ', 'Duplicate week'))
            const result = await api<Lesson>(
                editing
                    ? `/api/courses/${id}/lectures/${editing}`
                    : `/api/courses/${id}/lectures`,

                editing ? 'PUT' : 'POST',

                draft
            )
            setRows(
                [...rows.filter((l) => l.id !== editing), result].sort(
                    (a, b) => Number(a.lecture_week) - Number(b.lecture_week),
                ),
            )
            dialog.current?.close()
        } catch (e) {
            fail((e as Error).message)
        } finally {
            wait(false)
        }
    }
    return (
        <Section
            n={2}
            title={t('บทเรียน', 'Lectures')}
            hint={
                rows.length +
                t(' สัปดาห์', ' weeks') +
                ' · ' +
                rows.reduce((n, r) => n + r._count.files, 0) +
                t(' ไฟล์', ' files') +
                ' · ' +
                rows.reduce((n, r) => n + r._count.exercises, 0) +
                t(' โจทย์', ' exercises') +
                (archived
                    ? ''
                    : t(' · บันทึกบทเรียนแยกจากคอร์ส', ' · Lectures save independently'))
            }
            action={
                !archived && (
                    <button
                        type="button"
                        disabled={rows.length >= 52}
                        onClick={() => show()}
                        className="btn-cyber-outline gap-1"
                    >
                        <Plus size={15} />
                        {t('เพิ่มบทเรียน', 'ADD_LECTURE')}
                    </button>
                )
            }
        >
            <div className="divide-y divide-ink/10 max-h-96 overflow-auto">
                {rows.map((l) => (
                    <div key={l.id} className="flex gap-3 items-center py-3">
                        <span className="font-mono text-xs accent shrink-0">
                            WEEK {l.lecture_week.padStart(2, '0')}
                        </span>
                        <div className="min-w-0 flex-1">
                            <h3 className="text-sm font-semibold">{l.lecture_name}</h3>
                            <p className="text-xs text-muted">
                                {l._count.files} {t('ไฟล์', 'files')} · {l._count.exercises}{' '}
                                {t('โจทย์', 'exercises')} ·{' '}
                                {l.published ? t('เผยแพร่', 'Published') : t('แบบร่าง', 'Draft')}
                            </p>
                        </div>
                        {!archived && (
                            <button
                                type="button"
                                className="flex items-center gap-1 text-sm accent p-2"
                                onClick={() => show(l)}
                            >
                                <Pencil size={14} />
                                {t('แก้ไข', 'Edit')}
                            </button>
                        )}
                    </div>
                ))}
            </div>
            <dialog
                ref={dialog}
                aria-label={t('ข้อมูลบทเรียน', 'Lecture')}
                onCancel={(e) => {
                    if (busy) e.preventDefault()
                }}
            >
                <div className="space-y-5">
                    <h3 className="font-semibold text-xl">
                        {editing
                            ? t('แก้ไขบทเรียน', 'Edit lecture')
                            : t('เพิ่มบทเรียน', 'Add lecture')}
                    </h3>
                    <Fields draft={draft} set={set} />
                    <label className="flex gap-2 text-sm">
                        <input
                            type="checkbox"
                            checked={draft.published}
                            onChange={(e) => set({ ...draft, published: e.target.checked })}
                        />
                        {t('เผยแพร่', 'Publish')}
                    </label>
                    {error && (
                        <p role="alert" className="risk text-sm">
                            {error}
                        </p>
                    )}
                    <div className="flex justify-end gap-3">
                        <button
                            className="btn-cyber-outline"
                            type="button"
                            disabled={busy}
                            onClick={() => dialog.current?.close()}
                        >
                            {t('ยกเลิก', 'Cancel')}
                        </button>
                        <button
                            className={primary}
                            type="button"
                            disabled={
                                busy ||
                                !Number.isInteger(+draft.lecture_week) ||
                                +draft.lecture_week < 1 ||
                                +draft.lecture_week > 52
                            }
                            onClick={save}
                        >
                            {t('บันทึกบทเรียน', 'Save lecture')}
                        </button>
                    </div>
                </div>
            </dialog>
        </Section>
    )
}

'use client'
import { useState, useRef, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
    Archive,
    Trash2,
    LockKeyhole,
    Globe,
    TriangleAlert,
} from 'lucide-react'
import { CheckIcon } from '@/components/exercise-hub/icons'
import { Loading, useConsole } from './ConsoleShell'
import {
    Section,
    DraftLessons,
    ExistingLessons,
    input,
    primary,
} from './Lessons'
import { api } from '@/lib/api-client'
import { useData } from '@/hooks/useData'
import { manager } from '@/lib/course-permissions'

import type {
    Course,
    CourseStatus as Status
} from '@/type/course'

import type {
    Lecture as Lesson,
    LectureDraft as Draft
} from '@/type/lecture'
export function CourseEditor({ id }: { id?: number }) {
    return id ? <Edit id={id} /> : <Editor />
}
function Edit({ id }: { id: number }) {
    const c = useData<Course>(
        `/api/courses/${id}`
    ),
        l = useData<Lesson[]>(
            `/api/courses/${id}/lectures`
        )
    if (!c.data || !l.data)
        return (
            <Loading
                error={c.error || l.error}
                retry={() => {
                    c.retry()
                    l.retry()
                }}
            />
        )
    return <Editor course={c.data} initial={l.data} />
}
function Editor({
    course,
    initial = [],
}: {
    course?: Course
    initial?: Lesson[]
}) {
    const { user, t } = useConsole()
    const router = useRouter()
    const [name, setName] = useState(course?.course_name ?? ''),
        [status, change] = useState<Status>(course?.course_status ?? 'unavailable')
    const [year, setYear] = useState(''),
        [term, setTerm] = useState('')
    const [rows, setRows] = useState<Draft[]>()
    const [error, fail] = useState(''),
        [busy, wait] = useState(false)
    const allowed = course
        ? manager(user, course)
        : ['admin', 'teacher'].includes(user.role)
    const title = course
        ? allowed
            ? t('แก้ไขคอร์ส', 'Edit course')
            : t('รายละเอียดคอร์ส', 'Course details')
        : t('สร้างคอร์สใหม่', 'New course')
    async function save(e: FormEvent) {
        e.preventDefault()
        if (!allowed || busy) return
        fail('')
        wait(true)
        try {
            if (!name.trim()) throw Error(t('กรุณาระบุชื่อคอร์ส', 'Enter a course name'))
            if (Boolean(year) !== Boolean(term.trim()))
                throw Error(t('กรุณาระบุทั้งปีและภาคเรียน', 'Provide both year and semester'))
            if (
                rows &&
                (rows.length !== 16 || rows.some(l => Number(l.lecture_week) > 16) || new Set(rows.map((l) => Number(l.lecture_week))).size !== 16)
            )
                throw Error(t('กรุณาระบุสัปดาห์ที่ 1 ถึง 16 ให้ครบ', 'Enter each week from 1 to 16 once'))
            const data = { course_name: name.trim(), course_status: status }
            await api<Course>(
                course
                    ? `/api/courses/${course.id}`
                    : '/api/courses',

                course ? 'PUT' : 'POST',

                course
                    ? data
                    : {
                        ...data,

                        ...(year
                            ? {
                                academic_year: Number(year),
                                semester: term.trim()
                            }
                            : {}),

                        lectures: rows
                    }
            )
            router.push('/console')
        } catch (e) {
            fail((e as Error).message)
            wait(false)
        }
    }
    if (!course && !allowed)
        return (
            <div role="alert">
                {t('คุณไม่มีสิทธิ์สร้างคอร์ส', 'You cannot create courses')} ·{' '}
                <Link href="/console" className="accent">
                    Console
                </Link>
            </div>
        )
    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div>
                <div className="text-muted text-xs font-mono mb-4 break-words">
                    <Link href="/console">Console</Link> /{' '}
                    {course && course.course_name + ' / '}
                    <span className="accent">{title}</span>
                </div>
                <h1 className="font-display font-bold text-4xl sm:text-5xl tracking-tight">
                    {title}
                </h1>
                <p className="text-muted mt-3 text-sm">
                    {course?.archived_at
                        ? t('คอร์สในประวัติ เปิดดูได้อย่างเดียว', 'Archived course · read only')
                        : course
                            ? t(
                                'การเปลี่ยนสถานะคอร์สจะเก็บบทเรียนและผลการเรียนไว้',
                                'Lectures and results are kept when you close the course.',
                            )
                            : t(
                                'ตั้งชื่อและเตรียมบทเรียนก่อนเปิดให้ผู้เรียนเข้าถึง',
                                'Name the course and prepare lectures before opening it.',
                            )}
                </p>
            </div>
            <form id="course-form" onSubmit={save} className="space-y-6">
                <Section
                    n={1}
                    title={t('ข้อมูลคอร์ส', 'Course details')}
                    hint={
                        course?.semester
                            ? t('เทอม ', 'Term ') +
                            course.semester +
                            ' / ' +
                            course.academic_year
                            : t(
                                'ข้อมูลที่แสดงในหน้าคอร์สของผู้เรียน',
                                'What students see in My courses.',
                            )
                    }
                >
                    <fieldset
                        disabled={!allowed || busy}
                        className="space-y-5 text-sm min-w-0"
                    >
                        <label className="block font-semibold">
                            {t('ชื่อคอร์ส', 'Course name')} <span className="risk">*</span>
                            <input
                                required
                                maxLength={200}
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Server-Side Web Development"
                                className={input}
                            />
                        </label>
                        {!course && (
                            <div className="grid grid-cols-2 gap-4">
                                <label>
                                    {t('ปีการศึกษา', 'Academic year')}
                                    <input
                                        type="number"
                                        min={1900}
                                        max={3000}
                                        placeholder="2569"
                                        className={input}
                                        value={year}
                                        onChange={(e) => setYear(e.target.value)}
                                    />
                                </label>
                                <label>
                                    {t('ภาคเรียน', 'Semester')}
                                    <input
                                        maxLength={24}
                                        placeholder="1"
                                        className={input}
                                        value={term}
                                        onChange={(e) => setTerm(e.target.value)}
                                    />
                                </label>
                            </div>
                        )}
                        <fieldset>
                            <legend className="mb-2 font-semibold">
                                {t('สถานะคอร์ส', 'Status')}
                            </legend>
                            <div className="grid sm:grid-cols-2 gap-3">
                                {(['available', 'unavailable'] as const).map((v) => {
                                    const open = v === 'available',
                                        Icon = open ? Globe : LockKeyhole
                                    return (
                                        <button
                                            key={v}
                                            type="button"
                                            aria-pressed={status === v}
                                            onClick={() => change(v)}
                                            className={
                                                'rounded-xl border p-4 text-left ' +
                                                (status === v
                                                    ? 'border-accent-cyan bg-accent-cyan/5 ring-1 ring-accent-cyan/40'
                                                    : 'border-ink/10 hover:border-ink/25')
                                            }
                                        >
                                            <span className="flex items-center gap-2 font-semibold">
                                                <Icon size={17} />
                                                {open ? t('เปิดสอน', 'Open') : t('ปิดคอร์ส', 'Closed')}
                                                <span className="ml-auto accent">
                                                    {status === v && <CheckIcon />}
                                                </span>
                                            </span>
                                            <span className="text-muted text-xs mt-2 block">
                                                {open
                                                    ? t(
                                                        'ผู้เรียนที่ลงทะเบียนเข้าถึงบทเรียนได้',
                                                        'Enrolled students can access lectures.',
                                                    )
                                                    : t(
                                                        'ปิดการเข้าถึงของผู้เรียนและเก็บผลการเรียนไว้',
                                                        'Hide lectures and retain results.',
                                                    )}
                                            </span>
                                        </button>
                                    )
                                })}
                            </div>
                        </fieldset>
                    </fieldset>
                </Section>
                {!course && <DraftLessons rows={rows} set={setRows} />}
            </form>
            {course && (
                <>
                    <ExistingLessons
                        id={course.id}
                        initial={initial}
                        archived={!!course.archived_at}
                    />
                    <p className="text-sm text-muted">
                        {t('ผู้เรียนที่ลงทะเบียนอยู่', 'Active enrolments')} ·{' '}
                        {course._count.enrolls}
                    </p>
                </>
            )}
            {error && (
                <p role="alert" className="risk text-sm">
                    {error}
                </p>
            )}
            <div className="flex justify-between gap-3">
                <Link href="/console" className="btn-cyber-outline">
                    {allowed ? t('ยกเลิก', 'CANCEL') : t('กลับ', 'BACK')}
                </Link>
                {allowed && (
                    <button
                        type="submit"
                        form="course-form"
                        disabled={busy}
                        className={primary}
                    >
                        {busy
                            ? '…'
                            : course
                                ? t('บันทึกการแก้ไข', 'SAVE_CHANGES')
                                : t('สร้างคอร์ส', 'CREATE_COURSE')}
                    </button>
                )}
            </div>
            {course && allowed && !busy && (
                <Retire
                    c={course}
                    dirty={status !== course.course_status || name !== course.course_name}
                />
            )}
        </div>
    )
}
function Retire({ c, dirty }: { c: Course; dirty: boolean }) {
    const { t } = useConsole(),
        router = useRouter()
    const dialog = useRef<HTMLDialogElement>(null)
    const [remove, setRemove] = useState(false),
        [text, type] = useState(''),
        [error, fail] = useState(''),
        [busy, wait] = useState(false)
    const blocked = dirty || c.course_status === 'available'
    function ask(del: boolean) {
        setRemove(del)
        type('')
        fail('')
        dialog.current?.showModal()
    }
    async function confirm() {
        if (blocked || busy || text !== c.course_name) return
        wait(true)
        try {
            await api(
                remove
                    ? `/api/courses/${c.id}`
                    : `/api/courses/${c.id}/archive`,

                remove ? 'DELETE' : 'POST'
            )
            router.push('/console')
        } catch (e) {
            fail((e as Error).message)
            wait(false)
        }
    }
    const archive = t('เก็บเข้าประวัติ', 'Archive'),
        del = t('ลบคอร์ส', 'Delete course')
    return (
        <section className="rounded-xl border border-rose-500/30 p-5 space-y-3">
            <h2 className="flex gap-2 items-center risk font-semibold">
                <TriangleAlert size={17} />
                {t('ดำเนินการกับคอร์ส', 'Danger zone')}
            </h2>
            <p className="text-sm text-muted">
                {blocked
                    ? t('ปิดคอร์สและบันทึกก่อนดำเนินการ', 'Close and save the course first.')
                    : t(
                        'ลบได้เฉพาะคอร์สที่ไม่เคยมีการลงทะเบียนหรือส่งงาน หากจบเทอมแล้วให้เก็บเข้าประวัติ',
                        'Only unused courses can be removed. Archive completed terms.',
                    )}
            </p>
            <div className="flex flex-wrap gap-3">
                <button
                    className="btn-cyber-outline gap-2"
                    disabled={blocked}
                    onClick={() => ask(false)}
                >
                    <Archive size={15} />
                    {archive}
                </button>
                <button
                    className="btn-cyber-outline gap-2 risk"
                    disabled={blocked || c._count.enrolls > 0}
                    onClick={() => ask(true)}
                >
                    <Trash2 size={15} />
                    {del}
                </button>
            </div>
            <dialog
                ref={dialog}
                aria-labelledby="confirm-title"
                onCancel={(e) => {
                    if (busy) e.preventDefault()
                }}
            >
                <h2 className="text-xl font-bold mb-3" id="confirm-title">
                    {remove ? del : archive}
                </h2>
                <p className="text-muted text-sm mb-4">
                    {t(
                        'คอร์สจะออกจากรายการปัจจุบันและเปิดอ่านได้ในประวัติ โดยจะกลับมาแก้ไขไม่ได้',
                        'This course moves to read-only history. You cannot reopen it here.',
                    )}
                </p>
                <label className="text-sm">
                    {t('พิมพ์ชื่อคอร์สเพื่อยืนยัน', 'Type the name to confirm')}{' '}
                    <b className="break-all">{c.course_name}</b>
                    <input
                        autoComplete="off"
                        value={text}
                        onChange={(e) => type(e.target.value)}
                        className={input}
                    />
                </label>
                {error && (
                    <p className="risk" role="alert">
                        {error}
                    </p>
                )}
                <div className="flex justify-end gap-3 mt-5">
                    <button
                        disabled={busy}
                        className="btn-cyber-outline"
                        onClick={() => dialog.current?.close()}
                    >
                        {t('ยกเลิก', 'Cancel')}
                    </button>
                    <button
                        disabled={busy || text !== c.course_name}
                        onClick={confirm}
                        className="bg-rose-700 text-white rounded-lg px-4 text-sm"
                    >
                        {remove ? del : archive}
                    </button>
                </div>
            </dialog>
        </section>
    )
}

'use client'
import { useState } from 'react'
import Link from 'next/link'
import {
    Archive,
    BookOpen,
    GraduationCap,
    Plus,
    Users,
    CalendarDays,
    Layers3,
    ArrowUpRight,
} from 'lucide-react'
import { Tile } from '@/components/exercise-hub/StatTiles'
import { SearchIcon } from '@/components/exercise-hub/icons'
import { useConsole, Loading } from './ConsoleShell'
import { useData } from '@/hooks/useData'
import type { Course } from '@/type/course'
import { manager } from '@/lib/course-permissions'
function Card({ c }: { c: Course }) {
    const { t, user, lang } = useConsole()
    const open = c.course_status === 'available'
    return (
        <article className="cyber-card p-5 md:p-6 flex flex-col gap-5">
            <div className="flex justify-between items-center gap-2">
                <span
                    className={
                        'rounded-full px-3 py-1 font-semibold text-xs flex gap-2 items-center ' +
                        (open ? 'bg-emerald-500/10 good' : 'bg-ink/5 text-muted')
                    }
                >
                    <span className="size-1.5 bg-current rounded-full" />
                    {c.archived_at
                        ? t('เก็บแล้ว', 'Archived')
                        : open
                            ? t('เปิดสอน', 'Available')
                            : t('ปิดอยู่', 'Unavailable')}
                </span>
                <span className="text-xs text-muted font-mono">
                    {c.semester
                        ? t('เทอม ', 'Term ') + c.semester + ' / ' + c.academic_year
                        : 'ID ' + c.id}
                </span>
            </div>
            <div className="flex-1">
                <h3 className="font-display font-bold text-2xl leading-tight tracking-tight">
                    {c.course_name}
                </h3>
                <p className="flex items-center gap-2 text-muted text-xs mt-3">
                    <CalendarDays size={14} />
                    {t('สร้างเมื่อ', 'Created')}{' '}
                    {new Date(c.created_at).toLocaleDateString(
                        lang === 'th' ? 'th-TH' : 'en-GB',
                        { day: 'numeric', month: 'short', year: 'numeric' },
                    )}
                </p>
            </div>
            <div className="grid grid-cols-2 border-y border-ink/10 py-4 text-sm gap-3">
                {(
                    [
                        [BookOpen, t('บทเรียน', 'Lectures'), c._count.lectures],
                        [Users, t('ผู้เรียน', 'Students'), c._count.enrolls],
                    ] as const
                ).map(([Icon, label, n]) => (
                    <div
                        key={String(label)}
                        className="flex gap-2 items-center text-muted"
                    >
                        <Icon size={16} />
                        {String(label)}
                        <b className="ml-auto text-ink font-mono">{String(n)}</b>
                    </div>
                ))}
            </div>
            <div className="flex gap-4 accent text-sm font-semibold">{c.permissions?.canManageStudents&&<Link href={`/console/${c.id}/students`}>{t("ผู้เรียน","Roster")}</Link>}<Link href={`/console/${c.id}/exercises`}>{t("จัดการโจทย์","Exercises")}</Link></div>
            <Link
                className="btn-cyber-outline gap-2 self-end"
                href={'/console/' + c.id + '/edit'}
            >
                {manager(user, c)
                    ? t('แก้ไขคอร์ส', 'EDIT_COURSE')
                    : t('ดูรายละเอียด', 'VIEW_COURSE')}
                <ArrowUpRight size={16} />
            </Link>
        </article>
    )
}
export function CourseList() {
    const { t, user } = useConsole()
    const [tab, setTab] = useState('all'),
        [q, search] = useState(''),
        [page, setPage] = useState(1)
    const archived = tab === 'archive'
    const { data: rows, ...status } = useData<Course[]>(
        `/api/courses?archived=${archived}&page=${page}`
    )
    const list = rows ?? []
    const open = list.filter((c) => c.course_status === 'available').length
    const filtered = list.filter(
        (c) =>
            (archived || tab === 'all' || tab === c.course_status) &&
            c.course_name.toLowerCase().includes(q.trim().toLowerCase()),
    )
    const stats = [
        [Layers3, t('จำนวนคอร์ส', 'Courses'), list.length],
        [GraduationCap, t('เปิดสอน', 'Available'), open],
        [
            Users,
            t('ผู้ลงทะเบียน', 'Enrolments'),
            list.reduce((n, c) => n + c._count.enrolls, 0),
        ],
        [
            BookOpen,
            t('บทเรียน', 'Lectures'),
            list.reduce((n, c) => n + c._count.lectures, 0),
        ],
    ] as const
    return (
        <div className="space-y-7">
            <div className="flex flex-wrap gap-5 items-center justify-between">
                <div>
                    <h1 className="font-display font-bold text-4xl sm:text-5xl tracking-tight">
                        {t('จัดการคอร์สเรียน', 'Console')}
                    </h1>
                    <p className="text-muted mt-3 text-sm">
                        {t(
                            'รายวิชาที่คุณดูแล พร้อมจำนวนผู้เรียนและบทเรียน',
                            'Manage your courses and weekly lectures.',
                        )}
                    </p>
                </div>
                {['admin', 'teacher'].includes(user.role) && (
                    <Link
                        href="/console/new"
                        className="btn-cyber px-6 py-3.5 gap-2 text-sm"
                    >
                        <Plus size={17} />
                        {t('สร้างคอร์ส', 'NEW_COURSE')}
                    </Link>
                )}
            </div>
            {rows && (
                <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {stats.map(([Icon, label, count]) => (
                        <div key={label} className="relative">
                            <Tile label={label} delay={0} unit="">
                                {count}
                            </Tile>
                            <Icon className="absolute right-4 bottom-6 accent" size={22} />
                        </div>
                    ))}
                </section>
            )}
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="flex items-center flex-wrap gap-2">
                    {[
                        ['all', t('ทั้งหมด', 'All')],
                        ['available', t('เปิดสอน', 'Open')],
                        ['unavailable', t('ปิดอยู่', 'Closed')],
                        ['archive', t('ประวัติ', 'Archive')],
                    ].map(([key, label]) => (
                        <button
                            key={key}
                            aria-pressed={tab === key}
                            className={
                                'rounded-lg px-3 py-2 text-sm font-semibold inline-flex items-center gap-2 ' +
                                (tab === key
                                    ? 'bg-accent-cyan/10 accent ring-1 ring-accent-cyan/40'
                                    : 'text-muted hover:bg-ink/5')
                            }
                            onClick={() => {
                                if (archived !== (key === 'archive')) setPage(1)
                                setTab(key)
                            }}
                        >
                            {key === 'archive' && <Archive size={15} />}
                            {label}
                        </button>
                    ))}
                </div>
                <label className="relative">
                    <span className="absolute left-3 top-3 text-muted">
                        <SearchIcon />
                    </span>
                    <input
                        type="search"
                        aria-label={t('ค้นหา', 'Search')}
                        value={q}
                        onChange={(e) => search(e.target.value)}
                        className="cyber-input w-full pl-10 pr-3 py-2.5 text-sm"
                        placeholder={t('ค้นหาชื่อคอร์สในหน้านี้', 'Search this page')}
                    />
                </label>
            </div>
            {!rows ? (
                <Loading {...status} />
            ) : (
                <>
                    <div className="flex items-center gap-4">
                        <h2 className="font-display font-semibold text-xl">
                            {archived
                                ? t('ประวัติคอร์ส', 'Archived courses')
                                : t('คอร์สของคุณ', 'Your courses')}
                        </h2>
                        <div className="h-px bg-ink/10 flex-1" />
                        <span className="text-xs text-muted">
                            {t('แสดง', 'Showing')} {filtered.length} / {list.length}{' '}
                            {t('ในหน้านี้', 'on this page')}
                        </span>
                    </div>
                    {filtered.length ? (
                        <section className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
                            {filtered.map((c) => (
                                <Card key={c.id} c={c} />
                            ))}
                        </section>
                    ) : (
                        <div className="cyber-card p-10 text-center text-muted">
                            {t('ไม่พบคอร์สในรายการนี้', 'No matching courses')}
                        </div>
                    )}
                    {(page > 1 || list.length === 50) && (
                        <div className="flex gap-5 justify-center items-center text-sm">
                            <button
                                className="btn-cyber-outline"
                                disabled={page === 1}
                                onClick={() => setPage(page - 1)}
                            >
                                ← {t('ก่อนหน้า', 'Previous')}
                            </button>
                            {page}
                            <button
                                className="btn-cyber-outline"
                                disabled={list.length < 50}
                                onClick={() => setPage(page + 1)}
                            >
                                {t('ถัดไป', 'Next')} →
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    )
}

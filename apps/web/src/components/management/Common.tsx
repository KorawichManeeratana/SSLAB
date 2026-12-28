'use client'
import Link from 'next/link'
import { useState, type ReactNode } from 'react'
import { useData } from '@/hooks/useData'
import type { Course } from '@/type/course'
import { Loading, useConsole } from '../course-console/ConsoleShell'
import { api } from '@/lib/api-client'
export const field = 'cyber-input w-full px-3 py-2.5 mt-1 text-sm'
export const primary = 'btn-cyber gap-2 px-6 py-3 text-sm'
export function Page({
  id,
  students,
  children,
}: {
  id: number
  students?: boolean
  children: (archived: boolean) => ReactNode
}) {
  const { t } = useConsole()
  const course = useData<Course>('/api/courses/' + id)
  if (!course.data) return <Loading {...course} />
  if (students && !course.data.permissions?.canManageStudents) {
    return (
      <div role="alert">
        {t('เฉพาะอาจารย์ประจำวิชาและผู้ดูแลระบบเท่านั้นที่จัดการผู้เรียนได้', 'Only course teachers and admins can manage students.')}
        {' · '}<Link className="accent" href="/console">Console</Link>
      </div>
    )
  }
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-wrap gap-3 text-sm">
        <Link href="/console" className="accent">
          Console
        </Link>{' '}
        /{' '}
        <Link href={'/console/' + id + '/edit'}>{course.data.course_name}</Link>
      </div>
      <h1 className="text-4xl font-display font-bold">
        {students ? t('จัดการผู้เรียน', 'Roster') : t('จัดการโจทย์', 'Exercises')}
      </h1>
      {course.data.archived_at && (
        <p className="text-muted">
          {t('ประวัติคอร์ส · อ่านอย่างเดียว', 'Archived · read only')}
        </p>
      )}
      {children(!!course.data.archived_at)}
    </div>
  )
}
export function Pager({
  page,
  set,
  total,
}: {
  page: number
  set: (n: number) => void
  total: number
}) {
  if (page === 1 && total <= 25) return null
  return (
    <div className="flex items-center justify-center gap-5">
      <button
        className="btn-cyber-outline"
        disabled={page === 1}
        onClick={() => set(page - 1)}
      >
        ←
      </button>
      {page}
      <button
        className="btn-cyber-outline"
        disabled={total <= 25}
        onClick={() => set(page + 1)}
      >
        →
      </button>
    </div>
  )
}
export function useAction() {
  const [busy, wait] = useState(false),
    [error, fail] = useState('')
  async function run<T>(
    path: string,
    method: 'POST' | 'PUT' | 'DELETE',
    body: unknown,
    done: (v: T) => void,
  ) {
    if (busy) return
    wait(true)
    fail('')
    try {
      done(await api<T>(path, method, body))
    } catch (e) {
      fail((e as Error).message)
    } finally {
      wait(false)
    }
  }
  return { run, busy, error, fail }
}

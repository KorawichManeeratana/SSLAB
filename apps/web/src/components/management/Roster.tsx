'use client'
import { useState } from 'react'
import { field, Page, Pager, primary, useAction } from './Common'
import { useData } from '@/hooks/useData'
import { Loading, useConsole } from '../course-console/ConsoleShell'
type Person = {
  id: number
  student_code: string
  first_name: string
  last_name: string
  user_status: string
}
type Candidate = Person & { enrolls: { enroll_status: string }[] }
type Entry = { id: number; user: Person; enroll_status: string }
export function Roster({ courseId }: { courseId: number }) {
  return (
    <Page id={courseId} students>
      {(locked) => (
        <Students
          locked={locked}
          url={'/api/courses/' + courseId + '/students'}
        />
      )}
    </Page>
  )
}
function Students({ locked, url }: { locked: boolean; url: string }) {
  const { t } = useConsole(),
    { run, error, busy, fail } = useAction()
  const [code, input] = useState(''),
    [found, show] = useState<Candidate[]>(),
    [page, set] = useState(1),
    [q, search] = useState(''),
    [status, filter] = useState('all')
  const list = useData<Entry[]>(
    url + '?' + new URLSearchParams({ page: String(page), q, status }),
  )
  function change(p: Person, active: boolean) {
    const label = active
      ? t('เพิ่มผู้เรียน', 'Enrol')
      : t('ถอนผู้เรียนและเก็บประวัติ', 'Withdraw and retain history')
    if (
      window.confirm(
        label +
          ' · ' +
          p.student_code +
          ' ' +
          p.first_name +
          ' ' +
          p.last_name +
          '?',
      )
    )
      run(
        url,
        'POST',
        { userId: p.id, status: active ? 'active' : 'unactive' },
        () => {
          show(undefined)
          input('')
          if (active) {
            search('')
            filter('all')
          }
          set(1)
          list.retry()
        },
      )
  }
  return (
    <>
      {!locked && (
        <section className="cyber-card p-5 space-y-4">
          <h2 className="text-lg font-semibold">
            {t('เพิ่มผู้เรียนด้วยรหัสนักศึกษา', 'Enrol by student ID')}
          </h2>
          <form
            className="flex gap-3 flex-wrap"
            onSubmit={(e) => {
              e.preventDefault()
              show(undefined)
              run<Candidate[]>(url + '/search', 'POST', { code }, show)
            }}
          >
            <input
              required
              disabled={busy}
              maxLength={80}
              className={field + ' flex-1 min-w-40'}
              placeholder={t('รหัสนักศึกษาแบบเต็ม', 'Exact student ID')}
              value={code}
              onChange={(e) => {
                input(e.target.value)
                show(undefined)
                fail('')
              }}
            />
            <button disabled={busy} className={primary}>
              {t('ค้นหาบัญชี', 'Find account')}
            </button>
          </form>
          {found?.length === 0 && (
            <p>{t('ไม่พบบัญชีที่เพิ่มได้', 'No eligible account')}</p>
          )}
          {found?.map((p) => (
            <div key={p.id} className="flex flex-wrap gap-3 items-center">
              {p.student_code} · {p.first_name} {p.last_name}
              {p.enrolls[0]?.enroll_status === 'active' ? (
                <span className="good">{t('ลงทะเบียนแล้ว', 'Enrolled')}</span>
              ) : (
                <button
                  disabled={busy}
                  onClick={() => change(p, true)}
                  className="btn-cyber-outline"
                >
                  + {t('เพิ่มเข้าคอร์ส', 'Enrol')}
                </button>
              )}
            </div>
          ))}
        </section>
      )}
      {error && (
        <p role="alert" className="risk">
          {error}
        </p>
      )}
      <div className="flex gap-3 flex-wrap">
        <form
          className="flex flex-1 gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            search(String(new FormData(e.currentTarget).get('q')))
            set(1)
          }}
        >
          <input
            className={field}
            name="q"
            key={q}
            defaultValue={q}
            maxLength={100}
            placeholder={t('ชื่อหรือรหัสในคอร์ส', 'Name or ID')}
          />
          <button className="btn-cyber-outline">{t('กรอง', 'Filter')}</button>
        </form>
        <select
          className="cyber-input p-3"
          value={status}
          onChange={(e) => {
            filter(e.target.value)
            set(1)
          }}
        >
          <option value="all">{t('ทุกสถานะ', 'All')}</option>
          <option value="active">{t('กำลังเรียน', 'Active')}</option>
          <option value="unactive">{t('ถอนแล้ว', 'Withdrawn')}</option>
        </select>
      </div>
      {!list.data ? (
        <Loading {...list} />
      ) : (
        <>
          <div className="cyber-card divide-y divide-ink/10">
            {!list.data.length && (
              <p className="p-6">{t('ไม่พบรายชื่อ', 'No matches')}</p>
            )}
            {list.data.slice(0, 25).map(({ user: p, enroll_status: s, id }) => (
              <div key={id} className="flex flex-wrap items-center gap-3 p-5">
                <span className="font-mono accent">{p.student_code}</span>
                <b className="flex-1 min-w-32">
                  {p.first_name} {p.last_name}
                </b>
                <span className={s === 'active' ? 'good' : 'text-muted'}>
                  {s === 'active'
                    ? t('กำลังเรียน', 'Active')
                    : t('ถอนแล้ว', 'Withdrawn')}
                </span>
                {!locked && (
                  <button
                    className="btn-cyber-outline"
                    disabled={
                      busy || (s !== 'active' && p.user_status !== 'available')
                    }
                    onClick={() => change(p, s !== 'active')}
                  >
                    {s === 'active'
                      ? t('ถอนออก', 'Withdraw')
                      : t('ลงทะเบียนใหม่', 'Restore')}
                  </button>
                )}
              </div>
            ))}
          </div>
          <Pager page={page} set={set} total={list.data.length} />
        </>
      )}
    </>
  )
}

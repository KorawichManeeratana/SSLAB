'use client'
import { useState } from 'react'
import { field, Page, Pager, primary, useAction } from './Common'
import { useData } from '@/hooks/useData'
import { Loading, useConsole } from '../course-console/ConsoleShell'
import type { Lecture } from '@/type/lecture'
import type { ExerciseInput } from '@/app/schemas/manage.schema'
type Summary = Pick<
  ExerciseInput,
  'exc_name' | 'exc_type' | 'exc_engine' | 'exc_status' | 'exc_difficulty'
> & {
  id: number
  lecture: { lecture_week: string }
  _count: { userExercise: number }
}
type Detail = ExerciseInput & {
  id: number
  exc_update: string
  _count: { userExercise: number }
}
type Attempt = {
  id: number
  user: { student_code: string }
  created_at: string
  score: number
  verdict: string
  attempt_number: number
  code: string | null
}
export function Problems({ courseId }: { courseId: number }) {
  const base = '/api/courses/' + courseId
  const lessons = useData<Lecture[]>(base + '/lectures')
  return (
    <Page id={courseId}>
      {(locked) =>
        lessons.data ? (
          <Catalog
            locked={locked}
            weeks={lessons.data}
            url={base + '/exercises'}
          />
        ) : (
          <Loading {...lessons} />
        )
      }
    </Page>
  )
}
type Props = { locked: boolean; weeks: Lecture[]; url: string }
function Catalog(props: Props) {
  const { t } = useConsole()
  const { locked, weeks, url } = props
  const [page, set] = useState(1),
    [q, search] = useState(''),
    [lecture, filter] = useState(''),
    [edit, open] = useState<number>()
  const rows = useData<Summary[]>(
    url +
      '?' +
      new URLSearchParams({
        q,
        page: String(page),
        ...(lecture ? { lecture } : {}),
      }),
  )
  const close = () => {
    open(undefined)
    rows.retry()
  }
  if (edit !== undefined)
    return edit ? (
      <Existing {...props} url={url + '/' + edit} close={close} />
    ) : (
      <Editor
        {...props}
        close={close}
        initial={Number(lecture) || weeks[0]?.id}
      />
    )
  return (
    <>
      <div className="flex gap-3 flex-wrap">
        <select
          className="cyber-input p-3"
          value={lecture}
          onChange={(e) => {
            filter(e.target.value)
            set(1)
          }}
        >
          <option value="">{t('ทุกสัปดาห์', 'All weeks')}</option>
          <Options weeks={weeks} />
        </select>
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
            defaultValue={q}
            maxLength={100}
            placeholder={t('ชื่อโจทย์', 'Exercise name')}
          />
          <button className="btn-cyber-outline">{t('ค้นหา', 'Search')}</button>
        </form>
        {!locked && (
          <button
            disabled={!weeks.length}
            className={primary}
            onClick={() => open(0)}
          >
            + {t('สร้างโจทย์', 'New exercise')}
          </button>
        )}
      </div>
      {!weeks.length && (
        <p>{t('กรุณาสร้างบทเรียนก่อน', 'Create a lesson first')}</p>
      )}
      {!rows.data ? (
        <Loading {...rows} />
      ) : (
        <>
          <div className="space-y-3">
            {!rows.data.length && <p>{t('ไม่พบโจทย์', 'No exercises')}</p>}
            {rows.data.slice(0, 25).map((x) => (
              <button
                key={x.id}
                onClick={() => open(x.id)}
                className="cyber-card w-full text-left flex items-center flex-wrap gap-4 p-5"
              >
                <span className="accent font-mono">
                  W{x.lecture.lecture_week}
                </span>
                <div className="flex-1 min-w-40 break-words">
                  <b>{x.exc_name}</b>
                  <p className="text-sm text-muted">
                    {x.exc_engine} · {x.exc_type} · {x.exc_difficulty}
                  </p>
                </div>
                <span>
                  {x._count.userExercise} {t('ครั้งที่ส่ง', 'submissions')}
                </span>
                <span
                  className={
                    x.exc_status === 'available' ? 'good' : 'text-muted'
                  }
                >
                  {x.exc_status === 'available'
                    ? t('เผยแพร่', 'Published')
                    : t('ซ่อน', 'Hidden')}{' '}
                  →
                </span>
              </button>
            ))}
          </div>
          <Pager page={page} set={set} total={rows.data.length} />
        </>
      )}
    </>
  )
}
function Options({ weeks }: { weeks: Lecture[] }) {
  return weeks.map((x) => (
    <option value={x.id} key={x.id}>
      {x.lecture_week} · {x.lecture_name}
    </option>
  ))
}
type EditProps = Props & { close: () => void }
function Existing(props: EditProps) {
  const row = useData<Detail>(props.url)
  return row.data ? (
    <Editor {...props} x={row.data} />
  ) : (
    <>
      <button onClick={props.close}>←</button>
      <Loading {...row} />
    </>
  )
}
function History({ url }: { url: string }) {
  const [page, set] = useState(1)
  const rows = useData<Attempt[]>(url + '/history?page=' + page)
  if (!rows.data) return <Loading {...rows} />
  return (
    <section className="cyber-card p-5 space-y-3">
      {rows.data.slice(0, 25).map((x) => (
        <details key={x.id}>
          <summary className="cursor-pointer">
            {x.user.student_code} · #{x.attempt_number} ·{' '}
            {new Date(x.created_at).toLocaleString()} · {x.verdict} · {x.score}
          </summary>
          <pre className="overflow-auto max-h-80 p-4">{x.code}</pre>
        </details>
      ))}
      <Pager page={page} set={set} total={rows.data.length} />
    </section>
  )
}
function local(value?: string | null) {
  if (!value) return ''
  const date = new Date(value)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, -1)
}
const example = [
  {
    case_name: 'List',
    method: 'GET',
    path: '/items',
    expected_status: 200,
    expected_body: [],
    order_matters: true,
  },
]
function Editor({
  url,
  locked,
  weeks,
  x,
  close,
  initial,
}: EditProps & { x?: Detail; initial?: number }) {
  const { t } = useConsole(),
    { run, busy, error, fail } = useAction()
  const [engine, choose] = useState(x?.exc_engine ?? 'QUERY'),
    [history, toggle] = useState(false)
  const frozen = !!x?._count.userExercise
  const cases = x?.testcases.map(
    ({
      case_name,
      method,
      path,
      headers,
      body,
      expected_status,
      expected_body,
      order_matters,
    }) => ({
      case_name,
      method,
      path,
      headers,
      body,
      expected_status,
      expected_body,
      order_matters,
    }),
  )
  function save(form: HTMLFormElement) {
    const fields = new FormData(form)
    const get = (k: string) => String(fields.get(k) ?? '')
    const data = {
      exc_name: get('name'),
      exc_description: get('description'),
      exc_deadline: frozen && x ? x.exc_deadline : get('deadline')
        ? new Date(get('deadline')).toISOString()
        : null,
      exc_status: get('status'),
    }
    let testcases
    try {
      testcases = frozen
        ? cases
        : engine === 'HTTP'
          ? JSON.parse(get('cases'))
          : []
    } catch {
      return fail(t('Test Cases ต้องเป็น JSON', 'Invalid test case JSON'))
    }
    const grading =
      frozen && x
        ? {
            lecture_id: x.lecture_id,
            exc_type: x.exc_type,
            exc_difficulty: x.exc_difficulty,
            exc_engine: x.exc_engine,
            exc_schema: x.exc_schema,
            exc_seed: x.exc_seed,
            exc_solution: x.exc_solution,
            exc_anwser_field: x.exc_anwser_field ?? '',
            order_matters: x.order_matters,
            testcases,
          }
        : {
            lecture_id: Number(get('week')),
            exc_type: get('type'),
            exc_difficulty: get('level'),
            exc_engine: engine,
            exc_schema: get('schema'),
            exc_seed: get('seed'),
            exc_solution: get('solution'),
            exc_anwser_field: get('answer'),
            order_matters: fields.has('order'),
            testcases,
          }
    run(
      url,
      x ? 'PUT' : 'POST',
      { ...data, ...grading, ...(x ? { exc_update: x.exc_update } : {}) },
      close,
    )
  }
  return (
    <>
      <div className="flex justify-between">
        <button disabled={busy} onClick={close}>
          ← {t('รายการโจทย์', 'Exercises')}
        </button>
        {frozen && (
          <button className="accent" onClick={() => toggle(!history)}>
            {t('ประวัติการส่ง', 'Submissions')} ({x?._count.userExercise})
          </button>
        )}
      </div>
      {history && <History url={url} />}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!locked) save(e.currentTarget)
        }}
        className="cyber-card p-6"
      >
        <fieldset disabled={locked || busy} className="space-y-5 min-w-0">
          <label className="block">
            {t('ชื่อโจทย์', 'Name')}
            <input
              required
              name="name"
              className={field}
              maxLength={200}
              defaultValue={x?.exc_name}
            />
          </label>
          <label className="block">
            {t('คำอธิบาย', 'Description')}
            <textarea
              name="description"
              rows={5}
              className={field}
              defaultValue={x?.exc_description ?? ''}
            />
          </label>
          <div className="grid sm:grid-cols-2 gap-4">
            <label>
              {t('กำหนดส่งตามเวลาเครื่อง', 'Deadline (local)')}
              <input
                className={field}
                name="deadline" disabled={!!frozen}
                type="datetime-local"
                step="any"
                defaultValue={local(x?.exc_deadline)}
              />
            </label>
            <label>
              {t('สถานะ', 'Status')}
              <select
                className={field}
                name="status"
                defaultValue={x?.exc_status ?? 'unavailable'}
              >
                <option value="unavailable">{t('ซ่อน', 'Hidden')}</option>
                <option value="available">{t('เผยแพร่', 'Published')}</option>
              </select>
            </label>
          </div>
          {frozen && (
            <p className="accent">
              {t(
                'มีงานส่งแล้ว จึงล็อกข้อมูลด้านล่าง',
                'Grading settings locked after submission',
              )}
            </p>
          )}
          <fieldset
            className="grid sm:grid-cols-2 gap-4 min-w-0 disabled:opacity-70"
            disabled={frozen}
          >
            <label>
              {t('สัปดาห์', 'Week')}
              <select
                name="week"
                className={field}
                defaultValue={x?.lecture_id ?? initial}
              >
                <Options weeks={weeks} />
              </select>
            </label>
            <label>
              {t('ระดับ', 'Difficulty')}
              <select
                name="level"
                className={field}
                defaultValue={x?.exc_difficulty}
              >
                <option>novice</option>
                <option>adept</option>
                <option>expert</option>
              </select>
            </label>
            <label>
              {t('ประเภท', 'Type')}
              <select name="type" className={field} defaultValue={x?.exc_type}>
                <option>practice</option>
                <option>exam</option>
              </select>
            </label>
            <label>
              Engine
              <select
                className={field}
                value={engine}
                onChange={(e) => choose(e.target.value as Detail['exc_engine'])}
              >
                <option>QUERY</option>
                <option>HTTP</option>
              </select>
            </label>
            {(
              [
                ['schema', 'Schema', x?.exc_schema],
                ['seed', 'Seed', x?.exc_seed],
                ['answer', t('โค้ดเริ่มต้น', 'Starter code'), x?.exc_anwser_field],
                ['solution', t('เฉลย', 'Solution'), x?.exc_solution],
              ] as const
            ).map(([name, label, value]) => (
              <label key={name}>
                {label}
                <textarea
                  rows={6}
                  name={name}
                  required={name === 'solution' && engine === 'QUERY'}
                  className={field + ' font-mono'}
                  defaultValue={value ?? ''}
                />
              </label>
            ))}
            <label>
              <input
                name="order"
                type="checkbox"
                defaultChecked={x?.order_matters}
              />{' '}
              {t('ตรวจลำดับผลลัพธ์', 'Check result order')}
            </label>
            <label hidden={engine !== 'HTTP'} className="sm:col-span-2">
              HTTP Test Cases · JSON (
              {t(
                'ทุกเคสถูกซ่อนจากผู้เรียน',
                'All cases are hidden from learners',
              )}
              )
              <textarea
                className={field + ' font-mono'}
                name="cases"
                rows={12}
                defaultValue={JSON.stringify(
                  cases?.length ? cases : example,
                  null,
                  2,
                )}
              />
            </label>
          </fieldset>
          {error && (
            <p role="alert" className="risk">
              {error}
            </p>
          )}
          {!locked && (
            <div className="flex justify-between">
              <button className={primary}>{t('บันทึกโจทย์', 'Save')}</button>
              {x && !frozen && x.exc_status === 'unavailable' && (
                <button
                  type="button"
                  className="risk"
                  onClick={() => {
                    if (confirm(t('ลบโจทย์นี้ถาวร?', 'Delete permanently?')))
                      run(url, 'DELETE', { exc_update: x.exc_update }, close)
                  }}
                >
                  {t('ลบโจทย์', 'Delete')}
                </button>
              )}
            </div>
          )}
        </fieldset>
      </form>
    </>
  )
}

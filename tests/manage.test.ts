import { canAttempt, getExerciseById } from '../apps/web/src/app/repositories/exercise.repository'
import { createSubmission } from '../apps/web/src/app/repositories/submission.repository'
import { AuthorService } from '../apps/web/src/app/services/AuthorService'
import { RosterService } from '../apps/web/src/app/services/RosterService'
import {
  exercise,
  filters,
  update,
} from '../apps/web/src/app/schemas/manage.schema'
import test from 'node:test'
import assert from 'node:assert/strict'
import { PrismaClient } from '../packages/db/generated/prisma/client'
import { TeachingRepository } from '../apps/web/src/app/repositories/TeachingRepository'
import { CourseService } from '../apps/web/src/app/services/CourseService'
import { LectureService } from '../apps/web/src/app/services/LectureService'
import { courseInput } from '../apps/web/src/app/schemas/course.schema'

test('SSLAB Management – PostgreSQL', async (t) => {
  const url = process.env.DATABASE_URL
  assert(
    url && new URL(url).searchParams.get('schema') === 'sslab_test',
    'Use isolated ?schema=sslab_test',
  )
  const db = new PrismaClient({ datasourceUrl: url })
  t.after(async () => {
    await db.$disconnect()
  })
  const repo = new TeachingRepository(db)
  const courses = new CourseService(repo),
    lessons = new LectureService(repo)
  const user = (role: 'teacher' | 'student' | 'admin') =>
    db.users
      .create({
        data: {
          first_name: 'Test',
          last_name: 'Only',
          role,
          student_code: crypto.randomUUID(),
          password: '!',
        },
      })
      .then((u) => u.id)
  const owner = await user('teacher'),
    ta = await user('student'),
    student = await user('student')
  const input = courseInput.parse({
    course_name: 'SQL',
    academic_year: 2569,
    semester: '1',
  })
  const course = await courses.createCourse(owner, input)
  const id = course.id
  const rows = await lessons.getLectures(owner, id)
  const lectureId = rows[0].id
  const roster = new RosterService(repo),
    author = new AuthorService(repo)
  const f = filters.parse({})
  const code = (await db.users.findUniqueOrThrow({ where: { id: student } }))
    .student_code!
  await db.course_member.create({
    data: { course_id: id, user_id: ta, status: 'accepted', course_role: 'TA' },
  })
  await t.test('teacher enrolment, TA and duplicate checks', async () => {
    await assert.rejects(roster.list(ta, id, f), { status: 403 })
    assert.equal((await roster.search(owner, id, code))[0].id, student)
    await roster.change(owner, id, student, 'active')
    await assert.rejects(roster.change(owner, id, student, 'active'), {
      status: 409,
    })
    await assert.rejects(roster.change(owner, id, ta, 'active'), {
      status: 409,
    })
    assert.equal((await roster.list(owner, id, f)).length, 1)
  })
  await t.test('default weeks, accepted membership and admin access', async () => {
    assert.deepEqual(rows.map(row => row.lecture_week), Array.from({ length: 16 }, (_, i) => String(i + 1)))
    assert(rows.every(row => !row.published))
    assert.equal((await courses.getCourses(ta))[0].permissions.canManageStudents, false)
    const teacher = await user('teacher')
    const member = await db.course_member.create({
      data: { course_id: id, user_id: teacher, course_role: 'Teacher' },
    })
    await assert.rejects(roster.list(teacher, id, f), { status: 403 })
    await db.course_member.update({ where: { id: member.id }, data: { status: 'accepted' } })
    assert.equal((await roster.list(teacher, id, f)).length, 1)
    assert.equal((await roster.list(await user('admin'), id, f)).length, 1)
    await db.course_member.update({ where: { id: member.id }, data: { status: 'rejected' } })
    await assert.rejects(author.list(teacher, id, f), { status: 403 })
  })
  const data = exercise.parse({
    lecture_id: lectureId,
    exc_name: 'A',
    exc_description: '',
    exc_schema: '',
    exc_seed: '',
    exc_solution: 'SELECT 1',
    exc_engine: 'QUERY',
    exc_type: 'practice',
    exc_difficulty: 'novice',
    order_matters: false,
    exc_anwser_field: '',
    exc_deadline: null,
    exc_status: 'unavailable',
    testcases: [],
  })
  const key = (await author.save(ta, id, data)).id
  const stamp = async () =>
    (await author.detail(owner, id, key)).exc_update.toISOString()
  await t.test(
    'course boundary, stale edits and hidden exercise deletion',
    async () => {
      await assert.rejects(author.detail(student, id, key), { status: 403 })
      const other = await courses.createCourse(owner, {
        ...input,
        semester: '2',
      })
      await assert.rejects(author.save(owner, other.id, data), { status: 404 })
      await assert.rejects(author.detail(owner, other.id, key), { status: 404 })
      const v = await stamp()
      assert(update.safeParse({ ...data, exc_update: v }).success)
      await author.save(owner, id, { ...data, exc_name: 'B' }, key, v)
      await assert.rejects(author.save(ta, id, data, key, v), { status: 409 })
      await author.remove(owner, id, key, await stamp())
      assert.equal((await author.list(ta, id, f)).length, 0)
    },
  )
  await t.test(
    'submission checks version and concurrent attempt numbers',
    async () => {
      const published = { ...data, exc_status: 'available' as const }
      await db.lectures.update({where:{id:lectureId},data:{published:true}})
      const key = (await author.save(owner, id, published)).id
      await db.courses.update({
        where: { id },
        data: { course_status: 'available' },
      })
      assert.equal(await canAttempt(student, key), true)
      assert.equal(await canAttempt(ta, key), false)
      const version = (await author.detail(owner, id, key)).exc_update
      const input = {
        exerciseId: key,
        version,
        userId: student,
        code: 'SELECT 1',
        verdict: 'ACCEPTED' as const,
        score: 100,
        result: {},
        execTimeMs: 10,
      }
      assert.equal(
        await createSubmission({ ...input, version: new Date(0) }),
        null,
      )
      const results = await Promise.all([
        createSubmission(input),
        createSubmission(input),
      ])
      assert.deepEqual(results.map((r) => r?.attempt_number).sort(), [1, 2])
      await db.courses.update({
        where: { id },
        data: { course_status: 'unavailable' },
      })
    },
  )
  await t.test(
    'HTTP submission freezes rubric, history survives withdrawal',
    async () => {
      const http = exercise.parse({
        ...data,
        exc_engine: 'HTTP',
        testcases: [
          {
            case_name: 'test',
            method: 'GET',
            path: '/items',
            expected_status: 200,
            expected_body: [],
          },
        ],
      })
      const k = (await author.save(ta, id, http)).id
      const view = await getExerciseById(k)
      assert(view && !('exc_solution' in view) && !('testcases' in view) && !('exc_seed' in view))
      await db.user_exercise.create({
        data: {
          exercise_id: k,
          user_id: student,
          attempt_number: 1,
          score: 80,
          verdict: 'ACCEPTED',
        },
      })
      const v = (await author.detail(owner, id, k)).exc_update.toISOString()
      await assert.rejects(author.remove(owner, id, k, v), { status: 409 })
      await assert.rejects(
        author.save(owner, id, { ...http, testcases: [] }, k, v),
        { status: 409 },
      )
      await assert.rejects(author.save(owner, id, { ...http, exc_deadline: new Date().toISOString() }, k, v), { status: 409 })
      await author.save(ta, id, { ...http, exc_name: 'C' }, k, v)
      await roster.change(owner, id, student, 'unactive')
      assert.equal((await author.history(ta, id, k, 1))[0].score, 80)
      await roster.change(owner, id, student, 'active')
      assert.equal((await roster.list(owner, id, f)).length, 1)
      await courses.archiveCourse(owner, id)
      await assert.rejects(roster.change(owner, id, student, 'unactive'), {
        status: 409,
      })
      await assert.rejects(author.save(owner, id, http), { status: 409 })
    },
  )
})

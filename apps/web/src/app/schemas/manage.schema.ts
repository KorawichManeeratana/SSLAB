import { z } from 'zod'
import { nameSchema, statusSchema, positiveId } from './common.schema'
const id = z.int().positive().max(2147483647)
export const studentAction = z.strictObject({
  userId: id,
  status: z.enum(['active', 'unactive']),
})
export const filters = z.strictObject({
  q: z.string().trim().max(100).default(''),
  page: positiveId.pipe(z.number().max(10000)).default(1),
  status: z.enum(['all', 'active', 'unactive']).default('all'),
  lecture: positiveId.optional(),
})
export const version = z.strictObject({ exc_update: z.iso.datetime() })
const test = z.strictObject({
  case_name: nameSchema,
  method: z.enum(['GET', 'POST', 'PUT', 'PATCH', 'DELETE']),
  path: z
    .string()
    .regex(/^\/(?!\/)[^\\\s]*$/)
    .max(500),
  headers: z.record(z.string(), z.string()).nullable().optional(),
  body: z.json().optional(),
  expected_status: z.int().min(100).max(599),
  expected_body: z.json().optional(),
  order_matters: z.boolean().default(true),
})
export const exercise = z
  .strictObject({
    lecture_id: id,
    exc_name: nameSchema,
    exc_description: z.string().max(12000),
    exc_difficulty: z.enum(['novice', 'adept', 'expert']),
    exc_type: z.enum(['practice', 'exam']),
    exc_engine: z.enum(['QUERY', 'HTTP']),
    exc_status: statusSchema,
    exc_deadline: z.iso.datetime().nullable(),
    exc_schema: z.string().max(24000),
    exc_seed: z.string().max(32000),
    exc_solution: z.string().max(24000),
    exc_anwser_field: z.string().max(16000),
    order_matters: z.boolean(),
    testcases: z.array(test).max(50),
  })
  .refine(
    (x) =>
      x.exc_engine === 'QUERY'
        ? !!x.exc_solution.trim() && !x.testcases.length
        : x.testcases.length > 0,
    'ตรวจสอบเฉลยและ Test cases',
  )
export const update = exercise.safeExtend(version.shape)
export type ExerciseInput = z.infer<typeof exercise>
export type Filters = z.infer<typeof filters>

import { z } from 'zod'
import { nameSchema } from './common.schema'

export const lectureWeek = z
    .union([
        z.int().min(1).max(52),

        z.string().regex(
            /^0?[1-9]$|^[1-4][0-9]$|^5[0-2]$/
        )
    ])
    .transform(value => String(Number(value)))

export const lectureInput = z.strictObject({
    lecture_name: nameSchema,

    lecture_week: lectureWeek,

    published: z.boolean().default(false)
})

export type LectureInput = z.output<
    typeof lectureInput
>
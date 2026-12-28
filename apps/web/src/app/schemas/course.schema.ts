import { z } from 'zod'

import {
    nameSchema,
    statusSchema
} from './common.schema'

import {
    lectureInput
} from './lecture.schema'

export const courseInput = z
    .strictObject({

        course_name: nameSchema,

        course_status: statusSchema
            .default('unavailable'),

        academic_year: z
            .int()
            .min(1900)
            .max(3000)
            .optional(),

        semester: z
            .string()
            .trim()
            .min(1)
            .max(24)
            .optional(),

        lectures: z
            .array(lectureInput)
            .length(16)
            .optional()
    })
    .refine(
        data =>
            (data.academic_year === undefined) ===
            (data.semester === undefined),
        {
            message: 'กรุณาระบุปีการศึกษาและภาคเรียนพร้อมกัน'
        }
    )

export const editCourse = z.strictObject({

    course_name: nameSchema,

    course_status: statusSchema
})

export type NewCourse = z.output<
    typeof courseInput
>

export type EditCourse = z.output<
    typeof editCourse
>
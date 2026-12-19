import { z } from 'zod'

export const positiveId = z
    .string()
    .regex(/^[1-9]\d{0,9}$/)
    .transform(Number)
    .pipe(
        z.int()
            .positive()
            .max(2147483647)
    )

export const nameSchema = z
    .string()
    .trim()
    .min(1, 'กรุณากรอกชื่อ')
    .max(200, 'ชื่อต้องไม่เกิน 200 ตัวอักษร')
    .regex(
        /^[^\u0000-\u001f]+$/,
        'ชื่อมีอักขระที่ไม่รองรับ'
    )

export const statusSchema = z.enum([
    'available',
    'unavailable'
])

export const pagination = z.strictObject({
    page: positiveId
        .pipe(z.number().max(100000))
        .default(1),

    archived: z
        .enum(['true', 'false'])
        .default('false')
})
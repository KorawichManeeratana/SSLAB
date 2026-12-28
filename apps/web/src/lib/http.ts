import { ZodError } from 'zod'

import {
    TeachingError,
    ensure
} from '@/app/services/CourseAccessService'

import {
    sessionId
} from '@/lib/current-user'

const headers = { 'Cache-Control': 'private, no-store' }
export function json(data: unknown, status = 200) {
    return Response.json({ data }, { status, headers })
}
export async function api(
    req: Request,
    handler: (userId: number) => Promise<Response>,
) {
    try {
        if (req.method !== 'GET' && req.method !== 'HEAD') {
            const origin = process.env.APP_ORIGIN
            ensure(origin, 503, 'ยังไม่ได้ตั้งค่า APP_ORIGIN')
            ensure(req.headers.get('origin') === origin, 403, 'Origin ไม่ถูกต้อง')
        }
        const id = await sessionId(req)
        ensure(id && Number.isSafeInteger(id) && id > 0, 401, 'กรุณาเข้าสู่ระบบ')
        return await handler(id)
    } catch (error) {
        const fail = (status: number, message: string) =>
            Response.json({ error: message }, { status, headers })
        if (error instanceof TeachingError) return fail(error.status, error.message)
        if (error instanceof ZodError)
            return fail(
                400,
                'ข้อมูลไม่ถูกต้อง ' + error.issues.map((i) => i.path.join('.')).join(', '),
            )
        const code = (error as { code?: string })?.code
        if (code === 'P2025') return fail(404, 'ไม่พบรายการ')
        if (code === 'P2002' || code === 'P2003' || code === 'P2034')
            return fail(409, 'ข้อมูลซ้ำหรือมีการเปลี่ยนแปลง กรุณาโหลดใหม่')
        console.error(
            'Teaching API error',
            error instanceof Error ? error.name : 'unknown',
        )
        return fail(500, 'ดำเนินการไม่สำเร็จ')
    }
}
async function body(req: Request) {
    const limit = 65536
    const type = req.headers.get('content-type') ?? ''
    ensure(
        type.split(';')[0]?.trim().toLowerCase() === 'application/json',
        415,
        'Content-Type ไม่ถูกต้อง',
    )
    ensure(
        Number(req.headers.get('content-length')) <= limit,
        413,
        'ข้อมูลใหญ่เกินกำหนด',
    )
    const reader = req.body?.getReader()
    ensure(reader, 400, 'กรุณาส่งข้อมูล')
    const chunks: Uint8Array[] = []
    let size = 0
    while (true) {
        const { done, value } = await reader.read()
        if (done) break
        size += value.length
        if (size > limit) {
            await reader.cancel()
            throw new TeachingError(413, 'ข้อมูลใหญ่เกินกำหนด')
        }
        chunks.push(value)
    }
    return new Response(Buffer.concat(chunks), {
        headers: { 'Content-Type': type },
    })
}
export async function readJson(req: Request): Promise<unknown> {
    return (await body(req)).json().catch(() => {
        throw new TeachingError(400, 'JSON ไม่ถูกต้อง')
    })
}

import { requireUser, requireSameOrigin } from '@/lib/auth'
import { handleApiError, AppError } from '@/lib/error'
import { getFileService } from '@/lib/file-service'
import { parseId, MAX_REQUEST_SIZE } from '@/app/schemas/file.schema'

type Context = { params: Promise<{ lectureId: string }> }
export async function GET(req: Request, ctx: Context) {
    try {
        const user = await requireUser(req)
        const data = await getFileService().getFilesByLectureId(parseId((await ctx.params).lectureId), user)
        return Response.json({ data }, { headers: { 'Cache-Control': 'private, no-store' } })
    } catch (error) { return handleApiError(error) }
}
export async function POST(req: Request, ctx: Context) {
    try {
        requireSameOrigin(req)
        const user = await requireUser(req)
        const id = parseId((await ctx.params).lectureId)
        const size = Number(req.headers.get('content-length'))
        if (!size || size > MAX_REQUEST_SIZE) throw new AppError('Invalid request size', 413)
        const file = (await req.formData()).get('file')
        if (!(file instanceof File)) throw new AppError('Missing file', 400)
        return Response.json({ data: await getFileService().uploadFile(id, file, user) }, { status: 201 })
    } catch (error) { return handleApiError(error) }
}

import { lectures } from '@/lib/course-api/bindings'
import { positiveId, lectureInput } from '@/lib/course-api/schemas/teaching'
import { api, json, readJson } from '@/lib/course-api/http'
type Context = { params: Promise<{ courseId: string; lectureId: string }> }
export async function GET(req: Request, context: Context) {
    return api(req, async (userId) => {
        const p = await context.params
        return json(
            await lectures.getLectureById(
                userId,
                positiveId.parse(p.courseId),
                positiveId.parse(p.lectureId),
            ),
        )
    })
}
export async function PUT(req: Request, context: Context) {
    return api(req, async (userId) => {
        const p = await context.params
        return json(
            await lectures.updateLecture(
                userId,
                positiveId.parse(p.courseId),
                positiveId.parse(p.lectureId),
                lectureInput.parse(await readJson(req)),
            ),
        )
    })
}
export async function DELETE(req: Request, context: Context) {
    return api(req, async (userId) => {
        const p = await context.params
        return json(
            await lectures.deleteLecture(
                userId,
                positiveId.parse(p.courseId),
                positiveId.parse(p.lectureId),
            ),
        )
    })
}

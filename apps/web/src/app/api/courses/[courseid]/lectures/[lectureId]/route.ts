import { lectureService as lectures } from '@/lib/container'
import { positiveId } from '@/app/schemas/common.schema'
import { lectureInput } from '@/app/schemas/lecture.schema'
import { api, json, readJson } from '@/lib/http'
type Context = { params: Promise<{ courseid: string; lectureId: string }> }
export async function GET(req: Request, context: Context) {
    return api(req, async (userId) => {
        const p = await context.params
        return json(
            await lectures.getLectureById(
                userId,
                positiveId.parse(p.courseid),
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
                positiveId.parse(p.courseid),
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
                positiveId.parse(p.courseid),
                positiveId.parse(p.lectureId),
            ),
        )
    })
}

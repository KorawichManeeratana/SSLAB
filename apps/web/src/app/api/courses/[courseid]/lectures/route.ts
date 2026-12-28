import { lectureService as lectures } from '@/lib/container'
import { positiveId } from '@/app/schemas/common.schema'
import { lectureInput } from '@/app/schemas/lecture.schema'
import { api, json, readJson } from '@/lib/http'
type Context = { params: Promise<{ courseid: string }> }
export async function GET(req: Request, context: Context) {
    return api(req, async (userId) => {
        const p = await context.params
        return json(
            await lectures.getLectures(userId, positiveId.parse(p.courseid)),
        )
    })
}
export async function POST(req: Request, context: Context) {
    return api(req, async (userId) => {
        const p = await context.params
        return json(
            await lectures.createLecture(
                userId,
                positiveId.parse(p.courseid),
                lectureInput.parse(await readJson(req)),
            ),
            201,
        )
    })
}

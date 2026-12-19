import { lectures } from '@/lib/course-api/bindings'
import { positiveId, lectureInput } from '@/lib/course-api/schemas/teaching'
import { api, json, readJson } from '@/lib/course-api/http'
type Context = { params: Promise<{ courseId: string }> }
export async function GET(req: Request, context: Context) {
    return api(req, async (userId) => {
        const p = await context.params
        return json(
            await lectures.getLectures(userId, positiveId.parse(p.courseId)),
        )
    })
}
export async function POST(req: Request, context: Context) {
    return api(req, async (userId) => {
        const p = await context.params
        return json(
            await lectures.createLecture(
                userId,
                positiveId.parse(p.courseId),
                lectureInput.parse(await readJson(req)),
            ),
            201,
        )
    })
}

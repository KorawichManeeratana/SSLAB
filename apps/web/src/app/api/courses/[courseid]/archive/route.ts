import { courses } from '@/lib/course-api/bindings'
import { positiveId } from '@/lib/course-api/schemas/teaching'
import { api, json } from '@/lib/course-api/http'
type Context = { params: Promise<{ courseId: string }> }
export async function POST(req: Request, context: Context) {
    return api(req, async (userId) => {
        const p = await context.params
        return json(
            await courses.archiveCourse(userId, positiveId.parse(p.courseId)),
        )
    })
}

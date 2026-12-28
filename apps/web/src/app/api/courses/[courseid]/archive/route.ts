import { courseService as courses } from '@/lib/container'
import { positiveId } from '@/app/schemas/common.schema'
import { api, json } from '@/lib/http'
type Context = { params: Promise<{ courseid: string }> }
export async function POST(req: Request, context: Context) {
    return api(req, async (userId) => {
        const p = await context.params
        return json(
            await courses.archiveCourse(userId, positiveId.parse(p.courseid)),
        )
    })
}

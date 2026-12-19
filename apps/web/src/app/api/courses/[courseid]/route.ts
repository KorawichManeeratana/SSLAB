import { courses } from '@/lib/course-api/bindings'
import { positiveId, editCourse } from '@/lib/course-api/schemas/teaching'
import { api, json, readJson } from '@/lib/course-api/http'
type Context = { params: Promise<{ courseId: string }> }
export async function GET(req: Request, context: Context) {
    return api(req, async (userId) => {
        const p = await context.params
        return json(
            await courses.getCourseById(userId, positiveId.parse(p.courseId)),
        )
    })
}
export async function PUT(req: Request, context: Context) {
    return api(req, async (userId) => {
        const p = await context.params
        return json(
            await courses.updateCourse(
                userId,
                positiveId.parse(p.courseId),
                editCourse.parse(await readJson(req)),
            ),
        )
    })
}
export async function DELETE(req: Request, context: Context) {
    return api(req, async (userId) => {
        const p = await context.params
        return json(
            await courses.deleteCourse(userId, positiveId.parse(p.courseId)),
        )
    })
}

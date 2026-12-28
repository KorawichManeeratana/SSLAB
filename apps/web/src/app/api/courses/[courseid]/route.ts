import { courseService as courses } from '@/lib/container'
import { positiveId } from '@/app/schemas/common.schema'
import { editCourse } from '@/app/schemas/course.schema'
import { api, json, readJson } from '@/lib/http'
type Context = { params: Promise<{ courseid: string }> }
export async function GET(req: Request, context: Context) {
    return api(req, async (userId) => {
        const p = await context.params
        return json(
            await courses.getCourseById(userId, positiveId.parse(p.courseid)),
        )
    })
}
export async function PUT(req: Request, context: Context) {
    return api(req, async (userId) => {
        const p = await context.params
        return json(
            await courses.updateCourse(
                userId,
                positiveId.parse(p.courseid),
                editCourse.parse(await readJson(req)),
            ),
        )
    })
}
export async function DELETE(req: Request, context: Context) {
    return api(req, async (userId) => {
        const p = await context.params
        return json(
            await courses.deleteCourse(userId, positiveId.parse(p.courseid)),
        )
    })
}

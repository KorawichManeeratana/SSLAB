import {
    courseService
} from '@/lib/container'

import {
    courseInput
} from '@/app/schemas/course.schema'

import {
    pagination
} from '@/app/schemas/common.schema'

import {
    api,
    json,
    readJson
} from '@/lib/http'

export async function GET(request: Request) {

    return api(request, async (userId) => {

        const query = pagination.parse(
            Object.fromEntries(
                new URL(request.url).searchParams
            )
        )

        const courses = await courseService.getCourses(
            userId,
            query.page,
            query.archived === 'true'
        )

        return json(courses)
    })
}

export async function POST(request: Request) {

    return api(request, async (userId) => {

        const body = await readJson(request)

        const input = courseInput.parse(body)

        const course = await courseService.createCourse(
            userId,
            input
        )

        return json(course, 201)
    })
}
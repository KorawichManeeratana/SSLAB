import { GET as list } from '@/app/api/courses/[courseid]/lectures/route'

export function GET(req: Request) {
    const courseid = new URL(req.url).searchParams.get('courseId') ?? ''
    return list(req, { params: Promise.resolve({ courseid }) })
}

import { GET as getCourse } from '@/app/api/courses/[courseid]/route'

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
    return getCourse(req, { params: Promise.resolve({ courseid: (await params).id }) })
}

import { CourseEditor } from '@/components/course-console/CourseEditor'
import { notFound } from 'next/navigation'
export default async function Page({
    params,
}: {
    params: Promise<{ courseId: string }>
}) {
    const { courseId } = await params
    if (!/^[1-9]\d{0,9}$/.test(courseId) || Number(courseId) > 2147483647)
        notFound()
    return <CourseEditor key={courseId} id={Number(courseId)} />
}

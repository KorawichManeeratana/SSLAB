import { positiveId } from '@/app/schemas/common.schema'
import { notFound } from 'next/navigation'
import { Problems } from '@/components/management/Problems'
export default async function Page({
  params,
}: {
  params: Promise<{ courseId: string }>
}) {
  const id = positiveId.safeParse((await params).courseId)
  if (!id.success) notFound()
  return <Problems key={id.data} courseId={id.data} />
}

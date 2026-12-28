import { positiveId } from '@/app/schemas/common.schema'
import { notFound } from 'next/navigation'
import { Roster } from '@/components/management/Roster'
export default async function Page({
  params,
}: {
  params: Promise<{ courseId: string }>
}) {
  const id = positiveId.safeParse((await params).courseId)
  if (!id.success) notFound()
  return <Roster key={id.data} courseId={id.data} />
}

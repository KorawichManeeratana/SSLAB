import { canAttempt } from '@/app/repositories/exercise.repository'
import { sessionId } from '@/lib/current-user'

import { getExerciseById } from "@/app/repositories/exercise.repository";

import ReviewInput from './ReviewInput'
import { notFound } from "next/navigation";

export default async function AiTestPage({params}:{params: Promise<{ id: string }>}) {

  const { id } = await params
  const exerciseId = Number(id)
  if (!Number.isInteger(exerciseId)) notFound()
  const userId = await sessionId()
  if (!userId || !(await canAttempt(userId, exerciseId))) notFound()
  const exercise = await getExerciseById(exerciseId)
  if (!exercise) notFound()

  return <ReviewInput exerciseId={exerciseId} />
}

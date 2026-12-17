import { notFound, redirect } from 'next/navigation'
import { getExerciseReview } from '@/app/services/ExerciseReviewService'
import { getCurrentUserId } from '@/lib/current-user'
import { ReviewHeader } from '@/components/exercise-review/ReviewHeader'
import { ScoreCard } from '@/components/exercise-review/ScoreCard'
import { TestCaseList } from "@/components/exercise-review/TestCaseLists"

// ผลขึ้นกับเวลาปัจจุบัน (หมดเขตหรือยัง) จึงห้าม cache หน้านี้
export const dynamic = 'force-dynamic'

type PageProps = { params: Promise<{ id: string }> }

export default async function ExerciseReviewPage({ params }: PageProps) {
    const { id } = await params
    const exerciseId = Number(id)
    if (!Number.isInteger(exerciseId) || exerciseId <= 0) notFound()

    const outcome = await getExerciseReview(exerciseId, await getCurrentUserId())
    if (outcome.kind === 'not_found') notFound()
    if (outcome.kind === 'not_closed') redirect(`/problems/${exerciseId}`)

    const { data } = outcome
    return (
        <main className="flex-1 max-w-[1200px] w-full mx-auto px-6 py-10 space-y-8">
            <ReviewHeader exercise={data.exercise} hasSolution={data.solution.trim() !== ''} />
            <div className="grid gap-6 lg:grid-cols-[360px_1fr] items-start">
                <ScoreCard score={data.score} submission={data.submission} cases={data.cases} runError={data.runError} />
                <TestCaseList cases={data.cases} />
            </div>
        </main>
    )
}
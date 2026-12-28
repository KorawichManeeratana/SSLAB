import { canAttempt } from '@/app/repositories/exercise.repository'
import { sessionId } from '@/lib/current-user'
import { notFound } from 'next/navigation'
import { getExerciseById, getExplorerInput } from '../../../repositories/exercise.repository'
import ProblemWorkspace from '@/components/ProblemWorkspace'
import { Header } from "@/components/header";

import { getLatestCode } from '@/app/repositories/submission.repository';

import { buildDbExplorer } from '../../../services/dbExplorerServices'

import type { DbExplorerData } from '@/type/db-explorer'

export default async function ProblemPage({
    params,
}: {
    params: Promise<{ id: string }>
}) {
    const { id } = await params
    const exerciseId = Number(id)
    if (!Number.isInteger(exerciseId)) notFound()

    const userId = await sessionId()
    if (!userId || !(await canAttempt(userId, exerciseId))) notFound()
    const exercise = await getExerciseById(exerciseId)
    if (!exercise) notFound()

    const latestCode = await getLatestCode(userId, exercise.id)

    let explorer: DbExplorerData | null = null
    try {
        const data = await getExplorerInput(exerciseId)
        explorer = data ? buildDbExplorer(data.exc_schema, data.exc_seed) : null
    } catch {
        explorer = null
    }

    return <div>
        <Header />
        <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:min-h-[calc(100vh-4rem)] mt-4">

            <aside className="panel lg:col-span-3">
                <div className="panel-header">
                    <h2 className="panel-title">
                        <span className="icon">&sect;</span>
                        Problem Brief
                    </h2>
                    <span className="lab-id-tag">LAB_{String(exercise.id).padStart(2, '0')}</span> {/* ต้องเปลี่ยนเป็นตาม lab */}
                </div>

                <div className="panel-content space-y-6">
                    <div className="space-y-2">
                        <h3 className="font-display text-2xl font-bold text-ink leading-tight">{exercise.exc_name}</h3>
                        <div className="flex items-center space-x-4 font-mono text-xs">
                            <span className="text-accent-magenta">Difficulty: {exercise.exc_difficulty}</span> {/* ต้องเปลี่ยนตามระดับความอยาก */}
                            <span className="text-muted">Reward: +35 XP</span> {/* ต้องเปลี่ยน */}
                        </div>
                    </div>

                    <p className="text-muted leading-relaxed"> {/* ต้องเปลี่ยนตาม Description ของโจทย์ */}
                        {exercise.exc_description}
                    </p>
                    <div className="space-y-3">
                        {/* <h4 className="font-mono text-sm uppercase tracking-widest text-accent-cyan">Objective 1: API Behaviour</h4>
                        <div className="flex items-center gap-2 font-mono text-xs bg-ink/5 border border-ink/5 rounded-[8px] px-3 py-2 overflow-x-auto whitespace-nowrap">
                            <span className="text-accent-magenta font-bold">GET</span>
                            <span className="text-ink">/api/employees?department=IT</span>
                        </div>
                        <ul className="list-disc list-inside space-y-2 text-muted pl-1 leading-relaxed">
                            <li>Answer
                                <code className="font-mono bg-ink/5 px-1.5 py-0.5 rounded text-xs text-ink">200</code>
                                with a JSON array of the employees in that department.
                            </li>
                        </ul>
                        <div className="space-y-3">
                            <h4 className="font-mono text-sm uppercase tracking-widest text-accent-cyan">Objective 2: ORM Query</h4>
                            <p className="text-muted leading-relaxed">Resolve the relation inside
                                <code className="font-mono bg-ink/5 px-1.5 py-0.5 rounded text-xs text-ink">findMany()</code>
                                with a nested <code className="font-mono bg-ink/5 px-1.5 py-0.5 rounded text-xs text-ink">where</code>
                                on <code className="font-mono bg-ink/5 px-1.5 py-0.5 rounded text-xs text-ink">department.name</code>
                                . Fetching every row and filtering in JavaScript fails the query-count check.
                            </p>
                        </div> */}

                    </div>
                </div>
            </aside>
            <ProblemWorkspace
                exerciseId={exercise.id}
                starterCode={latestCode ?? exercise.exc_anwser_field ?? ''}
                engine={exercise.exc_engine}
                explorer={explorer}
            />
        </main>
    </div>
}


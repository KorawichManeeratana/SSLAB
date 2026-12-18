import { Fragment } from 'react'
import type { ExerciseReviewData } from '@/type/review'
import { cx } from '@/components/exercise-hub/labels'

type Props = {
    submission: ExerciseReviewData['submission']
    solution: string
    engine: ExerciseReviewData['exercise']['engine']
}

/** โค้ดที่ผู้เรียนส่งเทียบกับเฉลย — ช่องที่ไม่มีข้อมูลจะไม่แสดง */
export function CodeCompare({ submission, solution, engine }: Props) {
    const code = submission?.code.trim() ? submission.code : ''
    const reference = solution.trim() ? formatSolution(solution, engine) : ''
    if (!code && !reference) return null

    return (
        <section aria-label="Code" className={cx('grid gap-6 items-start', code && reference && 'lg:grid-cols-2')}>
            {code && submission && (
                <CodePanel title={`Your submission · attempt #${submission.attempt}`} tag="Read-only" code={code} delay={0.2} />
            )}
            {reference && (
                <CodePanel
                    title="Instructor's solution"
                    tag={engine === 'QUERY' ? 'Reference · SQL' : 'Reference'}
                    code={reference}
                    accent
                    delay={0.25}
                />
            )}
        </section>
    )
}

function CodePanel({
    title,
    tag,
    code,
    accent,
    delay,
}: {
    title: string
    tag: string
    code: string
    accent?: boolean
    delay: number
}) {
    const lines = code.replace(/\s+$/, '').split('\n')

    return (
        // min-w-0: ให้กล่องหดได้ในกริด แล้วเลื่อนโค้ดแนวนอนแทนการล้นออกนอกจอ
        <div className="panel digital-reveal min-w-0" style={{ animationDelay: `${delay}s` }}>
            <div className="panel-header">
                <span className="panel-title">
                    <span className="icon">{'</>'}</span>
                    {title}
                </span>
                <span
                    className={cx(
                        'font-mono text-[11px] font-bold uppercase tracking-widest',
                        accent ? 'text-accent-cyan' : 'text-muted',
                    )}
                >
                    {tag}
                </span>
            </div>
            <div className="code-editor-wrapper overflow-x-auto">
                <pre className="py-4 font-mono text-[13px] leading-relaxed text-ink">
                    <code className="grid grid-cols-[auto_1fr]">
                        {lines.map((line, i) => (
                            <Fragment key={i}>
                                <span className="select-none pl-4 pr-4 text-right text-muted/50" aria-hidden="true">
                                    {i + 1}
                                </span>
                                <span className="whitespace-pre pr-6">{line || ' '}</span>
                            </Fragment>
                        ))}
                    </code>
                </pre>
            </div>
        </div>
    )
}

/**
 * เฉลยของโจทย์ QUERY เป็นคำสั่ง SQL บรรทัดเดียว — ขึ้นบรรทัดใหม่ก่อน clause หลักให้อ่านง่าย
 * (ไม่แตะเฉลยที่จัดบรรทัดมาแล้ว และไม่แตะเฉลยของ HTTP)
 */
function formatSolution(solution: string, engine: Props['engine']): string {
    if (engine !== 'QUERY' || solution.includes('\n')) return solution
    return solution.replace(
        /\s+(FROM|WHERE|GROUP BY|HAVING|ORDER BY|LIMIT|LEFT JOIN|INNER JOIN|JOIN)\b/gi,
        '\n$1',
    )
}
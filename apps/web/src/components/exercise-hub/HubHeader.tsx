import Link from 'next/link'
import type { CourseInfo } from '@/type/exercise'

export function HubHeader({ course }: { course: CourseInfo }) {
  return (
    <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 digital-reveal">
      <div className="space-y-3">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-mono text-xs text-muted">
          <Link href="/courses" className="hover:text-ink transition-colors">Courses</Link>
          <span className="text-ink/20">/</span>
          <span>
            {course.code} &middot; {course.name}
          </span>
          <span className="text-ink/20">/</span>
          <span className="text-accent-cyan">Exercises</span>
        </nav>
        <h1 className="font-display text-4xl md:text-5xl font-bold text-ink tracking-tight leading-none">Exercises</h1>
        <p className="text-muted text-base leading-relaxed max-w-xl">
          Practice labs and exams for this course, grouped by lecture week. Every submission is graded against the
          exercise&apos;s test cases.
        </p>
      </div>
      <div className="flex items-center gap-3 font-mono text-xs text-muted">
        <span className="status-dot" />
        <span>
          {course.term} &middot; {course.instructor}
        </span>
      </div>
    </section>
  )
}

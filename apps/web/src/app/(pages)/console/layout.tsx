import type { ReactNode } from 'react'
import { ConsoleShell } from '@/components/course-console/ConsoleShell'
import './console.css'

export default function Layout({
  children,
}: {
  children: ReactNode
}) {
  return <ConsoleShell>{children}</ConsoleShell>
}
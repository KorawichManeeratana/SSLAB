'use client'
import { createContext, useContext, useState, type ReactNode } from 'react'
import { ThemeProvider } from 'next-themes'
import { Header } from '@/components/header'
import { useData } from '@/hooks/useData'
import type { Viewer } from '@/type/user'
type Context = {
    user: Viewer
    t: (th: string, en: string) => string
    lang: string
}
const Session = createContext<Context | null>(null)
export function useConsole() {
    const ctx = useContext(Session)
    if (!ctx) throw Error('ConsoleShell required')
    return ctx
}
export function Loading({
    error,
    retry,
}: {
    error?: string
    retry: () => void
}) {
    return (
        <div className="cyber-card p-8 text-center my-8" role="status">
            {error ? (
                <>
                    <p className="risk mb-4">{error}</p>
                    <button className="btn-cyber-outline" onClick={retry}>
                        ลองอีกครั้ง / Retry
                    </button>
                </>
            ) : (
                <span className="font-mono text-muted">LOADING…</span>
            )}
        </div>
    )
}
export function ConsoleShell({ children }: { children: ReactNode }) {
    const [lang, change] = useState<'th' | 'en'>('th')
    const t = (th: string, en: string) => (lang === 'th' ? th : en)
    const {
        data: user,
        ...state
    } = useData<Viewer>('/api/auth/me')
    return (
        <ThemeProvider
            attribute="data-theme"
            enableSystem={false}
            defaultTheme="dark"
            storageKey="sslab-console-theme"
        >
            <div className="course-ui" lang={lang}>
                <Header
                    instructor={{
                        name: user ? user.first_name + ' ' + user.last_name : 'SSLAB',
                        role:
                            user?.role === 'student' || user?.role === 'ta'
                                ? 'Course staff'
                                : (user?.role ?? 'Console'),
                        lang,
                        change,
                    }}
                />
                <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 py-8 md:py-10">
                    {user ? (
                        <Session.Provider value={{ user, t, lang }}>
                            {children}
                        </Session.Provider>
                    ) : (
                        <Loading {...state} />
                    )}
                </main>
                <footer className="border-t border-ink/10 py-6 px-5 text-muted text-xs flex flex-wrap gap-3 justify-between max-w-7xl mx-auto w-full">
                    <span>SSLAB · Faculty of Information Technology, KMITL</span>
                    <span className="font-mono">PROJECT_SSLAB // INSTRUCTOR_CONSOLE</span>
                </footer>
            </div>
        </ThemeProvider>
    )
}

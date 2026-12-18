"use client"
import Link from "next/link";
import { SSLAB } from "./sslablogo";
import { ThemeToggle } from "./theme-toggle";
import { LangToggle } from "./lang-toggle";

// Header สำหรับหน้าที่ยังไม่ได้เข้าสู่ระบบ (หน้าแรก, login) — ไม่มีกล่องโปรไฟล์
export function PublicHeader() {
    return (
        <header className="glass-nav sticky top-0 z-50">
            <nav className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between gap-6">
                <div className="flex items-center space-x-4 group shrink-0">
                    <Link href="/">
                        <SSLAB />
                    </Link>
                    <span className="hidden md:inline text-xs font-mono text-muted uppercase tracking-widest bg-ink/5 px-2 py-1 rounded">
                        IT KMITL // TERMINAL_V1
                    </span>
                </div>

                <div className="flex items-center space-x-6">
                    <div className="hidden lg:flex items-center space-x-6">
                        <a
                            href="/#feature"
                            className="text-sm text-muted hover:text-ink font-mono uppercase tracking-tight transition-colors"
                        >
                            /Feature
                        </a>
                    </div>

                    <LangToggle />
                    <ThemeToggle />

                    <Link href="/login" className="text-xs btn-cyber px-6 py-2">
                        Login_
                    </Link>
                </div>
            </nav>
        </header>
    )
}
import type { ReactNode } from "react";
import { Header } from "@/components/header";

export default function PagesLayout({ children }: { children: ReactNode }) {
    return (
        <>
            <Header />
            {children}
        </>
    );
}
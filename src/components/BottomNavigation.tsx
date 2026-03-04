"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";

export function BottomNavigation() {
    const pathname = usePathname();

    // Hide bottom nav on login page and letter viewing screen
    if (pathname === "/login" || (pathname?.includes("/letters/") && pathname !== "/letters/new")) {
        return null;
    }

    return (
        <div className="fixed bottom-0 left-0 right-0 z-50">
            {/* Floating Action Button (Shows only on letters list maybe? Let's make it a global "New Letter" button if we are not on the new letter page) */}
            {pathname !== "/letters/new" && (
                <div className="flex justify-center -mb-8 px-6 relative z-10 transition-transform hover:-translate-y-1">
                    <Link href="/letters/new" className="bg-primary text-white shadow-xl shadow-primary/30 px-8 py-4 rounded-full flex items-center gap-2 font-bold transform hover:scale-105 active:scale-95 transition-all">
                        <span className="material-symbols-outlined">edit_note</span>
                        New Letter
                    </Link>
                </div>
            )}

            {/* Bottom Navigation Bar */}
            <nav className="bg-white dark:bg-background-dark border-t border-slate-200 dark:border-slate-800 px-6 pt-10 pb-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] relative">
                <div className="flex items-center justify-between max-w-md mx-auto">
                    <Link href="/" className={`flex flex-col items-center gap-1 transition-colors ${pathname === "/" ? "text-primary" : "text-slate-400 dark:text-slate-500 hover:text-primary"}`}>
                        <span className="material-symbols-outlined">home</span>
                        <span className="text-[10px] font-bold">Home</span>
                    </Link>
                    <Link href="/letters" className={`flex flex-col items-center gap-1 transition-colors ${pathname.includes("/letters") ? "text-primary" : "text-slate-400 dark:text-slate-500 hover:text-primary"}`}>
                        <span className="material-symbols-outlined">mail</span>
                        <span className="text-[10px] font-bold">Letters</span>
                    </Link>
                    <Link href="/memories" className={`flex flex-col items-center gap-1 transition-colors ${pathname.includes("/memories") ? "text-primary" : "text-slate-400 dark:text-slate-500 hover:text-primary"}`}>
                        <span className="material-symbols-outlined">favorite</span>
                        <span className="text-[10px] font-bold">Us.</span>
                    </Link>
                    <Link href="/settings" className={`flex flex-col items-center gap-1 transition-colors ${pathname.includes("/settings") ? "text-primary" : "text-slate-400 dark:text-slate-500 hover:text-primary"}`}>
                        <span className="material-symbols-outlined">person</span>
                        <span className="text-[10px] font-bold">Profile</span>
                    </Link>
                </div>
            </nav>
        </div>
    );
}

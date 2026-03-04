"use client";

import { motion } from "framer-motion";
import Link from "next/link";

export default function AccessDeniedPage() {
    return (
        <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-x-hidden p-6 bg-background-light dark:bg-background-dark font-display antialiased">
            {/* Top App Bar / Brand Header */}
            <header className="fixed top-0 left-0 w-full flex items-center justify-center p-6 z-10">
                <h2 className="text-slate-900 dark:text-slate-100 text-lg font-bold tracking-tight">HOME, Us.</h2>
            </header>

            {/* Main Content Container */}
            <main className="flex flex-col items-center max-w-md w-full space-y-8">
                {/* Decorative Icon */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="relative w-24 h-24 flex items-center justify-center rounded-full bg-primary/10 mb-4"
                >
                    <span
                        className="material-symbols-outlined text-primary text-5xl"
                        style={{ fontVariationSettings: "'wght' 300" }}
                    >
                        lock_open
                    </span>
                    <div className="absolute -top-1 -right-1 w-6 h-6 bg-primary rounded-full border-4 border-background-light dark:border-background-dark"></div>
                </motion.div>

                {/* Text Content */}
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, duration: 0.5 }}
                    className="text-center space-y-4"
                >
                    <h3 className="text-slate-900 dark:text-slate-100 text-3xl font-bold leading-tight px-2">
                        This space was created for two people.
                    </h3>
                    <p className="text-slate-600 dark:text-slate-400 text-base font-normal leading-relaxed px-6">
                        If you believe this is a mistake, please contact the creator to gain access.
                    </p>
                </motion.div>

                {/* Action Button */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, duration: 0.4 }}
                    className="flex pt-4"
                >
                    <Link
                        href="/login"
                        className="flex min-w-[160px] cursor-pointer items-center justify-center overflow-hidden rounded-full h-12 px-8 bg-primary text-white text-sm font-bold leading-normal tracking-wide transition-all hover:opacity-90 active:scale-95 shadow-lg shadow-primary/25"
                    >
                        <span className="truncate">Return</span>
                    </Link>
                </motion.div>
            </main>

            {/* Footer Visual */}
            <div className="fixed bottom-12 w-full max-w-xs h-1 rounded-full bg-slate-200 dark:bg-slate-800 mx-auto left-1/2 -translate-x-1/2">
                <div className="h-full w-1/3 bg-primary rounded-full mx-auto"></div>
            </div>

            {/* Background Decorative Elements */}
            <div className="fixed top-0 left-0 w-full h-full pointer-events-none -z-10 overflow-hidden">
                <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[80px]"></div>
                <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[80px]"></div>
            </div>
        </div>
    );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { supabase } from "@/lib/supabase";

export default function SettingsPage() {
    const router = useRouter();
    const [theme, setTheme] = useState<"light" | "dark">("light");
    const [loggingOut, setLoggingOut] = useState(false);

    const handleLogout = async () => {
        setLoggingOut(true);
        await supabase.auth.signOut();
        router.push("/login");
    };

    return (
        <div className="flex flex-col w-full min-h-screen bg-background-light dark:bg-background-dark">
            {/* Header */}
            <header className="sticky top-0 z-10 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md px-6 py-6 flex items-center justify-between">
                <button
                    onClick={() => router.back()}
                    className="w-10 h-10 flex items-center justify-center rounded-full bg-white dark:bg-slate-800 shadow-sm border border-primary/10 active:scale-95 transition-transform"
                >
                    <span className="material-symbols-outlined text-primary">arrow_back</span>
                </button>
                <h1 className="text-xl font-bold tracking-tight text-charcoal dark:text-slate-100">Settings</h1>
                <div className="w-10"></div>
            </header>

            <main className="flex-1 max-w-md mx-auto w-full px-6 pb-24">
                {/* Brand Message Section */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-10 text-center"
                >
                    <div className="inline-flex items-center justify-center p-3 mb-4 rounded-2xl bg-primary/10 text-primary">
                        <span className="material-symbols-outlined text-3xl">favorite</span>
                    </div>
                    <h2 className="text-2xl font-bold text-charcoal dark:text-slate-100 mb-2">HOME, Us.</h2>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400 max-w-[220px] mx-auto italic">
                        &quot;This space is private between two people.&quot;
                    </p>
                </motion.div>

                {/* Appearance Section */}
                <motion.section
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="mb-10"
                >
                    <div className="flex items-center gap-2 mb-4">
                        <span className="material-symbols-outlined text-primary text-xl">palette</span>
                        <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400">Appearance</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <label
                            className={`group relative flex flex-col items-center gap-3 p-4 rounded-xl border-2 bg-white dark:bg-slate-900 cursor-pointer transition-all hover:border-primary/30 active:scale-[0.98] ${theme === "light"
                                    ? "border-primary bg-primary/5"
                                    : "border-slate-100 dark:border-slate-800"
                                }`}
                        >
                            <input
                                type="radio"
                                name="theme-toggle"
                                className="sr-only"
                                checked={theme === "light"}
                                onChange={() => setTheme("light")}
                            />
                            <span className={`material-symbols-outlined text-2xl ${theme === "light" ? "text-primary" : "text-slate-400"}`}>light_mode</span>
                            <span className={`text-sm font-semibold ${theme === "light" ? "text-primary" : "text-slate-600 dark:text-slate-300"}`}>Light</span>
                            {theme === "light" && (
                                <div className="absolute top-2 right-2">
                                    <span className="material-symbols-outlined text-primary text-sm">check_circle</span>
                                </div>
                            )}
                        </label>
                        <label
                            className={`group relative flex flex-col items-center gap-3 p-4 rounded-xl border-2 bg-white dark:bg-slate-900 cursor-pointer transition-all hover:border-primary/30 active:scale-[0.98] ${theme === "dark"
                                    ? "border-primary bg-primary/5"
                                    : "border-slate-100 dark:border-slate-800"
                                }`}
                        >
                            <input
                                type="radio"
                                name="theme-toggle"
                                className="sr-only"
                                checked={theme === "dark"}
                                onChange={() => setTheme("dark")}
                            />
                            <span className={`material-symbols-outlined text-2xl ${theme === "dark" ? "text-primary" : "text-slate-400"}`}>dark_mode</span>
                            <span className={`text-sm font-semibold ${theme === "dark" ? "text-primary" : "text-slate-600 dark:text-slate-300"}`}>Dark</span>
                            {theme === "dark" && (
                                <div className="absolute top-2 right-2">
                                    <span className="material-symbols-outlined text-primary text-sm">check_circle</span>
                                </div>
                            )}
                        </label>
                    </div>
                </motion.section>

                {/* Security Section */}
                <motion.section
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="mb-10"
                >
                    <div className="flex items-center gap-2 mb-4">
                        <span className="material-symbols-outlined text-primary text-xl">shield_lock</span>
                        <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400">Security</h3>
                    </div>
                    <div className="space-y-3">
                        <button className="w-full flex items-center justify-between p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm active:scale-[0.98] transition-transform">
                            <div className="flex items-center gap-4">
                                <div className="p-2 rounded-lg bg-primary/10 text-primary">
                                    <span className="material-symbols-outlined text-xl">key</span>
                                </div>
                                <span className="font-semibold text-charcoal dark:text-slate-200">Change password</span>
                            </div>
                            <span className="material-symbols-outlined text-slate-400">chevron_right</span>
                        </button>
                        <button className="w-full flex items-center justify-between p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm active:scale-[0.98] transition-transform">
                            <div className="flex items-center gap-4">
                                <div className="p-2 rounded-lg bg-primary/10 text-primary">
                                    <span className="material-symbols-outlined text-xl">fingerprint</span>
                                </div>
                                <span className="font-semibold text-charcoal dark:text-slate-200">Biometric login</span>
                            </div>
                            <div className="w-10 h-6 bg-slate-200 dark:bg-slate-700 rounded-full relative">
                                <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                            </div>
                        </button>
                    </div>
                </motion.section>

                {/* Account Section */}
                <motion.section
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="mb-6"
                >
                    <div className="flex items-center gap-2 mb-4">
                        <span className="material-symbols-outlined text-primary text-xl">person</span>
                        <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400">Account</h3>
                    </div>
                    <div className="space-y-3">
                        <button
                            onClick={handleLogout}
                            disabled={loggingOut}
                            className="w-full flex items-center justify-between p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm active:scale-[0.98] transition-transform disabled:opacity-50"
                        >
                            <div className="flex items-center gap-4">
                                <div className="p-2 rounded-lg bg-red-50 dark:bg-red-500/10 text-red-500">
                                    <span className="material-symbols-outlined text-xl">logout</span>
                                </div>
                                <span className="font-semibold text-charcoal dark:text-slate-200">
                                    {loggingOut ? "Logging out..." : "Log out"}
                                </span>
                            </div>
                            <span className="material-symbols-outlined text-slate-400">chevron_right</span>
                        </button>
                    </div>
                </motion.section>

                <p className="text-center text-xs text-slate-400 mt-12 pb-8">
                    Version 2.4.0 (Beta) <br /> Crafted with love for you both.
                </p>
            </main>
        </div>
    );
}

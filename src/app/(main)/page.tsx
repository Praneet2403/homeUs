"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function HomePage() {
    const [highlightMemory, setHighlightMemory] = useState<any>(null);

    useEffect(() => {
        // Fetch one recent memory for the highlight
        supabase.from('memories').select('*').order('created_at', { ascending: false }).limit(1).then(({ data }) => {
            if (data && data.length > 0) {
                setHighlightMemory(data[0]);
            }
        });
    }, []);

    return (
        <div className="flex flex-col w-full h-full pb-32">
            {/* Header / Nav */}
            <header className="flex items-center bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md sticky top-0 z-40 p-4 justify-between">
                <Link href="/settings" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 active:scale-95 transition-transform">
                    <span className="material-symbols-outlined text-primary">menu</span>
                </Link>
                <h2 className="text-charcoal dark:text-slate-100 text-lg font-bold leading-tight tracking-tight flex-1 text-center font-display">
                    HOME, <span className="serif-italic font-normal">Us.</span>
                </h2>
                <div className="flex w-10 items-center justify-end">
                    <Link href="/settings" className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary active:scale-95 transition-transform">
                        <span className="material-symbols-outlined">person</span>
                    </Link>
                </div>
            </header>

            <main className="flex-1 overflow-y-auto">
                {/* Hero Section */}
                <section className="px-6 pt-10 pb-8 text-center">
                    <motion.h1
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-[40px] font-bold leading-tight tracking-tight text-charcoal dark:text-slate-100"
                    >
                        <span className="serif-regular font-medium opacity-90">HOME,</span>
                        <span className="serif-italic text-soft-lavender font-normal">Us.</span>
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="text-slate-600 dark:text-slate-400 text-base font-normal leading-relaxed mt-3 max-w-[280px] mx-auto"
                    >
                        Where We Slow Down and Listen to Each Other.
                    </motion.p>
                </section>

                {/* Streak Highlight */}
                <motion.section
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 }}
                    className="px-6 mb-8"
                >
                    <Link href="/letters" className="bg-white/60 dark:bg-slate-800/40 border border-primary/10 rounded-xl p-4 flex items-center justify-between shadow-sm active:scale-[0.98] transition-transform">
                        <div className="flex items-center gap-3">
                            <span className="text-xl">🌿</span>
                            <p className="text-charcoal dark:text-slate-200 text-sm font-medium">
                                We’ve chosen understanding <span className="text-primary font-bold">3 times</span>.
                            </p>
                        </div>
                        <span className="material-symbols-outlined text-primary text-sm">arrow_forward_ios</span>
                    </Link>
                </motion.section>

                {/* Quick Access Grid */}
                <section className="px-6 mb-10">
                    <div className="grid grid-cols-2 gap-4">
                        {/* Letters */}
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
                            <Link href="/letters" className="bg-white dark:bg-slate-800 p-6 rounded-2xl flex flex-col items-center justify-center text-center shadow-sm border border-slate-100 dark:border-slate-700 active:scale-95 transition-transform group">
                                <div className="size-12 rounded-full bg-primary/10 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                                    <span className="material-symbols-outlined text-primary">edit_note</span>
                                </div>
                                <span className="text-charcoal dark:text-slate-200 font-semibold text-sm">Letters</span>
                            </Link>
                        </motion.div>

                        {/* Memory */}
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
                            <Link href="/memories" className="bg-white dark:bg-slate-800 p-6 rounded-2xl flex flex-col items-center justify-center text-center shadow-sm border border-slate-100 dark:border-slate-700 active:scale-95 transition-transform group">
                                <div className="size-12 rounded-full bg-soft-lavender/20 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                                    <span className="material-symbols-outlined text-soft-lavender">auto_awesome</span>
                                </div>
                                <span className="text-charcoal dark:text-slate-200 font-semibold text-sm">Memory</span>
                            </Link>
                        </motion.div>

                        {/* Pause (Disabled) */}
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="bg-slate-200/50 dark:bg-slate-800/30 p-6 rounded-2xl flex flex-col items-center justify-center text-center border border-dashed border-slate-300 dark:border-slate-700 opacity-60">
                            <div className="size-12 rounded-full bg-slate-300/50 flex items-center justify-center mb-3 text-slate-500">
                                <span className="material-symbols-outlined">pause_circle</span>
                            </div>
                            <span className="text-slate-500 dark:text-slate-400 font-semibold text-sm">Pause</span>
                        </motion.div>

                        {/* Our Path (Disabled) */}
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} className="bg-slate-200/50 dark:bg-slate-800/30 p-6 rounded-2xl flex flex-col items-center justify-center text-center border border-dashed border-slate-300 dark:border-slate-700 opacity-60">
                            <div className="size-12 rounded-full bg-slate-300/50 flex items-center justify-center mb-3 text-slate-500">
                                <span className="material-symbols-outlined">map</span>
                            </div>
                            <span className="text-slate-500 dark:text-slate-400 font-semibold text-sm">Our Path</span>
                        </motion.div>
                    </div>
                </section>

                {/* Memory Highlight */}
                <motion.section
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1 }}
                    className="px-6 mb-12"
                >
                    <h3 className="text-charcoal dark:text-slate-100 text-lg font-bold mb-4 flex items-center gap-2">
                        <span className="material-symbols-outlined text-soft-lavender">favorite</span>
                        A moment we’re holding
                    </h3>
                    <Link href="/memories" className="relative group block active:scale-[0.98] transition-transform">
                        <div className="aspect-[4/3] w-full rounded-xl overflow-hidden shadow-lg bg-slate-800">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            {highlightMemory ? (
                                <img alt={highlightMemory.caption || "A peaceful moment"} className="w-full h-full object-cover" src={highlightMemory.image_url} />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-500">
                                    <span className="material-symbols-outlined text-4xl">image</span>
                                </div>
                            )}
                        </div>
                        <div className="mt-4 bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm relative -top-8 mx-4">
                            <p className="text-charcoal dark:text-slate-200 text-base leading-relaxed serif-italic italic">
                                {highlightMemory?.caption ? `"${highlightMemory.caption}"` : `"The way the light hit the kitchen table while we drank tea this morning. No words needed, just being."`}
                            </p>
                            <p className="text-slate-400 text-xs mt-3 uppercase tracking-widest font-bold">
                                {highlightMemory?.date_taken ? new Date(highlightMemory.date_taken).toLocaleDateString() : 'Today, 8:45 AM'}
                            </p>
                        </div>
                    </Link>
                </motion.section>
            </main>
        </div>
    );
}

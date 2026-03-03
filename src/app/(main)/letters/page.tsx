"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

type FilterTab = "All" | "Revealed" | "Waiting";

export default function LettersPage() {
    const [letters, setLetters] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [userId, setUserId] = useState<string | null>(null);
    const [filter, setFilter] = useState<FilterTab>("All");

    useEffect(() => {
        const fetchLetters = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) return;
            setUserId(session.user.id);

            const { data, error } = await supabase
                .from('letters')
                .select('*')
                .order('created_at', { ascending: false });

            if (data) {
                setLetters(data);
            }
            setLoading(false);
        };

        fetchLetters();
    }, []);

    if (loading) return <div className="p-6 pt-20 text-center text-slate-500 font-display">Loading Archive...</div>;

    const filteredLetters = letters.filter(letter => {
        const isSender = letter.sender_id === userId;
        const isRevealed = new Date(letter.reveal_at) <= new Date() || isSender || letter.status === 'revealed' || letter.status === 'resolved';

        if (filter === "Revealed") return isRevealed;
        if (filter === "Waiting") return !isRevealed;
        return true;
    });

    return (
        <div className="flex flex-col w-full min-h-screen">
            {/* Header Section */}
            <header className="sticky top-0 z-40 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md px-6 pt-8 pb-4">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                            <span className="material-symbols-outlined">auto_stories</span>
                        </div>
                        <h1 className="text-xl font-bold tracking-tight text-charcoal dark:text-slate-100">Letters Archive</h1>
                    </div>
                    <button className="p-2 rounded-full hover:bg-primary/10 text-slate-600 dark:text-slate-400 transition-colors">
                        <span className="material-symbols-outlined">search</span>
                    </button>
                </div>

                {/* Filter Tabs */}
                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
                    {(["All", "Revealed", "Waiting"] as FilterTab[]).map(tab => (
                        <button
                            key={tab}
                            onClick={() => setFilter(tab)}
                            className={`px-5 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${filter === tab
                                    ? "bg-primary text-white"
                                    : "bg-primary/10 text-primary hover:bg-primary/20"
                                }`}
                        >
                            {tab === "All" ? "All Letters" : tab}
                        </button>
                    ))}
                </div>
            </header>

            {/* Content List */}
            <main className="flex-1 px-6 space-y-4 pb-32 pt-4">
                <AnimatePresence>
                    {filteredLetters.map((letter, i) => {
                        const isSender = letter.sender_id === userId;
                        const isRevealed = new Date(letter.reveal_at) <= new Date() || isSender || letter.status === 'revealed' || letter.status === 'resolved';
                        const dateStr = new Date(letter.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

                        if (!isRevealed) {
                            // Waiting Card
                            const revealDate = new Date(letter.reveal_at);
                            const daysDiff = Math.max(1, Math.ceil((revealDate.getTime() - new Date().getTime()) / (1000 * 3600 * 24)));

                            return (
                                <motion.div
                                    key={letter.id}
                                    layout
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                >
                                    <Link href={`/letters/${letter.id}`}>
                                        <div className="bg-slate-200/30 dark:bg-slate-800/20 p-5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 active:scale-[0.98] transition-transform">
                                            <div className="flex justify-between items-start mb-3">
                                                <div className="flex flex-col">
                                                    <span className="text-[10px] uppercase tracking-widest text-slate-400 dark:text-slate-500 font-bold mb-1">
                                                        {dateStr} • {isSender ? "From You" : "For You"}
                                                    </span>
                                                    <h3 className="text-lg font-bold leading-tight text-slate-400 dark:text-slate-600 italic">Hidden message...</h3>
                                                </div>
                                                <div className="px-3 py-1 bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[10px] font-bold rounded-full uppercase tracking-tighter">Waiting</div>
                                            </div>
                                            <div className="flex items-center gap-2 text-slate-400 dark:text-slate-600 text-sm mb-4">
                                                <span className="material-symbols-outlined text-base">lock</span>
                                                <span>Unlocks in {daysDiff} {daysDiff === 1 ? 'day' : 'days'}</span>
                                            </div>
                                            <div className="h-1 bg-slate-200 dark:bg-slate-800 rounded-full w-full">
                                                <div className="h-1 bg-primary rounded-full w-2/3 opacity-30"></div>
                                            </div>
                                        </div>
                                    </Link>
                                </motion.div>
                            );
                        }

                        // Revealed Card
                        let statusStr = "Revealed";
                        let statusColor = "bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400";
                        if (letter.status === 'resolved') {
                            statusStr = "Held & Understood";
                            statusColor = "bg-primary/10 text-primary";
                        }

                        return (
                            <motion.div
                                key={letter.id}
                                layout
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                            >
                                <Link href={`/letters/${letter.id}`}>
                                    <div className="bg-white dark:bg-slate-900/50 p-5 rounded-xl border border-primary/5 shadow-sm hover:shadow-md transition-shadow group active:scale-[0.98]">
                                        <div className="flex justify-between items-start mb-3">
                                            <div className="flex flex-col">
                                                <span className="text-[10px] uppercase tracking-widest text-slate-400 dark:text-slate-500 font-bold mb-1">
                                                    {dateStr} • {isSender ? "From You" : "For You"}
                                                </span>
                                                <h3 className="text-lg font-bold leading-tight text-charcoal dark:text-slate-100 group-hover:text-primary transition-colors">{letter.title}</h3>
                                            </div>
                                            <div className={`px-3 py-1 text-[10px] font-bold rounded-full uppercase tracking-tighter ${statusColor}`}>
                                                {statusStr}
                                            </div>
                                        </div>

                                        <p className="text-slate-500 dark:text-slate-400 text-sm line-clamp-2 mb-4 leading-relaxed">
                                            Tap to open this letter and view its contents. {isSender ? "You sent this to them." : "They sent this to you."}
                                        </p>

                                        <div className="flex items-center justify-between">
                                            <div className="flex -space-x-2">
                                                <div className="w-7 h-7 rounded-full border-2 border-white dark:border-slate-800 bg-primary/20 flex items-center justify-center">
                                                    <span className="text-[10px] font-bold text-primary">{isSender ? "Me" : "You"}</span>
                                                </div>
                                            </div>
                                            <button className="flex items-center gap-2 text-primary text-sm font-bold">
                                                Read Letter
                                                <span className="material-symbols-outlined text-sm">arrow_forward</span>
                                            </button>
                                        </div>
                                    </div>
                                </Link>
                            </motion.div>
                        );
                    })}
                </AnimatePresence>

                {filteredLetters.length === 0 && (
                    <div className="text-center py-20 opacity-50 space-y-3">
                        <span className="material-symbols-outlined text-4xl text-slate-500">drafts</span>
                        <p className="text-sm font-medium tracking-wide text-slate-400">No letters found.</p>
                    </div>
                )}
            </main>
        </div>
    );
}

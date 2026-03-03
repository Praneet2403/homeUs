"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

export default function LetterViewPage() {
    const params = useParams<{ id: string }>();
    const router = useRouter();
    const [letter, setLetter] = useState<any>(null);
    const [sections, setSections] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [userId, setUserId] = useState<string | null>(null);

    // Breath screen states
    const [showBreath, setShowBreath] = useState(true);

    useEffect(() => {
        const fetchLetter = async () => {
            if (!params || !params.id) return;

            const { data: { session } } = await supabase.auth.getSession();
            if (!session) return router.push('/login');
            setUserId(session.user.id);

            const { data: lData, error: lError } = await supabase
                .from('letters')
                .select('*')
                .eq('id', params.id)
                .single();

            if (lError || !lData) {
                setLoading(false);
                return;
            }

            setLetter(lData);

            const { data: sData } = await supabase
                .from('letter_sections')
                .select('*')
                .eq('letter_id', params.id)
                .order('order_index', { ascending: true });

            if (sData) setSections(sData);

            // If user is sender, skip breath screen unless it's strictly a preview.
            // Usually senders don't need to breathe to read their own archive.
            if (lData.sender_id === session.user.id) {
                setShowBreath(false);
            }

            setLoading(false);
        };

        fetchLetter();
    }, [params?.id, router]);

    const handleRevealClick = async () => {
        setShowBreath(false);
        if (letter?.status === 'waiting' && letter?.receiver_id === userId) {
            await supabase.from('letters').update({ status: 'revealed' }).eq('id', letter.id);
            setLetter((prev: any) => ({ ...prev, status: 'revealed' }));
        }
    };

    const handleResolve = async () => {
        await supabase.from('resolutions').insert({ letter_id: letter.id, user_id: userId });
        await supabase.from('letters').update({ status: 'resolved' }).eq('id', letter.id);
        setLetter({ ...letter, status: 'resolved' });
    };

    if (loading) return null;

    if (!letter) {
        return <div className="min-h-screen flex items-center justify-center p-6 text-slate-500 font-display">Letter not found.</div>;
    }

    const isSender = letter.sender_id === userId;
    const isRevealed = new Date(letter.reveal_at) <= new Date() || isSender || letter.status === 'revealed' || letter.status === 'resolved';

    // If it's too early to read
    if (!isRevealed) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center space-y-8 bg-background-light dark:bg-background-dark font-display">
                <div className="relative w-full max-w-md h-[400px] flex flex-col items-center justify-center bg-white dark:bg-slate-900/50 rounded-[3rem] overflow-hidden shadow-2xl border border-primary/5">
                    <Link href="/letters" className="absolute top-6 left-6 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition-colors z-10">
                        <span className="material-symbols-outlined text-xl">arrow_back</span>
                    </Link>

                    <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mb-6 relative group">
                        <div className="absolute inset-0 rounded-full bg-primary/20 blur-xl opacity-50" />
                        <span className="material-symbols-outlined text-primary/50 text-4xl relative z-10">lock</span>
                    </div>
                    <div className="space-y-3 z-10">
                        <h2 className="text-2xl font-serif text-charcoal dark:text-slate-100 tracking-tight">Not ready yet.</h2>
                        <div className="w-12 h-[1px] bg-primary/30 mx-auto" />
                        <p className="text-xs font-bold text-slate-400 tracking-widest uppercase mt-4">Reveals on</p>
                        <p className="text-sm font-semibold text-primary">
                            {new Date(letter.reveal_at).toLocaleString(undefined, { weekday: 'short', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col w-full min-h-[100dvh] bg-background-light dark:bg-background-dark font-display relative selection:bg-primary/30 selection:text-white pb-24">

            {/* Breath Screen Overlay */}
            <AnimatePresence>
                {showBreath && (
                    <motion.div
                        className="fixed inset-0 z-50 bg-background-light dark:bg-background-dark flex flex-col overflow-hidden"
                        initial={{ opacity: 1 }}
                        exit={{ opacity: 0, scale: 1.05, filter: 'blur(10px)' }}
                        transition={{ duration: 0.8, ease: "easeInOut" }}
                    >
                        {/* Top Bar Navigation */}
                        <div className="flex items-center justify-between p-6">
                            <Link href="/letters" className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                                <span className="material-symbols-outlined">close</span>
                            </Link>
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                                <span className="material-symbols-outlined">favorite</span>
                            </div>
                        </div>

                        <div className="flex flex-1 flex-col items-center justify-center px-6">
                            {/* Animated Breathing Circle Component */}
                            <div className="relative flex items-center justify-center mb-16">
                                <motion.div
                                    className="absolute h-64 w-64 rounded-full bg-primary/10"
                                    animate={{ scale: [1, 1.3, 1], opacity: [0.8, 0.3, 0.8] }}
                                    transition={{ duration: 6, ease: "easeInOut", repeat: Infinity }}
                                />
                                <motion.div
                                    className="absolute h-48 w-48 rounded-full bg-primary/20"
                                    animate={{ scale: [1, 1.2, 1], opacity: [0.8, 0.4, 0.8] }}
                                    transition={{ duration: 6, ease: "easeInOut", repeat: Infinity, delay: 0.5 }}
                                />
                                <motion.div
                                    className="relative h-32 w-32 rounded-full bg-gradient-to-tr from-primary to-[#a78bfa] shadow-xl shadow-primary/30 flex items-center justify-center"
                                    animate={{ scale: [1, 1.1, 1] }}
                                    transition={{ duration: 6, ease: "easeInOut", repeat: Infinity }}
                                >
                                    <span className="material-symbols-outlined text-white text-4xl">air</span>
                                </motion.div>
                            </div>

                            {/* Text Content */}
                            <div className="max-w-xs text-center space-y-4 relative z-10">
                                <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mb-4">
                                    ek lambi saans lo jldi se qtieeee
                                </h1>
                                <p className="text-slate-500 dark:text-slate-400 text-lg font-serif italic">
                                    Inhale peace, exhale everything else.
                                </p>
                            </div>
                        </div>

                        {/* Bottom Action Area */}
                        <div className="p-8 pb-[calc(2rem+env(safe-area-inset-bottom))] relative z-10">
                            <div className="flex flex-col items-center space-y-4">
                                <button
                                    onClick={handleRevealClick}
                                    className="flex w-full max-w-sm cursor-pointer items-center justify-center overflow-hidden rounded-full h-14 px-8 bg-primary text-white text-lg font-bold tracking-wide transition-all active:scale-95 shadow-lg shadow-primary/25"
                                >
                                    <span>I’m Ready.</span>
                                </button>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-primary/60">
                                    Daily Ritual • Us.
                                </p>
                            </div>
                        </div>

                        {/* Decorative Background Elements */}
                        <div className="absolute -top-24 -left-24 h-64 w-64 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
                        <div className="absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Revealed Letter Content */}
            {!showBreath && (
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="p-6 pt-8 space-y-12 max-w-lg mx-auto w-full relative z-10"
                >
                    {/* Top Bar Navigation */}
                    <div className="flex items-center justify-between mb-8 cursor-pointer">
                        <Link href="/letters" className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors">
                            <span className="material-symbols-outlined text-xl">arrow_back</span>
                        </Link>
                        <div className="flex-1 text-center">
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{new Date(letter.created_at).toLocaleDateString()}</p>
                        </div>
                        <div className="w-10" />
                    </div>

                    <div className="space-y-6 text-center">
                        <h1 className="text-3xl font-bold font-serif text-charcoal dark:text-slate-100 tracking-tight leading-tight">{letter.title}</h1>
                        <div className="w-12 h-[1px] bg-primary/30 mx-auto" />
                    </div>

                    <div className="space-y-8 text-slate-700 dark:text-slate-300 text-[15px] tracking-wide leading-[2] font-medium">
                        {sections.map((sec) => {
                            if (sec.type === 'image') {
                                return (
                                    <div key={sec.id} className="relative w-full rounded-2xl overflow-hidden shadow-xl border border-primary/5 my-8">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img src={sec.image_url} alt="Attachment" className="w-full h-auto object-cover" />
                                    </div>
                                );
                            }
                            if (sec.type === 'text') {
                                // Render standard text + support bold mapping
                                return (
                                    <div key={sec.id} className="whitespace-pre-wrap">
                                        {sec.content.split('\n').map((line: string, i: number) => {
                                            if (line.startsWith('**') && line.endsWith('**')) {
                                                return <h3 key={i} className="text-primary font-bold mt-6 mb-2">{line.replace(/\*\*/g, '')}</h3>;
                                            }
                                            return <p key={i} className="mb-2">{line}</p>;
                                        })}
                                    </div>
                                );
                            }
                            return null;
                        })}
                    </div>

                    {!isSender && letter.status !== 'resolved' && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 1 }}
                            className="pt-16 pb-6 flex justify-center w-full"
                        >
                            <button
                                onClick={handleResolve}
                                className="w-full max-w-sm py-4 px-8 rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition-all active:scale-[0.98] font-bold text-sm tracking-widest uppercase flex flex-col items-center justify-center gap-2"
                            >
                                <span className="material-symbols-outlined">favorite</span>
                                <span>Hold & Understand</span>
                            </button>
                        </motion.div>
                    )}

                    {letter.status === 'resolved' && (
                        <div className="pt-16 pb-6 flex flex-col items-center justify-center text-center space-y-3 opacity-80">
                            <span className="material-symbols-outlined text-primary text-3xl">favorite</span>
                            <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-bold">Held & Understood</p>
                        </div>
                    )}
                </motion.div>
            )}
        </div>
    );
}

"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import imageCompression from 'browser-image-compression';

export default function NewLetterPage() {
    const router = useRouter();

    // Letter fields
    const [receiverEmail, setReceiverEmail] = useState("");
    const [title, setTitle] = useState("");

    // Structured Content
    const [happened, setHappened] = useState("");
    const [felt, setFelt] = useState("");
    const [needed, setNeeded] = useState("");
    const [appreciate, setAppreciate] = useState("");

    // Settings
    const [delayType, setDelayType] = useState<"6h" | "12h" | "tomorrow" | "custom">("12h");
    const [customRevealAt, setCustomRevealAt] = useState("");
    const [imageFile, setImageFile] = useState<File | null>(null);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setImageFile(e.target.files[0]);
        }
    };

    const getRevealDate = () => {
        const now = new Date();
        switch (delayType) {
            case "6h": now.setHours(now.getHours() + 6); return now;
            case "12h": now.setHours(now.getHours() + 12); return now;
            case "tomorrow": now.setDate(now.getDate() + 1); now.setHours(9, 0, 0, 0); return now;
            case "custom": return new Date(customRevealAt);
            default: now.setHours(now.getHours() + 12); return now;
        }
    };

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) throw new Error("Not authenticated");

            const { data: receiverData, error: receiverError } = await supabase
                .from('users')
                .select('id')
                .eq('email', receiverEmail.toLowerCase().trim())
                .single();

            if (receiverError || !receiverData) {
                throw new Error(`Could not find a user with email ${receiverEmail}. They must sign in at least once.`);
            }

            const revealDate = getRevealDate();
            if (!revealDate || isNaN(revealDate.getTime())) throw new Error("Please select a valid reveal date.");

            const { data: letter, error: letterError } = await supabase
                .from('letters')
                .insert({
                    sender_id: session.user.id,
                    receiver_id: receiverData.id,
                    title: title || "A Note For You", // Fallback title
                    reveal_at: revealDate.toISOString(),
                    status: 'waiting'
                })
                .select()
                .single();

            if (letterError) throw letterError;

            // Concatenate content
            let fullContent = "";
            if (happened) fullContent += `**What happened**\n${happened}\n\n`;
            if (felt) fullContent += `**How I felt**\n${felt}\n\n`;
            if (needed) fullContent += `**What I needed**\n${needed}\n\n`;
            if (appreciate) fullContent += `**What I appreciate about you**\n${appreciate}`;

            const finalContent = fullContent.trim();

            if (finalContent) {
                const { error: textErr } = await supabase.from('letter_sections').insert({
                    letter_id: letter.id,
                    type: 'text',
                    content: finalContent,
                    order_index: 0
                });
                if (textErr) throw textErr;
            }

            // Handle Image Section
            if (imageFile) {
                const compressed = await imageCompression(imageFile, {
                    maxSizeMB: 0.3, maxWidthOrHeight: 1080, useWebWorker: true, fileType: "image/webp"
                });
                const fileName = `${letter.id}-${Math.random().toString(36).substring(7)}.webp`;
                const { error: uploadError } = await supabase.storage.from('letters').upload(fileName, compressed);
                if (uploadError) throw uploadError;

                const { data: publicUrlData } = supabase.storage.from('letters').getPublicUrl(fileName);
                const { error: imgErr } = await supabase.from('letter_sections').insert({
                    letter_id: letter.id, type: 'image', image_url: publicUrlData.publicUrl, order_index: 1
                });
                if (imgErr) throw imgErr;
            }

            router.push('/letters');
            router.refresh();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative flex h-auto min-h-screen w-full flex-col bg-white dark:bg-background-dark overflow-x-hidden">
            {/* Top Navigation */}
            <div className="flex items-center bg-white/80 dark:bg-background-dark/80 backdrop-blur-md p-4 pb-2 justify-between sticky top-0 z-40 border-b border-primary/5">
                <Link href="/letters" className="text-primary flex size-12 shrink-0 items-center justify-center cursor-pointer hover:bg-primary/5 rounded-full transition-colors">
                    <span className="material-symbols-outlined text-2xl">arrow_back</span>
                </Link>
                <h2 className="text-slate-900 dark:text-slate-100 text-lg font-bold leading-tight tracking-tight flex-1 text-center pr-12">HOME, Us.</h2>
            </div>

            <form onSubmit={handleSend} className="flex flex-col gap-6 p-6 pb-32 max-w-lg mx-auto w-full">

                {/* Recipient / Meta */}
                <div className="flex flex-col gap-4">
                    <input
                        type="email"
                        value={receiverEmail}
                        onChange={(e) => setReceiverEmail(e.target.value)}
                        placeholder="To (Email Address)"
                        required
                        className="w-full form-input resize-none rounded-xl text-slate-900 dark:text-slate-100 focus:outline-0 focus:ring-2 focus:ring-primary/50 border border-primary/20 bg-primary/5 focus:border-primary placeholder:text-slate-400 p-4 font-bold text-lg"
                    />
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Title (Optional)"
                        className="w-full form-input resize-none rounded-xl text-slate-900 dark:text-slate-100 focus:outline-0 focus:ring-2 focus:ring-primary/50 border border-transparent bg-transparent focus:bg-primary/5 focus:border-primary placeholder:text-slate-400 p-4 font-bold"
                    />
                </div>

                {/* Section 1: What happened */}
                <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2 px-1">
                        <span className="material-symbols-outlined text-primary text-xl">event_note</span>
                        <h3 className="text-slate-900 dark:text-slate-100 text-base font-bold leading-tight tracking-tight">What happened</h3>
                    </div>
                    <textarea
                        value={happened} onChange={(e) => setHappened(e.target.value)}
                        className="form-input flex w-full min-w-0 flex-1 resize-y rounded-xl text-slate-900 dark:text-slate-100 focus:outline-0 focus:ring-2 focus:ring-primary/50 border border-primary/20 bg-primary/5 focus:border-primary min-h-[100px] placeholder:text-slate-400 p-4 text-sm font-normal leading-relaxed"
                        placeholder="Describe the event in your own words..."
                        required
                    />
                </div>

                {/* Section 2: How I felt */}
                <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2 px-1">
                        <span className="material-symbols-outlined text-primary text-xl">mood</span>
                        <h3 className="text-slate-900 dark:text-slate-100 text-base font-bold leading-tight tracking-tight">How I felt</h3>
                    </div>
                    <textarea
                        value={felt} onChange={(e) => setFelt(e.target.value)}
                        className="form-input flex w-full min-w-0 flex-1 resize-y rounded-xl text-slate-900 dark:text-slate-100 focus:outline-0 focus:ring-2 focus:ring-primary/50 border border-primary/20 bg-primary/5 focus:border-primary min-h-[100px] placeholder:text-slate-400 p-4 text-sm font-normal leading-relaxed"
                        placeholder="Share your emotions honestly..."
                    />
                </div>

                {/* Section 3: What I needed */}
                <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2 px-1">
                        <span className="material-symbols-outlined text-primary text-xl">volunteer_activism</span>
                        <h3 className="text-slate-900 dark:text-slate-100 text-base font-bold leading-tight tracking-tight">What I needed</h3>
                    </div>
                    <textarea
                        value={needed} onChange={(e) => setNeeded(e.target.value)}
                        className="form-input flex w-full min-w-0 flex-1 resize-y rounded-xl text-slate-900 dark:text-slate-100 focus:outline-0 focus:ring-2 focus:ring-primary/50 border border-primary/20 bg-primary/5 focus:border-primary min-h-[100px] placeholder:text-slate-400 p-4 text-sm font-normal leading-relaxed"
                        placeholder="What support or understanding were you looking for?"
                    />
                </div>

                {/* Section 4: What I appreciate */}
                <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2 px-1">
                        <span className="material-symbols-outlined text-primary text-xl">favorite</span>
                        <h3 className="text-slate-900 dark:text-slate-100 text-base font-bold leading-tight tracking-tight">What I appreciate about you</h3>
                    </div>
                    <textarea
                        value={appreciate} onChange={(e) => setAppreciate(e.target.value)}
                        className="form-input flex w-full min-w-0 flex-1 resize-y rounded-xl text-slate-900 dark:text-slate-100 focus:outline-0 focus:ring-2 focus:ring-primary/50 border border-primary/20 bg-primary/5 focus:border-primary min-h-[100px] placeholder:text-slate-400 p-4 text-sm font-normal leading-relaxed"
                        placeholder="End on a warm note..."
                    />
                </div>

                {/* Image Attachment */}
                <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2 px-1">
                        <span className="material-symbols-outlined text-primary text-xl">image</span>
                        <h3 className="text-slate-900 dark:text-slate-100 text-base font-bold leading-tight tracking-tight">Attach Memory</h3>
                    </div>
                    <div className="flex items-center gap-4">
                        <label className="flex flex-col items-center justify-center p-6 rounded-xl border border-dashed border-primary/30 bg-primary/5 hover:bg-primary/10 transition-colors cursor-pointer text-primary w-full group">
                            <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                            <span className="material-symbols-outlined group-hover:scale-110 transition-transform">add_photo_alternate</span>
                            <span className="text-xs font-bold mt-2">{imageFile ? imageFile.name : "Tap to select photo"}</span>
                        </label>
                        {imageFile && (
                            <button type="button" onClick={() => setImageFile(null)} className="p-4 rounded-xl border border-red-500/20 text-red-500 bg-red-500/5 hover:bg-red-500/10 transition-colors">
                                <span className="material-symbols-outlined">delete</span>
                            </button>
                        )}
                    </div>
                </div>

                {/* Reveal Delay Selector */}
                <div className="flex flex-col gap-4 py-4 px-1 border-t border-primary/10 mt-2">
                    <div className="flex flex-col gap-1">
                        <h3 className="text-slate-900 dark:text-slate-100 text-base font-bold leading-tight tracking-tight">Reveal delay</h3>
                        <p className="text-xs text-slate-500">Give your partner time to receive this with an open heart.</p>
                    </div>
                    <div className="flex gap-2">
                        {[{ id: "6h", label: "6h" }, { id: "12h", label: "12h" }, { id: "tomorrow", label: "Tomorrow" }, { id: "custom", label: "Custom" }].map((opt) => (
                            <button
                                key={opt.id} type="button"
                                onClick={() => setDelayType(opt.id as any)}
                                className={`flex-1 py-3 px-2 rounded-xl text-sm transition-all focus:outline-none ${delayType === opt.id
                                        ? "border border-primary text-primary bg-primary/10 font-bold shadow-sm ring-1 ring-primary/20"
                                        : "border border-primary/20 bg-primary/5 text-slate-900 dark:text-slate-100 font-semibold hover:bg-primary/10 active:bg-primary/20"
                                    }`}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>
                    <AnimatePresence>
                        {delayType === 'custom' && (
                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                                <input
                                    type="datetime-local"
                                    value={customRevealAt}
                                    onChange={(e) => setCustomRevealAt(e.target.value)}
                                    required={delayType === 'custom'}
                                    className="w-full form-input rounded-xl text-slate-900 dark:text-slate-100 focus:outline-0 focus:ring-2 focus:ring-primary/50 border border-primary/20 bg-primary/5 p-4 text-sm mt-2"
                                    style={{ colorScheme: 'dark' }}
                                />
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {error && <p className="text-red-400 text-xs text-center px-4 font-medium">{error}</p>}
                {loading && <p className="text-primary text-xs text-center px-4 font-bold animate-pulse">Sealing letter...</p>}

                {/* Footer Action */}
                <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/80 dark:bg-background-dark/80 backdrop-blur-md z-30 flex justify-center pb-[calc(1rem+env(safe-area-inset-bottom))]">
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full max-w-md bg-primary text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-primary/30 hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                        <span className="material-symbols-outlined">send</span>
                        Send with Intention
                    </button>
                </div>
            </form>
        </div>
    );
}

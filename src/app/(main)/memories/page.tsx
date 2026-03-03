"use client";

import { useEffect, useState, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { motion, AnimatePresence } from "framer-motion";
import imageCompression from 'browser-image-compression';

export default function MemoriesPage() {
    const [memories, setMemories] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [userId, setUserId] = useState<string | null>(null);

    // Upload states
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isUploading, setIsUploading] = useState(false);

    // Modal state
    const [selectedMemory, setSelectedMemory] = useState<any>(null);

    useEffect(() => {
        fetchMemories();
    }, []);

    const fetchMemories = async () => {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return;
        setUserId(session.user.id);

        const { data, error } = await supabase
            .from('memories')
            .select('*')
            .order('date_taken', { ascending: false });

        if (data) {
            setMemories(data);
        }
        setLoading(false);
    };

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !userId) return;

        setIsUploading(true);
        try {
            const compressed = await imageCompression(file, {
                maxSizeMB: 0.3,
                maxWidthOrHeight: 1080,
                useWebWorker: true,
                fileType: "image/webp"
            });

            const fileName = `${userId}-${Math.random().toString(36).substring(7)}.webp`;
            const { error: uploadError } = await supabase.storage.from('letters').upload(`memories/${fileName}`, compressed);

            if (uploadError) throw uploadError;

            const { data: publicUrlData } = supabase.storage.from('letters').getPublicUrl(`memories/${fileName}`);

            const { error: dbError } = await supabase.from('memories').insert({
                uploader_id: userId,
                image_url: publicUrlData.publicUrl,
                caption: "A new memory...", // Default text
                date_taken: new Date().toISOString().split('T')[0]
            });

            if (dbError) throw dbError;

            // Refresh list
            await fetchMemories();
        } catch (err: any) {
            alert("Error uploading: " + err.message);
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = "";
        }
    };

    return (
        <div className="flex w-full min-h-screen flex-col bg-background-light dark:bg-background-dark font-display relative pb-24">
            {/* Header */}
            <header className="sticky top-0 z-30 flex items-center justify-between bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md p-6 border-b border-primary/5">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">HOME, Us.</h1>
                <button
                    onClick={handleUploadClick}
                    disabled={isUploading}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition-colors disabled:opacity-50"
                >
                    {isUploading ? (
                        <span className="material-symbols-outlined animate-spin text-sm">progress_activity</span>
                    ) : (
                        <span className="material-symbols-outlined">add</span>
                    )}
                </button>
                <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept="image/*"
                    onChange={handleFileChange}
                />
            </header>

            {/* Memory Grid */}
            <main className="flex-1 px-4 pt-4 pb-12">
                {loading ? (
                    <div className="text-center py-20 text-slate-500">Loading Memories...</div>
                ) : memories.length === 0 ? (
                    <div className="text-center py-20 opacity-50 space-y-3 flex flex-col items-center">
                        <span className="material-symbols-outlined text-4xl text-slate-500">photo_library</span>
                        <p className="text-sm font-medium tracking-wide text-slate-400">No memories yet. Add your first.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-3 auto-rows-[160px]">
                        {memories.map((mem, index) => {
                            // Creating a varying grid pattern: every 3rd item spans 2 columns
                            const isLarge = index % 5 === 2;
                            return (
                                <motion.div
                                    key={mem.id}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    whileHover={{ scale: 0.98 }}
                                    whileTap={{ scale: 0.95 }}
                                    transition={{ duration: 0.2 }}
                                    onClick={() => setSelectedMemory(mem)}
                                    className={`group relative overflow-hidden rounded-xl bg-slate-200 dark:bg-slate-800 cursor-pointer shadow-sm ${isLarge ? "col-span-2 row-span-2" : "col-span-1 row-span-1"
                                        }`}
                                >
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={mem.image_url}
                                        alt={mem.caption || "Memory"}
                                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                                        <p className="text-white text-xs font-bold line-clamp-2">{mem.caption}</p>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                )}
            </main>

            {/* Modal Overlay */}
            <AnimatePresence>
                {selectedMemory && (
                    <motion.div
                        className="fixed inset-0 z-[60] flex flex-col justify-end bg-slate-900/60 backdrop-blur-sm"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={(e) => {
                            if (e.target === e.currentTarget) setSelectedMemory(null);
                        }}
                    >
                        <motion.div
                            className="relative w-full max-w-md mx-auto bg-white dark:bg-slate-900 rounded-t-[2.5rem] overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
                            initial={{ y: "100%" }}
                            animate={{ y: 0 }}
                            exit={{ y: "100%" }}
                            transition={{ type: "spring", damping: 25, stiffness: 200 }}
                        >
                            {/* Image Header Area */}
                            <div className="relative w-full aspect-square bg-slate-100 dark:bg-slate-800 shrink-0">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={selectedMemory.image_url}
                                    alt={selectedMemory.caption}
                                    className="w-full h-full object-cover"
                                />

                                {/* Drag Handle Overlay */}
                                <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-b from-black/40 to-transparent flex justify-center pt-4">
                                    <div className="h-1.5 w-12 rounded-full bg-white/50 backdrop-blur-md"></div>
                                </div>

                                {/* Close Button Overlay */}
                                <button
                                    onClick={() => setSelectedMemory(null)}
                                    className="absolute top-4 right-4 h-10 w-10 bg-black/20 hover:bg-black/40 backdrop-blur-xl text-white rounded-full flex items-center justify-center transition-colors"
                                >
                                    <span className="material-symbols-outlined">close</span>
                                </button>
                            </div>

                            {/* Content Area */}
                            <div className="px-6 pt-6 pb-12 overflow-y-auto w-full">
                                <div className="flex justify-between items-start mb-4">
                                    <h3 className="text-2xl font-bold font-serif text-slate-900 dark:text-slate-100 tracking-tight leading-tight">
                                        {new Date(selectedMemory.date_taken).toLocaleDateString(undefined, {
                                            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
                                        })}
                                    </h3>
                                    <button className="text-primary hover:text-primary/70 transition-colors bg-primary/10 p-2 rounded-full">
                                        <span className="material-symbols-outlined text-[20px]">favorite</span>
                                    </button>
                                </div>

                                <p className="text-slate-600 dark:text-slate-400 leading-relaxed font-medium text-[15px]">
                                    {selectedMemory.caption || "A beautiful memory held close to our hearts."}
                                </p>

                                <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="h-8 w-8 rounded-full border-2 border-white dark:border-slate-900 bg-primary/20 flex items-center justify-center overflow-hidden">
                                            <span className="text-[10px] font-bold text-primary">Me</span>
                                        </div>
                                        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                            {selectedMemory.uploader_id === userId ? "You" : "Them"}
                                        </span>
                                    </div>
                                    <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Memory Wall</span>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

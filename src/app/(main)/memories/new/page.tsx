"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { supabase } from "@/lib/supabase";
import imageCompression from "browser-image-compression";

export default function AddMemoryPage() {
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [caption, setCaption] = useState("");
    const [isUploading, setIsUploading] = useState(false);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setSelectedFile(file);
        setPreviewUrl(URL.createObjectURL(file));
    };

    const handleSave = async () => {
        if (!selectedFile) return;

        setIsUploading(true);
        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) {
                router.push("/login");
                return;
            }
            const userId = session.user.id;

            const compressed = await imageCompression(selectedFile, {
                maxSizeMB: 0.3,
                maxWidthOrHeight: 1080,
                useWebWorker: true,
                fileType: "image/webp",
            });

            const fileName = `${userId}-${Math.random().toString(36).substring(7)}.webp`;
            const { error: uploadError } = await supabase.storage
                .from("letters")
                .upload(`memories/${fileName}`, compressed);

            if (uploadError) throw uploadError;

            const { data: publicUrlData } = supabase.storage
                .from("letters")
                .getPublicUrl(`memories/${fileName}`);

            const { error: dbError } = await supabase.from("memories").insert({
                uploader_id: userId,
                image_url: publicUrlData.publicUrl,
                caption: caption || "A new memory...",
                date_taken: new Date().toISOString().split("T")[0],
            });

            if (dbError) throw dbError;

            router.push("/memories");
        } catch (err: any) {
            alert("Error saving memory: " + err.message);
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="flex flex-col w-full min-h-screen bg-background-light dark:bg-background-dark font-display">
            {/* Header */}
            <div className="flex items-center px-6 py-8 justify-between">
                <button
                    onClick={() => router.back()}
                    className="text-slate-900 dark:text-slate-100 hover:bg-primary/10 p-2 rounded-full transition-colors active:scale-95"
                >
                    <span className="material-symbols-outlined text-2xl">arrow_back</span>
                </button>
                <h1 className="text-xl font-bold tracking-tight text-center flex-1 text-charcoal dark:text-slate-100">
                    Add a Memory
                </h1>
                <div className="w-10"></div>
            </div>

            <main className="flex-1 px-6 space-y-8 pb-32">
                {/* Image Preview Card */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="group relative overflow-hidden rounded-xl bg-soft-ivory dark:bg-slate-800 border border-primary/10 shadow-sm transition-all hover:shadow-md"
                >
                    <div
                        className="aspect-[4/3] w-full bg-slate-200 dark:bg-slate-700 flex flex-col items-center justify-center relative overflow-hidden cursor-pointer"
                        onClick={() => fileInputRef.current?.click()}
                    >
                        {previewUrl ? (
                            <>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={previewUrl}
                                    alt="Memory preview"
                                    className="w-full h-full object-cover"
                                />
                                <div className="absolute inset-0 bg-black/5 flex items-center justify-center">
                                    <span className="material-symbols-outlined text-white text-5xl opacity-0 group-hover:opacity-100 transition-opacity">
                                        add_a_photo
                                    </span>
                                </div>
                            </>
                        ) : (
                            <div className="flex flex-col items-center gap-3 text-slate-400">
                                <span className="material-symbols-outlined text-5xl">add_a_photo</span>
                                <p className="text-sm font-medium">Tap to choose a photo</p>
                            </div>
                        )}
                    </div>
                    <div className="p-5 flex items-center justify-between">
                        <div>
                            <h3 className="font-bold text-charcoal dark:text-slate-100">Memory Preview</h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Tap to change photo</p>
                        </div>
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            className="bg-primary hover:bg-primary/90 text-white px-5 py-2.5 rounded-full text-sm font-semibold transition-colors shadow-lg shadow-primary/20 active:scale-95"
                        >
                            Upload
                        </button>
                    </div>
                    <input
                        type="file"
                        ref={fileInputRef}
                        className="hidden"
                        accept="image/*"
                        onChange={handleFileChange}
                    />
                </motion.div>

                {/* Form Section */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="space-y-6"
                >
                    <div className="space-y-3">
                        <label className="block text-sm font-bold text-slate-800 dark:text-slate-200 ml-1">
                            Caption
                        </label>
                        <textarea
                            value={caption}
                            onChange={(e) => setCaption(e.target.value)}
                            className="w-full min-h-[140px] p-5 rounded-xl border-none ring-1 ring-primary/10 focus:ring-2 focus:ring-primary bg-soft-ivory dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400/60 resize-none transition-all shadow-sm"
                            placeholder="What's the story behind this moment?"
                        />
                    </div>
                    <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 italic px-1">
                        <span className="material-symbols-outlined text-base">auto_awesome</span>
                        <p className="text-sm">Small moments matter most.</p>
                    </div>
                </motion.div>

                {/* Action Button */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="pt-4 pb-12"
                >
                    <button
                        onClick={handleSave}
                        disabled={!selectedFile || isUploading}
                        className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-4 rounded-xl shadow-xl shadow-primary/25 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isUploading ? (
                            <span className="flex items-center justify-center gap-2">
                                <span className="material-symbols-outlined animate-spin text-sm">progress_activity</span>
                                Saving...
                            </span>
                        ) : (
                            "Save Memory"
                        )}
                    </button>
                </motion.div>
            </main>
        </div>
    );
}

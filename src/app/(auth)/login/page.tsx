"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { motion } from "framer-motion";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        const { error } = await supabase.auth.signInWithOtp({
            email,
            options: {
                emailRedirectTo: `${window.location.origin}/`,
            },
        });

        if (error) {
            setMessage(error.message);
        } else {
            setMessage("Check your email for the magic link! (Ek lambi saans lo aur inbox check karo)");
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-background text-foreground relative overflow-hidden">
            {/* Background soft glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-accent/10 rounded-full blur-[100px] pointer-events-none" />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="w-full max-w-md space-y-10 text-center relative z-10"
            >
                <div className="space-y-4">
                    <motion.h1
                        className="text-5xl font-serif tracking-tight text-accent glow-effect"
                        initial={{ scale: 0.95 }}
                        animate={{ scale: 1 }}
                        transition={{ duration: 2, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
                    >
                        HOME, Us.
                    </motion.h1>
                    <p className="text-gray-400/80 font-light text-sm tracking-wide">Enter our private space.</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Your Email"
                        required
                        className="w-full px-5 py-4 rounded-3xl bg-white/5 border border-white/10 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent transition-all duration-300 placeholder:text-gray-600 shadow-inner text-center"
                    />
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 px-6 rounded-3xl bg-accent text-background font-medium focus:outline-none hover:bg-accent/90 transition-all duration-300 disabled:opacity-50 shadow-[0_0_20px_rgba(196,181,253,0.3)] hover:shadow-[0_0_25px_rgba(196,181,253,0.5)]"
                    >
                        {loading ? "Sending Magic Link..." : "Enter"}
                    </button>
                </form>

                {message && (
                    <motion.p
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`text-sm tracking-wide ${message.includes('error') ? 'text-red-400' : 'text-accent'}`}
                    >
                        {message}
                    </motion.p>
                )}
            </motion.div>
        </div>
    );
}

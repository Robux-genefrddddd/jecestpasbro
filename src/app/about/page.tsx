'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import Link from 'next/link';
import { ArrowLeft, Loader2 } from 'lucide-react';

export default function AboutPage() {
    const [loading, setLoading] = useState(true);
    const [aboutData, setAboutData] = useState({
        title: "Je Bâtis sur Roblox.",
        description1: "Créateur de PinCore Studio, je me spécialise dans le développement Roblox de haut niveau, alliant ingénierie complexe et expériences immersives.",
        description2: "Expert en Node.js, Lua et Luau, j'utilise des outils modernes comme Vite et TypeScript pour repousser les limites de la création sur Roblox et au-delà.",
        awards: "Awwwards (3), FWA (1)",
        location: "Lyon, FR / Remote",
        avatarUrl: ""
    });

    useEffect(() => {
        const fetchAbout = async () => {
            try {
                const docRef = doc(db, "settings", "about");
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    setAboutData(docSnap.data() as any);
                }
            } catch (error) {
                console.error("Error fetching about:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchAbout();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="animate-spin text-primary" size={32} />
            </div>
        );
    }

    return (
        <main className="pt-32 px-10 md:px-32 min-h-screen pb-32">
            <Link href="/" className="inline-flex items-center gap-3 text-xs uppercase tracking-[0.3em] font-bold text-text-muted hover:text-white transition-all mb-16 bg-white/5 backdrop-blur-xl px-6 py-3 rounded-full border border-white/10 hover:border-primary/50 shadow-xl">
                <ArrowLeft size={14} /> <span className="hidden md:inline">Retour à l'Essentiel</span>
            </Link>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center max-w-7xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                    className="relative flex flex-col items-center lg:items-center"
                >
                    <div className="absolute -inset-4 bg-primary/20 blur-[100px] rounded-full opacity-20 animate-pulse"></div>
                    <div className="w-full max-w-[450px] aspect-square rounded-[40px] relative overflow-hidden group border border-white/10 shadow-2xl bg-elite-bg">
                        {aboutData.avatarUrl ? (
                            <img
                                src={aboutData.avatarUrl}
                                alt="Roblox Profile"
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[2s] ease-out shadow-[inset_0_0_100px_rgba(0,0,0,0.5)]"
                            />
                        ) : (
                            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent flex items-center justify-center p-20">
                                <div className="w-full h-full border border-white/10 rounded-3xl flex items-center justify-center rotate-3 group-hover:rotate-0 transition-transform duration-700">
                                    <span className="text-[10px] uppercase tracking-[0.4em] font-bold text-white/20 group-hover:text-primary transition-colors italic">Vision PinCore</span>
                                </div>
                            </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 flex flex-col justify-end p-8">
                            <h3 className="text-white font-display font-bold uppercase tracking-tight text-xl">Mr. PinPin</h3>
                            <p className="text-primary text-[10px] uppercase tracking-[0.2em] font-bold">Fondateur de PinCore Studio</p>
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3, duration: 1 }}
                    className="space-y-12"
                >
                    <div className="space-y-6">
                        <h1 className="text-4xl md:text-6xl font-display font-bold uppercase tracking-tight leading-[0.9]">
                            {aboutData.title}
                        </h1>
                        <div className="w-20 h-1 bg-primary"></div>
                    </div>

                    <div className="space-y-8">
                        <p className="text-xl md:text-2xl leading-relaxed font-medium italic text-white/90">
                            {aboutData.description1}
                        </p>
                        <p className="text-text-muted text-lg leading-relaxed max-w-xl">
                            {aboutData.description2}
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="glass p-8 rounded-3xl space-y-2 group hover:border-primary/30 transition-all">
                            <span className="uppercase tracking-[0.2em] text-[10px] font-bold text-text-muted group-hover:text-primary transition-colors">Récompenses</span>
                            <p className="text-base font-bold text-white/90">{aboutData.awards}</p>
                        </div>
                        <div className="glass p-8 rounded-3xl space-y-2 group hover:border-primary/30 transition-all">
                            <span className="uppercase tracking-[0.2em] text-[10px] font-bold text-text-muted group-hover:text-primary transition-colors">Localisation</span>
                            <p className="text-base font-bold text-white/90">{aboutData.location}</p>
                        </div>
                    </div>

                </motion.div>
            </div>
        </main>
    );
}

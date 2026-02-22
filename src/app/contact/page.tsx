'use client';
import { motion } from 'framer-motion';
import Magnetic from '@/components/Magnetic';
import Link from 'next/link';
import { ArrowLeft, Youtube, MessageSquare } from 'lucide-react';

export default function ContactPage() {
    return (
        <main className="pt-24 px-10 md:px-32 min-h-screen flex items-center">
            <div className="max-w-4xl">
                <Link href="/" className="inline-flex items-center gap-2 text-sm uppercase tracking-widest text-text-muted hover:text-white transition-colors mb-12">
                    <ArrowLeft size={16} /> Retour
                </Link>
                <motion.h1
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-7xl md:text-8xl font-display font-bold leading-[0.8] tracking-tight uppercase mb-12"
                >
                    Commençons<br />Quelque Chose.<br /><span className="text-primary italic">Ensemble.</span>
                </motion.h1>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-20">

                    <div>
                        <h4 className="uppercase tracking-widest text-xs font-bold mb-8 text-primary">Réseaux</h4>
                        <div className="flex flex-col gap-6">
                            <Magnetic>
                                <a href="https://www.youtube.com/@Mr.PinPinYT" target="_blank" className="text-xl md:text-3xl border-b border-white hover:text-primary transition-colors flex items-center gap-4">
                                    <Youtube size={24} /> YouTube
                                </a>
                            </Magnetic>
                            <Magnetic>
                                <div
                                    onClick={() => {
                                        navigator.clipboard.writeText('mr.pinpinyt');
                                        alert('Tag Discord copié !');
                                    }}
                                    className="text-xl md:text-3xl border-b border-white hover:text-primary transition-colors flex items-center gap-4 cursor-pointer"
                                >
                                    <MessageSquare size={24} /> Discord: mr.pinpinyt
                                </div>
                            </Magnetic>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}

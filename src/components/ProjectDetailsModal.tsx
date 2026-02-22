'use client';
import { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowUpRight, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import CardSwap, { Card } from '@/components/CardSwap';
import { useLenis } from '@studio-freight/react-lenis';

interface ProjectDetailsModalProps {
    project: any | null;
    onClose: () => void;
}

export default function ProjectDetailsModal({ project, onClose }: ProjectDetailsModalProps) {
    const lenis = useLenis();

    useEffect(() => {
        if (project) {
            document.body.classList.add('modal-open');
            lenis?.stop();
        } else {
            document.body.classList.remove('modal-open');
            lenis?.start();
        }
        return () => {
            document.body.classList.remove('modal-open');
            lenis?.start();
        };
    }, [project, lenis]);

    if (!project) return null;

    const allImages = [project.coverImage, ...(project.gallery || [])].filter(Boolean);

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] bg-black flex items-start justify-center overflow-y-auto px-4 py-8 md:p-12"
                onClick={onClose}
                data-lenis-prevent
            >
                {/* Close Button */}
                <motion.button
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="fixed top-6 right-6 md:top-10 md:right-10 text-white/30 hover:text-white transition-all z-[110] bg-white/5 p-3 md:p-4 rounded-full border border-white/5 hover:border-white/10 shadow-none"
                    onClick={onClose}
                >
                    <X size={20} strokeWidth={2} />
                </motion.button>

                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                    className="w-full max-w-6xl mx-auto px-8 py-16 min-h-screen flex flex-col justify-between gap-16 relative"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Ultra-subtle Lighting Effect */}
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.03),transparent_80%)] pointer-events-none -z-10" />

                    {/* Top Content Group */}
                    <div className="space-y-16">
                        {/* Header Section */}
                        <div className="space-y-6 text-center md:text-left">
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="inline-block px-4 py-1.5 rounded border border-white/10 bg-white/5 text-white/50 text-[10px] uppercase tracking-[0.4em] font-bold"
                            >
                                {project.year} • {project.tags?.[0] || 'Game Dev'}
                            </motion.div>

                            <h2 className="text-4xl md:text-6xl xl:text-7xl font-display font-bold uppercase tracking-tighter leading-[0.8] text-white">
                                {project.title}
                            </h2>

                            <div className="flex flex-wrap gap-6 pt-4">
                                <div className="min-w-[180px] space-y-3">
                                    <h4 className="uppercase tracking-[0.2em] text-[8px] font-bold text-white/30">Rôle</h4>
                                    <p className="text-sm text-white/70 font-medium italic border-l border-white/10 pl-4">{project.roles?.join(' / ')}</p>
                                </div>
                                <div className="min-w-[180px] space-y-3">
                                    <h4 className="uppercase tracking-[0.2em] text-[8px] font-bold text-white/30">Technologies</h4>
                                    <p className="text-sm text-white/70 font-medium italic border-l border-white/10 pl-4">{project.tools?.join(' / ')}</p>
                                </div>
                            </div>
                        </div>

                        {/* Very Minimal Divider */}
                        <div className="h-px w-full bg-white/5" />

                        {/* Middle Content Section */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 xl:gap-32 items-center">
                            {/* Text Side */}
                            <div className="space-y-12">
                                <div className="space-y-6">
                                    <h3 className="text-2xl md:text-4xl font-display font-bold uppercase tracking-tight leading-none text-white/90 italic">
                                        L'essence <br />
                                        <span className="text-primary not-italic text-3xl md:text-5xl">du Projet.</span>
                                    </h3>
                                    <div className="text-lg md:text-xl text-white/50 leading-relaxed font-medium italic border-l-2 border-primary/20 pl-8">
                                        <p>{project.longDescription || project.shortDescription}</p>
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-4 pt-2">
                                    {project.metrics?.map((metric: any) => (
                                        <div key={metric.label} className="px-6 py-4 rounded border border-white/5 bg-white/[0.02] space-y-1">
                                            <h4 className="uppercase tracking-[0.2em] text-[8px] font-bold text-white/20">{metric.label}</h4>
                                            <p className="text-lg font-display font-bold text-white/80">{metric.value}</p>
                                        </div>
                                    ))}
                                    {project.liveLink && (
                                        <motion.a
                                            whileHover={{ scale: 1.02, x: 5 }}
                                            href={project.liveLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-4 px-10 py-5 bg-white text-black rounded font-bold uppercase tracking-[0.2em] text-[10px] hover:bg-primary hover:text-white transition-colors"
                                        >
                                            Voir Live <ArrowUpRight size={16} />
                                        </motion.a>
                                    )}
                                </div>
                            </div>

                            {/* Media Side */}
                            <div className="relative flex justify-center lg:justify-end">
                                <div className="w-full max-w-[400px]">
                                    <CardSwap width={350} height={350} cardDistance={20} verticalDistance={25} delay={6000}>
                                        {allImages.map((src, i) => (
                                            <Card key={i}>
                                                <div className="w-full h-full p-1.5 bg-white/5 rounded-lg border border-white/10 overflow-hidden">
                                                    {src.includes('.mp4') || src.includes('.webm') || src.includes('.mov') || src.includes('video') ? (
                                                        <video src={src} className="w-full h-full object-cover rounded shadow-2xl" autoPlay muted loop playsInline />
                                                    ) : (
                                                        <img src={src} className="w-full h-full object-cover rounded shadow-2xl" alt={`Showcase ${i}`} />
                                                    )}
                                                </div>
                                            </Card>
                                        ))}
                                    </CardSwap>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer Area */}
                    <div className="pt-32 pb-12 flex flex-col items-center opacity-10">
                        <div className="w-12 h-px bg-white mb-6" />
                        <p className="text-[8px] uppercase tracking-[0.8em] font-black text-white">
                            End of Project
                        </p>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}

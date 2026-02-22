'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, getDocs } from 'firebase/firestore';
import Link from 'next/link';
import { ArrowLeft, X, ArrowUpRight } from 'lucide-react';
import TiltedCard from '@/components/TiltedCard';
import ProjectDetailsModal from '@/components/ProjectDetailsModal';

export default function WorkPage() {
    const [filter, setFilter] = useState('Tous');
    const [allProjects, setAllProjects] = useState<any[]>([]);
    const [selectedProject, setSelectedProject] = useState<any | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                // Restore chronological order
                const q = query(collection(db, "projects"), orderBy("createdAt", "desc"));
                const querySnapshot = await getDocs(q);
                setAllProjects(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            } catch (err: any) {
                console.error("Firebase Error Details:", err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchProjects();
    }, []);

    const tags = ['Tous', ...Array.from(new Set(allProjects.flatMap(p => p.tags || [])))];

    const filteredProjects = filter === 'Tous'
        ? allProjects
        : allProjects.filter(p => p.tags?.includes(filter));

    return (
        <main className="pt-24 px-10 md:px-32 min-h-screen">
            {/* Lightbox Gallery */}
            <ProjectDetailsModal
                project={selectedProject}
                onClose={() => setSelectedProject(null)}
            />

            <Link href="/" className="inline-flex items-center gap-2 text-sm uppercase tracking-widest text-text-muted hover:text-white transition-colors mb-12">
                <ArrowLeft size={16} /> Retour
            </Link>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-20"
            >
                <h1 className="text-5xl md:text-7xl font-display font-bold uppercase tracking-tight mb-8">Projets <span className="text-primary font-normal italic">Roblox</span></h1>
                <div className="flex gap-4 flex-wrap">
                    {tags.map(tag => (
                        <button
                            key={tag}
                            onClick={() => setFilter(tag)}
                            className={`px-8 py-3 rounded-full text-[10px] uppercase tracking-[0.2em] font-bold border transition-all duration-500 ${filter === tag ? 'bg-primary border-primary text-white scale-105 shadow-lg shadow-primary/20' : 'border-white/10 hover:border-primary/50 text-text-muted hover:text-white'
                                }`}
                        >
                            {tag}
                        </button>
                    ))}
                </div>
            </motion.div>

            {loading ? (
                <div className="flex flex-col items-center justify-center py-40 gap-4">
                    <div className="w-10 h-10 border-2 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                    <div className="text-primary font-bold text-[10px] uppercase tracking-[0.4em] animate-pulse">Exploration de PinCore...</div>
                </div>
            ) : error ? (
                <div className="flex justify-center items-center py-40 flex-col gap-4">
                    <div className="text-red-500 font-bold uppercase tracking-widest text-xs">Erreur de connexion</div>
                    <div className="text-text-muted italic text-center max-w-md">
                        {error}
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-12 pb-32">
                    <AnimatePresence mode="popLayout">
                        {filteredProjects.map((project, i) => (
                            <motion.div
                                key={project.id}
                                layout
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ duration: 0.8, delay: i * 0.05 }}
                                className="group cursor-pointer"
                                onClick={() => setSelectedProject(project)}
                            >
                                <div className="mb-6 aspect-[4/5] md:aspect-square">
                                    <TiltedCard
                                        imageSrc={project.coverImage}
                                        altText={project.title}
                                        captionText="Explorer"
                                        containerHeight="100%"
                                        imageHeight="100%"
                                        imageWidth="100%"
                                        scaleOnHover={1.03}
                                        rotateAmplitude={10}
                                    />
                                </div>
                                <div className="flex justify-between items-end">
                                    <div className="space-y-1">
                                        <p className="text-[9px] uppercase tracking-[0.3em] font-bold text-primary italic opacity-70">{project.year} • {project.tags?.[0]}</p>
                                        <h3 className="text-xl font-bold uppercase tracking-tight group-hover:text-primary transition-colors duration-500">{project.title}</h3>
                                    </div>
                                    <div className="p-2 rounded-full border border-white/10 group-hover:bg-primary transition-all duration-500 group-hover:rotate-45">
                                        <ArrowUpRight size={16} />
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}
        </main>
    );
}

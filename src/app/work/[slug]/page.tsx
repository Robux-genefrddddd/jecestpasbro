'use client';
import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { notFound } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import TiltedCard from '@/components/TiltedCard';

export default function ProjectPage({ params }: { params: { slug: string } }) {
    const [project, setProject] = useState<any>(null);
    const [nextProject, setNextProject] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProject = async () => {
            const projectsRef = collection(db, "projects");

            // Fetch current project
            const qCurrent = query(projectsRef, where("slug", "==", params.slug));
            const currentSnapshot = await getDocs(qCurrent);

            if (!currentSnapshot.empty) {
                const currentData = currentSnapshot.docs[0].data();
                setProject(currentData);

                // Fetch all projects to find the "Next" one in sequence
                const qAll = query(projectsRef, orderBy("createdAt", "desc"));
                const allSnapshot = await getDocs(qAll);
                const allDocs = allSnapshot.docs.map(d => d.data());

                const currentIndex = allDocs.findIndex(p => p.slug === params.slug);
                const nextIndex = (currentIndex + 1) % allDocs.length;
                setNextProject(allDocs[nextIndex]);
            }
            setLoading(false);
        };
        fetchProject();
    }, [params.slug]);

    if (loading) return <div className="min-h-screen flex items-center justify-center italic text-text-muted">Chargement...</div>;
    if (!project) return notFound();

    return (
        <main className="min-h-screen pb-32">
            <div className="fixed top-24 left-10 md:left-32 z-50">
                <Link href="/work" className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-bold text-text-muted hover:text-white transition-all bg-white/5 backdrop-blur-xl px-6 py-3 rounded-full border border-white/10 hover:border-primary/50 shadow-xl">
                    <ArrowLeft size={14} /> <span className="hidden md:inline">Retour aux Projets</span>
                </Link>
            </div>

            <section className="min-h-screen relative flex items-center pt-32 px-10 md:px-32">
                <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_50%,rgba(var(--primary-rgb),0.05),transparent)]"></div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center w-full">
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                        className="space-y-12"
                    >
                        <div className="space-y-6">
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                className="inline-block px-4 py-1 rounded-full border border-primary/20 bg-primary/5 text-primary text-[10px] uppercase tracking-[0.3em] font-bold italic"
                            >
                                {project.year} • {project.tags?.join(' / ')}
                            </motion.div>
                            <h1 className="text-6xl md:text-8xl font-display font-bold leading-[0.9] tracking-tighter uppercase">
                                {project.title}
                            </h1>
                        </div>

                        <div className="grid grid-cols-2 gap-12 border-t border-white/10 pt-12">
                            <div>
                                <h4 className="uppercase tracking-[0.2em] text-[10px] font-bold mb-4 text-primary">Rôles</h4>
                                <div className="space-y-1">
                                    {project.roles.map((role: string) => (
                                        <p key={role} className="text-base text-white/80 font-medium italic">{role}</p>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <h4 className="uppercase tracking-[0.2em] text-[10px] font-bold mb-4 text-primary">Stack</h4>
                                <div className="space-y-1">
                                    {project.tools.map((tool: string) => (
                                        <p key={tool} className="text-base text-white/80 font-medium italic">{tool}</p>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {project.liveLink && (
                            <motion.a
                                whileHover={{ scale: 1.05, x: 10 }}
                                href={project.liveLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group inline-flex items-center gap-4 text-primary font-bold uppercase tracking-[0.2em] text-xs transition-all"
                            >
                                <span className="border-b border-primary pb-2">Voir l'Expérience Live</span>
                                <ArrowUpRight size={20} className="group-hover:rotate-45 transition-transform" />
                            </motion.a>
                        )}
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, rotateY: 20 }}
                        animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                        className="perspective-1000"
                    >
                        <TiltedCard
                            imageSrc={project.coverImage}
                            altText={project.title}
                            captionText="Projet Showcase"
                            containerHeight="600px"
                            imageHeight="100%"
                            imageWidth="100%"
                            rotateAmplitude={15}
                        />
                    </motion.div>
                </div>
            </section>

            <section className="py-32 px-10 md:px-32">
                <div className="max-w-4xl mx-auto space-y-32">
                    <motion.div
                        initial={{ opacity: 0, y: 50 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="space-y-10"
                    >
                        <h3 className="text-3xl md:text-5xl font-display font-bold uppercase tracking-tight leading-tight">
                            L'essence même du <span className="text-primary italic">Projet.</span>
                        </h3>
                        <p className="text-xl md:text-2xl text-text-muted leading-relaxed font-medium italic">
                            {project.longDescription}
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        {project.metrics?.map((metric: any) => (
                            <div key={metric.label} className="glass p-8 rounded-3xl space-y-2 group hover:border-primary/30 transition-colors">
                                <h4 className="uppercase tracking-[0.2em] text-[10px] font-bold text-text-muted group-hover:text-primary transition-colors">{metric.label}</h4>
                                <p className="text-3xl md:text-4xl font-display font-bold">{metric.value}</p>
                            </div>
                        ))}
                    </div>

                    <div className="space-y-32">
                        {project.gallery && project.gallery.length > 0 ? (
                            project.gallery.map((url: string, idx: number) => (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, y: 80 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 1 }}
                                    viewport={{ once: true }}
                                    className="rounded-[30px] overflow-hidden border border-white/10 shadow-2xl group"
                                >
                                    <img
                                        src={url}
                                        alt={`Gallery ${idx}`}
                                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-1000 shadow-[inset_0_0_100px_rgba(0,0,0,0.5)]"
                                    />
                                </motion.div>
                            ))
                        ) : (
                            <div className="py-20 text-center italic text-text-muted">Aucune image supplémentaire dans la galerie.</div>
                        )}
                    </div>
                </div>
            </section>

            <section className="py-20 border-t border-white/5 px-10 md:px-32">
                <div className="flex flex-col md:flex-row justify-between items-center gap-12">
                    <Link href="/work" className="group flex items-center gap-4 text-text-muted hover:text-white transition-all uppercase tracking-[0.3em] font-bold text-[10px]">
                        <div className="p-3 rounded-full border border-white/10 group-hover:border-primary group-hover:bg-primary transition-colors">
                            <ArrowLeft size={16} />
                        </div>
                        Retour au Portfolio
                    </Link>

                    {nextProject && (
                        <Link href={`/work/${nextProject.slug}`} className="group flex flex-col items-end gap-2 text-right">
                            <span className="text-[10px] uppercase tracking-[0.3em] font-bold text-text-muted group-hover:text-primary transition-colors italic">Projet Suivant</span>
                            <div className="flex items-center gap-6">
                                <span className="text-3xl md:text-5xl font-display font-bold uppercase tracking-tight group-hover:underline decoration-primary underline-offset-8 decoration-2">{nextProject.title}</span>
                                <div className="p-4 rounded-full bg-primary shadow-xl shadow-primary/30 group-hover:scale-110 transition-transform group-hover:rotate-45">
                                    <ArrowUpRight size={24} />
                                </div>
                            </div>
                        </Link>
                    )}
                </div>
            </section>
        </main>
    );
}

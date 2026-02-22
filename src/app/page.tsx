'use client';
import { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import Magnetic from '@/components/Magnetic';
import LiquidEther from '@/components/LiquidEther';
import Link from 'next/link';
import { ExternalLink, Code, X, ArrowRight, ArrowUpRight } from 'lucide-react';
import TiltedCard from '@/components/TiltedCard';
import ProjectDetailsModal from '@/components/ProjectDetailsModal';

export default function Home() {
    const containerRef = useRef(null);
    const [liveProjects, setLiveProjects] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedProject, setSelectedProject] = useState<any | null>(null);

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const q = query(collection(db, "projects"), orderBy("createdAt", "desc"), limit(3));
                const querySnapshot = await getDocs(q);
                setLiveProjects(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            } catch (err: any) {
                console.error("Firebase Error:", err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchProjects();
    }, []);

    return (
        <main ref={containerRef} className="relative">
            {/* Lightbox Gallery */}
            <ProjectDetailsModal
                project={selectedProject}
                onClose={() => setSelectedProject(null)}
            />

            {/* Background */}
            <div className="fixed inset-0 z-0 opacity-30">
                <LiquidEther resolution={0.3} mouseForce={12} />
            </div>

            <section className="min-h-screen flex flex-col justify-center px-8 md:px-24">
                <motion.div
                    initial={{ opacity: 0, y: 100 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1.2, ease: [0.77, 0, 0.175, 1] }}
                    className="max-w-6xl"
                >
                    <h1 className="text-5xl md:text-7xl leading-[1] font-display font-semibold tracking-tight uppercase mb-6">
                        Créateur de<br /><span className="text-primary italic text-4xl md:text-6xl">PinCore Studio</span>
                    </h1>
                    <p className="text-base md:text-lg text-text-muted max-w-xl leading-relaxed mb-8 font-medium">
                        Dev Node.js • Lua • Luau<br />Dev Vite • TypeScript
                    </p>
                </motion.div>
            </section>

            <section id="work" className="py-32 px-10 md:px-32 text-white bg-black/50 backdrop-blur-sm z-10 relative">
                <div className="flex justify-between items-end mb-24">
                    <h2 className="text-4xl md:text-5xl font-display font-bold uppercase tracking-tight leading-[0.9]">Projets<br /><span className="text-primary">Sélectionnés</span></h2>
                    <Link href="/work" className="text-xs uppercase tracking-[0.3em] font-bold border-b border-primary/30 pb-2 flex items-center gap-3 hover:text-primary transition-colors">
                        Voir Tout <ArrowRight size={14} />
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-12">
                    {loading ? (
                        <div className="col-span-full py-40 text-center flex flex-col items-center gap-4">
                            <div className="w-12 h-12 border-2 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                            <span className="text-[10px] uppercase tracking-[0.5em] font-bold text-text-muted">Initialisation du Portfolio...</span>
                        </div>
                    ) : error ? (
                        <div className="col-span-full py-10 text-center text-red-500 text-xs uppercase tracking-widest">
                            Impossible de charger les projets : {error}
                        </div>
                    ) : liveProjects.length === 0 ? (
                        <div className="col-span-full py-20 text-center italic text-text-muted text-xs">Aucun projet trouvé.</div>
                    ) : (
                        liveProjects.map((project, i) => (
                            <motion.div
                                key={project.id}
                                initial={{ opacity: 0, y: 50 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.15, duration: 0.8 }}
                                viewport={{ once: true }}
                                className="group relative"
                                onClick={() => setSelectedProject(project)}
                            >
                                <div className="mb-6 aspect-[4/5] md:aspect-square">
                                    <TiltedCard
                                        imageSrc={project.coverImage}
                                        altText={project.title}
                                        captionText="Découvrir"
                                        containerHeight="100%"
                                        imageHeight="100%"
                                        imageWidth="100%"
                                        scaleOnHover={1.03}
                                        rotateAmplitude={10}
                                    />
                                </div>
                                <div className="flex justify-between items-end">
                                    <div className="space-y-1">
                                        <p className="text-[9px] uppercase tracking-[0.3em] font-bold text-primary italic">{project.year} • {project.tags?.[0]}</p>
                                        <h3 className="text-xl font-bold uppercase tracking-tight group-hover:text-primary transition-colors duration-500">{project.title}</h3>
                                    </div>
                                    <div className="p-2 rounded-full border border-white/10 group-hover:bg-primary transition-all duration-500 group-hover:-rotate-45">
                                        <ArrowUpRight size={16} />
                                    </div>
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>
            </section>

            <section className="py-24 px-10 md:px-32 text-white bg-black/50 backdrop-blur-sm z-10 relative">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-20">
                    <div>
                        <h2 className="text-3xl md:text-4xl font-display font-bold uppercase tracking-tight mb-10">Expertises<br />Roblox</h2>
                        <ul className="space-y-4 text-lg">
                            <li className="flex items-center gap-3">Scripting Luau Avancé</li>
                            <li className="flex items-center gap-3">Conception de Systèmes Core</li>
                            <li className="flex items-center gap-3">Gameplay Dynamique</li>
                            <li className="flex items-center gap-3">Optimisation & Datastores</li>
                        </ul>
                    </div>
                    <div>
                        <h2 className="text-3xl md:text-4xl font-display font-bold uppercase tracking-tight mb-10">Le<br />Processus</h2>
                        <ol className="space-y-4 text-lg">
                            <li className="flex items-center gap-3"><span className="text-primary font-bold">01 /</span> Concept & Game Design</li>
                            <li className="flex items-center gap-3"><span className="text-primary font-bold">02 /</span> Prototypage & Mécaniques</li>
                            <li className="flex items-center gap-3"><span className="text-primary font-bold">03 /</span> Scripting & Polissage</li>
                            <li className="flex items-center gap-3"><span className="text-primary font-bold">04 /</span> Tests & Optimisation FPS</li>
                        </ol>
                    </div>
                </div>
            </section>

            <footer className="py-20 px-10 md:px-32 flex flex-col md:flex-row justify-between items-center gap-10 text-white bg-black/50 backdrop-blur-sm z-10 relative">
                <div className="flex flex-col items-center md:items-start gap-4">
                    <p className="text-text-muted text-[10px] uppercase tracking-[0.3em] font-bold">Basé à Lyon, FR • Remote ready</p>
                    <p className="text-sm font-bold tracking-[0.5em] uppercase">&copy; {new Date().getFullYear()} PinPin-Folio</p>
                </div>
                <div className="flex gap-12 text-[10px] font-bold uppercase tracking-[0.4em]">
                    <Magnetic><a href="https://www.youtube.com/@Mr.PinPinYT" target="_blank" className="hover:text-primary transition-colors flex items-center gap-2">YouTube</a></Magnetic>
                    <Magnetic>
                        <button
                            onClick={() => {
                                navigator.clipboard.writeText('mr.pinpinyt');
                                alert('Tag Discord copié !');
                            }}
                            className="hover:text-primary transition-colors flex items-center gap-2 uppercase tracking-widest"
                        >
                            Discord
                        </button>
                    </Magnetic>
                </div>
            </footer>
        </main >
    );
}

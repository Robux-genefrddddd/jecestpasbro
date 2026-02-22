'use client';
import { useEffect, useState } from 'react';
import { db, auth } from '@/lib/firebase';
import { collection, query, orderBy, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Plus, Edit2, Trash2, LogOut, ExternalLink, LayoutGrid } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AdminDashboard() {
    const [projects, setProjects] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        fetchProjects();
    }, []);

    const fetchProjects = async () => {
        try {
            const q = query(collection(db, "projects"), orderBy("year", "desc"));
            const querySnapshot = await getDocs(q);
            const projectsData = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setProjects(projectsData);
        } catch (error) {
            console.error("Error fetching projects:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string, title: string) => {
        if (confirm(`Voulez-vous vraiment supprimer le projet "${title}" ?`)) {
            try {
                await deleteDoc(doc(db, "projects", id));
                setProjects(projects.filter(p => p.id !== id));
            } catch (error) {
                console.error("Error deleting project:", error);
            }
        }
    };

    const handleLogout = async () => {
        await signOut(auth);
        router.push('/admin/login');
    };

    return (
        <div className="p-8 md:p-16 max-w-7xl mx-auto">
            <header className="flex justify-between items-center mb-20">
                <div>
                    <h1 className="text-4xl font-display font-bold uppercase tracking-tight">Tableau de bord</h1>
                    <p className="text-text-muted text-sm uppercase tracking-widest mt-2">{projects.length} Projets Roblox</p>
                </div>
                <div className="flex gap-4">
                    <Link
                        href="/admin/new"
                        className="bg-primary text-white p-4 rounded-full flex items-center gap-2 text-xs font-bold uppercase tracking-widest hover:scale-105 transition-transform"
                    >
                        <Plus size={16} /> Nouveau Projet
                    </Link>
                    <Link
                        href="/admin/about"
                        className="bg-white/5 border border-white/10 p-4 rounded-full text-white hover:bg-white/10 transition-colors"
                        title="Modifier À Propos"
                    >
                        <Edit2 size={16} />
                    </Link>
                    <button
                        onClick={handleLogout}
                        className="bg-white/5 border border-white/10 p-4 rounded-full text-white hover:bg-white/10 transition-colors"
                    >
                        <LogOut size={16} />
                    </button>
                </div>
            </header>

            {loading ? (
                <div className="text-center py-20 text-text-muted italic">Chargement des données...</div>
            ) : projects.length === 0 ? (
                <div className="bg-white/5 rounded-3xl p-20 text-center border border-white/5">
                    <LayoutGrid size={48} className="mx-auto mb-6 opacity-20" />
                    <p className="text-text-muted mb-8 italic">Aucun projet trouvé sur Firestore.</p>
                    <Link href="/admin/new" className="text-primary font-bold uppercase tracking-widest text-xs border-b border-primary pb-2">Ajouter votre premier projet</Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {projects.map((project, index) => (
                        <motion.div
                            key={project.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.05 }}
                            className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden group hover:border-primary/30 transition-colors"
                        >
                            <div className="aspect-video bg-surface relative">
                                {project.coverImage ? (
                                    <img src={project.coverImage} alt={project.title} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center opacity-20">
                                        <LayoutGrid size={32} />
                                    </div>
                                )}
                            </div>
                            <div className="p-8">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <span className="text-[10px] uppercase tracking-widest text-primary font-bold">{project.year}</span>
                                        <h3 className="text-xl font-bold mt-1">{project.title}</h3>
                                    </div>
                                    <div className="flex gap-2">
                                        <Link href={`/admin/edit/${project.slug}`} className="p-2 hover:text-primary transition-colors"><Edit2 size={16} /></Link>
                                        <button onClick={() => handleDelete(project.id, project.title)} className="p-2 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                                    </div>
                                </div>
                                <p className="text-sm text-text-muted line-clamp-2 mb-6 italic">{project.shortDescription}</p>
                                <div className="flex flex-wrap gap-2">
                                    {project.tags?.map((tag: string) => (
                                        <span key={tag} className="text-[9px] uppercase tracking-widest bg-white/5 px-3 py-1 rounded-full border border-white/5">{tag}</span>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
}

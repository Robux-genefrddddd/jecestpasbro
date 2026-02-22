'use client';
import { useState } from 'react';
import { db, storage } from '@/lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, Upload, X, Plus } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';

export default function NewProjectPage() {
    const [loading, setLoading] = useState(false);
    const [coverImage, setCoverImage] = useState<File | null>(null);
    const [coverPreview, setCoverPreview] = useState<string>('');
    const [galleryImages, setGalleryImages] = useState<File[]>([]);
    const [galleryPreviews, setGalleryPreviews] = useState<string[]>([]);
    const router = useRouter();

    const [formData, setFormData] = useState({
        title: '',
        slug: '',
        year: new Date().getFullYear().toString(),
        roles: '',
        tools: '',
        tags: '',
        shortDescription: '',
        longDescription: '',
        liveLink: '',
        metrics: [{ label: '', value: '' }]
    });

    const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.[0]) {
            const file = e.target.files[0];
            setCoverImage(file);
            setCoverPreview(URL.createObjectURL(file));
        }
    };

    const handleGalleryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const files = Array.from(e.target.files);
            setGalleryImages(prev => [...prev, ...files]);
            const newPreviews = files.map(file => URL.createObjectURL(file));
            setGalleryPreviews(prev => [...prev, ...newPreviews]);
        }
    };

    const removeGalleryImage = (index: number) => {
        setGalleryImages(prev => prev.filter((_, i) => i !== index));
        setGalleryPreviews(prev => prev.filter((_, i) => i !== index));
    };

    const handleMetricChange = (index: number, field: string, value: string) => {
        const newMetrics = [...formData.metrics];
        newMetrics[index] = { ...newMetrics[index], [field]: value };
        setFormData({ ...formData, metrics: newMetrics });
    };

    const addMetric = () => {
        setFormData({ ...formData, metrics: [...formData.metrics, { label: '', value: '' }] });
    };

    const removeMetric = (index: number) => {
        const newMetrics = formData.metrics.filter((_, i) => i !== index);
        setFormData({ ...formData, metrics: newMetrics });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            let coverImageUrl = '';
            if (coverImage) {
                const storageRef = ref(storage, `assets/projects/${formData.slug}/cover_${coverImage.name}`);
                const snapshot = await uploadBytes(storageRef, coverImage);
                coverImageUrl = await getDownloadURL(snapshot.ref);
            }

            const galleryUrls = [];
            for (const img of galleryImages) {
                const storageRef = ref(storage, `assets/projects/${formData.slug}/gallery_${img.name}`);
                const snapshot = await uploadBytes(storageRef, img);
                const url = await getDownloadURL(snapshot.ref);
                galleryUrls.push(url);
            }

            await addDoc(collection(db, "projects"), {
                ...formData,
                roles: formData.roles.split(',').map(s => s.trim()),
                tools: formData.tools.split(',').map(s => s.trim()),
                tags: formData.tags.split(',').map(s => s.trim()),
                coverImage: coverImageUrl,
                gallery: galleryUrls,
                createdAt: new Date().toISOString()
            });

            router.push('/admin');
        } catch (error: any) {
            console.error("Error adding project:", error);
            alert(`Erreur Firebase : ${error.message || "Inconnue"}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8 md:p-16 max-w-4xl mx-auto">
            <Link href="/admin" className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-text-muted hover:text-white transition-colors mb-12">
                <ArrowLeft size={14} /> Retour au tableau de bord
            </Link>

            <header className="mb-16">
                <h1 className="text-4xl font-display font-bold uppercase tracking-tight">Nouveau Projet</h1>
                <p className="text-text-muted text-sm uppercase tracking-widest mt-2">Ajoutez une nouvelle création Roblox à votre portfolio</p>
            </header>

            <form onSubmit={handleSubmit} className="space-y-12 pb-20">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    <div className="space-y-4">
                        <label className="block text-[10px] font-bold uppercase tracking-widest text-primary">Image de Couverture</label>
                        <div
                            className="aspect-video bg-white/5 border-2 border-dashed border-white/10 rounded-3xl overflow-hidden relative group hover:border-primary/50 transition-colors cursor-pointer"
                            onClick={() => document.getElementById('cover-upload')?.click()}
                        >
                            {coverPreview ? (
                                coverPreview.startsWith('data:video') || coverPreview.includes('.mp4') || coverPreview.includes('.webm') || coverPreview.includes('.mov') ? (
                                    <video src={coverPreview} className="w-full h-full object-cover" autoPlay muted loop />
                                ) : (
                                    <img src={coverPreview} alt="Preview" className="w-full h-full object-cover" />
                                )
                            ) : (
                                <div className="absolute inset-0 flex flex-col items-center justify-center text-text-muted group-hover:text-white transition-colors">
                                    <Upload size={32} strokeWidth={1} className="mb-4" />
                                    <span className="text-[10px] uppercase tracking-widest font-bold text-center px-4">Image ou Vidéo Principale</span>
                                </div>
                            )}
                            <input id="cover-upload" type="file" onChange={handleCoverChange} className="hidden" accept="image/*,video/*" />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <label className="block text-[10px] font-bold uppercase tracking-widest text-primary">Galerie d'Images</label>
                        <div className="grid grid-cols-2 gap-4">
                            {galleryPreviews.map((prev, idx) => (
                                <div key={idx} className="aspect-video bg-white/5 rounded-2xl overflow-hidden relative group">
                                    {prev.startsWith('data:video') || prev.includes('.mp4') || prev.includes('.webm') || prev.includes('.mov') ? (
                                        <video src={prev} className="w-full h-full object-cover" autoPlay muted loop />
                                    ) : (
                                        <img src={prev} alt="Gallery Preview" className="w-full h-full object-cover" />
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => removeGalleryImage(idx)}
                                        className="absolute top-2 right-2 p-1 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        <X size={14} />
                                    </button>
                                </div>
                            ))}
                            <button
                                type="button"
                                onClick={() => document.getElementById('gallery-upload')?.click()}
                                className="aspect-video bg-white/5 border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center text-text-muted hover:text-white hover:border-primary/50 transition-colors"
                            >
                                <Plus size={24} strokeWidth={1} />
                                <span className="text-[10px] uppercase tracking-widest font-bold mt-2">Ajouter</span>
                            </button>
                            <input id="gallery-upload" type="file" multiple onChange={handleGalleryChange} className="hidden" accept="image/*,video/*" />
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                        <label className="block text-[10px] font-bold uppercase tracking-widest text-primary">Titre du Projet</label>
                        <input
                            required
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-4 text-sm focus:outline-none focus:border-primary transition-colors"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            placeholder="ex: PinCore Framework"
                        />
                    </div>
                    <div className="space-y-4">
                        <label className="block text-[10px] font-bold uppercase tracking-widest text-primary">Slug UI (URL)</label>
                        <input
                            required
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-4 text-sm focus:outline-none focus:border-primary transition-colors"
                            value={formData.slug}
                            onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase().replace(/ /g, '-') })}
                            placeholder="ex: pincore-framework"
                        />
                    </div>
                    <div className="space-y-4">
                        <label className="block text-[10px] font-bold uppercase tracking-widest text-primary">Année</label>
                        <input
                            required
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-4 text-sm focus:outline-none focus:border-primary transition-colors"
                            value={formData.year}
                            onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                        />
                    </div>
                    <div className="space-y-4">
                        <label className="block text-[10px] font-bold uppercase tracking-widest text-primary">Rôles (séparés par des virgules)</label>
                        <input
                            required
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-4 text-sm focus:outline-none focus:border-primary transition-colors"
                            value={formData.roles}
                            onChange={(e) => setFormData({ ...formData, roles: e.target.value })}
                            placeholder="ex: Lead Dev, Architect"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                        <label className="block text-[10px] font-bold uppercase tracking-widest text-primary">Outils (séparés par des virgules)</label>
                        <input
                            required
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-4 text-sm focus:outline-none focus:border-primary transition-colors"
                            value={formData.tools}
                            onChange={(e) => setFormData({ ...formData, tools: e.target.value })}
                            placeholder="ex: Luau, Node.js"
                        />
                    </div>
                    <div className="space-y-4">
                        <label className="block text-[10px] font-bold uppercase tracking-widest text-primary">Tags (séparés par des virgules)</label>
                        <input
                            required
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-4 text-sm focus:outline-none focus:border-primary transition-colors"
                            value={formData.tags}
                            onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                            placeholder="ex: Core, Backend"
                        />
                    </div>
                </div>

                <div className="space-y-4">
                    <label className="block text-[10px] font-bold uppercase tracking-widest text-primary">Description Courte</label>
                    <textarea
                        required
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-4 text-sm focus:outline-none focus:border-primary transition-colors min-h-[100px]"
                        value={formData.shortDescription}
                        onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                    />
                </div>

                <div className="space-y-4">
                    <label className="block text-[10px] font-bold uppercase tracking-widest text-primary">Description Longue</label>
                    <textarea
                        required
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-4 text-sm focus:outline-none focus:border-primary transition-colors min-h-[200px]"
                        value={formData.longDescription}
                        onChange={(e) => setFormData({ ...formData, longDescription: e.target.value })}
                    />
                </div>

                <div className="space-y-6">
                    <div className="flex justify-between items-center">
                        <label className="block text-[10px] font-bold uppercase tracking-widest text-primary">Métriques</label>
                        <button type="button" onClick={addMetric} className="text-[10px] font-bold uppercase tracking-widest hover:text-primary transition-colors">+ Ajouter une métrique</button>
                    </div>
                    {formData.metrics.map((metric, index) => (
                        <div key={index} className="flex gap-4">
                            <input
                                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors"
                                value={metric.label}
                                onChange={(e) => handleMetricChange(index, 'label', e.target.value)}
                                placeholder="Label (ex: Performance)"
                            />
                            <input
                                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors"
                                value={metric.value}
                                onChange={(e) => handleMetricChange(index, 'value', e.target.value)}
                                placeholder="Valeur (ex: 60 FPS)"
                            />
                            {formData.metrics.length > 1 && (
                                <button type="button" onClick={() => removeMetric(index)} className="p-3 text-red-500"><X size={16} /></button>
                            )}
                        </div>
                    ))}
                </div>

                <div className="pt-10 flex gap-4">
                    <button
                        type="submit"
                        disabled={loading}
                        className="flex-1 bg-primary text-white font-bold uppercase tracking-widest py-5 rounded-2xl flex items-center justify-center gap-3 hover:opacity-90 disabled:opacity-50 transition-all shadow-xl shadow-primary/20"
                    >
                        {loading ? "Création en cours..." : (
                            <><Save size={20} /> Enregistrer le projet</>
                        )}
                    </button>
                    <Link href="/admin" className="px-10 border border-white/10 rounded-2xl flex items-center justify-center uppercase tracking-widest text-[10px] font-bold hover:bg-white/5 transition-colors">
                        Annuler
                    </Link>
                </div>
            </form>
        </div>
    );
}

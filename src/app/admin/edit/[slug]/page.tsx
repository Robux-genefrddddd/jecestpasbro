'use client';
import { useState, useEffect } from 'react';
import { db, storage } from '@/lib/firebase';
import { collection, query, where, getDocs, updateDoc, doc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, Save, Upload, X, Plus } from 'lucide-react';
import Link from 'next/link';

export default function EditProjectPage() {
    const { slug } = useParams();
    const [id, setId] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [coverImage, setCoverImage] = useState<File | null>(null);
    const [coverPreview, setCoverPreview] = useState<string>('');
    const [existingGallery, setExistingGallery] = useState<string[]>([]);
    const [newGalleryImages, setNewGalleryImages] = useState<File[]>([]);
    const [newGalleryPreviews, setNewGalleryPreviews] = useState<string[]>([]);
    const router = useRouter();

    const [formData, setFormData] = useState({
        title: '',
        slug: '',
        year: '',
        roles: '',
        tools: '',
        tags: '',
        shortDescription: '',
        longDescription: '',
        coverImage: '',
        metrics: [{ label: '', value: '' }]
    });

    useEffect(() => {
        fetchProject();
    }, [slug]);

    const fetchProject = async () => {
        try {
            const q = query(collection(db, "projects"), where("slug", "==", slug));
            const querySnapshot = await getDocs(q);
            if (!querySnapshot.empty) {
                const docData = querySnapshot.docs[0].data();
                setId(querySnapshot.docs[0].id);
                setFormData({
                    ...docData as any,
                    roles: Array.isArray(docData.roles) ? docData.roles.join(', ') : '',
                    tools: Array.isArray(docData.tools) ? docData.tools.join(', ') : '',
                    tags: Array.isArray(docData.tags) ? docData.tags.join(', ') : '',
                });
                setCoverPreview(docData.coverImage || '');
                setExistingGallery(docData.gallery || []);
            }
        } catch (error) {
            console.error("Error fetching project:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.[0]) {
            const file = e.target.files[0];
            setCoverImage(file);
            setCoverPreview(URL.createObjectURL(file));
        }
    };

    const handleNewGalleryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const files = Array.from(e.target.files);
            setNewGalleryImages(prev => [...prev, ...files]);
            const newPrevs = files.map(file => URL.createObjectURL(file));
            setNewGalleryPreviews(prev => [...prev, ...newPrevs]);
        }
    };

    const removeExistingImage = (url: string) => {
        setExistingGallery(prev => prev.filter(u => u !== url));
    };

    const removeNewImage = (index: number) => {
        setNewGalleryImages(prev => prev.filter((_, i) => i !== index));
        setNewGalleryPreviews(prev => prev.filter((_, i) => i !== index));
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
        setSaving(true);

        try {
            let finalizedCoverUrl = formData.coverImage;
            if (coverImage) {
                const storageRef = ref(storage, `assets/projects/${formData.slug}/cover_${coverImage.name}`);
                const snapshot = await uploadBytes(storageRef, coverImage);
                finalizedCoverUrl = await getDownloadURL(snapshot.ref);
            }

            const uploadedGalleryUrls = [];
            for (const img of newGalleryImages) {
                const storageRef = ref(storage, `assets/projects/${formData.slug}/gallery_${img.name}`);
                const snapshot = await uploadBytes(storageRef, img);
                const url = await getDownloadURL(snapshot.ref);
                uploadedGalleryUrls.push(url);
            }

            const completeGallery = [...existingGallery, ...uploadedGalleryUrls];

            await updateDoc(doc(db, "projects", id), {
                ...formData,
                roles: formData.roles.split(',').map(s => s.trim()),
                tools: formData.tools.split(',').map(s => s.trim()),
                tags: formData.tags.split(',').map(s => s.trim()),
                coverImage: finalizedCoverUrl,
                gallery: completeGallery,
                updatedAt: new Date().toISOString()
            });

            router.push('/admin');
        } catch (error: any) {
            console.error("Error updating project:", error);
            alert(`Erreur Firebase : ${error.message || "Inconnue"}`);
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-20 text-center italic text-text-muted">Chargement...</div>;

    return (
        <div className="p-8 md:p-16 max-w-4xl mx-auto">
            <Link href="/admin" className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-text-muted hover:text-white transition-colors mb-12">
                <ArrowLeft size={14} /> Retour au tableau de bord
            </Link>

            <header className="mb-16">
                <h1 className="text-4xl font-display font-bold uppercase tracking-tight">Modifier : {formData.title}</h1>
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
                                <div className="absolute inset-0 flex flex-col items-center justify-center text-text-muted">
                                    <Upload size={32} strokeWidth={1} className="mb-4" />
                                    <span className="text-xs uppercase tracking-widest font-bold">Changer l'image ou vidéo</span>
                                </div>
                            )}
                            <input id="cover-upload" type="file" onChange={handleCoverChange} className="hidden" accept="image/*,video/*" />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <label className="block text-[10px] font-bold uppercase tracking-widest text-primary">Galerie d'Images</label>
                        <div className="grid grid-cols-2 gap-4">
                            {existingGallery.map((url, idx) => (
                                <div key={`existing-${idx}`} className="aspect-video bg-white/5 rounded-2xl overflow-hidden relative group">
                                    {url.includes('.mp4') || url.includes('.webm') || url.includes('.mov') ? (
                                        <video src={url} className="w-full h-full object-cover" autoPlay muted loop />
                                    ) : (
                                        <img src={url} alt="Gallery" className="w-full h-full object-cover" />
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => removeExistingImage(url)}
                                        className="absolute top-2 right-2 p-1 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        <X size={14} />
                                    </button>
                                </div>
                            ))}
                            {newGalleryPreviews.map((prev, idx) => (
                                <div key={`new-${idx}`} className="aspect-video bg-white/5 rounded-2xl overflow-hidden relative group border border-primary/20">
                                    {prev.startsWith('data:video') || prev.includes('.mp4') || prev.includes('.webm') || prev.includes('.mov') ? (
                                        <video src={prev} className="w-full h-full object-cover" autoPlay muted loop />
                                    ) : (
                                        <img src={prev} alt="New Preview" className="w-full h-full object-cover" />
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => removeNewImage(idx)}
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
                            <input id="gallery-upload" type="file" multiple onChange={handleNewGalleryChange} className="hidden" accept="image/*,video/*" />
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
                        />
                    </div>
                    <div className="space-y-4">
                        <label className="block text-[10px] font-bold uppercase tracking-widest text-primary">Slug UI (URL)</label>
                        <input
                            required
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-4 text-sm focus:outline-none focus:border-primary transition-colors opacity-50"
                            value={formData.slug}
                            disabled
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
                        <label className="block text-[10px] font-bold uppercase tracking-widest text-primary">Rôles (virgules)</label>
                        <input
                            required
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-4 text-sm focus:outline-none focus:border-primary transition-colors"
                            value={formData.roles}
                            onChange={(e) => setFormData({ ...formData, roles: e.target.value })}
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
                        <button type="button" onClick={addMetric} className="text-[10px] font-bold uppercase tracking-widest hover:text-primary transition-colors">+ Ajouter</button>
                    </div>
                    {formData.metrics?.map((metric, index) => (
                        <div key={index} className="flex gap-4">
                            <input
                                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm"
                                value={metric.label}
                                onChange={(e) => handleMetricChange(index, 'label', e.target.value)}
                                placeholder="Label"
                            />
                            <input
                                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm"
                                value={metric.value}
                                onChange={(e) => handleMetricChange(index, 'value', e.target.value)}
                                placeholder="Valeur"
                            />
                            <button type="button" onClick={() => removeMetric(index)} className="p-3 text-red-500"><X size={16} /></button>
                        </div>
                    ))}
                </div>

                <div className="pt-10 flex gap-4">
                    <button
                        type="submit"
                        disabled={saving}
                        className="flex-1 bg-primary text-white font-bold uppercase tracking-widest py-5 rounded-2xl flex items-center justify-center gap-3 hover:opacity-90 disabled:opacity-50 transition-all shadow-xl shadow-primary/20"
                    >
                        {saving ? "Sauvegarde..." : <><Save size={20} /> Mettre à jour</>}
                    </button>
                    <Link href="/admin" className="px-10 border border-white/10 rounded-2xl flex items-center justify-center uppercase tracking-widest text-[10px] font-bold hover:bg-white/5 transition-colors">
                        Annuler
                    </Link>
                </div>
            </form>
        </div>
    );
}

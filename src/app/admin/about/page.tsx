'use client';
import { useState, useEffect } from 'react';
import { db, storage, auth } from '@/lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useRouter } from 'next/navigation';
import { Save, ArrowLeft, Loader2, Upload, X } from 'lucide-react';
import Link from 'next/link';

export default function AdminAboutPage() {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [avatarPreview, setAvatarPreview] = useState<string>('');
    const [formData, setFormData] = useState({
        title: '',
        description1: '',
        description2: '',
        awards: '',
        location: '',
        avatarUrl: ''
    });

    const router = useRouter();

    useEffect(() => {
        const fetchAbout = async () => {
            try {
                const docRef = doc(db, "settings", "about");
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    const data = docSnap.data() as any;
                    setFormData(prev => ({
                        ...prev,
                        ...data,
                        avatarUrl: data.avatarUrl || ''
                    }));
                    if (data.avatarUrl) setAvatarPreview(data.avatarUrl);
                }
            } catch (error) {
                console.error("Error fetching about info:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchAbout();
    }, []);

    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.[0]) {
            const file = e.target.files[0];
            setAvatarFile(file);
            setAvatarPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            let finalAvatarUrl = formData.avatarUrl || '';

            if (avatarFile) {
                // Vérification de sécurité pour s'assurer que l'utilisateur est bien connecté
                if (!auth.currentUser) {
                    throw new Error("Session expirée. Veuillez vous reconnecter.");
                }

                // On utilise un préfixe 'cover_' et un chemin similaire aux projets qui fonctionnent
                const storageRef = ref(storage, `assets/projects/profile-admin/cover_${Date.now()}_${avatarFile.name}`);
                const snapshot = await uploadBytes(storageRef, avatarFile);
                finalAvatarUrl = await getDownloadURL(snapshot.ref);
            }

            await setDoc(doc(db, "settings", "about"), {
                ...formData,
                avatarUrl: finalAvatarUrl || '',
                updatedAt: new Date().toISOString()
            });
            alert("Informations mises à jour !");
            router.push('/admin');
        } catch (error: any) {
            console.error("Error updating about:", error);
            alert(`Erreur : ${error.message}`);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="animate-spin text-primary" size={32} />
            </div>
        );
    }

    return (
        <div className="p-8 md:p-16 max-w-4xl mx-auto">
            <Link href="/admin" className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-text-muted hover:text-white mb-12 transition-colors">
                <ArrowLeft size={14} /> Retour au tableau de bord
            </Link>

            <h1 className="text-4xl font-display font-bold uppercase tracking-tight mb-12">Modifier "À Propos"</h1>

            <form onSubmit={handleSubmit} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                    <div className="md:col-span-1 space-y-4">
                        <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-primary">Image de Profil</label>
                        <div
                            className="aspect-square bg-white/5 border-2 border-dashed border-white/10 rounded-full overflow-hidden relative group hover:border-primary/50 transition-colors cursor-pointer flex items-center justify-center"
                            onClick={() => document.getElementById('avatar-upload')?.click()}
                        >
                            {avatarPreview ? (
                                <img src={avatarPreview} alt="Preview" className="w-full h-full object-cover" />
                            ) : (
                                <div className="flex flex-col items-center justify-center text-text-muted group-hover:text-white transition-colors">
                                    <Upload size={24} strokeWidth={1} className="mb-2" />
                                    <span className="text-[8px] uppercase tracking-widest font-bold text-center">Upload</span>
                                </div>
                            )}
                            <input id="avatar-upload" type="file" onChange={handleAvatarChange} className="hidden" accept="image/*" />
                        </div>
                    </div>

                    <div className="md:col-span-2 space-y-8">
                        <div className="space-y-2">
                            <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-primary">Titre Principal</label>
                            <input
                                type="text"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 p-4 rounded-xl focus:border-primary outline-none transition-colors"
                                placeholder="Ex: Je Bâtis sur Roblox."
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-primary">Paragraphe 1</label>
                            <textarea
                                value={formData.description1}
                                onChange={(e) => setFormData({ ...formData, description1: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 p-4 rounded-xl focus:border-primary outline-none transition-colors min-h-[120px]"
                                placeholder="Votre présentation principale..."
                                required
                            />
                        </div>
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-primary">Paragraphe 2</label>
                    <textarea
                        value={formData.description2}
                        onChange={(e) => setFormData({ ...formData, description2: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 p-4 rounded-xl focus:border-primary outline-none transition-colors min-h-[120px]"
                        placeholder="Détails sur vos compétences techniques..."
                        required
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-primary">Récompenses / Awards</label>
                        <input
                            type="text"
                            value={formData.awards}
                            onChange={(e) => setFormData({ ...formData, awards: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 p-4 rounded-xl focus:border-primary outline-none transition-colors"
                            placeholder="Ex: Awwwards (3), FWA (1)"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-primary">Localisation</label>
                        <input
                            type="text"
                            value={formData.location}
                            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 p-4 rounded-xl focus:border-primary outline-none transition-colors"
                            placeholder="Ex: Lyon, FR / Remote"
                        />
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={saving}
                    className="w-full bg-primary text-white p-5 rounded-xl font-bold uppercase tracking-widest text-xs flex items-center justify-center gap-3 hover:scale-[1.02] transition-transform disabled:opacity-50 disabled:scale-100 shadow-xl shadow-primary/20"
                >
                    {saving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                    {saving ? "Enregistrement..." : "Enregistrer les modifications"}
                </button>
            </form>
        </div>
    );
}

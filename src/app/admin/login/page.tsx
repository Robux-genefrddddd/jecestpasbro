'use client';
import { useState } from 'react';
import { auth } from '@/lib/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import Magnetic from '@/components/Magnetic';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await signInWithEmailAndPassword(auth, email, password);
            router.push('/admin');
        } catch (err: any) {
            setError(err.message || "Échec de la connexion. Veuillez vérifier vos identifiants.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen flex items-center justify-center px-8">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md bg-white/5 backdrop-blur-xl p-10 rounded-3xl border border-white/10"
            >
                <div className="text-center mb-10">
                    <h1 className="text-3xl font-display font-bold uppercase tracking-widest mb-2">PinPin Admin</h1>
                    <p className="text-text-muted text-sm uppercase tracking-widest">Connectez-vous pour gérer vos projets</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                    <div>
                        <label className="block text-[10px] font-bold uppercase tracking-widest text-primary mb-2">Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors"
                            placeholder="admin@pincore.studio"
                        />
                    </div>
                    <div>
                        <label className="block text-[10px] font-bold uppercase tracking-widest text-primary mb-2">Mot de passe</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors"
                            placeholder="••••••••"
                        />
                    </div>

                    {error && (
                        <p className="text-red-500 text-xs italic">{error}</p>
                    )}

                    <Magnetic>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-primary text-white font-bold uppercase tracking-widest py-4 rounded-xl text-xs hover:opacity-90 disabled:opacity-50 transition-all"
                        >
                            {loading ? "Connexion..." : "Se Connecter"}
                        </button>
                    </Magnetic>
                </form>
            </motion.div>
        </main>
    );
}

'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import Magnetic from './Magnetic';
import { usePathname } from 'next/navigation';

export default function Header() {
    const pathname = usePathname();

    if (pathname.startsWith('/admin')) return null;

    const navLinks = [
        { name: 'Projets', href: '/work' },
        { name: 'À propos', href: '/about' },
        { name: 'Contact', href: '/contact' },
    ];

    return (
        <nav className="fixed top-0 w-full z-[100] px-8 py-10 flex justify-between items-center mix-blend-difference">
            <Link href="/" className="text-xl font-bold tracking-tight">PinPin-Folio</Link>

            <div className="flex gap-8 md:gap-12 text-[10px] md:text-sm font-medium tracking-widest uppercase">
                {navLinks.map((link) => (
                    <Link
                        key={link.href}
                        href={link.href}
                        className={`hover:opacity-50 transition-opacity relative ${pathname === link.href ? 'text-primary' : ''}`}
                    >
                        {link.name}
                        {pathname === link.href && (
                            <motion.div
                                layoutId="underline"
                                className="absolute -bottom-2 left-0 w-full h-[1px] bg-primary"
                            />
                        )}
                    </Link>
                ))}
            </div>
        </nav>
    );
}

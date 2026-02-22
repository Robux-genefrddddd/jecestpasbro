'use client';
import { motion } from 'framer-motion';

export default function PageTransition({ children }: { children: React.ReactNode }) {
    return (
        <>
            <motion.div
                className="fixed inset-0 z-[100] bg-primary pointer-events-none origin-bottom"
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 0 }}
                exit={{ scaleY: 1 }}
                transition={{ duration: 0.8, ease: [0.77, 0, 0.175, 1] }}
            />
            <motion.div
                className="fixed inset-0 z-[100] bg-primary pointer-events-none origin-top"
                initial={{ scaleY: 1 }}
                animate={{ scaleY: 0 }}
                transition={{ duration: 0.8, ease: [0.77, 0, 0.175, 1], delay: 0.1 }}
            />
            {children}
        </>
    );
}

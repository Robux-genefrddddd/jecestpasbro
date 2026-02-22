import { Plus_Jakarta_Sans, Syne } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import CustomCursor from "@/components/CustomCursor";

const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans" });
const display = Syne({ subsets: ["latin"], variable: "--font-display" });

export const metadata = {
    title: "PinPin-Folio",
    description: "Portfolio de PinPin.",
};

import { AnimatePresence } from 'framer-motion';
import PageTransition from '@/components/PageTransition';
import Header from '@/components/Header';

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" className={`${sans.variable} ${display.variable}`}>
            <body className="antialiased bg-elite-bg text-elite-text selection:bg-primary selection:text-white">
                <SmoothScroll>
                    <CustomCursor />
                    <Header />
                    <AnimatePresence mode="wait">
                        <PageTransition key="transition">
                            {children}
                        </PageTransition>
                    </AnimatePresence>
                </SmoothScroll>
            </body>
        </html>
    );
}

import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    DEFAULT: "#6366f1",
                    hover: "#4f46e5",
                    glow: "rgba(99, 102, 241, 0.4)",
                },
                "elite-bg": "#050505",
                surface: "rgba(10, 10, 10, 0.7)",
                border: "rgba(255, 255, 255, 0.08)",
                "elite-text": "#ffffff",
                "text-muted": "#888888",
            },
            fontFamily: {
                display: ["var(--font-display)", "sans-serif"],
                sans: ["var(--font-sans)", "sans-serif"],
            },
            backgroundImage: {
                "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
            },
            animation: {
                "text-reveal": "text-reveal 1.5s cubic-bezier(0.77, 0, 0.175, 1) forwards",
            },
            keyframes: {
                "text-reveal": {
                    "0%": { transform: "translateY(100%)", opacity: "0" },
                    "100%": { transform: "translateY(0)", opacity: "1" },
                },
            },
        },
    },
    plugins: [],
};
export default config;

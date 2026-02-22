export interface Project {
    slug: string;
    title: string;
    year: string;
    roles: string[];
    tools: string[];
    tags: string[];
    shortDescription: string;
    longDescription: string;
    coverImage: string;
    gallery: string[];
    metrics: { label: string; value: string }[];
    links: { live?: string; github?: string };
}

export const projects: Project[] = [
    {
        slug: "pincore-framework",
        title: "PinCore Framework",
        year: "2024",
        roles: ["Développeur Principal", "Architecte Système"],
        tools: ["Luau", "Node.js", "Roblox API"],
        tags: ["Core", "Backend", "Open Source"],
        shortDescription: "Un framework modulaire haute-performance pour les jeux Roblox.",
        longDescription: "PinCore est un framework conçu pour optimiser le workflow des développeurs Roblox. Il intègre une gestion avancée des ressources, une architecture orientée services et une communication client-serveur ultra-rapide.",
        coverImage: "/projects/pincore.jpg",
        gallery: [],
        metrics: [
            { label: "Performance", value: "60 FPS" },
            { label: "Lignes de Code", value: "15k+" }
        ],
        links: { github: "https://github.com" }
    },
    {
        slug: "advanced-combat",
        title: "Système de Combat",
        year: "2023",
        roles: ["Développeur Gameplay"],
        tools: ["Luau", "Raycasting", "Motion"],
        tags: ["Gameplay", "IA", "Action"],
        shortDescription: "Un système de combat dynamique avec IA et détection de collision précise.",
        longDescription: "Ce projet se concentre sur la fluidité des mouvements et la précision des impacts. Le système utilise des algorithmes de raycasting avancés pour garantir une détection de hit irréprochable et une IA réactive.",
        coverImage: "/projects/combat.jpg",
        gallery: [],
        metrics: [
            { label: "Joueurs", value: "1M+" },
            { label: "Réactivité", value: "Instant" }
        ],
        links: { live: "https://example.com" }
    }
];

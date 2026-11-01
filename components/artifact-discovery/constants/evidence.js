import { BookOpen, Coins, Landmark, Sparkles } from "lucide-react";

import { ASSETS } from "@/components/artifact-discovery/constants/assets";

export const EVIDENCE = [
    {
        id: "inscriptions",
        icon: BookOpen,
        image: ASSETS.inscription,
    },
    {
        id: "symbols",
        icon: Sparkles,
        image: ASSETS.portrait,
    },
    {
        id: "metal",
        icon: Coins,
        image: ASSETS.edge,
    },
    {
        id: "context",
        icon: Landmark,
        image: ASSETS.reverse,
    },
];

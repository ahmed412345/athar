import {
    Calculator,
    FlaskConical,
    Gem,
    Landmark,
    Map as MapIcon,
    Palette,
    Scale,
} from "lucide-react";

import { HistoryActivity } from "@/components/knowledge-worlds/world-activities/HistoryActivity";
import { GeographyActivity } from "@/components/knowledge-worlds/world-activities/GeographyActivity";
import { EconomyActivity } from "@/components/knowledge-worlds/world-activities/EconomyActivity";
import { MathActivity } from "@/components/knowledge-worlds/world-activities/MathActivity";
import { ScienceActivity } from "@/components/knowledge-worlds/world-activities/ScienceActivity";
import { GeologyActivity } from "@/components/knowledge-worlds/world-activities/GeologyActivity";
import { ArtsActivity } from "@/components/knowledge-worlds/world-activities/ArtsActivity";

export const WORLDS = [
    {
        id: "history",
        Icon: Landmark,
        image: "/world-history.png",
        tint: "rgba(197,160,106,0.25)",
        Activity: HistoryActivity,
    },
    {
        id: "geography",
        Icon: MapIcon,
        image: "/world-geography.png",
        tint: "rgba(22,166,160,0.25)",
        Activity: GeographyActivity,
    },
    {
        id: "economy",
        Icon: Scale,
        image: "/world-economy.png",
        tint: "rgba(112,83,55,0.35)",
        Activity: EconomyActivity,
    },
    {
        id: "math",
        Icon: Calculator,
        image: "/world-math.png",
        tint: "rgba(22,166,160,0.2)",
        Activity: MathActivity,
    },
    {
        id: "science",
        Icon: FlaskConical,
        image: "/world-science.png",
        tint: "rgba(22,166,160,0.3)",
        Activity: ScienceActivity,
    },
    {
        id: "geology",
        Icon: Gem,
        image: "/world-geology.png",
        tint: "rgba(197,160,106,0.2)",
        Activity: GeologyActivity,
    },
    {
        id: "arts",
        Icon: Palette,
        image: "/world-arts.png",
        tint: "rgba(224,189,134,0.25)",
        Activity: ArtsActivity,
    },
];

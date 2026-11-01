"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

// Hydration-safe version of framer-motion's useReducedMotion:
// the server cannot know the user's preference, so the first client render
// must match the server (false). The real preference is applied after mount.
export function useSafeReducedMotion() {
    const reduce = useReducedMotion();
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    return mounted ? reduce : false;
}

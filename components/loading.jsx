"use client";

import { DotLottieReact } from "@lottiefiles/dotlottie-react";

function Loading() {
    return (
        <div className="fixed inset-0 z-1003 flex items-center justify-center bg-neutral-950/90 backdrop-blur-md">
            <div className="relative w-40 h-40 md:w-50 md:h-50 flex items-center justify-center">
                <div className="absolute inset-0 bg-amber-500/15 blur-2xl rounded-full animate-pulse" />

                <DotLottieReact
                    src="/animations/sand.json"
                    loop
                    autoplay
                    className="relative w-full h-full"
                />
            </div>
        </div>
    );
}

export default Loading;

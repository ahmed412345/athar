"use client";

import { DotLottieReact } from "@lottiefiles/dotlottie-react";

function Loading() {
    return (
        <div className="fixed inset-0 z-1003 flex items-center justify-center bg-[#080A09]/92">
            <div className="relative flex h-40 w-40 items-center justify-center md:h-48 md:w-48">
                <DotLottieReact
                    src="/animations/sand.json"
                    loop
                    autoplay
                    className="relative h-full w-full"
                />
            </div>
        </div>
    );
}

export default Loading;

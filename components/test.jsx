"use client";

import React, { useEffect, useState } from "react";

export default function Artifact3DViewer({ modelUrl }) {
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        // تحميل المكتبة حصرياً داخل المتصفح (Client-side)
        import("@google/model-viewer").then(() => {
            setIsLoaded(true);
        });
    }, []);

    const defaultUrl =
        "https://17zar3glvs.ufs.sh/f/p6AlHBVd6oTGq4sur7nKJDEU6dlIw0XYeb8y2NH5RQ7Z3LCW";

    return (
        <div className="w-full max-w-4xl mt-40 mx-auto p-4">
            <div className="relative w-full h-[500px] bg-[#101412] border border-[#C5A06A]/30 rounded-2xl overflow-hidden shadow-2xl flex items-center justify-center">
                {isLoaded ? (
                    <model-viewer
                        src={modelUrl || defaultUrl}
                        alt="القطعة الأثرية ثلاثية الأبعاد"
                        auto-rotate
                        camera-controls
                        ar
                        shadow-intensity="1"
                        style={{
                            width: "100%",
                            height: "100%",
                            backgroundColor: "#101412",
                        }}
                    />
                ) : (
                    <div className="text-[#C5A06A] text-sm flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#C5A06A] animate-ping" />
                        جاري تهيئة العارض ثلاثي الأبعاد...
                    </div>
                )}
            </div>
        </div>
    );
}

"use client";

import Image from "next/image";
import { C } from "@/lib/colors";

import { ASSETS } from "@/components/artifact-discovery/constants/assets";
import { Reveal } from "@/components/artifact-discovery/ui/Reveal";
import { PrimaryButton } from "@/components/artifact-discovery/ui/PrimaryButton";
import { Coin3D } from "@/components/artifact-discovery/coin/Coin3D";

export function Closing({ nextPageHref }) {
    return (
        <section
            aria-labelledby="closing-title"
            className="relative isolate overflow-hidden border-t py-24 lg:py-32"
            style={{ borderColor: `${C.gold}1a` }}
        >
            <div aria-hidden="true" className="absolute inset-0 -z-10">
                <Image
                    src={ASSETS.hall}
                    alt=""
                    fill
                    sizes="100vw"
                    className="object-cover opacity-25"
                />
                <div
                    className="absolute inset-0"
                    style={{
                        background: `radial-gradient(ellipse at center, transparent 0%, ${C.black} 70%)`,
                    }}
                />
            </div>
            <div className="mx-auto flex max-w-3xl flex-col items-center gap-8 px-5 text-center">
                <Reveal>
                    <div className="w-40 sm:w-48">
                        <Coin3D
                            interactive={false}
                            thickness={10}
                            ariaLabel="العملة التوضيحية"
                        />
                    </div>
                </Reveal>
                <Reveal delay={0.1}>
                    <h2
                        id="closing-title"
                        className="mm-display text-balance text-3xl leading-[1.5] sm:text-4xl lg:text-5xl"
                        style={{ color: C.champagne }}
                    >
                        الماضي لا يتحدث وحده... نحن نتعلم كيف نقرأه.
                    </h2>
                </Reveal>
                <Reveal delay={0.2}>
                    <p
                        className="max-w-xl text-pretty leading-8"
                        style={{ color: C.gray }}
                    >
                        ابدأ رحلتك، واكتشف كيف يمكن لقطعة صغيرة أن تفتح نافذة
                        على عالم كامل.
                    </p>
                </Reveal>
                <Reveal delay={0.3}>
                    <PrimaryButton href={nextPageHref}>
                        انتقل إلى عوالم المعرفة
                    </PrimaryButton>
                </Reveal>
            </div>
        </section>
    );
}

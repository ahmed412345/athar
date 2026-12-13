"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useState, type ComponentProps, type ReactNode } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";

/* Client-only WebGL scenes with a graceful fallback. */

function Placeholder({ text }: { text?: string }) {
  return (
    <div className="me-3d-fallback">
      <svg viewBox="0 0 64 64" width="64" className="me-loading-jar" aria-hidden>
        <path d="M6 18h52c0 16-12 26-26 26S6 34 6 18z" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <path d="M18 34v16M26 40v16M38 40v16M46 34v16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      {text && <small>{text}</small>}
    </div>
  );
}

class Guard extends Component<{ children: ReactNode; fallbackText: string }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {}
  render() {
    return this.state.failed ? <Placeholder text={this.props.fallbackText} /> : this.props.children;
  }
}

function useWebGL() {
  const [ok, setOk] = useState<boolean | null>(null);
  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      setOk(!!(c.getContext("webgl2") || c.getContext("webgl")));
    } catch {
      setOk(false);
    }
  }, []);
  return ok;
}

function safe<P extends object>(Inner: React.ComponentType<P>) {
  return function Safe(props: P) {
    const { t } = useMeLocale();
    const ok = useWebGL();
    const fallbackText = t("العرض ثلاثي الأبعاد غير متاح على هذا الجهاز", "3D view is unavailable on this device");
    if (ok === null) return <Placeholder />;
    if (!ok) return <Placeholder text={fallbackText} />;
    return (
      <Guard fallbackText={fallbackText}>
        <Inner {...props} />
      </Guard>
    );
  };
}

const Nub = dynamic(() => import("./three/Scenes").then((m) => m.NubScene), { ssr: false, loading: () => <Placeholder /> });
const Mask = dynamic(() => import("./three/Scenes").then((m) => m.MaskScene), { ssr: false, loading: () => <Placeholder /> });

export const NubScene = safe<ComponentProps<typeof Nub>>(Nub);
export const MaskScene = safe<ComponentProps<typeof Mask>>(Mask);

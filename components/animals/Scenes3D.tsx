"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useState, type ComponentProps, type ReactNode } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";

/* Client-only WebGL scenes with a graceful fallback. */

function Placeholder({ text }: { text?: string }) {
  return (
    <div className="me-3d-fallback">
      <svg viewBox="0 0 64 64" width="64" className="me-loading-jar" aria-hidden>
        <path d="M8 30c2-8 8-8 10 0 2-10 10-12 14-4l6 2 6-8 4 2-6 10v8l-2 14h-5l-2-10H22l-2 10h-5l-2-14c-3-2-5-6-5-10z" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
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
    const ok = useWebGL();
    const { t } = useMeLocale();
    const unavailable = t("العرض ثلاثي الأبعاد غير متاح على هذا الجهاز", "3D view is not available on this device");
    if (ok === null) return <Placeholder />;
    if (!ok) return <Placeholder text={unavailable} />;
    return (
      <Guard fallbackText={unavailable}>
        <Inner {...props} />
      </Guard>
    );
  };
}

const V = dynamic(() => import("./three/Scenes").then((m) => m.VitrineScene), { ssr: false, loading: () => <Placeholder /> });
const O = dynamic(() => import("./three/Scenes").then((m) => m.ObjectScene), { ssr: false, loading: () => <Placeholder /> });
const L = dynamic(() => import("./three/Scenes").then((m) => m.LoadScene), { ssr: false, loading: () => <Placeholder /> });
const W = dynamic(() => import("./three/Scenes").then((m) => m.WorkshopScene), { ssr: false, loading: () => <Placeholder /> });

export const VitrineScene = safe<ComponentProps<typeof V>>(V);
export const ObjectScene = safe<ComponentProps<typeof O>>(O);
export const LoadScene = safe<ComponentProps<typeof L>>(L);
export const WorkshopScene = safe<ComponentProps<typeof W>>(W);

"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useState, type ComponentProps, type ReactNode } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";

/* Client-only WebGL scenes with a graceful fallback when WebGL is missing or fails. */

function Placeholder({ text }: { text?: string }) {
  return (
    <div className="me-3d-fallback">
      <svg viewBox="0 0 60 100" width="56" className="me-loading-jar" aria-hidden>
        <path d="M24 4h12v10l-3 3v18l6 6v50h-9V66l-3-3-3 3v25h-9V41l6-6V17l-3-3z" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="30" cy="45" r="3" fill="#16A6A0" />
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

const TM = dynamic(() => import("./three/Scenes").then((m) => m.TimeMachineScene), { ssr: false, loading: () => <Placeholder /> });
const BH = dynamic(() => import("./three/Scenes").then((m) => m.BionicHandScene), { ssr: false, loading: () => <Placeholder /> });
const EL = dynamic(() => import("./three/Scenes").then((m) => m.ExplodedLegScene), { ssr: false, loading: () => <Placeholder /> });
const DS = dynamic(() => import("./three/Scenes").then((m) => m.DesignerScene), { ssr: false, loading: () => <Placeholder /> });

export const TimeMachineScene = safe<ComponentProps<typeof TM>>(TM);
export const BionicHandScene = safe<ComponentProps<typeof BH>>(BH);
export const ExplodedLegScene = safe<ComponentProps<typeof EL>>(EL);
export const DesignerScene = safe<ComponentProps<typeof DS>>(DS);

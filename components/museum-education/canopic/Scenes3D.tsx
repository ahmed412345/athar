"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useState, type ComponentProps, type ReactNode } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { JARS, type HeadKind } from "../data/canopic";
import { MiniJar } from "./JarIcons";

/* 3D scenes are client-only (WebGL). While they load — or if the device has no WebGL —
   gold SVG jars hold the space, so the rest of the page keeps working. */

function Loading() {
  const { t } = useMeLocale();
  return (
    <div className="me-3d-fallback" role="status" aria-label={t("جارٍ تحميل العرض ثلاثي الأبعاد", "Loading 3D view")}>
      <MiniJar head="human" className="me-loading-jar" />
    </div>
  );
}

function NoWebGL({ heads }: { heads: HeadKind[] }) {
  const { t } = useMeLocale();
  return (
    <div className="me-3d-fallback">
      <div className="me-3d-fallback__row">
        {heads.map((h) => (
          <MiniJar key={h} head={h} />
        ))}
      </div>
      <small>{t("العرض ثلاثي الأبعاد غير متاح على هذا الجهاز", "3D view is not available on this device")}</small>
    </div>
  );
}

class Guard extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {}
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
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

const LineupInner = dynamic(() => import("./three/Scenes").then((m) => m.JarLineupScene), {
  ssr: false,
  loading: () => <Loading />,
});
const StageInner = dynamic(() => import("./three/Scenes").then((m) => m.JarStageScene), {
  ssr: false,
  loading: () => <Loading />,
});

export function JarLineupScene(props: ComponentProps<typeof LineupInner>) {
  const ok = useWebGL();
  const fb = <NoWebGL heads={JARS.map((j) => j.id)} />;
  if (ok === null) return <Loading />;
  if (!ok) return fb;
  return (
    <Guard fallback={fb}>
      <LineupInner {...props} />
    </Guard>
  );
}

export function JarStageScene(props: ComponentProps<typeof StageInner> & { head: HeadKind }) {
  const ok = useWebGL();
  const fb = <NoWebGL heads={[props.head]} />;
  if (ok === null) return <Loading />;
  if (!ok) return fb;
  return (
    <Guard fallback={fb}>
      <StageInner {...props} />
    </Guard>
  );
}

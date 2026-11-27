"use client";

import dynamic from "next/dynamic";

const Scene = dynamic(
  () => import("./Scene").then((mod) => mod.Scene),
  { ssr: false, loading: () => <div className="scene-canvas" aria-hidden /> },
);

export function SceneCanvas() {
  return <Scene />;
}

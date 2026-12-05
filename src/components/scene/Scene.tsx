"use client";

import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment } from "@react-three/drei";
import { Suspense, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { PulseMark } from "./PulseMark";
import { HexMark } from "./HexMark";
import { BloodFlood } from "./BloodFlood";
import { getPerfTier, type PerfTier } from "@/lib/device";
import {
  getMark,
  hydrateMark,
  subscribeMark,
} from "@/lib/mark-state";
import { bindLogoTopSpin } from "./logoTopSpin";

function Lights({ low }: { low: boolean }) {
  return (
    <>
      <ambientLight intensity={low ? 0.28 : 0.15} />
      <directionalLight
        position={[4, 8, 5]}
        intensity={low ? 1.8 : 2.6}
        castShadow={!low}
        shadow-mapSize={low ? [512, 512] : [1024, 1024]}
      />
      <pointLight position={[2.5, 2.2, 3.5]} intensity={1.8} color="#ffffff" />
      {!low ? (
        <>
          <pointLight
            position={[-2.2, 1.5, 2.8]}
            intensity={0.7}
            color="#c77dff"
          />
          <directionalLight
            position={[-4, 2, -1]}
            intensity={0.55}
            color="#e619e6"
          />
        </>
      ) : null}
    </>
  );
}

export function Scene() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [tier] = useState<PerfTier>(() => getPerfTier());
  const [tabLive, setTabLive] = useState(
    () => (typeof document === "undefined" ? true : !document.hidden),
  );
  const [inView, setInView] = useState(true);
  const mark = useSyncExternalStore(subscribeMark, getMark, () => "brand");

  useEffect(() => {
    hydrateMark();
  }, []);

  useEffect(() => bindLogoTopSpin(), []);

  useEffect(() => {
    const sync = () => setTabLive(!document.hidden);
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);

  // Stop the render loop once the canvas leaves the viewport (deep rails / support)
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { root: null, threshold: 0, rootMargin: "15% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const low = tier === "low";
  const live = tabLive && inView;

  return (
    <div ref={wrapRef} className="scene-canvas" aria-hidden>
      <Canvas
        shadows={!low}
        frameloop={live ? "always" : "never"}
        camera={{ position: [0, 0.15, 5.2], fov: 40 }}
        dpr={low ? [1, 1.25] : [1, 2]}
        gl={{
          antialias: !low,
          alpha: true,
          powerPreference: low ? "low-power" : "high-performance",
          toneMappingExposure: 1.2,
        }}
      >
        <color attach="background" args={["#050505"]} />
        <fog attach="fog" args={["#050505", 7, 16]} />
        <Suspense fallback={null}>
          <Lights low={low} />
          <BloodFlood />
          {mark === "hex" ? (
            <HexMark tier={tier} />
          ) : (
            <PulseMark tier={tier} />
          )}
          {!low ? (
            <>
              <ContactShadows
                position={[0, -1.75, 0]}
                opacity={0.55}
                scale={14}
                blur={2.8}
                far={5}
              />
              <Environment preset="studio" environmentIntensity={1.45} />
            </>
          ) : null}
        </Suspense>
      </Canvas>
    </div>
  );
}

"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import type { PerfTier } from "@/lib/device";
import { bindLogoPointer } from "./logoPointer";
import { stepLogoFrame, type LogoSpin } from "./logoFrame";
import {
  finishExtrude,
  makeLogoFaceMat,
  makeLogoRimMat,
  sealBrandMap,
} from "./logoMarkKit";

const DEPTH = 22;
const SCALE = 0.0048;

/**
 * LogoTransparent.png content box (1400²) + tiny overscan so color meets the rim.
 * u/v in flipY texture space (v=0 bottom).
 */
const OVER = 3 / 1400;
const TEX = {
  u0: 268 / 1400 - OVER,
  u1: 1128 / 1400 + OVER,
  v0: 1 - 1100 / 1400 - OVER,
  v1: 1 - 300 / 1400 + OVER,
};

/**
 * Official Pulse mark — SVG extrude + sealed brand map.
 * Light bevel + DoubleSide lids/rims; no shape-fatten (keeps pulse exits open).
 */
export function PulseMark({ tier = "high" }: { tier?: PerfTier }) {
  const low = tier === "low";
  const group = useRef<THREE.Group>(null);
  const world = useRef(new THREE.Vector3());
  const dropWorld = useRef(new THREE.Vector3());
  const spin = useRef<LogoSpin>({ z: 0, y: 0, x: 0, vz: 0, vy: 0, vx: 0 });
  const data = useLoader(SVGLoader, "/branding/LogoVector.svg");
  const rawMap = useLoader(
    THREE.TextureLoader,
    "/branding/LogoTransparent.png",
  );
  const brandMap = useMemo(() => sealBrandMap(rawMap, "alpha", 3), [rawMap]);

  useEffect(() => () => brandMap.dispose(), [brandMap]);

  const geometry = useMemo(() => {
    const shapes: THREE.Shape[] = [];
    for (const p of data.paths) {
      shapes.push(...SVGLoader.createShapes(p));
    }
    if (!shapes.length) return new THREE.BoxGeometry(0.1, 0.1, 0.1);

    // Same bevel on mobile — thinner bevels read duller/flatter in the brand face
    const geo = new THREE.ExtrudeGeometry(shapes, {
      depth: DEPTH,
      bevelEnabled: true,
      bevelThickness: 4.5,
      bevelSize: 3.5,
      bevelSegments: low ? 3 : 4,
      curveSegments: low ? 12 : 16,
    });

    return finishExtrude(geo, SCALE, true, TEX);
  }, [data, low]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  const faceMat = useMemo(() => makeLogoFaceMat(brandMap), [brandMap]);
  const rimMat = useMemo(() => makeLogoRimMat("#3a1a55"), []);

  useEffect(
    () => () => {
      faceMat.dispose();
      rimMat.dispose();
    },
    [faceMat, rimMat],
  );

  useEffect(() => bindLogoPointer(low), [low]);

  useFrame((state, delta) => {
    if (!group.current) return;
    stepLogoFrame(
      group.current,
      state.camera,
      spin.current,
      { world: world.current, dropWorld: dropWorld.current },
      low,
      delta,
      state.clock.elapsedTime,
      "mark",
    );
  });

  return (
    <group ref={group} position={[low ? 0.05 : 0.12, low ? 0.05 : 0.02, 0]}>
      <mesh
        geometry={geometry}
        material={[faceMat, rimMat]}
        castShadow={!low}
        receiveShadow={!low}
        renderOrder={10}
        frustumCulled={false}
      />
      <pointLight
        position={[0.5, 0.9, 2.2]}
        intensity={low ? 1.25 : 1.05}
        color="#ffffff"
        distance={7}
        decay={2}
      />
      <pointLight
        position={[-0.8, 0.2, 1.6]}
        intensity={low ? 0.75 : 0.55}
        color="#c77dff"
        distance={5}
        decay={2}
      />
      {low ? (
        <pointLight
          position={[1.1, -0.3, -1.2]}
          intensity={0.7}
          color="#ffffff"
          distance={6}
          decay={2}
        />
      ) : null}
    </group>
  );
}

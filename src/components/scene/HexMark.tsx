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
  type TexBounds,
} from "./logoMarkKit";

/** Match PulseMark visual mass — HEX SVG viewBox is 307×269. */
const DEPTH = 28;
const SCALE = 0.0056;

const TEX: TexBounds = { u0: 0, u1: 1, v0: 0, v1: 1 };

/**
 * Clean HEX gradient (from HEXagon.svg stops) — no nested black strokes.
 * PNG strokes sat off the SVG mesh and made edges look stair-stepped / double.
 */
function hexGradientMap(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  // SVG: x1=75% y1=12% → x2=25% y2=88%
  const g = ctx.createLinearGradient(
    size * 0.75,
    size * 0.118,
    size * 0.25,
    size * 0.883,
  );
  g.addColorStop(0, "#FE01FA");
  g.addColorStop(0.316318539, "#FF0F6F");
  g.addColorStop(0.51953125, "#FF3D3D");
  g.addColorStop(0.708632996, "#FF851F");
  g.addColorStop(1, "#FFDB01");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 16;
  map.generateMipmaps = false;
  map.minFilter = THREE.LinearFilter;
  map.magFilter = THREE.LinearFilter;
  // Keep gradient lids as bright as the SVG stops (no dimming path)
  map.wrapS = THREE.ClampToEdgeWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.needsUpdate = true;
  return map;
}

/**
 * Official HEX mark — nested rings from HEXagon.svg + clean gradient lids.
 * Pulse untouched (shared kit only).
 */
export function HexMark({ tier = "high" }: { tier?: PerfTier }) {
  const low = tier === "low";
  const group = useRef<THREE.Group>(null);
  const world = useRef(new THREE.Vector3());
  const dropWorld = useRef(new THREE.Vector3());
  const spin = useRef<LogoSpin>({ z: 0, y: 0, x: 0, vz: 0, vy: 0, vx: 0 });
  const data = useLoader(SVGLoader, "/branding/HEXagon.svg");
  const brandMap = useMemo(() => hexGradientMap(), []);

  useEffect(() => () => brandMap.dispose(), [brandMap]);

  const geometry = useMemo(() => {
    const shapes: THREE.Shape[] = [];
    for (const p of data.paths) {
      shapes.push(...SVGLoader.createShapes(p));
    }
    if (!shapes.length) return new THREE.BoxGeometry(0.1, 0.1, 0.1);

    const geo = new THREE.ExtrudeGeometry(shapes, {
      depth: DEPTH,
      bevelEnabled: false,
      curveSegments: low ? 16 : 32,
    });

    return finishExtrude(geo, SCALE, true, TEX);
  }, [data, low]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  const faceMat = useMemo(() => makeLogoFaceMat(brandMap), [brandMap]);
  const rimMat = useMemo(() => makeLogoRimMat("#2a1438"), []);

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
        color="#ff6bb5"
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

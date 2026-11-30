"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { bloodState } from "@/lib/blood-state";

const floodVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/**
 * Pulse mist — opens as a thick still blanket, then blows up-right.
 */
const floodFrag = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  uniform float uTime;
  uniform float uCover;
  uniform float uDisperse;
  uniform float uAspect;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = p * 2.07 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    float d = clamp(uDisperse, 0.0, 1.0);
    float cover = clamp(uCover, 0.0, 1.0);
    // Still while blanket; only animate once wind starts
    float live = smoothstep(0.02, 0.35, d);
    float t = uTime * live;

    float windX = (1.0 + d * 1.75) * d;
    float windY = (0.75 + d * 1.25) * d;
    vec2 wind = vec2(windX, windY);
    float stretch = 1.0 + d * 1.85;
    vec2 uv = (vUv - 0.5) * vec2(uAspect, 1.0);
    uv.x *= stretch;
    uv.y *= 1.0 + d * 0.55;
    uv = uv / max(uAspect, 1.0) + 0.5;
    uv -= wind * live;
    uv -= vec2(
      fbm(vUv * 3.0 + t * 0.08) - 0.5,
      fbm(vUv * 3.0 + vec2(4.1, t * 0.06)) - 0.5
    ) * (0.02 + d * 0.24) * live;

    float n = fbm(uv * 2.2 + vec2(t * 0.1, -t * 0.08));
    float n2 = fbm(uv * 5.0 - vec2(t * 0.14, t * 0.09));
    float n3 = fbm(uv * 9.0 + vec2(-t * 0.18, t * 0.12));

    // Extra-thick still blanket
    float body = n * 0.42 + n2 * 0.4 + n3 * 0.18;
    float density = smoothstep(0.02, 0.48, body);
    density = pow(density, 0.55);
    // Opaque base fill so it’s a wall of fog, not patchy wisps
    float blanket = mix(0.82, 0.0, d);
    density = max(density, blanket * cover);
    density *= mix(1.0, 0.4 + n2 * 0.7, d);

    vec2 edge = abs(vUv - 0.5) * 2.0;
    float vignette = 1.0 - smoothstep(1.15, 1.7, length(edge * vec2(1.0, 0.9)));
    density *= mix(1.0, vignette, 0.35 + d * 0.65);

    float thin = 1.0 - smoothstep(0.4, 1.0, d);
    float mist = density * cover * mix(1.0, thin, 0.85);
    mist *= 1.0 - d * d * 0.35;

    vec3 cyan = vec3(0.0, 0.85, 1.0);
    vec3 violet = vec3(0.45, 0.05, 0.95);
    vec3 magenta = vec3(0.85, 0.12, 0.85);
    vec3 deep = vec3(0.03, 0.0, 0.1);
    float tone = clamp(n2 * 0.55 + n3 * 0.45, 0.0, 1.0);
    vec3 col = mix(violet, cyan, 0.35 + tone * 0.4);
    col = mix(col, magenta, smoothstep(0.4, 0.9, n) * 0.35);
    col = mix(col, deep, (1.0 - density) * 0.25);
    col += cyan * n3 * 0.1 * (1.0 - d);

    float alpha = clamp(mist * mix(1.05, 0.85, d), 0.0, 0.995);
    alpha *= mix(1.0, 0.1 + n * 0.4, d * d);
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

export function BloodFlood() {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const { size } = useThree();

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uCover: { value: 0 },
      uDisperse: { value: 0 },
      uAspect: { value: 1 },
    }),
    [],
  );

  useFrame((state) => {
    if (!mat.current) return;

    const phase = bloodState.phase;
    const clearing = phase === "suck";
    const cover = phase === "red" || clearing ? bloodState.red : 0;
    const disperse = clearing ? bloodState.absorb : 0;

    mat.current.uniforms.uTime.value = state.clock.elapsedTime;
    mat.current.uniforms.uCover.value = cover;
    mat.current.uniforms.uDisperse.value = disperse;
    mat.current.uniforms.uAspect.value = size.width / Math.max(size.height, 1);

    mat.current.visible = cover > 0.01 || disperse > 0.01;
  });

  return (
    <mesh frustumCulled={false} renderOrder={-20}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={mat}
        vertexShader={floodVert}
        fragmentShader={floodFrag}
        uniforms={uniforms}
        transparent
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
}

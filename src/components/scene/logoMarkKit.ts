import * as THREE from "three";

export type TexBounds = { u0: number; u1: number; v0: number; v1: number };

/** Shared lid + rim mats — DoubleSide so backs/walls survive hard tilt. */
export function makeLogoFaceMat(map: THREE.Texture, alphaTest = 0) {
  return new THREE.MeshBasicMaterial({
    map,
    alphaTest,
    transparent: false,
    opacity: 1,
    depthWrite: true,
    depthTest: true,
    side: THREE.DoubleSide,
    toneMapped: false,
    // Scene fog would wash the brand face gray on phones — keep lids punchy
    fog: false,
  });
}

export function makeLogoRimMat(color = "#2a1845") {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    metalness: 0.62,
    roughness: 0.24,
    envMapIntensity: 1.35,
    transparent: false,
    opacity: 1,
    depthWrite: true,
    side: THREE.DoubleSide,
    fog: false,
  });
}

/** Center + optional Y-flip (SVG), then remap lid UVs. */
export function finishExtrude(
  geo: THREE.BufferGeometry,
  scale: number,
  flipY: boolean,
  tex: TexBounds,
) {
  geo.scale(scale, flipY ? -scale : scale, scale);
  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  geo.translate(
    -(bb.min.x + bb.max.x) / 2,
    -(bb.min.y + bb.max.y) / 2,
    -(bb.min.z + bb.max.z) / 2,
  );
  remapLidUVs(geo, tex);
  geo.computeVertexNormals();
  return geo;
}

export function remapLidUVs(geo: THREE.BufferGeometry, tex: TexBounds) {
  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  const ax = bb.max.x - bb.min.x || 1;
  const ay = bb.max.y - bb.min.y || 1;
  const pos = geo.attributes.position;
  let uv = geo.attributes.uv as THREE.BufferAttribute | undefined;
  if (!uv) {
    uv = new THREE.BufferAttribute(new Float32Array(pos.count * 2), 2);
    geo.setAttribute("uv", uv);
  }

  const setUV = (vi: number) => {
    const u = tex.u0 + ((pos.getX(vi) - bb.min.x) / ax) * (tex.u1 - tex.u0);
    const v = tex.v0 + ((pos.getY(vi) - bb.min.y) / ay) * (tex.v1 - tex.v0);
    uv!.setXY(vi, u, v);
  };

  const index = geo.index;
  for (const g of geo.groups) {
    if (g.materialIndex !== 0) continue;
    for (let i = g.start; i < g.start + g.count; i++) {
      setUV(index ? index.getX(i) : i);
    }
  }
  uv.needsUpdate = true;
}

/**
 * Soft edge seal for brand maps on black/clear.
 * mode "luma" = HEX (black bg); mode "alpha" = Pulse (transparent png).
 * Mild bleed only — enough to kill filter freckles, not fill cuts.
 */
export function sealBrandMap(
  src: THREE.Texture,
  mode: "luma" | "alpha",
  passes = 3,
): THREE.CanvasTexture {
  const img = src.image as HTMLImageElement | ImageBitmap;
  const w =
    "naturalWidth" in img
      ? img.naturalWidth || img.width
      : (img as ImageBitmap).width;
  const h =
    "naturalHeight" in img
      ? img.naturalHeight || img.height
      : (img as ImageBitmap).height;
  const cw = w || 512;
  const ch = h || 512;
  const canvas = document.createElement("canvas");
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img as CanvasImageSource, 0, 0);
  let imageData = ctx.getImageData(0, 0, cw, ch);

  const isSolid = (buf: Uint8ClampedArray, i: number) =>
    mode === "alpha"
      ? buf[i + 3] > 40
      : buf[i] > 22 || buf[i + 1] > 22 || buf[i + 2] > 22;

  for (let p = 0; p < passes; p++) {
    const srcBuf = new Uint8ClampedArray(imageData.data);
    const next = ctx.createImageData(cw, ch);
    next.data.set(srcBuf);
    for (let y = 1; y < ch - 1; y++) {
      for (let x = 1; x < cw - 1; x++) {
        const i = (y * cw + x) * 4;
        if (isSolid(srcBuf, i)) {
          next.data[i + 3] = 255;
          continue;
        }
        let r = 0;
        let g = 0;
        let b = 0;
        let n = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dy) continue;
            const j = ((y + dy) * cw + (x + dx)) * 4;
            if (!isSolid(srcBuf, j)) continue;
            r += srcBuf[j];
            g += srcBuf[j + 1];
            b += srcBuf[j + 2];
            n++;
          }
        }
        if (!n) continue;
        next.data[i] = (r / n) | 0;
        next.data[i + 1] = (g / n) | 0;
        next.data[i + 2] = (b / n) | 0;
        next.data[i + 3] = 255;
      }
    }
    imageData = next;
  }
  for (let i = 0; i < imageData.data.length; i += 4) {
    if (imageData.data[i + 3] > 0) imageData.data[i + 3] = 255;
  }
  ctx.putImageData(imageData, 0, 0);

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 16;
  map.generateMipmaps = false;
  map.minFilter = THREE.LinearFilter;
  map.magFilter = THREE.LinearFilter;
  map.wrapS = THREE.ClampToEdgeWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.needsUpdate = true;
  return map;
}

import * as THREE from "three";

let cachedGeometry: THREE.BufferGeometry | null = null;
let cachedHeroGeometry: THREE.BufferGeometry | null = null;

/** Force-regenerate after geometry tuning (dev HMR keeps stale GPU buffers otherwise) */
export function resetLeafGeometryCache(): void {
  cachedGeometry?.dispose();
  cachedHeroGeometry?.dispose();
  cachedGeometry = null;
  cachedHeroGeometry = null;
}

function buildLeafGeometry(
  height: number,
  halfW: number,
  opts: { curl: number; vein: number; tipLift: number; segments: number }
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, height * 0.46);
  shape.bezierCurveTo(
    halfW * 0.98,
    height * 0.14,
    halfW * 0.82,
    -height * 0.3,
    0,
    -height * 0.38
  );
  shape.bezierCurveTo(
    -halfW * 0.82,
    -height * 0.3,
    -halfW * 0.98,
    height * 0.14,
    0,
    height * 0.46
  );

  const geo = new THREE.ShapeGeometry(shape, opts.segments);
  const pos = geo.attributes.position;
  const arr = pos.array as Float32Array;

  for (let i = 0; i < pos.count; i++) {
    const x = arr[i * 3];
    const y = arr[i * 3 + 1];
    const u = x / halfW;
    const v = (y + height * 0.38) / (height * 0.86);

    const edgeFalloff = 1 - Math.abs(u) * 0.92;
    const curl =
      edgeFalloff * opts.curl * Math.sin(v * Math.PI) +
      u * u * 0.03 * Math.sin(v * Math.PI * 0.9);
    const veinRidge =
      Math.exp(-u * u * 14) * opts.vein * Math.sin(v * Math.PI);
    const tipLift = Math.max(0, v - 0.78) * opts.tipLift;

    arr[i * 3 + 2] = curl + veinRidge + tipLift;
    arr[i * 3] += u * 0.014 * Math.sin(v * Math.PI);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.translate(0, height * 0.05, 0);
  return geo;
}

/** Pointed teardrop leaf with soft curl and raised central vein ridge */
export function getSharedLeafGeometry(): THREE.BufferGeometry {
  if (cachedGeometry) return cachedGeometry;
  cachedGeometry = buildLeafGeometry(1.2, 0.5, {
    curl: 0.1,
    vein: 0.04,
    tipLift: 0.012,
    segments: 32,
  });
  return cachedGeometry;
}

/** Slimmer hero leaf — pointed oval, gentle curve, no spike silhouette */
export function getHeroLeafGeometry(): THREE.BufferGeometry {
  if (cachedHeroGeometry) return cachedHeroGeometry;
  cachedHeroGeometry = buildLeafGeometry(1.05, 0.36, {
    curl: 0.09,
    vein: 0.045,
    tipLift: 0.02,
    segments: 32,
  });
  return cachedHeroGeometry;
}

export function leafColor(lightness: number): THREE.Color {
  const t = Math.min(1, Math.max(0, lightness));
  const dark = new THREE.Color("#1a5c34");
  const mid = new THREE.Color("#2f6e3c");
  const highlight = new THREE.Color("#3d7a48");
  if (t < 0.5) return dark.clone().lerp(mid, t * 2);
  return mid.clone().lerp(highlight, (t - 0.5) * 2);
}

export function leafVeinColor(lightness: number): THREE.Color {
  const blend = lightness < 0.5 ? 0.22 : 0.38;
  return leafColor(lightness).clone().lerp(new THREE.Color("#5a9e48"), blend);
}

import * as THREE from "three";

const PROTEIN_RESIDUES = new Set([
  "ALA",
  "ARG",
  "ASN",
  "ASP",
  "CYS",
  "GLN",
  "GLU",
  "GLY",
  "HIS",
  "ILE",
  "LEU",
  "LYS",
  "MET",
  "PHE",
  "PRO",
  "SER",
  "THR",
  "TRP",
  "TYR",
  "VAL",
]);

const CHAIN_COLORS: Record<string, string> = {
  A: "#e63946",
  B: "#f4d35e",
  C: "#d9d9d9",
  D: "#2a9d8f",
  E: "#9b5de5",
  F: "#00bbf9",
  G: "#f77f00",
  H: "#06d6a0",
};

const DEFAULT_CHAIN_COLOR = "#94a3b8";
const MAX_SEGMENT_GAP = 4.5;

export interface CartoonChain {
  id: string;
  points: THREE.Vector3[];
  helix: boolean[];
  color: string;
}

export interface CartoonCofactor {
  position: THREE.Vector3;
  color: string;
}

export interface CartoonStructure {
  chains: CartoonChain[];
  cofactors: CartoonCofactor[];
}

function parseCoord(line: string, start: number): number {
  return parseFloat(line.substring(start, start + 8));
}

function isHelixAt(points: THREE.Vector3[], index: number): boolean {
  if (index + 3 >= points.length) return false;
  return points[index].distanceTo(points[index + 3]) < 6.8;
}

function splitSegments(points: THREE.Vector3[]): THREE.Vector3[][] {
  if (points.length === 0) return [];
  const segments: THREE.Vector3[][] = [[points[0]]];
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    if (prev.distanceTo(curr) > MAX_SEGMENT_GAP) {
      segments.push([curr]);
    } else {
      segments[segments.length - 1].push(curr);
    }
  }
  return segments.filter((seg) => seg.length >= 2);
}

function centerAndScale(chains: CartoonChain[], cofactors: CartoonCofactor[]) {
  const all = [
    ...chains.flatMap((c) => c.points),
    ...cofactors.map((c) => c.position),
  ];
  if (all.length === 0) return;

  const box = new THREE.Box3().setFromPoints(all);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());

  for (const chain of chains) {
    for (const p of chain.points) p.sub(center);
    for (const c of cofactors) c.position.sub(center);
  }

  const maxDim = Math.max(size.x, size.y, size.z, 1);
  const scale = 3.6 / maxDim;
  for (const chain of chains) {
    for (const p of chain.points) p.multiplyScalar(scale);
    for (const c of cofactors) c.position.multiplyScalar(scale);
  }
}

export function parsePdbCartoon(pdbText: string): CartoonStructure {
  const rawChains = new Map<string, { resSeq: number; pos: THREE.Vector3 }[]>();
  const cofactors: CartoonCofactor[] = [];

  for (const line of pdbText.split("\n")) {
    if (line.length < 54) continue;
    const record = line.substring(0, 6).trim();
    if (record !== "ATOM" && record !== "HETATM") continue;

    const atomName = line.substring(12, 16).trim();
    const resName = line.substring(17, 20).trim();
    const chain = line[21]?.trim() || "X";
    const resSeq = parseInt(line.substring(22, 26).trim(), 10);
    const x = parseCoord(line, 30);
    const y = parseCoord(line, 38);
    const z = parseCoord(line, 46);
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) continue;

    if (record === "ATOM" && atomName === "CA" && PROTEIN_RESIDUES.has(resName)) {
      const list = rawChains.get(chain) ?? [];
      list.push({ resSeq, pos: new THREE.Vector3(x, y, z) });
      rawChains.set(chain, list);
      continue;
    }

    if (record === "HETATM" && (resName === "HEM" || resName === "BPH") && atomName === "FE") {
      cofactors.push({
        position: new THREE.Vector3(x, y, z),
        color: "#a855f7",
      });
    }
  }

  const chains: CartoonChain[] = [];
  for (const [id, residues] of rawChains) {
    residues.sort((a, b) => a.resSeq - b.resSeq);
    const points = residues.map((r) => r.pos);
    const segments = splitSegments(points);
    const color = CHAIN_COLORS[id] ?? DEFAULT_CHAIN_COLOR;
    for (const segment of segments) {
      const helix = segment.map((_, i) => isHelixAt(segment, i));
      chains.push({ id, points: segment, helix, color });
    }
  }

  centerAndScale(chains, cofactors);

  return { chains, cofactors };
}

export function buildTubeMesh(
  points: THREE.Vector3[],
  helix: boolean[],
  color: string
): THREE.Mesh | null {
  if (points.length < 2) return null;

  const curve =
    points.length >= 4
      ? new THREE.CatmullRomCurve3(points, false, "centripetal", 0.15)
      : new THREE.CatmullRomCurve3(points, false, "catmullrom", 0);

  const tubularSegments = Math.max(points.length * 6, 24);
  const avgHelix =
    helix.length > 0 ? helix.filter(Boolean).length / helix.length : 0;
  const radius = 0.1 + avgHelix * 0.14;
  const geometry = new THREE.TubeGeometry(curve, tubularSegments, radius, 10, false);
  const material = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.12,
    roughness: 0.45,
    metalness: 0.08,
  });

  return new THREE.Mesh(geometry, material);
}

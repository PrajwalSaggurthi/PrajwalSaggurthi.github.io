import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

/* Shared materials and shapes. Every object on the page is built from these. */
export const C = {
  cream: "#F6EBD2", red: "#D93A26", butter: "#FFC23D", sky: "#6DB7D6", sea: "#1F7A6B", ink: "#20302B",
  pink: "#F2A09A", white: "#FFFDF6", grey: "#8C968F", leaf: "#4E8B4A", clay: "#C9704A", navy: "#27466B",
} as const;

const cache = new Map<string, THREE.Material>();
const once = <T extends THREE.Material>(k: string, f: () => T) => {
  if (!cache.has(k)) cache.set(k, f());
  return cache.get(k) as T;
};
export const enamel = (c: string) => once("e" + c, () => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.42, clearcoat: 0.85, clearcoatRoughness: 0.16 }));
export const matte = (c: string) => once("m" + c, () => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 }));
export const brass = () => once("brass", () => new THREE.MeshStandardMaterial({ color: "#D9A441", roughness: 0.24, metalness: 1 }));
export const steel = () => once("steel", () => new THREE.MeshStandardMaterial({ color: "#C9D0CF", roughness: 0.28, metalness: 1 }));
export const glass = () => once("glass", () => new THREE.MeshPhysicalMaterial({ color: "#E9FBFF", roughness: 0.04, transparent: true, opacity: 0.2, depthWrite: false, clearcoat: 1, side: THREE.DoubleSide }));
export const glow = (c: string, k = 1.4) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: 0.4 });

export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function paint(w: number, h: number, draw: (x: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Walnut with drawn grain. */
export const wood = () =>
  once("wood", () => {
    const map = paint(512, 512, (x) => {
      const r = rng(7);
      x.fillStyle = "#7A4A2B";
      x.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 260; i++) {
        const y = r() * 512, a = 2 + r() * 7, ph = r() * 6;
        x.strokeStyle = r() < 0.5 ? `rgba(48,24,12,${0.08 + r() * 0.2})` : `rgba(190,128,80,${0.06 + r() * 0.14})`;
        x.lineWidth = 0.6 + r() * 2.4;
        x.beginPath();
        for (let k = 0; k <= 512; k += 16) x.lineTo(k, y + Math.sin((k / 512) * Math.PI * 2 + ph) * a);
        x.stroke();
      }
    });
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    return new THREE.MeshPhysicalMaterial({ map, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.3 });
  });

const mesh = (g: THREE.BufferGeometry, m: THREE.Material) => {
  const o = new THREE.Mesh(g, m);
  o.castShadow = !m.transparent;
  o.receiveShadow = true;
  return o;
};
export { mesh };
type Obj = THREE.Object3D;
export const at = <T extends Obj>(o: T, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
  o.position.set(x, y, z);
  o.rotation.set(rx, ry, rz);
  return o;
};
export const group = (...c: Obj[]) => {
  const g = new THREE.Group();
  if (c.length) g.add(...c);
  return g;
};
/** Rounded box, centred. */
export const box = (w: number, h: number, d: number, m: THREE.Material, r = 0.06) => mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m);
export const cyl = (a: number, b: number, h: number, m: THREE.Material, seg = 48, open = false) => mesh(new THREE.CylinderGeometry(a, b, h, seg, 1, open), m);
export const ball = (r: number, m: THREE.Material) => mesh(new THREE.SphereGeometry(r, 32, 20), m);
export const ring = (r: number, t: number, m: THREE.Material, arc = Math.PI * 2) => mesh(new THREE.TorusGeometry(r, t, 16, 64, arc), m);
/** Turned profile: [radius, height] pairs. */
export const lathe = (pts: [number, number][], m: THREE.Material) => mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 64), m);
/** Same as lathe, with the profile smoothed into one curve. */
export const turned = (pts: [number, number][], m: THREE.Material) =>
  mesh(new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(48).map((p) => p.setX(Math.max(0, p.x))), 64), m);
export const tube = (pts: [number, number, number][], r: number, m: THREE.Material, closed = false, tension = 0.5) =>
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed, "catmullrom", tension), pts.length * 14, r, 14, closed), m);
export const slab = (s: THREE.Shape, depth: number, m: THREE.Material, bevel = 0.05) => {
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 24 });
  g.translate(0, 0, -depth / 2);
  return mesh(g, m);
};
export const rrect = (w: number, h: number, r: number) => {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y).lineTo(x + w - r, y).absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r).absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h).absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r).absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
};
/** Flat printed face. */
export const print = (w: number, h: number, draw: (x: CanvasRenderingContext2D, W: number, H: number) => void, res = 256) => {
  const W = Math.round(w * res), H = Math.round(h * res);
  const m = new THREE.MeshStandardMaterial({ map: paint(W, H, (x) => draw(x, W, H)), roughness: 0.7 });
  const o = mesh(new THREE.PlaneGeometry(w, h), m);
  o.castShadow = false;
  return o;
};
export const lines = (x: CanvasRenderingContext2D, W: number, H: number, n: number, c = "#9aa59d", from = 0.2) => {
  x.fillStyle = c;
  for (let i = 0; i < n; i++) x.fillRect(W * 0.12, H * (from + (i * (0.92 - from)) / n), W * (0.76 - (i % 3) * 0.14), Math.max(3, H * 0.028));
};
export function gear(r: number, teeth: number, d: number, m: THREE.Material) {
  const s = new THREE.Shape();
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2, st = (Math.PI * 2) / teeth;
    for (const [k, q] of [[0, r * 0.82], [0.22, r * 0.82], [0.32, r], [0.62, r], [0.72, r * 0.82]] as const) {
      const p: [number, number] = [Math.cos(a + st * k) * q, Math.sin(a + st * k) * q];
      if (i === 0 && k === 0) s.moveTo(...p);
      else s.lineTo(...p);
    }
  }
  s.closePath();
  s.holes.push(new THREE.Path().absarc(0, 0, r * 0.26, 0, Math.PI * 2, true));
  return slab(s, d, m, 0.03);
}

/** Frees the GPU side of everything under `root`. Shared materials upload again if another view still uses them. */
export function release(root: THREE.Object3D) {
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.geometry.dispose();
    for (const m of [o.material].flat() as THREE.MeshStandardMaterial[]) {
      m.map?.dispose();
      m.dispose();
    }
  });
}

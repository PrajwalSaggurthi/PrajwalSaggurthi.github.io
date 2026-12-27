import * as THREE from "three";
import { C, at, ball, box, brass, cyl, enamel, gear, glass, glow, group, lathe, lines, matte, print, ring, rng, rrect, slab, steel, tube, turned, wood } from "./kit";

export type Model = { g: THREE.Group; tick?: (t: number) => void; look?: (x: number, y: number) => void; yaw?: number };
const S = Math.sin, PI = Math.PI;
const bubble = (w: number, h: number, m: THREE.Material, left = true) => {
  const s = rrect(w, h, h * 0.36);
  const t = new THREE.Shape();
  const k = left ? -1 : 1;
  t.moveTo(k * w * 0.3, -h * 0.4).lineTo(k * w * 0.42, -h * 0.78).lineTo(k * w * 0.08, -h * 0.44).closePath();
  return group(slab(s, 0.3, m, 0.07), slab(t, 0.22, m, 0.05));
};
const dots = (m: THREE.Material, gap = 0.36, r = 0.1) => [-1, 0, 1].map((i) => at(ball(r, m), i * gap, 0, 0.24));
const paper = (w: number, h: number, n = 7) => group(box(w, h, 0.05, matte(C.white), 0.02), at(print(w * 0.96, h * 0.96, (x, W, H) => { x.fillStyle = "#fffdf6"; x.fillRect(0, 0, W, H); x.fillStyle = C.red; x.fillRect(W * 0.12, H * 0.08, W * 0.4, H * 0.05); lines(x, W, H, n); }), 0, 0, 0.028));
const tick = (m: THREE.Material, s = 1) => tube([[-0.42 * s, 0.02, 0], [-0.12 * s, -0.3 * s, 0], [0.46 * s, 0.36 * s, 0]], 0.09 * s, m, false, 0.02);
const plinth = (r: number, h = 0.22) => at(cyl(r, r * 1.03, h, wood()), 0, h / 2, 0);
const tree = (s = 1) => {
  const g = group(at(cyl(0.05, 0.07, 0.6, wood()), 0, 0.3, 0), at(ball(0.34, matte(C.leaf)), 0, 0.82, 0), at(ball(0.24, matte("#5F9E57")), 0.2, 0.66, 0.12));
  g.scale.setScalar(s);
  return g;
};

/* ---------- Projects ---------- */
function solarHome(): Model {
  const cells = print(1.9, 1.2, (x, W, H) => {
    x.fillStyle = "#152a52"; x.fillRect(0, 0, W, H);
    x.strokeStyle = "#7fa0cf"; x.lineWidth = 3;
    for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo((i * W) / 8, 0); x.lineTo((i * W) / 8, H); x.stroke(); }
    for (let i = 0; i <= 5; i++) { x.beginPath(); x.moveTo(0, (i * H) / 5); x.lineTo(W, (i * H) / 5); x.stroke(); }
  });
  const array = at(group(box(2, 0.07, 1.3, steel(), 0.03), at(cells, 0, 0.04, 0, -PI / 2)), 0.05, 2.75, -0.1, 0.32);
  const win = glow("#FFD27A", 0.7);
  const g = group(
    at(box(5, 0.24, 3.8, enamel(C.leaf), 0.12), 0, 0.12, 0),
    at(box(2.7, 1.15, 2, enamel(C.cream)), 0, 0.8, 0), at(box(1.9, 0.95, 1.8, enamel(C.cream)), 0.3, 1.85, -0.05),
    at(box(2.9, 0.1, 2.2, enamel(C.sea)), 0, 1.4, 0), at(box(2.1, 0.1, 2, enamel(C.sea)), 0.3, 2.36, -0.05),
    at(box(0.45, 0.8, 0.08, enamel(C.red)), -0.55, 0.64, 1.01), at(box(0.62, 0.5, 0.08, win), 0.55, 0.85, 1.0),
    at(box(0.5, 0.46, 0.08, win), 0, 1.86, 0.86), at(box(0.5, 0.46, 0.08, win), 0.7, 1.86, 0.86),
    ...[-0.8, 0.9].flatMap((x) => [at(cyl(0.03, 0.03, 0.6, steel()), x, 2.68, -0.55), at(cyl(0.03, 0.03, 0.3, steel()), x, 2.5, 0.35)]), array,
    at(cyl(0.28, 0.3, 0.5, enamel(C.ink)), -0.95, 1.7, -0.55), at(box(0.34, 0.7, 0.24, enamel(C.white)), 1.52, 0.6, 0.6),
    at(tree(1.5), -1.95, 0.2, 0.7), at(tree(1.1), 2, 0.2, -0.9), at(tree(0.8), 2.05, 0.2, 1.1),
  );
  const sun = at(ball(0.3, glow(C.butter, 1)), -1.9, 3.3, -0.6);
  g.add(sun);
  return { g, yaw: -0.5, tick: (t) => { sun.position.set(-Math.cos(t * 0.5) * 2.4, 2.5 + Math.abs(S(t * 0.5)) * 1.2, -0.8); } };
}
function webcam(): Model {
  const eye = at(group(at(cyl(0.72, 0.8, 0.5, enamel(C.ink)), 0, 0, 0.2, PI / 2), at(ring(0.72, 0.07, brass()), 0, 0, 0.46), at(ball(0.52, enamel("#152B3A")), 0, 0, 0.14), at(ball(0.09, glow(C.white, 1)), -0.2, 0.22, 0.62)), 0, 0, 0.55);
  const head = at(group(ball(1.08, enamel(C.sky)), eye, at(ball(0.09, glow(C.red, 1.6)), 0, 0.92, 0.5)), 0, 2, 0);
  const g = group(plinth(1), at(cyl(0.12, 0.16, 0.9, brass()), 0, 0.6, 0), head, at(group(bubble(1.1, 0.7, enamel(C.butter), true), ...dots(enamel(C.ink), 0.26, 0.08)), 1.55, 2.75, 0));
  const look = (x: number, y: number) => head.rotation.set(-y * 0.45, x * 0.7, 0);
  return { g, look, yaw: -0.2, tick: (t) => look(S(t * 1.3), S(t * 0.9) * 0.5) };
}
function calendar(): Model {
  const sheet = print(2, 1.65, (x, W, H) => {
    x.fillStyle = "#fffdf6"; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 28; i++) { x.fillStyle = i === 17 ? C.red : i > 17 ? "#e4dcc6" : "#b7c2b8"; x.beginPath(); x.roundRect(W * (0.09 + (i % 7) * 0.12), H * (0.12 + Math.floor(i / 7) * 0.2), W * 0.09, H * 0.14, 8); x.fill(); }
  });
  const hand = group(at(box(0.07, 0.36, 0.05, enamel(C.ink), 0.02), 0, 0.15, 0));
  const min = group(at(box(0.05, 0.48, 0.05, enamel(C.red), 0.02), 0, 0.2, 0.05));
  const clock = at(group(at(cyl(0.68, 0.68, 0.22, enamel(C.butter)), 0, 0, 0, PI / 2), at(cyl(0.56, 0.56, 0.05, matte(C.white)), 0, 0, 0.12, PI / 2), at(hand, 0, 0, 0.18), at(min, 0, 0, 0.18)), 1.2, 0.7, 0.75);
  const g = group(at(box(2.5, 0.2, 1.4, wood()), 0, 0.1, 0), at(group(box(2.3, 2.2, 0.16, enamel(C.cream), 0.08), at(box(2.3, 0.45, 0.2, enamel(C.red), 0.08), 0, 0.9, 0), at(sheet, 0, -0.2, 0.09), ...[-0.7, -0.25, 0.25, 0.7].map((x) => at(ring(0.14, 0.035, brass()), x, 1.12, 0, 0, PI / 2))), 0, 1.3, -0.1, -0.16), clock);
  return { g, yaw: -0.35, tick: (t) => { min.rotation.z = -t * 2; hand.rotation.z = -t * 0.3; } };
}
function magnifier(): Model {
  const pts: [number, number, number][] = [];
  for (let i = 0; i <= 40; i++) { const a = i * 0.36, r = 0.08 + i * 0.03; pts.push([Math.cos(a) * r, 0, S(a) * r]); }
  const swirl = at(group(tube(pts, 0.11, enamel(C.red))), 0, 0.36, 0);
  const lens = at(group(ring(0.95, 0.12, brass()), at(cyl(0.93, 0.93, 0.06, glass()), 0, 0, 0, PI / 2), at(cyl(0.12, 0.15, 1.5, enamel(C.ink)), 0, -1.8, 0), at(cyl(0.16, 0.16, 0.14, brass()), 0, -1.06, 0)), 0.2, 2, 0.3, -0.75, 0, 0.6);
  const g = group(plinth(1.6), swirl, lens);
  return { g, tick: (t) => { swirl.rotation.y = -t * 0.9; lens.position.x = 0.2 + S(t) * 0.35; } };
}
function robotArm(): Model {
  const block = box(0.5, 0.5, 0.5, enamel(C.butter));
  const claw = group(at(cyl(0.13, 0.13, 0.24, brass()), 0, 0, 0), at(box(0.62, 0.1, 0.24, enamel(C.ink)), 0, -0.14, 0), at(box(0.08, 0.36, 0.2, steel()), -0.29, -0.32, 0), at(box(0.08, 0.36, 0.2, steel()), 0.29, -0.32, 0), at(block, 0, -0.42, 0));
  const fore = at(group(at(box(1.35, 0.26, 0.3, enamel(C.red), 0.12), 0.62, 0, 0), at(cyl(0.22, 0.22, 0.42, brass()), 0, 0, 0, PI / 2), at(claw, 1.25, -0.05, 0)), 0, 1.5, 0);
  const upper = at(group(at(box(0.32, 1.6, 0.34, enamel(C.red), 0.14), 0, 0.75, 0), at(cyl(0.26, 0.26, 0.46, brass()), 0, 0, 0, PI / 2), fore), 0, 0.75, 0, 0, 0, 0.35);
  const base = at(group(at(cyl(0.55, 0.65, 0.5, enamel(C.ink)), 0, 0.25, 0), upper), 0, 0.22, 0);
  const g = group(plinth(1.9), base, at(cyl(0.45, 0.45, 0.2, enamel(C.sky)), 1.05, 0.3, 0.9), at(cyl(0.45, 0.45, 0.2, enamel(C.sea)), -1.05, 0.3, 0.9));
  const pose = (k: number) => { base.rotation.y = -0.75 + k * -1.7; upper.rotation.z = 0.35 + S(k * PI) * 0.15; fore.rotation.z = -0.45 + S(k * PI) * 0.3; claw.rotation.z = -(upper.rotation.z + fore.rotation.z); };
  pose(0);
  return { g, tick: (t) => pose((1 - Math.cos(t * 1.1)) / 2) };
}
function funnel(): Model {
  const r = rng(3), balls = Array.from({ length: 9 }, (_, i) => ball(0.13, enamel([C.red, C.butter, C.sky][i % 3])));
  const heap = Array.from({ length: 16 }, () => { const a = r() * 6.3, q = r() * 0.62; return at(ball(0.16, enamel([C.red, C.butter, C.sky, C.white][(r() * 4) | 0])), Math.cos(a) * q, 2.62 + r() * 0.2, S(a) * q); });
  const g = group(plinth(1.3), at(cyl(0.85, 0.85, 1.15, glass()), 0, 0.82, 0), at(ring(0.85, 0.06, brass()), 0, 1.4, 0, PI / 2), at(ring(0.85, 0.06, brass()), 0, 0.27, 0, PI / 2),
    lathe([[0.16, 1.55], [0.2, 1.58], [0.22, 1.85], [0.95, 2.6], [1.02, 2.72], [0.96, 2.74], [0.88, 2.6], [0.16, 1.88], [0.16, 1.55]], enamel(C.sea)),
    ...[0, 1, 2].map((i) => at(cyl(0.045, 0.045, 2.4, brass()), Math.cos(i * 2.09 + 0.5) * 1.05, 1.4, S(i * 2.09 + 0.5) * 1.05)), ...heap, ...balls);
  const tickFn = (t: number) => balls.forEach((b, i) => { const k = (t * 0.55 + i / 9) % 1; const f = Math.min(1, k * 2.4); b.position.set(S(i * 2.4) * 0.5 * Math.max(0, f - 0.3), 1.75 - f * f * 1.38, Math.cos(i * 2.4) * 0.5 * Math.max(0, f - 0.3)); });
  tickFn(0);
  return { g, tick: tickFn };
}
function receipt(): Model {
  const strip = print(1, 2.3, (x, W, H) => { x.fillStyle = "#fffdf6"; x.fillRect(0, 0, W, H); lines(x, W, H, 9, "#7f8b83", 0.14); for (let i = 0; i < 8; i++) { x.fillStyle = i === 5 ? C.red : C.sea; x.beginPath(); x.arc(W * 0.84, H * (0.155 + i * 0.0867), W * 0.045, 0, 7); x.fill(); } });
  const geo = new THREE.PlaneGeometry(1, 2.3, 1, 30), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = (p.getY(i) + 1.15) / 2.3; p.setY(i, v * 1.9); p.setZ(i, Math.pow(v, 2.4) * 0.95); }
  geo.computeVertexNormals();
  strip.geometry = geo;
  (strip.material as THREE.Material).side = THREE.DoubleSide;
  strip.castShadow = true;
  const out = at(group(strip), 0, 1.15, -0.25);
  const g = group(at(box(1.9, 1.1, 1.6, enamel(C.red), 0.2), 0, 0.6, 0), at(box(1.4, 0.12, 0.3, enamel(C.ink)), 0, 1.13, -0.22), at(cyl(0.12, 0.12, 0.08, enamel(C.butter)), 0.55, 0.55, 0.82, PI / 2), at(cyl(0.12, 0.12, 0.08, enamel(C.cream)), 0.2, 0.55, 0.82, PI / 2), at(cyl(0.42, 0.42, 1.2, matte(C.white)), 0, 0.98, -0.62, 0, 0, PI / 2), out);
  return { g, yaw: -0.4, tick: (t) => { out.scale.y = 0.72 + 0.28 * Math.min(1, (t * 0.5) % 1.6); } };
}
function shield(): Model {
  const s = new THREE.Shape();
  s.moveTo(0, 1.25).bezierCurveTo(0.4, 1.0, 0.8, 0.9, 1.1, 0.9).bezierCurveTo(1.15, -0.1, 0.75, -0.95, 0, -1.35).bezierCurveTo(-0.75, -0.95, -1.15, -0.1, -1.1, 0.9).bezierCurveTo(-0.8, 0.9, -0.4, 1.0, 0, 1.25);
  const inner = slab(s, 0.12, enamel(C.cream), 0.05);
  inner.scale.setScalar(0.78);
  const coin = (c: string) => group(at(cyl(0.42, 0.42, 0.12, enamel(c)), 0, 0, 0, PI / 2), at(ring(0.3, 0.04, brass()), 0, 0, 0.06));
  const a = coin(C.butter), b = coin(C.sky);
  const g = group(at(group(slab(s, 0.26, enamel(C.sea), 0.09), at(inner, 0, 0, 0.2), at(tick(enamel(C.red), 1.1), 0, 0, 0.36)), 0, 1.75, 0), plinth(1), a, b);
  const f = (t: number) => { a.position.set(Math.cos(t) * 1.65, 1.6 + S(t * 2) * 0.15, S(t) * 1.1); b.position.set(-Math.cos(t) * 1.65, 1.6 - S(t * 2) * 0.15, -S(t) * 1.1); };
  f(0.55);
  return { g, tick: (t) => f(t + 0.55) };
}
const envelope = (w = 1.5, h = 1, m = C.white as string) => {
  const flap = new THREE.Shape().moveTo(-w / 2, h / 2).lineTo(w / 2, h / 2).lineTo(0, -h * 0.08).closePath() as unknown as THREE.Shape;
  return group(box(w, h, 0.12, enamel(m), 0.05), at(slab(flap, 0.04, enamel(C.pink), 0.02), 0, -0.03, 0.08), at(cyl(0.12, 0.12, 0.06, enamel(C.red)), 0, 0, 0.13, PI / 2));
};
function mailSort(): Model {
  const e = envelope(1.1, 0.72);
  const cols = [C.red, C.butter, C.sky];
  const g = group(at(box(4, 0.2, 1.7, wood()), 0, 0.1, 0), ...cols.map((c, i) => at(group(box(1.12, 0.1, 1.2, enamel(c)), at(box(0.09, 0.75, 1.2, enamel(c)), -0.52, 0.35, 0), at(box(0.09, 0.75, 1.2, enamel(c)), 0.52, 0.35, 0), at(box(1.12, 0.75, 0.09, enamel(c)), 0, 0.35, -0.56), at(box(1.12, 0.38, 0.09, enamel(c)), 0, 0.17, 0.56)), (i - 1) * 1.25, 0.26, 0)), at(envelope(0.9, 0.6, C.cream), 0, 0.65, -0.1, -0.2), e);
  const f = (t: number) => { const n = Math.floor(t / 1.5) % 3, k = (t / 1.5) % 1, x = ([-1, 1, 0][n]) * 1.25; e.position.set(x * Math.min(1, k * 2), 2.3 - Math.max(0, k - 0.5) * 3, 0.1); e.rotation.set(-0.25, 0, S(k * PI) * 0.3 * Math.sign(x || 1)); };
  f(0.4);
  return { g, yaw: -0.3, tick: (t) => f(t + 0.4) };
}
function braces(): Model {
  const br = (k: number) => tube([[0.35 * k, 1, 0], [0.05 * k, 0.88, 0], [0, 0.4, 0], [-0.28 * k, 0, 0], [0, -0.4, 0], [0.05 * k, -0.88, 0], [0.35 * k, -1, 0]], 0.13, enamel(C.red));
  const keys = [0, 1, 2].map((i) => at(group(at(ball(0.13, enamel(C.sky)), -0.45, 0, 0), at(box(0.75, 0.2, 0.2, enamel(i === 1 ? C.butter : C.cream), 0.09), 0.2, 0, 0)), 0, 0.5 - i * 0.5, 0));
  const right = at(group(at(br(1), -0.95, 0, 0), at(br(-1), 0.95, 0, 0), ...keys), 1.15, 1.45, 0.3);
  const doc = at(paper(1.5, 2, 8), -1.45, 1.3, -0.2, 0, 0.35);
  const g = group(at(box(4.6, 0.2, 1.7, wood()), 0, 0.1, 0), doc, right);
  return { g, yaw: -0.15, tick: (t) => { doc.position.y = 1.3 + Math.abs(S(t * 1.6)) * 0.1; keys.forEach((k, i) => k.scale.setScalar(0.85 + 0.2 * Math.max(0, S(t * 2.2 - i * 0.8)))); } };
}
function press(): Model {
  const pages = Array.from({ length: 9 }, (_, i) => at(box(1.5, 0.09, 1.15, matte(i % 3 === 1 ? C.pink : C.white), 0.02), S(i * 2.1) * 0.05, 0, 0, 0, S(i * 1.7) * 0.08));
  const wheel = group(at(ring(0.5, 0.06, brass()), 0, 0, 0, PI / 2), at(box(1, 0.07, 0.09, brass()), 0, 0, 0), at(box(0.09, 0.07, 1, brass()), 0, 0, 0));
  const plate = group(at(box(1.8, 0.16, 1.4, enamel(C.red)), 0, 0, 0), at(cyl(0.12, 0.12, 1.5, steel()), 0, 0.8, 0), at(wheel, 0, 1.55, 0));
  const g = group(at(box(2.6, 0.28, 1.8, wood()), 0, 0.14, 0), ...[-1.05, 1.05].map((x) => at(cyl(0.11, 0.13, 2.1, brass()), x, 1.25, 0)), at(box(2.6, 0.32, 0.6, enamel(C.sea), 0.12), 0, 2.3, 0), ...pages, plate);
  const f = (t: number) => { const k = (1 - Math.cos(t * 1.4)) / 2, q = 0.15 - 0.055 * k; pages.forEach((p, i) => (p.position.y = 0.34 + i * q)); plate.position.y = 0.34 + 9 * q + 0.06; wheel.rotation.y = k * 5; };
  f(0);
  return { g, yaw: -0.35, tick: f };
}
function shop(): Model {
  const awn = group(...Array.from({ length: 8 }, (_, i) => at(box(0.36, 0.07, 1, enamel(i % 2 ? C.white : C.red), 0.03), -1.26 + i * 0.36, 0, 0)), ...Array.from({ length: 8 }, (_, i) => at(cyl(0.18, 0.18, 0.07, enamel(i % 2 ? C.white : C.red)), -1.26 + i * 0.36, 0, 0.5)));
  const sign = print(1.9, 0.42, (x, W, H) => { x.fillStyle = C.sea; x.fillRect(0, 0, W, H); x.fillStyle = C.cream; x.font = `800 ${H * 0.62}px Gabarito, sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("OPEN", W / 2, H * 0.55); });
  const door = at(group(at(box(0.62, 1.2, 0.08, enamel(C.sea)), 0.31, 0, 0), at(ball(0.05, brass()), 0.5, 0, 0.08)), 0.35, 0.86, 0.95);
  const g = group(at(box(3.6, 0.22, 2.9, enamel(C.grey), 0.1), 0, 0.11, 0), at(box(2.8, 2.5, 1.8, enamel(C.cream)), 0, 1.45, 0), at(box(3, 0.2, 2, enamel(C.sea)), 0, 2.75, 0), at(group(at(box(2, 0.52, 0.1, enamel(C.sea)), 0, 0, 0), at(sign, 0, 0, 0.06)), 0, 2.3, 0.95), at(awn, 0, 1.78, 1.3, 0.35), at(box(1.15, 0.8, 0.08, glow("#FFD27A", 0.55)), -0.55, 1.0, 0.92), at(box(0.66, 1.24, 0.06, matte(C.ink)), 0.66, 0.86, 0.9), door, at(tree(0.9), -1.45, 0.2, 1.1), at(cyl(0.16, 0.13, 0.25, enamel(C.clay)), 1.45, 0.34, 1.15), at(ball(0.2, matte(C.leaf)), 1.45, 0.58, 1.15));
  return { g, yaw: -0.4, tick: (t) => { door.rotation.y = -Math.max(0, S(t * 1.2)) * 1.2; } };
}
function newspaper(): Model {
  const bars = [0.5, 0.85, 0.6, 1.2, 1.6].map((h, i) => { const b = at(box(0.3, 1, 0.3, enamel([C.sky, C.butter, C.sky, C.butter, C.red][i])), -0.9 + i * 0.45, 0, 0.35); b.userData.h = h; return b; });
  const news = print(2.5, 1.9, (x, W, H) => { x.fillStyle = "#fffdf6"; x.fillRect(0, 0, W, H); x.fillStyle = C.ink; x.font = `800 ${H * 0.17}px Gabarito, sans-serif`; x.fillText("DAILY", W * 0.06, H * 0.2); x.fillRect(W * 0.06, H * 0.26, W * 0.88, 4); lines(x, W, H, 8, "#aab3ab", 0.34); });
  const g = group(at(box(3, 0.2, 2.3, wood()), 0, 0.1, 0), at(group(box(2.6, 0.12, 2, matte(C.white), 0.04), at(news, 0, 0.065, 0, -PI / 2)), 0, 0.27, 0.05, 0, 0.1), at(cyl(0.24, 0.24, 2.3, matte(C.cream)), 0, 0.45, -0.95, 0, 0, PI / 2), at(ring(0.25, 0.04, enamel(C.red)), 0, 0.45, -0.95, 0, PI / 2), ...bars);
  const f = (t: number) => bars.forEach((b, i) => { const h = b.userData.h * (1 + S(t * 2 + i) * 0.16); b.scale.y = h; b.position.y = 0.34 + h / 2; });
  f(0);
  return { g, yaw: -0.4, tick: f };
}
function clapper(): Model {
  const stripes = (w: number) => print(w, 0.3, (x, W, H) => { x.fillStyle = "#20302B"; x.fillRect(0, 0, W, H); x.fillStyle = C.cream; for (let i = -1; i < 8; i++) { x.beginPath(); x.moveTo(i * H * 1.5, H); x.lineTo(i * H * 1.5 + H * 0.7, H); x.lineTo(i * H * 1.5 + H * 1.4, 0); x.lineTo(i * H * 1.5 + H * 0.7, 0); x.fill(); } });
  const arm = at(group(at(box(2.5, 0.34, 0.16, enamel(C.ink)), 1.25, 0.17, 0), at(stripes(2.4), 1.25, 0.17, 0.085)), -1.25, 2.12, 0);
  const g = group(at(box(2.9, 0.2, 1.3, wood()), 0, 0.1, 0), at(box(2.5, 1.55, 0.16, enamel(C.ink)), 0, 0.98, 0), at(box(2.5, 0.34, 0.16, enamel(C.ink)), 0, 1.93, 0), at(stripes(2.4), 0, 1.93, 0.085), at(cyl(0.09, 0.09, 0.24, brass()), -1.12, 2.05, 0, PI / 2),
    at(group(bubble(1.35, 0.8, enamel(C.red), true), ...[0.25, 0.5, 0.35, 0.55, 0.22].map((h, i) => at(box(0.09, h, 0.1, enamel(C.cream), 0.04), -0.36 + i * 0.18, 0, 0.24))), 0.55, 0.95, 0.4), arm);
  const f = (t: number) => { arm.rotation.z = Math.pow(Math.abs(S(t * 1.8 + 1)), 0.6) * 0.5; };
  f(0);
  return { g, yaw: -0.3, tick: f };
}

/* ---------- Services ---------- */
function chat(): Model {
  const a = at(group(bubble(2, 1.2, enamel(C.red), true), ...dots(enamel(C.cream), 0.42, 0.13)), -0.35, 1.9, 0.3);
  const b = at(group(bubble(1.6, 0.95, enamel(C.butter), false), at(tick(enamel(C.ink), 0.7), 0, 0, 0.26)), 0.8, 0.85, 0.7);
  return { g: group(a, b), yaw: -0.3, tick: (t) => { a.position.y = 1.9 + S(t * 2) * 0.08; b.position.y = 0.85 + S(t * 2 + 1.4) * 0.08; a.children.slice(1).forEach((d, i) => (d.position.y = Math.max(0, S(t * 5 - i * 0.7)) * 0.16)); } };
}
function pipes(big = false): Model {
  const P = enamel(C.sky), flange = (x: number, y: number, z: number, v = false) => at(cyl(0.34, 0.34, 0.14, brass()), x, y, z, 0, 0, v ? 0 : PI / 2);
  const wheel = group(ring(0.42, 0.07, enamel(C.red)), ...[0, 1, 2].map((i) => at(box(0.8, 0.08, 0.07, enamel(C.red)), 0, 0, 0, 0, 0, (i * PI) / 3)), at(cyl(0.12, 0.12, 0.14, brass()), 0, 0, 0, PI / 2));
  const needle = group(at(box(0.04, 0.26, 0.03, enamel(C.red), 0.01), 0, 0.1, 0));
  const gauge = at(group(at(cyl(0.38, 0.38, 0.16, brass()), 0, 0, 0, PI / 2), at(cyl(0.31, 0.31, 0.04, matte(C.white)), 0, 0, 0.09, PI / 2), at(needle, 0, -0.05, 0.13)), -0.2, 2.5, 0.05);
  const tank = at(group(at(cyl(0.75, 0.75, 1.7, enamel(C.cream)), 0, 0, 0), at(ball(0.75, enamel(C.cream)), 0, 0.85, 0), at(ring(0.76, 0.05, brass()), 0, 0.5, 0, PI / 2), at(ring(0.76, 0.05, brass()), 0, -0.6, 0, PI / 2)), 1.55, 1.15, -0.1);
  (tank.children[1] as THREE.Mesh).scale.y = 0.45;
  const g = group(at(box(4.7, 0.22, 2, wood()), 0, 0.11, 0), at(cyl(0.24, 0.24, 1.2, P), -1.75, 0.8, 0), tube([[-1.75, 1.3, 0], [-1.72, 1.6, 0], [-1.45, 1.8, 0], [-1.1, 1.82, 0]], 0.24, P), at(cyl(0.24, 0.24, 1.9, P), -0.2, 1.82, 0, 0, 0, PI / 2), flange(-1.1, 1.82, 0), flange(0.6, 1.82, 0), flange(-1.75, 0.35, 0, true), at(wheel, -0.25, 1.82, 0.5), at(cyl(0.06, 0.06, 0.4, brass()), -0.25, 1.82, 0.3, PI / 2), at(cyl(0.05, 0.05, 0.3, brass()), -0.2, 2.15, 0), gauge, tank);
  if (big) for (let i = 0; i < 3; i++) g.add(at(box(0.5, 0.5, 0.5, enamel([C.butter, C.red, C.cream][i])), -0.95 + i * 0.6, 0.47, 0.45, 0, i * 0.2));
  return { g, yaw: -0.3, tick: (t) => { wheel.rotation.z = t; needle.rotation.z = S(t * 2.4) * 0.8; } };
}
function gears(): Model {
  const a = at(gear(1, 14, 0.34, enamel(C.red)), -0.55, 1.35, 0), b = at(gear(0.72, 10, 0.34, enamel(C.butter)), 0.98, 1.85, 0), c = at(gear(0.5, 7, 0.34, enamel(C.sky)), 0.72, 0.65, 0.05);
  const g = group(at(box(3.3, 0.2, 1.4, wood()), 0, 0.1, 0), at(box(2.9, 2.5, 0.12, enamel(C.cream), 0.06), 0.1, 1.45, -0.34), ...[a, b, c].map((q) => at(cyl(0.13, 0.13, 0.7, brass()), q.position.x, q.position.y, 0, PI / 2)), a, b, c);
  return { g, yaw: -0.35, tick: (t) => { a.rotation.z = t * 0.8; b.rotation.z = -t * 0.8 * 1.4 + 0.2; c.rotation.z = -t * 1.6; } };
}
function browser(): Model {
  const cube = box(0.8, 0.8, 0.8, enamel(C.red), 0.08);
  const g = group(at(group(box(3, 2.1, 0.18, enamel(C.cream), 0.08), at(box(3, 0.38, 0.22, enamel(C.sea), 0.08), 0, 0.87, 0), ...[C.red, C.butter, C.cream].map((c, i) => at(ball(0.075, enamel(c)), -1.28 + i * 0.22, 0.87, 0.12)), at(box(1, 0.7, 0.1, enamel(C.sky)), -0.8, 0.15, 0.1), at(box(1, 0.13, 0.08, enamel(C.grey)), -0.8, -0.45, 0.1), at(box(0.7, 0.13, 0.08, enamel(C.grey)), -0.95, -0.7, 0.1), at(cube, 0.75, -0.1, 0.85)), 0, 1.45, 0), at(box(1.6, 0.2, 1, wood()), 0, 0.1, 0), at(box(0.3, 0.4, 0.2, brass()), 0, 0.3, 0));
  return { g, yaw: -0.4, tick: (t) => cube.rotation.set(t * 0.5, t * 0.8, 0) };
}
function hourglass(): Model {
  const top = at(lathe([[0, 0], [0.12, 0.05], [0.6, 0.62], [0, 0.62]], enamel(C.butter)), 0, 1.6, 0), bot = at(lathe([[0.62, 0], [0.3, 0.3], [0, 0.45]], enamel(C.butter)), 0, 0.42, 0);
  const turn = at(group(lathe([[0.72, -1.15], [0.74, -0.8], [0.3, -0.2], [0.08, 0], [0.3, 0.2], [0.74, 0.8], [0.72, 1.15]], glass()), at(cyl(1, 1, 0.2, enamel(C.red)), 0, 1.25, 0), at(cyl(1, 1, 0.2, enamel(C.red)), 0, -1.25, 0), ...[0, 1, 2].map((i) => at(cyl(0.06, 0.06, 2.4, brass()), Math.cos(i * 2.09 + 0.4) * 0.85, 0, S(i * 2.09 + 0.4) * 0.85))), 0, 1.55, 0);
  return { g: group(turn, top, bot), tick: (t) => { const k = (t * 0.2) % 1; top.scale.set(1 - k * 0.6, 1 - k * 0.7, 1 - k * 0.6); bot.scale.y = 0.6 + k; } };
}
function padlock(): Model {
  const sh = at(tube([[-0.5, 0, 0], [-0.5, 0.55, 0], [-0.35, 0.95, 0], [0, 1.1, 0], [0.35, 0.95, 0], [0.5, 0.55, 0], [0.5, 0, 0]], 0.14, steel()), 0, 1.65, 0);
  const key = at(group(ring(0.3, 0.09, brass()), at(box(0.13, 1, 0.12, brass()), 0, -0.75, 0), at(box(0.3, 0.12, 0.12, brass()), 0.17, -1.1, 0), at(box(0.22, 0.12, 0.12, brass()), 0.14, -0.88, 0)), 1.5, 1.35, 0.4, 0, -0.4, 0.2);
  const g = group(at(box(1.8, 1.5, 0.7, enamel(C.red), 0.2), 0, 0.95, 0), at(cyl(0.2, 0.2, 0.1, brass()), 0, 1.05, 0.36, PI / 2), at(box(0.1, 0.42, 0.1, enamel(C.ink)), 0, 0.92, 0.38), sh, key);
  return { g, yaw: -0.3, tick: (t) => { sh.position.y = 1.65 + Math.max(0, S(t * 2)) * 0.28; key.rotation.y = -0.4 + S(t * 2) * 0.6; } };
}

/* ---------- Process ---------- */
function notebook(): Model {
  const pencil = group(at(cyl(0.11, 0.11, 1.3, enamel(C.butter), 6), 0, 0.85, 0), at(cyl(0.11, 0, 0.26, matte("#EBC99A"), 6), 0, 0.07, 0), at(cyl(0.12, 0.12, 0.16, enamel(C.pink)), 0, 1.58, 0));
  const g = group(at(box(1.9, 0.24, 2.3, enamel(C.sea), 0.08), 0, 0.12, 0), at(paper(1.65, 2.1, 7), 0.06, 0.27, 0, -PI / 2), ...[0, 1, 2, 3, 4].map((i) => at(ring(0.13, 0.03, brass()), -0.9, 0.24, -0.85 + i * 0.42)), pencil);
  const f = (t: number) => at(pencil, 0.1 + S(t * 3) * 0.45, 0.32 + Math.abs(S(t * 6)) * 0.03, 0.35, 0.3, 0, -0.5);
  f(0.2);
  return { g, yaw: 0.4, tick: f };
}
function stamp(): Model {
  const s = group(at(cyl(0.42, 0.45, 0.24, enamel(C.red)), 0, 0.12, 0), turned([[0.3, 0.22], [0.16, 0.5], [0.17, 0.8], [0.3, 1.05], [0.26, 1.3], [0.02, 1.4]], wood()));
  const g = group(at(box(2.3, 0.12, 2.3, wood()), 0, 0.06, 0), at(paper(1.8, 2, 5), 0, 0.15, 0, -PI / 2), at(ring(0.36, 0.05, enamel(C.red)), 0.35, 0.18, 0.5, PI / 2), s);
  const f = (t: number) => at(s, 0.35, 0.2 + Math.abs(S(t * 2.2 + 0.9)) * 0.85, 0.5, 0, 0, -0.1);
  f(0);
  return { g, yaw: 0.35, tick: f };
}
function hammer(): Model {
  const h = group(at(cyl(0.09, 0.11, 1.9, wood()), 0, 0.95, 0), at(cyl(0.24, 0.24, 0.85, enamel(C.red)), 0, 1.95, 0, 0, 0, PI / 2), at(cyl(0.27, 0.27, 0.12, brass()), -0.42, 1.95, 0, 0, 0, PI / 2));
  const peg = at(cyl(0.18, 0.18, 0.7, enamel(C.butter)), -0.75, 0.85, 0);
  const g = group(at(box(2.8, 0.7, 1.1, wood(), 0.1), 0, 0.35, 0), peg, at(cyl(0.18, 0.18, 0.4, enamel(C.sky)), -0.1, 0.85, 0), at(cyl(0.11, 0.14, 0.95, brass()), 1.2, 1.15, 0), at(cyl(0.17, 0.17, 0.36, brass()), 1.2, 1.63, 0, PI / 2), h);
  const f = (t: number) => { const k = Math.pow(Math.abs(S(t * 2 + 0.7)), 0.7); at(h, 1.2, 1.63, 0, 0, 0, PI / 2 - k * 0.9); peg.position.y = 0.8 + k * 0.12; };
  f(0);
  return { g, yaw: -0.4, tick: f };
}
function parcel(): Model {
  const lid = at(group(at(box(2.1, 0.32, 1.7, enamel(C.butter)), 0, 0, 0), at(box(0.36, 0.34, 1.72, enamel(C.red)), 0, 0.01, 0), at(ring(0.26, 0.09, enamel(C.red)), -0.26, 0.3, 0, 0.2, 0.3), at(ring(0.26, 0.09, enamel(C.red)), 0.26, 0.3, 0, 0.2, -0.3)), 0, 1.5, 0);
  const g = group(at(box(1.95, 1.4, 1.55, enamel(C.cream)), 0, 0.7, 0), at(box(0.36, 1.42, 1.58, enamel(C.red)), 0, 0.7, 0), lid);
  return { g, yaw: -0.5, tick: (t) => { lid.position.y = 1.5 + Math.max(0, S(t * 2)) * 0.35; lid.rotation.z = Math.max(0, S(t * 2)) * 0.12; } };
}

/* ---------- Roles ---------- */
function robot(): Model {
  const eyes = [-0.36, 0.36].map((x) => at(ball(0.17, glow("#8CF5E6", 1.3)), x, 0.05, 0.86));
  const bulb = glow(C.red, 0.8);
  const head = at(group(box(2, 1.5, 1.6, enamel(C.cream), 0.42), at(box(1.6, 0.85, 0.2, enamel(C.ink), 0.09), 0, 0.05, 0.76), ...eyes, ...[-1, 1].map((k) => at(cyl(0.28, 0.28, 0.24, brass()), k * 1.06, 0, 0, 0, 0, PI / 2)), at(cyl(0.04, 0.04, 0.5, brass()), 0, 0.95, 0), at(ball(0.15, bulb), 0, 1.25, 0)), 0, 2.4, 0);
  const g = group(at(box(1.7, 1.15, 1.25, enamel(C.red), 0.3), 0, 0.75, 0), at(cyl(0.25, 0.3, 0.35, brass()), 0, 1.5, 0), at(cyl(0.26, 0.26, 0.08, brass()), 0, 0.85, 0.63, PI / 2), at(gear(0.2, 8, 0.05, enamel(C.butter)), 0, 0.85, 0.7), ...[-1, 1].map((k) => at(tube([[0, 0.4, 0], [k * 0.28, 0.15, 0.1], [k * 0.22, -0.4, 0.3]], 0.13, enamel(C.sky)), k * 0.85, 0.75, 0)), head);
  return { g, look: (x, y) => head.rotation.set(-y * 0.35, x * 0.6, 0), tick: (t) => { const b = t % 3.4 < 0.14 ? 0.1 : 1; eyes.forEach((e) => (e.scale.y = b)); bulb.emissiveIntensity = 0.7 + S(t * 4) * 0.6; } };
}
function laptop(): Model {
  const scr = print(2.5, 1.55, (x, W, H) => { x.fillStyle = "#12382f"; x.fillRect(0, 0, W, H); const cols = [C.butter, C.sky, C.pink, C.cream]; for (let i = 0; i < 10; i++) { let q = W * (0.06 + [0, 1, 2, 2, 1, 1, 2, 3, 2, 0][i] * 0.05); for (let k = 0; k < 3; k++) { const w = W * (0.07 + ((i * 7 + k * 5) % 6) * 0.03); x.fillStyle = cols[(i + k) % 4]; x.beginPath(); x.roundRect(q, H * (0.07 + i * 0.088), w, H * 0.042, 5); x.fill(); q += w + W * 0.025; } } });
  (scr.material as THREE.MeshStandardMaterial).emissive.set("#ffffff");
  (scr.material as THREE.MeshStandardMaterial).emissiveMap = (scr.material as THREE.MeshStandardMaterial).map;
  (scr.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.5;
  const keys: THREE.Mesh[] = [];
  for (let r = 0; r < 4; r++) for (let i = 0; i < 11; i++) keys.push(at(box(0.18, 0.06, 0.16, enamel(i === 10 && r === 1 ? C.red : C.white), 0.02), -1.1 + i * 0.22, 0.26, -0.45 + r * 0.22));
  const leds = [0, 1, 2].map((i) => at(ball(0.05, glow(i === 1 ? C.butter : "#8CF5E6", 1.4)), 0.32, 0.4 + i * 0.6, 0.42));
  const g = group(at(group(at(box(2.8, 0.2, 1.8, enamel(C.grey), 0.09), 0, 0.12, 0), ...keys, at(box(0.8, 0.03, 0.42, enamel(C.white)), 0, 0.23, 0.6), at(group(box(2.8, 1.85, 0.12, enamel(C.grey), 0.06), at(scr, 0, 0, 0.065)), 0, 1.1, -1.05, -0.2)), -0.45, 0, 0.3), at(group(...[0, 1, 2].map((i) => at(box(1, 0.52, 0.8, enamel([C.red, C.cream, C.red][i]), 0.08), 0, 0.4 + i * 0.6, 0)), ...leds, ...[0, 1, 2].map((i) => at(box(0.45, 0.06, 0.04, enamel(C.ink), 0.02), -0.15, 0.4 + i * 0.6, 0.41))), 1.65, 0, -0.6));
  return { g, tick: (t) => leds.forEach((l, i) => ((l.material as THREE.MeshStandardMaterial).emissiveIntensity = S(t * 5 + i * 2) > 0 ? 1.6 : 0.2)) };
}
function toolbox(): Model {
  const p = parcel();
  p.g.scale.setScalar(0.72);
  at(p.g, 1.05, 0, 0.55, 0, -0.4);
  const g = group(at(group(at(box(2.5, 0.95, 1.2, enamel(C.sea), 0.1), 0, 0.5, 0), at(box(2.6, 0.14, 1.3, enamel(C.red), 0.05), 0, 0.98, 0), tube([[-0.9, 1, 0], [-0.8, 1.7, 0], [0, 1.85, 0], [0.8, 1.7, 0], [0.9, 1, 0]], 0.1, wood()), at(cyl(0.09, 0.09, 1.2, enamel(C.butter)), -0.55, 1.5, 0.25, 0, 0, 0.25), at(cyl(0.035, 0.035, 0.8, steel()), -0.8, 2.35, 0.25, 0, 0, 0.25), at(gear(0.3, 9, 0.1, brass()), 0.3, 1.35, 0.3, 0.2)), -0.5, 0, -0.35), p.g);
  return { g, tick: p.tick };
}

export const MODELS: Record<string, () => Model> = {
  "Solar home in 3D": solarHome, "Quid-Hire": webcam, "API Sunset Tracker and migration scanners": calendar, "swirl-search: Brave Search provider": magnifier,
  "Agentic AI platform migration": robotArm, "Scrape-to-warehouse pipelines": funnel, Receipts: receipt, SwapGuard: shield, "AI email router extension": mailSort,
  "Medical report PDF to JSON": braces, "Local agentic PDF summariser": press, "Small-business website demos": shop, "Long Tail Daily": newspaper, "Video translation pipeline": clapper,
  chat, flow: () => pipes(), loop: gears, app: browser, clock: hourglass, shield: padlock,
  Brief: notebook, "Fixed quote": stamp, Build: hammer, Handover: parcel,
  de: () => pipes(true), ai: robot, fs: laptop, fl: toolbox,
};
export { envelope };

import * as THREE from "three";
import { C, at, ball, box, brass, cyl, enamel, glass, glow, group, lathe, matte, mesh, print, ring, rng, steel, turned, wood } from "./kit";
import { Viewer, damp, softFloor } from "./viewer";

/* The marble machine: a rail winds down a column past six stations.
   A marble's speed comes from the slope of the rail minus drag. */
const TURN = Math.PI * 2 * 1.4, R = 3.7, A0 = -TURN;
const angle = (p: number) => A0 + p * TURN;
const height = (p: number) => 9.1 - 6.35 * p + Math.sin(p * Math.PI * 10) * 0.1;
const railAt = (p: number, r = R) => new THREE.Vector3(Math.sin(angle(p)) * r, height(p), Math.cos(angle(p)) * r);
class Rail extends THREE.Curve<THREE.Vector3> {
  constructor(private r: number, private dy = 0) { super(); }
  getPoint(t: number, o = new THREE.Vector3()) { return o.copy(railAt(t, this.r)).add(new THREE.Vector3(0, this.dy, 0)); }
}
const STOPS = [0.02, 0.2, 0.4, 0.6, 0.8, 0.985];
type Marble = { o: THREE.Group; skins: THREE.Object3D[]; p: number; v: number; on: boolean };

export class Machine extends Viewer {
  private body = new THREE.Group();
  private marbles: Marble[] = [];
  private lever = new THREE.Group();
  private hits: THREE.Object3D[] = [];
  private yaw = 0;
  private want = 0;
  private pull = 0;
  private spin = 0;
  private follow = false;
  private queued = 0;
  private lead: Marble | null = null;
  private lookY = 5.7;
  private hit = [0, 0, 0, 0, 0, 0];
  private parts: { screw?: THREE.Object3D; drum?: THREE.Object3D; net: THREE.MeshStandardMaterial[]; flag?: THREE.Object3D; lamp?: THREE.MeshStandardMaterial; scoop?: THREE.Object3D; lift?: THREE.Object3D } = { net: [] };
  private count = 0;
  private screen!: { ctx: CanvasRenderingContext2D; tex: THREE.CanvasTexture; bars: number[] };
  private active = -1;

  constructor(canvas: HTMLCanvasElement, private onStage: (i: number) => void, private onCount: (n: number) => void) {
    super(canvas, 14, 26);
    this.scene.add(softFloor(6.9, 0.7), this.body);
    this.build();
    this.input();
    this.begin();
    if (!this.still) window.setTimeout(() => !this.off.signal.aborted && this.count === 0 && !this.lead && this.run(), 1400);
  }

  private build() {
    const B = this.body;
    // Base: turned walnut with brass inlay, feet and a nameplate
    B.add(lathe([[0, 0.25], [5.1, 0.25], [5.25, 0.4], [5.25, 0.8], [5.05, 1], [4.6, 1.05], [4.55, 1.3], [4.4, 1.42], [0, 1.42]], wood()));
    B.add(at(ring(4.83, 0.06, brass()), 0, 1.06, 0, Math.PI / 2), at(ring(2.2, 0.05, brass()), 0, 1.43, 0, Math.PI / 2));
    for (let i = 0; i < 5; i++) B.add(at(lathe([[0, 0], [0.4, 0], [0.45, 0.12], [0.36, 0.3], [0, 0.3]], brass()), Math.sin(i * 1.257) * 4.4, 0, Math.cos(i * 1.257) * 4.4));

    // Column: glass tube, turning screw, brass collars, enamel finial
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 150; i++) pts.push(new THREE.Vector3(Math.cos(i * 0.36) * 0.34, i * 0.054, Math.sin(i * 0.36) * 0.34));
    const screw = group(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 500, 0.09, 8), enamel(C.red)), at(cyl(0.12, 0.12, 8.2, brass()), 0, 4.1, 0));
    B.add(at(screw, 0, 1.6, 0), at(cyl(0.58, 0.58, 8.4, glass(), 48, true), 0, 5.7, 0));
    this.parts.screw = screw;
    for (const y of [1.6, 3.65, 5.7, 7.75, 9.9]) B.add(at(cyl(0.68, 0.68, 0.24, brass()), 0, y, 0));
    B.add(at(turned([[0.78, 0], [0.8, 0.14], [0.5, 0.45], [0.2, 0.66], [0.24, 0.82], [0.42, 1.1], [0.34, 1.4], [0.02, 1.52]], enamel(C.red)), 0, 10, 0));

    // Rail
    for (const r of [R - 0.21, R + 0.21]) B.add(mesh(new THREE.TubeGeometry(new Rail(r), 320, 0.055, 10), brass()));
    for (let i = 0; i <= 64; i++) {
      const p = i / 64, v = railAt(p);
      B.add(at(cyl(0.028, 0.028, 0.5, brass(), 8), v.x, v.y - 0.06, v.z, 0, angle(p) + Math.PI / 2, 0).rotateX(Math.PI / 2));
    }
    // Arms from the column
    for (let i = 0; i <= 10; i++) {
      const p = 0.03 + i * 0.094, a = angle(p), y = height(p) - 0.14;
      B.add(at(cyl(0.06, 0.08, R - 0.7, steel()), Math.sin(a) * (R / 2 + 0.2), y, Math.cos(a) * (R / 2 + 0.2), 0, a, 0).rotateX(Math.PI / 2), at(ball(0.11, enamel(C.red)), Math.sin(a) * (R - 0.02), y, Math.cos(a) * (R - 0.02)));
    }

    // Stations sit on the rail, facing outwards
    const make = [this.scrape(), this.clean(), this.store(), this.model(), this.api(), this.display()];
    make.forEach((g, i) => {
      const p = STOPS[i], v = railAt(p);
      at(g, v.x, v.y, v.z, 0, angle(p), 0);
      g.traverse((o) => (o.userData.stage = i));
      B.add(g);
      this.hits.push(g);
    });

    // Lever
    const knob = ball(0.42, enamel(C.red));
    this.lever.add(at(cyl(0.09, 0.12, 2.1, steel()), 0, 1.05, 0), at(knob, 0, 2.2, 0));
    const mount = at(group(at(box(0.9, 0.55, 1.1, enamel(C.sea), 0.14), 0, 0.2, 0), at(cyl(0.3, 0.3, 1, brass()), 0, 0.42, 0, 0, 0, Math.PI / 2), at(this.lever, 0, 0.42, 0)), 3.1, 1.45, 2.4, 0, 0.5, 0);
    mount.traverse((o) => (o.userData.lever = true));
    B.add(mount);
    this.hits.push(mount);

    const plate = print(2.5, 0.42, (x, W, H) => { x.fillStyle = "#E0AF50"; x.fillRect(0, 0, W, H); x.strokeStyle = "#7a5316"; x.lineWidth = 5; x.strokeRect(9, 9, W - 18, H - 18); x.fillStyle = "#4b310a"; x.font = `700 ${H * 0.42}px Gabarito, sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("PRAJWAL SAGGURTHI", W / 2, H * 0.54); });
    B.add(at(plate, 0, 0.6, 5.27));

    const r = rng(9);
    for (let i = 0; i < 5; i++) {
      const g = new THREE.IcosahedronGeometry(0.33, 1), q = g.attributes.position, seen = new Map<string, number>();
      for (let k = 0; k < q.count; k++) { const id = `${q.getX(k).toFixed(3)},${q.getY(k).toFixed(3)},${q.getZ(k).toFixed(3)}`; if (!seen.has(id)) seen.set(id, 0.72 + r() * 0.42); const s = seen.get(id)!; q.setXYZ(k, q.getX(k) * s, q.getY(k) * s, q.getZ(k) * s); }
      g.computeVertexNormals();
      const skins = [mesh(g, matte("#6F5C4B")), ball(0.31, enamel(C.white)), ball(0.31, enamel(C.sky)), group(ball(0.31, enamel(C.red)), at(ring(0.31, 0.035, brass()), 0, 0, 0))];
      const o = group(...skins);
      o.visible = false;
      B.add(o);
      this.marbles.push({ o, skins, p: 0, v: 0, on: false });
    }
  }

  /* 1. Scrape: a hopper of rough lumps with a scoop */
  private scrape() {
    const r = rng(4), heap = Array.from({ length: 22 }, () => { const a = r() * 6.3, q = Math.sqrt(r()) * 0.78; return at(mesh(new THREE.DodecahedronGeometry(0.2 + r() * 0.1), matte(["#6F5C4B", "#8C7760", "#54483E"][(r() * 3) | 0])), Math.cos(a) * q, 1.95 + r() * 0.3 - q * 0.15, Math.sin(a) * q, r() * 3, r() * 3); });
    const scoop = at(group(at(cyl(0.05, 0.05, 1.5, brass()), 0, 0.75, 0), lathe([[0, -0.28], [0.3, -0.18], [0.38, 0.1], [0.33, 0.1], [0.26, -0.12], [0, -0.2]], enamel(C.butter))), 0.2, 2.35, 0.1, 0, 0, -0.4);
    this.parts.scoop = scoop;
    return group(lathe([[0.36, 0.42], [0.42, 0.42], [0.45, 0.85], [1.12, 1.75], [1.18, 1.95], [1.08, 1.98], [0.98, 1.75], [0.36, 0.9], [0.36, 0.42]], enamel(C.red)), at(ring(1.13, 0.07, brass()), 0, 1.95, 0, Math.PI / 2), ...heap, scoop);
  }
  /* 2. Clean: a tumbling drum around the rail */
  private clean() {
    const drum = group(at(cyl(0.86, 0.86, 1.7, glass(), 48, true), 0, 0, 0, 0, 0, Math.PI / 2), ...[-0.85, 0, 0.85].map((x) => at(ring(0.87, 0.1, enamel(C.sky)), x, 0, 0, 0, Math.PI / 2)));
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; drum.add(at(box(1.66, 0.09, 0.2, enamel(i % 2 ? C.sky : C.white), 0.03), 0, Math.cos(a) * 0.82, Math.sin(a) * 0.82, -a + Math.PI / 2)); }
    this.parts.drum = drum;
    const bubbles = [[-0.3, 1.15, 0.3, 0.16], [0.15, 1.35, 0.1, 0.22], [0.5, 1.1, 0.35, 0.12], [0, 1.7, 0.2, 0.12]].map(([x, y, z, q]) => at(ball(q, glass()), x, y, z));
    return at(group(at(drum, 0, 0.3, 0), ...bubbles, ...[-0.55, 0.55].map((x) => at(cyl(0.17, 0.17, 0.3, brass()), x, -0.72, 0.35, 0, 0, Math.PI / 2)), at(box(1.6, 0.16, 0.9, enamel(C.sea)), 0, -0.9, 0.15)));
  }
  /* 3. Warehouse: pigeonholes full of sorted marbles, with a small lift */
  private store() {
    const g = group(at(box(2.5, 2.6, 0.12, wood()), 0, 1.45, -0.86), at(box(2.7, 0.14, 0.95, enamel(C.sea)), 0, 2.8, -0.5));
    const cols = [C.sky, C.butter, C.red, C.white];
    for (let y = 0; y < 4; y++) g.add(at(box(2.5, 0.08, 0.76, wood(), 0.02), 0, 0.5 + y * 0.6, -0.5));
    for (let x = 0; x <= 4; x++) g.add(at(box(0.08, 2.1, 0.76, wood(), 0.02), -1.21 + x * 0.605, 1.6, -0.5));
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if ((x * 3 + y * 5) % 7 !== 0) g.add(at(ball(0.21, enamel(cols[x])), -0.91 + x * 0.605, 0.76 + y * 0.6, -0.42));
    const lift = group(box(0.56, 0.08, 0.4, brass()), at(ball(0.18, enamel(C.butter)), 0, 0.22, 0));
    this.parts.lift = lift;
    g.add(at(lift, 0.3, 1, 0.12), at(cyl(0.035, 0.035, 2.5, steel()), 0.62, 1.55, 0.02));
    return g;
  }
  /* 4. Model: a small network under a glass dome */
  private model() {
    const layers = [3, 4, 3, 1], pos = layers.map((n, i) => Array.from({ length: n }, (_, k) => new THREE.Vector3(-0.6 + i * 0.4, 1.55 + (k - (n - 1) / 2) * 0.34, 0)));
    const g = group(at(lathe([[0, 0], [1.05, 0], [1.12, 0.12], [1.05, 0.3], [0, 0.3]], enamel(C.red)), 0, 0.5, 0), at(ring(1.0, 0.06, brass()), 0, 0.82, 0, Math.PI / 2));
    g.add(...[-0.75, 0.75].map((x) => at(box(0.16, 0.9, 0.3, enamel(C.red)), x, 0.15, -0.35)));
    const dome = mesh(new THREE.SphereGeometry(0.98, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), glass());
    dome.scale.y = 1.55;
    g.add(at(dome, 0, 0.82, 0), at(ball(0.12, brass()), 0, 2.38, 0));
    pos.forEach((l, i) => {
      const m = glow([C.sky, C.butter, C.pink, C.red][i], 0.2);
      this.parts.net.push(m);
      l.forEach((v) => {
        g.add(at(ball(0.1, m), v.x, v.y, v.z));
        pos[i + 1]?.forEach((w) => { const d = w.clone().sub(v), c = cyl(0.014, 0.014, d.length(), brass(), 6); c.position.copy(v).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.add(c); });
      });
    });
    return g;
  }
  /* 5. API: a railway signal that lets each request through */
  private api() {
    const arm = group(at(box(1.15, 0.26, 0.1, enamel(C.red)), 0.55, 0, 0), at(box(0.14, 0.27, 0.11, enamel(C.white), 0.02), 0.85, 0, 0));
    const lamp = glow("#69E08A", 0.2);
    this.parts.flag = arm;
    this.parts.lamp = lamp;
    return group(at(box(0.5, 0.14, 1.75, enamel(C.sea), 0.05), 0, -0.3, 0), ...[-0.68, 0.68].map((z) => at(cyl(0.1, 0.1, 1.5, enamel(C.cream)), 0, 0.45, z)), at(box(0.34, 0.24, 1.7, enamel(C.sea), 0.08), 0, 1.25, 0), at(cyl(0.1, 0.1, 1.5, enamel(C.cream)), 0, 2.05, 0), at(ball(0.16, brass()), 0, 2.88, 0), at(arm, 0, 2.5, 0.14), at(box(0.4, 0.5, 0.28, enamel(C.ink)), 0, 1.75, 0.12), at(ball(0.13, lamp), 0, 1.75, 0.27));
  }
  /* 6. Interface: the marble drops into a small television that shows a new bar */
  private display() {
    const c = document.createElement("canvas");
    c.width = 640;
    c.height = 460;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.screen = { ctx: c.getContext("2d")!, tex, bars: [0.35, 0.5, 0.42, 0.66, 0.58, 0.8] };
    this.paintScreen();
    const face = new THREE.PlaneGeometry(2.3, 1.66, 24, 18), q = face.attributes.position;
    for (let i = 0; i < q.count; i++) q.setZ(i, 0.12 * (1 - (q.getX(i) / 1.15) ** 2 * 0.6 - (q.getY(i) / 0.83) ** 2 * 0.4));
    const m = new THREE.MeshPhysicalMaterial({ color: "#222", map: tex, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.85, roughness: 0.15, clearcoat: 1 });
    return at(group(at(group(box(3.3, 2.5, 1.5, enamel(C.butter), 0.34), at(box(2.62, 1.98, 0.2, enamel(C.ink), 0.1), -0.2, 0, 0.7), at(mesh(face, m), -0.2, 0, 0.8), ...[0.4, 0].map((y) => at(cyl(0.13, 0.13, 0.16, brass()), 1.38, y, 0.78, Math.PI / 2)), at(cyl(0.03, 0.03, 1.3, brass()), -0.35, 1.75, -0.2, 0, 0, 0.4), at(cyl(0.03, 0.03, 1.3, brass()), 0.35, 1.75, -0.2, 0, 0, -0.4), ...[-1.1, 1.1].map((x) => at(cyl(0.14, 0.09, 0.45, wood()), x, -1.4, 0)), at(box(2.5, 1.7, 0.16, enamel(C.ink), 0.12), 0, 0, -0.74), ...[0, 1, 2, 3, 4].map((i) => at(box(1.7, 0.09, 0.08, enamel(C.grey), 0.03), 0, 0.5 - i * 0.24, -0.82))), 0.55, 0.28, 0.1)));
  }
  private paintScreen() {
    const { ctx: x, tex, bars } = this.screen, W = 640, H = 460;
    x.fillStyle = "#123A30"; x.fillRect(0, 0, W, H);
    x.fillStyle = "#F6EBD2"; x.font = "700 44px Gabarito, sans-serif"; x.fillText("Marbles delivered", 48, 84);
    x.font = "800 84px Gabarito, sans-serif"; x.fillStyle = "#FFC23D"; x.fillText(String(this.count), 48, 176);
    bars.forEach((b, i) => { x.fillStyle = i === bars.length - 1 ? "#FF6A55" : "#6DB7D6"; x.beginPath(); x.roundRect(48 + i * 92, H - 36 - b * 210, 68, b * 210, 10); x.fill(); });
    tex.needsUpdate = true;
  }

  private input() {
    const ray = new THREE.Raycaster();
    const pick = (e: PointerEvent) => { ray.setFromCamera(this.ndc(e), this.camera); return ray.intersectObjects(this.hits, true)[0]?.object.userData; };
    let mode: "" | "turn" | "lever" = "", x = 0, y = 0, moved = 0;
    this.on("pointerdown", (e) => { this.wake(); const h = pick(e); mode = h?.lever ? "lever" : "turn"; x = e.clientX; y = e.clientY; moved = 0; this.spin = 0; this.canvas.setPointerCapture(e.pointerId); this.canvas.classList.add("is-held"); });
    this.on("pointermove", (e) => {
      if (!mode) { this.canvas.style.cursor = pick(e) ? "pointer" : ""; return; }
      this.wake();
      const dx = e.clientX - x, dy = e.clientY - y;
      moved += Math.abs(dx) + Math.abs(dy);
      if (mode === "lever") this.pull = THREE.MathUtils.clamp(dy / 90, 0, 1);
      else if (moved > 4) { this.follow = false; this.want += dx * 0.008; this.spin = dx * 0.008 * 40; x = e.clientX; y = e.clientY; }
    });
    const up = (e: PointerEvent) => {
      if (mode === "lever" && (moved < 5 || this.pull > 0.45)) this.run();
      else if (mode === "turn" && moved < 5) { const s = pick(e)?.stage; if (s !== undefined) this.show(s); }
      mode = ""; this.pull = 0; this.canvas.classList.remove("is-held"); this.wake();
    };
    this.on("pointerup", up);
    this.on("pointercancel", () => { mode = ""; this.pull = 0; this.canvas.classList.remove("is-held"); this.wake(); });
  }

  /** Ask for one marble. Quick presses wait in line until the top of the rail is clear. */
  run() {
    this.lever.userData.kick = 1;
    if (this.still) { this.deliver(); this.show(5); return; }
    this.queued = Math.min(this.queued + 1, this.marbles.filter((q) => !q.on).length);
    this.release();
    this.wake();
  }
  private release() {
    const m = this.marbles.find((q) => !q.on);
    if (!this.queued || !m || this.marbles.some((q) => q.on && q.p < 0.07)) return;
    this.queued--;
    Object.assign(m, { on: true, p: 0, v: 0 });
    if (!this.lead || !this.follow) { this.lead = m; this.follow = true; }
  }
  /** Turn a station to the front. */
  show(i: number) {
    this.follow = false;
    this.spin = 0;
    const t = -angle(STOPS[i]), n = Math.round((this.want - t) / (Math.PI * 2));
    this.want = t + n * Math.PI * 2;
    if (this.still) this.yaw = this.want;
    this.lookTo = height(STOPS[i]);
    this.mark(i);
    this.wake();
  }
  private lookTo = 5.4;
  private mark(i: number) {
    if (this.active === i) return;
    this.active = i;
    this.onStage(i);
  }
  private deliver() {
    this.count++;
    this.screen.bars.push(0.3 + ((this.count * 37) % 60) / 100);
    this.screen.bars.shift();
    this.paintScreen();
    this.onCount(this.count);
  }

  fit(w: number, h: number) {
    const d = Math.max(31, 27.5 / (w / h));
    this.camera.position.set(0, 10.5, d);
    this.camera.lookAt(0, this.lookY, 0);
  }

  frame(dt: number) {
    const P = this.parts;
    this.release();
    for (const m of this.marbles) {
      if (!m.on) continue;
      const before = m.p, slope = (height(m.p) - height(m.p + 0.004)) / 0.004;
      const near = STOPS.some((s) => Math.abs(s - m.p) < 0.03) ? 2.1 : 1;
      m.v += (slope * 0.026 - m.v * 1.5 * near) * dt;
      const ahead = this.marbles.find((q) => q !== m && q.on && q.p > m.p && q.p - m.p < 0.021);
      if (ahead) { m.p = ahead.p - 0.021; m.v = Math.min(m.v, ahead.v); }
      m.p += Math.max(0.004, m.v) * dt;
      STOPS.forEach((s, i) => { if (before < s && m.p >= s) { this.hit[i] = 1; if (m === this.lead && this.follow) this.mark(i); } });
      if (m.p >= 0.985) { m.on = false; m.o.visible = false; this.deliver(); if (this.lead === m) {
          // Hand over to the marble that is furthest along, and caption where it is now.
          this.lead = this.marbles.filter((q) => q.on).sort((a, b) => b.p - a.p)[0] ?? null;
          if (this.lead && this.follow) { const p = this.lead.p; this.mark(Math.max(0, STOPS.filter((s) => s <= p).length - 1)); }
        }
        continue;
      }
      m.o.visible = true;
      m.o.position.copy(railAt(m.p));
      m.o.position.y += 0.27;
      const drop = Math.max(0, 1 - m.p / 0.02);
      m.o.position.y += drop * drop * 0.9;
      m.o.rotation.set(0, angle(m.p), 0);
      m.o.rotateZ(-(m.p * TURN * R) / 0.31);
      const skin = m.p < 0.2 ? 0 : m.p < 0.4 ? 1 : m.p < 0.6 ? 2 : 3;
      m.skins.forEach((s, i) => (s.visible = i === skin));
    }
    const lead = this.lead;
    if (lead?.on && this.follow) { this.want = -angle(lead.p); this.lookTo = lead.o.position.y; }
    if (Math.abs(this.spin) > 0.01 && !this.canvas.classList.contains("is-held")) { this.want += this.spin * dt; this.spin *= Math.exp(-dt * 3); }
    this.yaw = damp(this.yaw, this.want, this.follow ? 3.2 : 6, dt);
    this.body.rotation.y = this.yaw;
    const aim = 5.7 + (this.lookTo - 5.4) * 0.05;
    this.lookY = damp(this.lookY, aim, 2.5, dt);
    this.camera.lookAt(0, this.lookY, 0);

    const running = this.marbles.some((m) => m.on);
    this.hit = this.hit.map((h) => Math.max(0, h - dt * 0.75));
    const h = this.hit;
    if (P.screw && running) P.screw.rotation.y -= dt * 2.4;
    if (P.scoop) P.scoop.rotation.z = -0.4 - Math.sin(h[0] * Math.PI) * 0.7;
    if (P.drum) P.drum.rotation.x += dt * (running ? 1.6 : 0) + dt * h[1] * 7;
    if (P.lift) P.lift.position.y = 1 + (Math.sin(h[2] * Math.PI) * 1.4);
    P.net.forEach((m, i) => (m.emissiveIntensity = 0.2 + 2.4 * Math.max(0, Math.sin((1 - h[3]) * 6 - i * 1.1)) * (h[3] > 0 ? 1 : 0)));
    if (P.flag) P.flag.rotation.z = damp(P.flag.rotation.z, h[4] > 0.15 ? 0.85 : 0, 12, dt);
    if (P.lamp) P.lamp.emissiveIntensity = 0.2 + h[4] * 2.4;
    const kick = (this.lever.userData.kick = Math.max(0, (this.lever.userData.kick ?? 0) - dt * 1.8));
    this.lever.rotation.x = -0.35 + Math.max(this.pull, Math.sin(kick * Math.PI)) * 1.25;

    return running || this.queued > 0 || kick > 0 || this.canvas.classList.contains("is-held") || Math.abs(this.spin) > 0.01 ||
      Math.abs(this.want - this.yaw) > 0.001 || Math.abs(aim - this.lookY) > 0.002 || h.some((v) => v > 0) ||
      (!!P.flag && P.flag.rotation.z > 0.002);
  }
}

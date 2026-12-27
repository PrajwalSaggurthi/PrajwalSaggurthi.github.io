import * as THREE from "three";
import { Body, Box, Material, ContactMaterial, Plane, PointToPointConstraint, SAPBroadphase, Vec3, World } from "cannon-es";
import { C, box, enamel, mesh, paint, rng } from "./kit";
import { Viewer, coarse, shadowFloor } from "./viewer";

const COLORS = [C.red, C.sky, C.butter, C.pink, C.sea, C.cream, C.clay, C.navy];
const DARK = new Set<string>([C.red, C.sea, C.navy]);

/** Every tool as a painted block with real rigid-body physics. Pick one up and throw it. */
export class Blocks extends Viewer {
  private world = new World({ gravity: new Vec3(0, -26, 0) });
  private list: { o: THREE.Mesh; b: Body }[] = [];
  private walls: Body[] = [];
  private grab: { c: PointToPointConstraint; h: Body; plane: THREE.Plane } | null = null;
  private half = 9;
  private acc = 0;

  constructor(canvas: HTMLCanvasElement, groups: { items: string[] }[]) {
    super(canvas, 12, 30);
    const w = this.world, m = new Material(), solid = (b: Body) => { b.material = m; w.addBody(b); return b; };
    w.broadphase = new SAPBroadphase(w);
    w.allowSleep = true;
    w.addContactMaterial(new ContactMaterial(m, m, { friction: 0.45, restitution: 0.18 }));
    const floor = solid(new Body({ mass: 0, shape: new Plane() }));
    floor.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    for (const ry of [Math.PI / 2, -Math.PI / 2, 0, Math.PI]) { const p = solid(new Body({ mass: 0, shape: new Plane() })); p.quaternion.setFromEuler(0, ry, 0); this.walls.push(p); }
    this.scene.add(shadowFloor(80, 0.34));
    const size = coarse() ? 0.8 : 1;
    groups.forEach((g, gi) => g.items.forEach((name) => {
      const W = (0.95 + name.length * 0.27) * size, H = 1.1 * size, col = COLORS[gi % COLORS.length];
      const o = box(W, H, H, enamel(col), 0.13);
      const map = paint(Math.round(W * 150), Math.round(H * 150), (x) => { x.clearRect(0, 0, x.canvas.width, x.canvas.height); x.fillStyle = DARK.has(col) ? C.cream : C.ink; x.font = `700 ${H * 70}px Gabarito, sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(name, x.canvas.width / 2, x.canvas.height * 0.53, x.canvas.width * 0.88); });
      const face = new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 });
      for (let k = 0; k < 4; k++) { const f = mesh(new THREE.PlaneGeometry(W, H), face); f.rotation.x = (k * Math.PI) / 2; f.position.set(0, -Math.sin((k * Math.PI) / 2) * (H / 2 + 0.004), Math.cos((k * Math.PI) / 2) * (H / 2 + 0.004)); f.castShadow = false; o.add(f); }
      const b = solid(new Body({ mass: W, shape: new Box(new Vec3(W / 2, H / 2, H / 2)), linearDamping: 0.05, angularDamping: 0.12, sleepSpeedLimit: 0.25, sleepTimeLimit: 0.6 }));
      this.scene.add(o);
      this.list.push({ o, b });
    }));
    this.input();
    this.resize(); // the walls have to be in place before the first drop
    this.begin();
    this.drop();
  }
  /** Lift every block and let them fall again. */
  drop() {
    const r = rng((performance.now() | 0) + 1);
    this.list.forEach(({ b }, i) => {
      const room = Math.max(0, this.half - (b.shapes[0] as Box).halfExtents.x - 0.2);
      b.position.set((r() - 0.5) * 2 * room, 4 + i * 0.75, (r() - 0.5) * 2);
      b.quaternion.setFromEuler(r() * 0.6, r() * 0.8 - 0.4, r() * 1.2 - 0.6);
      b.velocity.setZero();
      b.angularVelocity.set(r() * 3, r() * 3, r() * 3);
      b.wakeUp();
    });
    // Without motion the fall is worked out at once, and only the resting pile is shown.
    if (this.still) for (let i = 0; i < 1800 && this.list.some(({ b }) => b.sleepState !== Body.SLEEPING); i++) this.world.step(1 / 60);
    this.wake();
  }
  private input() {
    const ray = new THREE.Raycaster(), objs = this.list.map((l) => l.o), p = new THREE.Vector3();
    const cast = (e: PointerEvent) => { ray.setFromCamera(this.ndc(e), this.camera); return ray.intersectObjects(objs, false)[0]; };
    // A touch only jumps a block on release, so a scroll that starts on one does nothing.
    let tap: { b: Body; x: number; y: number } | null = null;
    this.on("pointerup", (e) => {
      if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 12) {
        tap.b.wakeUp();
        tap.b.velocity.set((Math.random() - 0.5) * 6, 13, 0);
        tap.b.angularVelocity.set(Math.random() * 8, Math.random() * 4, Math.random() * 8 - 4);
        this.wake();
      }
      tap = null;
    });
    this.on("pointercancel", () => { tap = null; });
    this.on("pointerdown", (e) => {
      const h = cast(e);
      if (!h) return;
      const { b } = this.list.find((l) => l.o === h.object)!;
      b.wakeUp();
      if (e.pointerType === "touch") { tap = { b, x: e.clientX, y: e.clientY }; return; }
      this.wake();
      const local = b.pointToLocalFrame(new Vec3(h.point.x, h.point.y, h.point.z));
      const hand = new Body({ mass: 0, type: Body.KINEMATIC, position: new Vec3(h.point.x, h.point.y, h.point.z), collisionFilterMask: 0 });
      this.world.addBody(hand);
      const c = new PointToPointConstraint(b, local, hand, new Vec3(), b.mass * 220);
      this.world.addConstraint(c);
      b.angularDamping = 0.85;
      this.grab = { c, h: hand, plane: new THREE.Plane(new THREE.Vector3(0, 0, 1), -Math.max(h.point.z, 1.2)) };
      this.canvas.setPointerCapture(e.pointerId);
      this.canvas.classList.add("is-held");
    });
    this.on("pointermove", (e) => {
      if (!this.grab) { this.canvas.style.cursor = e.pointerType !== "touch" && cast(e) ? "grab" : ""; return; }
      ray.setFromCamera(this.ndc(e), this.camera);
      if (ray.ray.intersectPlane(this.grab.plane, p)) this.grab.h.position.set(THREE.MathUtils.clamp(p.x, -this.half, this.half), Math.max(0.5, p.y), p.z);
      this.grab.c.bodyA.wakeUp();
      this.wake();
    });
    const up = () => { if (!this.grab) return; this.grab.c.bodyA.angularDamping = 0.12; this.world.removeConstraint(this.grab.c); this.world.removeBody(this.grab.h); this.grab = null; this.canvas.classList.remove("is-held"); this.wake(); };
    this.on("pointerup", up);
    this.on("pointercancel", up);
  }
  fit(w: number, h: number) {
    const a = w / h, dist = a < 1 ? 27 : 20;
    this.camera.position.set(0, 7.5, dist);
    this.camera.lookAt(0, 3.6, 0);
    // Measured at the front wall, which is closer to the camera and so shows less.
    this.half = Math.tan(THREE.MathUtils.degToRad(15)) * (dist - 2.4) * a * 0.97;
    const z = 2.6;
    this.walls[0].position.set(-this.half, 0, 0);
    this.walls[1].position.set(this.half, 0, 0);
    this.walls[2].position.set(0, 0, -z);
    this.walls[3].position.set(0, 0, z);
    const s = this.key.shadow.camera;
    Object.assign(s, { left: -this.half - 3, right: this.half + 3 });
    s.updateProjectionMatrix();
    this.list.forEach(({ b }) => {
      const room = Math.max(0, this.half - (b.shapes[0] as Box).halfExtents.x);
      if (Math.abs(b.position.x) <= room) return;
      b.position.x = THREE.MathUtils.clamp(b.position.x, -room, room);
      b.wakeUp();
    });
  }
  frame(dt: number) {
    this.acc = Math.min(0.05, this.acc + dt);
    while (this.acc >= 1 / 120) { this.world.step(1 / 120); this.acc -= 1 / 120; }
    for (const { o, b } of this.list) {
      o.position.set(b.position.x, b.position.y, b.position.z);
      o.quaternion.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w);
    }
    return !!this.grab || this.list.some(({ b }) => b.sleepState !== Body.SLEEPING);
  }
}

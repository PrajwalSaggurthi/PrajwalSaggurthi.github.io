import * as THREE from "three";
import { at, brass, cyl, enamel, lathe, matte, ring, wood, C } from "./kit";
import { MODELS, type Model } from "./models";
import { Viewer, damp, shadowFloor } from "./viewer";

/** A turntable with one model per role. Drag it, or pick a tab; it clicks into four positions. */
export class Platter extends Viewer {
  private disc = new THREE.Group();
  private items: { m: Model; hold: THREE.Group }[];
  private yaw = 0;
  private want = 0;
  private held = false;
  private mouse = new THREE.Vector2();
  private look = new THREE.Vector2();

  constructor(canvas: HTMLCanvasElement, ids: string[], private onPick: (i: number) => void) {
    super(canvas, 12, 26);
    this.scene.add(shadowFloor(60, 0.34), this.disc);
    this.disc.add(lathe([[0, 0.3], [5.4, 0.3], [5.6, 0.45], [5.6, 0.75], [5.4, 0.9], [0, 0.9]], wood()), at(ring(5.2, 0.05, brass()), 0, 0.91, 0, Math.PI / 2), at(cyl(1, 1.1, 0.3, enamel(C.red)), 0, 1.05, 0), at(ring(0.7, 0.06, brass()), 0, 1.22, 0, Math.PI / 2));
    for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; this.disc.add(at(cyl(0.07, 0.07, 0.32, brass(), 12), Math.sin(a) * 5.62, 0.6, Math.cos(a) * 5.62)); }
    this.scene.add(at(cyl(4.4, 4.6, 0.3, matte(C.ink)), 0, 0.15, 0));
    this.items = ids.map((id, i) => {
      const m = MODELS[id](), hold = new THREE.Group(), a = (i * Math.PI) / 2;
      hold.add(m.g);
      at(hold, Math.sin(a) * 3.1, 0.92, Math.cos(a) * 3.1, 0, a, 0);
      this.disc.add(hold);
      return { m, hold };
    });
    let x = 0;
    this.on("pointerdown", (e) => { this.held = true; this.wake(); x = e.clientX; canvas.setPointerCapture(e.pointerId); });
    this.on("pointermove", (e) => { if (this.held) { this.want += (e.clientX - x) * 0.009; x = e.clientX; this.wake(); } });
    const up = () => { if (!this.held) return; this.held = false; const k = Math.round(-this.want / (Math.PI / 2)); this.want = -k * (Math.PI / 2); this.onPick(((k % 4) + 4) % 4); this.wake(); };
    this.on("pointerup", up);
    this.on("pointercancel", up);
    if (!this.still) window.addEventListener("pointermove", (e) => { const r = canvas.getBoundingClientRect(); this.mouse.set(THREE.MathUtils.clamp((e.clientX - r.left - r.width / 2) / 500, -1, 1), THREE.MathUtils.clamp((r.top + r.height * 0.45 - e.clientY) / 400, -1, 1)); this.wake(); }, { passive: true, signal: this.off.signal });
    this.begin();
  }
  select(i: number) {
    const t = (-i * Math.PI) / 2, n = Math.round((this.want - t) / (Math.PI * 2));
    this.want = t + n * Math.PI * 2;
    this.wake();
  }
  fit(w: number, h: number) {
    const d = Math.max(23, 25.5 / (w / h));
    this.camera.position.set(0, d * 0.42, d);
    this.camera.lookAt(0, 1.7, 0);
  }
  frame(dt: number) {
    this.yaw = this.still ? this.want : damp(this.yaw, this.want, 7, dt);
    this.disc.rotation.y = this.yaw;
    this.look.x = damp(this.look.x, this.mouse.x, 6, dt);
    this.look.y = damp(this.look.y, this.mouse.y, 6, dt);
    this.items.forEach(({ m, hold }, i) => {
      const front = Math.max(0, Math.cos(this.yaw + (i * Math.PI) / 2));
      hold.scale.setScalar(0.66 + 0.5 * front);
      if (front > 0.5 && !this.still) m.tick?.(this.t);
      m.g.rotation.y = -0.25 * front;
      if (front > 0.7) m.look?.(this.look.x, this.look.y);
    });
    // The front model keeps playing, so this only rests under reduced motion.
    return !this.still || this.held;
  }
}

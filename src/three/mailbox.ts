import * as THREE from "three";
import { C, at, ball, box, brass, cyl, enamel, group, lathe, matte, mesh, slab, wood } from "./kit";
import { envelope } from "./models";
import { Viewer, damp, shadowFloor } from "./viewer";

/** The door opens when you reach for the email button; pressing it posts the letter and raises the flag. */
export class Mailbox extends Viewer {
  private door = new THREE.Group();
  private flag = new THREE.Group();
  private letter = envelope(1.7, 1.1);
  private box = new THREE.Group();
  private open = 0;
  private near = false;
  private post = -1;
  private sent = false;
  private yaw = 0;
  private want = 0;

  constructor(canvas: HTMLCanvasElement) {
    super(canvas, 7, 26);
    const half = (r: number) => { const s = new THREE.Shape(); s.moveTo(-r, -r).lineTo(r, -r).lineTo(r, 0).absarc(0, 0, r, 0, Math.PI, false).lineTo(-r, -r); return s; };
    const shell = half(1.15);
    shell.holes.push(half(1.05) as unknown as THREE.Path);
    const body = slab(shell, 3.2, enamel(C.red), 0.03), back = slab(half(1.1), 0.1, enamel(C.red), 0.03);
    this.door.add(at(group(slab(half(1.12), 0.1, enamel(C.red), 0.04), at(ball(0.12, brass()), 0, 0.6, 0.14), at(box(0.7, 0.1, 0.06, brass()), 0, -0.2, 0.09)), 0, 1.15, 0));
    at(this.door, 0, -1.15, 1.66);
    this.flag.add(at(box(0.09, 1.25, 0.14, enamel(C.butter), 0.03), 0, 0.55, 0), at(box(0.09, 0.45, 0.7, enamel(C.butter), 0.03), 0, 1, 0.3));
    at(this.flag, 1.24, 0, 0.5);
    this.box.add(body, at(back, 0, 0, -1.55), at(mesh(new THREE.PlaneGeometry(2, 3), matte("#5a1710")), 0, -1.03, 0, -Math.PI / 2), this.door, this.flag, at(cyl(0.12, 0.12, 0.14, brass()), 1.2, 0, 0.5, 0, 0, Math.PI / 2), this.letter);
    at(this.box, 0, 4.2, 0);
    const grass = group();
    for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 0.3 + (i % 9) * 0.19; grass.add(at(cyl(0, 0.05, 0.35 + (i % 4) * 0.12, matte(i % 2 ? C.leaf : "#6DA35A"), 5), Math.cos(a) * r, 0.62, Math.sin(a) * r, Math.sin(i) * 0.3, 0, Math.cos(i) * 0.3)); }
    this.scene.add(shadowFloor(40, 0.34), at(box(0.5, 2.6, 0.5, wood()), 0, 1.75, 0), at(box(1.7, 0.18, 2.4, wood()), 0, 2.96, 0), lathe([[0, 0], [2.1, 0], [2.2, 0.15], [2, 0.42], [0, 0.55]], enamel(C.leaf)), grass, this.box);
    let x = 0, held = false;
    this.on("pointerdown", (e) => { held = true; this.wake(); x = e.clientX; canvas.setPointerCapture(e.pointerId); });
    this.on("pointermove", (e) => { if (held) { this.want += (e.clientX - x) * 0.01; x = e.clientX; this.wake(); } });
    this.on("pointerup", () => { held = false; });
    this.on("pointercancel", () => { held = false; });
    this.begin();
  }
  reach(v: boolean) { this.near = v; if (v && this.post < 0) this.sent = false; this.wake(); }
  send() { this.post = 0; this.sent = false; this.wake(); }
  fit(w: number, h: number) {
    this.camera.position.set(-5.2, 6.4, Math.max(14.5, 13 / (w / h)));
    this.camera.lookAt(0, 3.2, 0);
  }
  frame(dt: number) {
    if (this.post >= 0) { this.post += dt / (this.still ? 0.01 : 1.1); if (this.post > 1.5) { this.post = -1; this.sent = true; this.near = false; } }
    const p = Math.min(1, Math.max(0, this.post)), busy = this.post >= 0;
    this.open = damp(this.open, this.near || (busy && p < 0.95) ? 1 : 0, 9, dt);
    this.door.rotation.x = this.open * 1.75;
    this.flag.rotation.x = damp(this.flag.rotation.x, this.sent ? 0 : 1.45, 8, dt);
    const e = p * p * (3 - 2 * p), bob = this.still ? 0 : Math.sin(this.t * 1.8) * 0.12;
    this.letter.visible = !this.sent && (busy ? p < 1 : true);
    at(this.letter, 0, (1 - e) * (0.95 + bob), 3.4 - e * 3.6, -Math.PI / 2 * e - 0.15 * (1 - e), 0, 0.12 * (1 - e));
    this.letter.scale.setScalar(1);
    this.yaw = damp(this.yaw, this.want, 8, dt);
    this.box.rotation.y = this.yaw;
    const settled = Math.abs(this.want - this.yaw) < 0.001 && Math.abs((this.near ? 1 : 0) - this.open) < 0.002 && Math.abs((this.sent ? 0 : 1.45) - this.flag.rotation.x) < 0.002;
    return busy || !settled || (!this.still && this.letter.visible);
  }
}

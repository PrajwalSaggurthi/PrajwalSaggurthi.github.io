import * as THREE from "three";
import { release } from "./kit";
import { MODELS, type Model } from "./models";
import { coarse, damp, shadowFloor, still, studio } from "./viewer";

/* Many cards, one WebGL context: each visible card is rendered in turn and copied to its own 2D canvas. */
type Item = { el: HTMLCanvasElement; ctx: CanvasRenderingContext2D; name: string; m?: Model; box?: THREE.Sphere; mid?: THREE.Vector3; seen: boolean; hover: boolean; yaw: number; want: number; spin: number; t: number; dirty: boolean; grow: number };
let gl: { r: THREE.WebGLRenderer; scene: THREE.Scene; cam: THREE.PerspectiveCamera } | undefined;
const items = new Set<Item>();
let raf = 0, last = 0;

function setup() {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  const scene = new THREE.Scene();
  studio(r, scene, 4, 1024);
  scene.add(shadowFloor(40, 0.24));
  return { r, scene, cam: new THREE.PerspectiveCamera(24, 1, 0.1, 100) };
}

function draw(i: Item) {
  const { r, scene, cam } = gl!;
  const w = i.el.clientWidth, h = i.el.clientHeight;
  if (!w || !h) return;
  const q = Math.min(devicePixelRatio || 1, coarse() ? 1.5 : 2), W = Math.round(w * q), H = Math.round(h * q);
  if (i.el.width !== W || i.el.height !== H) { i.el.width = W; i.el.height = H; }
  const size = r.getSize(new THREE.Vector2());
  if (size.x !== W || size.y !== H) r.setSize(W, H, false);
  if (!i.m) {
    i.m = MODELS[i.name]();
    const b = new THREE.Box3().setFromObject(i.m.g);
    i.box = b.getBoundingSphere(new THREE.Sphere());
    i.mid = b.getCenter(new THREE.Vector3());
  }
  const m = i.m;
  m.tick?.(i.t);
  m.g.rotation.y = (m.yaw ?? -0.3) + i.yaw;
  m.g.scale.setScalar(0.6 + 0.4 * i.grow);
  scene.add(m.g);
  cam.aspect = w / h;
  const fit = (i.box!.radius * 0.93) / Math.tan(THREE.MathUtils.degToRad(12)) * Math.max(1, 1 / cam.aspect);
  cam.position.set(0, i.mid!.y + fit * 0.34, fit * 0.94);
  cam.lookAt(0, i.mid!.y, 0);
  cam.updateProjectionMatrix();
  r.render(scene, cam);
  scene.remove(m.g);
  i.ctx.clearRect(0, 0, W, H);
  i.ctx.drawImage(r.domElement, 0, 0);
}

function loop(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  let busy = false;
  for (const i of items) {
    if (!i.seen) continue;
    const moving = Math.abs(i.want - i.yaw) > 0.002 || Math.abs(i.spin) > 0.01 || i.grow < 0.999;
    const playing = i.hover && !still();
    if (!moving && !playing && !i.dirty) continue;
    i.want += i.spin * dt;
    i.spin *= Math.exp(-dt * 3);
    i.yaw = still() ? i.want : damp(i.yaw, i.want, 14, dt);
    i.grow = still() ? 1 : Math.min(1, damp(i.grow, 1.02, 7, dt));
    if (playing) i.t += dt;
    i.dirty = false;
    draw(i);
    busy = true;
  }
  raf = busy ? requestAnimationFrame(loop) : 0;
}
const wake = () => {
  if (raf) return;
  last = performance.now();
  raf = requestAnimationFrame(loop);
};

function drop() {
  if (!gl || items.size) return;
  cancelAnimationFrame(raf);
  raf = 0;
  release(gl.scene);
  gl.r.dispose();
  gl.r.forceContextLoss();
  gl = undefined;
}

/** Mounts a model on a canvas. `host` is the element whose hover plays it. */
export function mount(el: HTMLCanvasElement, name: string, host: HTMLElement) {
  gl ??= setup();
  const off = new AbortController(), o = { signal: off.signal };
  const i: Item = { el, ctx: el.getContext("2d")!, name, seen: false, hover: false, yaw: still() ? 0 : -1.4, want: 0, spin: 0, t: 0, dirty: true, grow: still() ? 1 : 0 };
  items.add(i);
  const io = new IntersectionObserver(([e]) => { i.seen = e.isIntersecting; if (i.seen) { i.dirty = true; wake(); } }, { threshold: 0.05 });
  io.observe(el);
  const ro = new ResizeObserver(() => { i.dirty = true; wake(); });
  ro.observe(el);
  const hover = (v: boolean) => () => { i.hover = v; wake(); };
  host.addEventListener("pointerenter", hover(true), o);
  host.addEventListener("pointerleave", hover(false), o);
  host.addEventListener("focusin", hover(true), o);
  host.addEventListener("focusout", hover(false), o);
  let x = 0, drag = false;
  el.addEventListener("pointerdown", (e) => { drag = true; x = e.clientX; el.setPointerCapture(e.pointerId); }, o);
  el.addEventListener("pointermove", (e) => { if (!drag) return; const d = (e.clientX - x) * 0.012; x = e.clientX; i.want += d; i.spin = d * 30; wake(); }, o);
  for (const k of ["pointerup", "pointercancel"] as const) el.addEventListener(k, () => { drag = false; }, o);
  return () => {
    off.abort();
    io.disconnect();
    ro.disconnect();
    items.delete(i);
    if (i.m) release(i.m.g);
    // Give the shared context back once the theme has no cards left (a filter change remounts sooner than this).
    if (!items.size) window.setTimeout(drop, 1500);
  };
}

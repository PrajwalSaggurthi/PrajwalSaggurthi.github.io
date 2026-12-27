import * as THREE from "three";
import { release } from "./kit";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const coarse = () => matchMedia("(pointer: coarse)").matches;
export const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt));

export function studio(renderer: THREE.WebGLRenderer, scene: THREE.Scene, half: number, map = 2048) {
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const pm = new THREE.PMREMGenerator(renderer);
  const env = pm.fromScene(new RoomEnvironment(), 0.03);
  pm.dispose();
  scene.environment = env.texture;
  scene.environmentIntensity = 0.55;
  const key = new THREE.DirectionalLight("#FFEBCB", 2.5);
  key.position.set(-half * 0.75, half * 2.4, half * 1.05);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(map);
  Object.assign(key.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 0.1, far: half * 6 });
  key.shadow.normalBias = half * 0.004;
  key.shadow.radius = 4;
  scene.add(key, key.target);
  return { key, env };
}
export const shadowFloor = (size: number, opacity = 0.3) => {
  const f = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShadowMaterial({ color: "#06180f", opacity }));
  f.rotation.x = -Math.PI / 2;
  f.receiveShadow = true;
  return f;
};

/** Soft contact shadow that fades out before the canvas edge. */
export const softFloor = (r: number, opacity = 0.55) => {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const x = c.getContext("2d")!, g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, "rgba(4,22,15,1)");
  g.addColorStop(0.72, "rgba(4,22,15,.85)");
  g.addColorStop(1, "rgba(4,22,15,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity, depthWrite: false }));
  f.rotation.x = -Math.PI / 2;
  return f;
};

/** One canvas with its own scene. Draws only while it is on screen and something is moving. */
export abstract class Viewer {
  scene = new THREE.Scene();
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  key: THREE.DirectionalLight;
  still = still();
  protected off = new AbortController();
  private env: THREE.WebGLRenderTarget;
  private raf = 0;
  private last = 0;
  private visible = false;
  private slow = 0;
  private frames = 0;
  private io: IntersectionObserver;
  private ro: ResizeObserver;
  t = 0;

  constructor(public canvas: HTMLCanvasElement, half: number, fov = 28) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, coarse() ? 1.5 : 2));
    const s = studio(this.renderer, this.scene, half);
    this.key = s.key;
    this.env = s.env;
    this.camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 200);
    this.ro = new ResizeObserver(() => this.resize());
    this.io = new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting;
      if (this.visible) this.wake();
      else this.stop();
    }, { rootMargin: "80px" });
  }
  /** Call once the subclass has built its scene. */
  protected begin() {
    this.ro.observe(this.canvas);
    this.io.observe(this.canvas);
  }
  /** Start drawing again after something changed. */
  wake() {
    if (this.raf || !this.visible || this.off.signal.aborted) return;
    this.last = performance.now();
    const loop = (now: number) => {
      const raw = (now - this.last) / 1000, dt = Math.max(0, Math.min(0.05, raw));
      this.last = now;
      this.t += dt;
      const busy = this.frame(dt);
      this.renderer.render(this.scene, this.camera);
      this.raf = busy ? requestAnimationFrame(loop) : 0;
      if (busy) this.pace(raw);
    };
    this.raf = requestAnimationFrame(loop);
  }
  /** A device that stays under 30 fps gets a smaller drawing buffer. */
  private pace(raw: number) {
    if (raw > 0.25) return;
    this.slow += raw;
    if (++this.frames < 90) return;
    const ratio = this.renderer.getPixelRatio();
    if (this.slow / this.frames > 1 / 30 && ratio > 1) {
      this.renderer.setPixelRatio(Math.max(1, ratio * 0.7));
      this.resize();
    }
    this.slow = this.frames = 0;
  }
  private stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }
  resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.fit(w, h);
    this.camera.updateProjectionMatrix();
    this.renderer.render(this.scene, this.camera);
    this.wake();
  }
  protected ndc(e: PointerEvent) {
    const r = this.canvas.getBoundingClientRect();
    return new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
  }
  protected on<K extends keyof HTMLElementEventMap>(k: K, f: (e: HTMLElementEventMap[K]) => void) {
    this.canvas.addEventListener(k, f, { signal: this.off.signal });
  }
  abstract fit(w: number, h: number): void;
  /** Advance one step. Return true while something is still moving. */
  abstract frame(dt: number): boolean;
  dispose() {
    this.stop();
    this.off.abort();
    this.ro.disconnect();
    this.io.disconnect();
    release(this.scene);
    this.key.dispose();
    this.env.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}

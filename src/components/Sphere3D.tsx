import { useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { STACK } from "../content";
import { usePointerFine, useReducedMotion, useVisible } from "../hooks";

const RADIUS = 2.15;
const LABELS = Array.from(new Set(STACK.flatMap((g) => g.items)));

function fibonacciSphere(n: number, r: number) {
  const pts: THREE.Vector3[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    const theta = golden * i;
    pts.push(new THREE.Vector3(Math.cos(theta) * rad * r, y * r, Math.sin(theta) * rad * r));
  }
  return pts;
}

function Graph({ spin, labelEls }: { spin: boolean; labelEls: RefObject<(HTMLSpanElement | null)[]> }) {
  const group = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const camera = useThree((st) => st.camera);
  const size = useThree((st) => st.size);

  const points = useMemo(() => fibonacciSphere(LABELS.length, RADIUS), []);
  const lines = useMemo(() => {
    const pos: number[] = [];
    points.forEach((p, i) => {
      points
        .map((q, j) => ({ j, d: p.distanceTo(q) }))
        .filter((o) => o.j > i)
        .sort((a, b) => a.d - b.d)
        .slice(0, 2)
        .forEach(({ j }) => pos.push(p.x, p.y, p.z, points[j].x, points[j].y, points[j].z));
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    return g;
  }, [points]);

  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;
    if (spin) g.rotation.y += delta * 0.12;
    if (core.current) core.current.rotation.y -= delta * 0.05;
    g.updateMatrixWorld();
    points.forEach((p, i) => {
      const el = labelEls.current[i];
      if (!el) return;
      tmp.copy(p).applyMatrix4(g.matrixWorld);
      const camDist = camera.position.length();
      const depth = Math.min(1, Math.max(0, 1 - (tmp.distanceTo(camera.position) - (camDist - RADIUS)) / (2 * RADIUS))); // 0 back .. 1 front
      tmp.project(camera);
      const x = ((tmp.x + 1) / 2) * size.width;
      const y = ((1 - tmp.y) / 2) * size.height;
      el.style.opacity = String(0.1 + depth * 0.9);
      el.style.zIndex = String(Math.round(depth * 100));
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -150%) scale(${(0.7 + depth * 0.42).toFixed(3)})`;
    });
  });

  return (
    <group ref={group} rotation={[0.35, 0, 0.08]}>
      <mesh ref={core}>
        <icosahedronGeometry args={[1.15, 1]} />
        <meshBasicMaterial color="#7C5CFF" wireframe transparent opacity={0.35} />
      </mesh>
      <lineSegments geometry={lines}>
        <lineBasicMaterial color="#19D3C5" transparent opacity={0.28} />
      </lineSegments>
      {points.map((p, i) => (
        <group key={LABELS[i]} position={p}>
          <mesh>
            <sphereGeometry args={[0.045, 12, 12]} />
            <meshBasicMaterial color={i % 3 === 0 ? "#BBA9FF" : "#19D3C5"} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function Sphere3D() {
  const wrap = useRef<HTMLDivElement>(null);
  const visible = useVisible(wrap);
  const reduce = useReducedMotion();
  const fine = usePointerFine();
  const labelEls = useRef<(HTMLSpanElement | null)[]>([]);

  return (
    <div>
      <div
        ref={wrap}
        className="sphere"
        role="img"
        aria-label={`A rotating sphere of the tools I use, including ${LABELS.slice(0, 8).join(", ")} and more.`}
      >
        <Canvas camera={{ position: [0, 0, 6.2], fov: 50 }} dpr={[1, 2]} frameloop={!visible ? "never" : reduce ? "demand" : "always"} gl={{ antialias: true, alpha: true }}>
          <Graph spin={!reduce} labelEls={labelEls} />
          <OrbitControls enabled={fine} enableZoom={false} enablePan={false} rotateSpeed={0.6} />
        </Canvas>
        <div className="sphere-labels" aria-hidden="true">
          {LABELS.map((l, i) => (
            <span
              key={l}
              ref={(el) => {
                labelEls.current[i] = el;
              }}
              className="sphere-label"
            >
              {l}
            </span>
          ))}
        </div>
      </div>
      {fine && <p className="sphere-hint">Drag to turn</p>}
    </div>
  );
}

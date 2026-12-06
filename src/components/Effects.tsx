import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode, type PointerEvent as RPointerEvent, type ComponentProps } from "react";
import { motion, useMotionValue, useScroll, useSpring } from "motion/react";
import { usePointerFine, useReducedMotion } from "../hooks";
import { useTheme } from "../theme";

/* ---------- Toast ---------- */
const ToastContext = createContext<(msg: string) => void>(() => {});
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState("");
  const [on, setOn] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const show = useCallback((m: string) => {
    window.clearTimeout(timer.current);
    setMsg(m);
    setOn(true);
    timer.current = window.setTimeout(() => setOn(false), 3200);
  }, []);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className={`toast${on ? " is-on" : ""}`} role="status" aria-live="polite">
        {msg}
      </div>
    </ToastContext.Provider>
  );
}

/* ---------- Scroll progress ---------- */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });
  return (
    <div className="scroll-progress" aria-hidden="true">
      <motion.span style={{ scaleX }} />
    </div>
  );
}

/* ---------- Magnetic link (primary CTAs) ---------- */
export function Magnetic({ className, children, ...rest }: ComponentProps<"a">) {
  const fine = usePointerFine();
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 18 });
  const sy = useSpring(y, { stiffness: 260, damping: 18 });
  const active = fine && !reduce;

  const onMove = (e: RPointerEvent<HTMLAnchorElement>) => {
    if (!active) return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set(((e.clientX - r.left) / r.width - 0.5) * 12);
    y.set(((e.clientY - r.top) / r.height - 0.5) * 12);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };
  const { onAnimationStart: _a, onDrag: _d, onDragStart: _ds, onDragEnd: _de, ...safe } = rest;
  return (
    <motion.a className={className} style={{ x: sx, y: sy }} onPointerMove={onMove} onPointerLeave={reset} {...safe}>
      {children}
    </motion.a>
  );
}

/* ---------- Cursor ring (modern + 3d, fine pointers only) ---------- */
export function CursorRing() {
  const { theme } = useTheme();
  const fine = usePointerFine();
  const reduce = useReducedMotion();
  const enabled = fine && !reduce && (theme === "modern" || theme === "3d");
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 40 });
  const sy = useSpring(y, { stiffness: 500, damping: 40 });
  const [on, setOn] = useState(false);
  const [hover, setHover] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setOn(true);
      setHover(!!(e.target as Element | null)?.closest?.("a, button, summary, [role='tab'], [role='radio']"));
    };
    const leave = () => setOn(false);
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;
  return <motion.div className={`cursor-ring${on ? " is-on" : ""}${hover ? " is-hover" : ""}`} style={{ x: sx, y: sy }} aria-hidden="true" />;
}

/* ---------- Pointer-driven surfaces: spotlight + 3d tilt ---------- */
export function useSurfacePointer() {
  const { theme } = useTheme();
  const fine = usePointerFine();
  const reduce = useReducedMotion();
  const tilt = theme === "3d" && fine && !reduce;

  const onPointerMove = (e: RPointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${px * 100}%`);
    el.style.setProperty("--my", `${py * 100}%`);
    if (tilt) {
      el.style.setProperty("--rx", `${(0.5 - py) * 10}deg`);
      el.style.setProperty("--ry", `${(px - 0.5) * 10}deg`);
      el.style.setProperty("--gx", `${px * 100}%`);
      el.style.setProperty("--gy", `${py * 100}%`);
    }
  };
  const onPointerLeave = (e: RPointerEvent<HTMLElement>) => {
    const s = e.currentTarget.style;
    s.setProperty("--rx", "0deg");
    s.setProperty("--ry", "0deg");
  };
  return { onPointerMove, onPointerLeave };
}

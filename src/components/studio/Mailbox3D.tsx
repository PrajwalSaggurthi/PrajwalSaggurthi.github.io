import { useEffect, useRef } from "react";
import { useScene } from "./useScene";

/** Listens to the contact buttons beside it, so the buttons stay ordinary links. */
export function Mailbox3D() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { scene, state } = useScene(canvas, async (c) => new (await import("../../three/mailbox")).Mailbox(c));
  useEffect(() => {
    const el = canvas.current?.closest(".contact")?.querySelector(".contact-actions");
    if (!el) return;
    const off = new AbortController(), o = { signal: off.signal };
    // On each control, not the row: the row is as wide as the column, so leaving a button may not leave the row.
    for (const c of el.querySelectorAll("a, button")) {
      for (const k of ["pointerenter", "focus"]) c.addEventListener(k, () => scene.current?.reach(true), o);
      for (const k of ["pointerleave", "blur"]) c.addEventListener(k, () => scene.current?.reach(false), o);
    }
    el.addEventListener("click", (e) => (e.target as Element).closest("a, button") && scene.current?.send(), o);
    return () => off.abort();
  }, [scene]);
  if (state === "failed") return null;
  return <canvas ref={canvas} className={`st-canvas st-mailbox${state === "ready" ? " is-ready" : ""}`} aria-hidden="true" />;
}

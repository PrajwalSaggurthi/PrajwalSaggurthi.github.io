import { useEffect, useRef, useState, type RefObject } from "react";
import type { Viewer } from "../../three/viewer";
import { hasWebGL } from "../../three/support";

/** Loads a three.js scene when its canvas is close to the screen. `failed` means WebGL is not available. */
export function useScene<T extends Viewer>(canvas: RefObject<HTMLCanvasElement | null>, make: (c: HTMLCanvasElement) => Promise<T>) {
  const scene = useRef<T | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">(() => (hasWebGL() ? "loading" : "failed"));
  const factory = useRef(make);
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let gone = false;
    const io = new IntersectionObserver(
      async ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        try {
          // Signs and labels are drawn to textures, so the font has to be there first.
          await Promise.race([document.fonts.load("700 20px Gabarito"), new Promise((r) => setTimeout(r, 1500))]);
          if (gone) return;
          const s = await factory.current(el);
          if (gone) return s.dispose();
          scene.current = s;
          setState("ready");
        } catch (err) {
          console.warn("3D scene unavailable", err);
          if (!gone) setState("failed");
        }
      },
      { rootMargin: "600px" },
    );
    io.observe(el);
    return () => {
      gone = true;
      io.disconnect();
      scene.current?.dispose();
      scene.current = null;
    };
  }, [canvas]);
  return { scene, state };
}

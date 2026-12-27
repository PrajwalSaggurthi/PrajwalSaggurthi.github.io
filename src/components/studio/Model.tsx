import { useEffect, useRef, useState } from "react";
import { hasWebGL } from "../../three/support";

/** A small 3D model on a card. Hovering or focusing the card plays it; dragging spins it. */
export function Model({ name, host }: { name: string; host: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [flat, setFlat] = useState(() => !hasWebGL());
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let off: (() => void) | undefined, gone = false;
    const io = new IntersectionObserver(
      async ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        try {
          await document.fonts.load("800 20px Gabarito").catch(() => undefined);
          const { mount } = await import("../../three/dioramas");
          if (!gone) off = mount(el, name, el.closest<HTMLElement>(host) ?? el);
        } catch (err) {
          console.warn("3D model unavailable", err);
          if (!gone) setFlat(true);
        }
      },
      { rootMargin: "500px" },
    );
    io.observe(el);
    return () => {
      gone = true;
      io.disconnect();
      off?.();
    };
  }, [name, host, flat]);
  if (flat)
    return (
      <span className="model model-flat" data-v={(name.length + name.charCodeAt(0)) % 3} aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
    );
  return <canvas ref={ref} className="model" aria-hidden="true" />;
}

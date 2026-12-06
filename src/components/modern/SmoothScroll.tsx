import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useReducedMotion } from "../../hooks";
import { useTheme } from "../../theme";

/** Inertial wheel scrolling for the Modern theme only. Touch keeps native scrolling. */
export function SmoothScroll() {
  const { theme } = useTheme();
  const reduce = useReducedMotion();

  useEffect(() => {
    if (theme !== "modern" || reduce) return;
    const lenis = new Lenis({ autoRaf: true, lerp: 0.09, anchors: true });
    return () => lenis.destroy();
  }, [theme, reduce]);

  return null;
}

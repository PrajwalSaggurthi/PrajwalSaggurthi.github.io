import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { ROTATOR, STAGES } from "../content";
import { useReducedMotion } from "../hooks";
import { useTheme } from "../theme";
import { Magnetic } from "./Effects";
import { Icon } from "./Icons";

const Sphere3D = lazy(() => import("./Sphere3D"));
const GLYPHS = "abcdefghijklmnopqrstuvwxyz";

function Rotator() {
  const reduce = useReducedMotion();
  const [text, setText] = useState(ROTATOR[0]);
  const paused = useRef(false);

  useEffect(() => {
    if (reduce) {
      setText(ROTATOR[0]);
      return;
    }
    let i = 0;
    let raf = 0;
    const scramble = (target: string) => {
      const start = performance.now();
      const dur = 650;
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / dur);
        const fixed = Math.floor(p * target.length);
        let out = target.slice(0, fixed);
        for (let k = fixed; k < target.length; k++) out += target[k] === " " ? " " : GLYPHS[(Math.random() * GLYPHS.length) | 0];
        setText(out);
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    const id = window.setInterval(() => {
      if (paused.current || document.hidden) return;
      i = (i + 1) % ROTATOR.length;
      scramble(ROTATOR[i]);
    }, 3200);
    return () => {
      window.clearInterval(id);
      cancelAnimationFrame(raf);
    };
  }, [reduce]);

  return (
    <p className="hero-rotator" onPointerEnter={() => (paused.current = true)} onPointerLeave={() => (paused.current = false)}>
      <span>Right now I'm </span>
      <span className="rotator-text" aria-hidden="true">
        {text}
      </span>
      <span className="visually-hidden">
        {ROTATOR.slice(0, -1).join(", ")}, and {ROTATOR[ROTATOR.length - 1]}.
      </span>
    </p>
  );
}

function Pipeline() {
  return (
    <div className="pipeline">
      <p className="pipeline-caption" id="pipeline-caption">
        Every project, end to end
      </p>
      <ol className="pipeline-stages" aria-labelledby="pipeline-caption">
        <span className="pipeline-rail" aria-hidden="true">
          <span className="pipeline-pulse" />
        </span>
        {STAGES.map((s) => (
          <li key={s.name} className="stage">
            <span className="stage-icon">
              <Icon name={s.icon} size={20} />
            </span>
            <span className="stage-text">
              <span className="stage-name">{s.name}</span>
              <span className="stage-tools">{s.tip}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

const rise = {
  hidden: { opacity: 0, y: 18 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { delay: 0.08 * i, duration: 0.6, ease: [0.2, 0.7, 0.2, 1] as const } }),
};

export function Hero() {
  const { theme } = useTheme();
  const reduce = useReducedMotion();
  const anim = reduce ? {} : { initial: "hidden", animate: "show", variants: rise };

  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="container hero-grid">
        <div className="hero-copy">
          <motion.p className="hero-kicker" custom={0} {...anim}>
            Hyderabad, India. Open to remote work.
          </motion.p>
          <motion.h1 id="hero-title" className="hero-title" custom={1} {...anim}>
            I build the whole pipeline, from raw data to the screen people use.
          </motion.h1>
          <motion.div custom={2} {...anim}>
            <Rotator />
          </motion.div>
          <motion.p className="hero-lede" custom={3} {...anim}>
            Data engineer and Python / AI developer, building since 2024. By day I keep production data pipelines and ML scoring jobs running. For clients I build AI agents,
            automations and full-stack apps, and I hand over code that is tested, documented and yours.
          </motion.p>
          <motion.div className="hero-actions" custom={4} {...anim}>
            <Magnetic className="btn btn-primary" href="#contact">
              Start a project
            </Magnetic>
            <a className="btn btn-ghost" href="#work">
              See the work
            </a>
          </motion.div>
        </div>

        <motion.div className="hero-visual" custom={3} {...anim}>
          {theme === "3d" ? (
            <Suspense fallback={<div className="sphere-fallback" aria-hidden="true" />}>
              <Sphere3D />
            </Suspense>
          ) : (
            <Pipeline />
          )}
        </motion.div>
      </div>
    </section>
  );
}

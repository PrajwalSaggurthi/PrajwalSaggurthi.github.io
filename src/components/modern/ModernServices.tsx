import { useRef, useState, type KeyboardEvent } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { EMAIL, SERVICES, STEPS } from "../../content";
import { useReducedMotion } from "../../hooks";

/** The six services set as one large run of text; picking a name opens its description below. */
export function ModernServices() {
  const [sel, setSel] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const reduce = useReducedMotion();
  const s = SERVICES[sel];

  const onKey = (e: KeyboardEvent) => {
    const n = SERVICES.length;
    const next =
      e.key === "ArrowRight" || e.key === "ArrowDown" ? (sel + 1) % n
      : e.key === "ArrowLeft" || e.key === "ArrowUp" ? (sel - 1 + n) % n
      : e.key === "Home" ? 0
      : e.key === "End" ? n - 1
      : -1;
    if (next < 0) return;
    e.preventDefault();
    setSel(next);
    tabs.current[next]?.focus();
  };

  return (
    <section className="mo-sec mo-services" id="services" aria-labelledby="services-title">
      <div className="container">
        <div className="mo-head">
          <h2 id="services-title">What I can build for you</h2>
          <p>Fixed quotes, usually within a day of a clear brief.</p>
        </div>
        <div className="mo-menu" role="tablist" aria-label="Services" onKeyDown={onKey}>
          {SERVICES.map((x, i) => (
            <button
              key={x.title}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`mo-svc-${i}`}
              aria-selected={i === sel}
              aria-controls="mo-svc-panel"
              tabIndex={i === sel ? 0 : -1}
              onClick={() => setSel(i)}
            >
              {x.title}
            </button>
          ))}
        </div>
        <div className="mo-answer" role="tabpanel" id="mo-svc-panel" aria-labelledby={`mo-svc-${sel}`} tabIndex={0}>
          <motion.div key={sel} initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}>
            <h3 className="visually-hidden">{s.title}</h3>
            <p>{s.body}</p>
            <a className="mo-textlink" href={`mailto:${EMAIL}?subject=${encodeURIComponent(s.title)}`}>
              Email me about this
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/** Four steps as a staircase: each rule fills in order as you scroll. */
export function ModernProcess() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.6"] });
  const reduce = useReducedMotion();
  return (
    <section className="mo-sec mo-process" aria-labelledby="process-title">
      <div className="container">
        <div className="mo-head">
          <h2 id="process-title">How a project runs</h2>
        </div>
        <ol ref={ref} className="mo-stairs">
          {STEPS.map((s, i) => (
            <Stair key={s.title} i={i} progress={scrollYProgress} still={reduce} {...s} />
          ))}
        </ol>
      </div>
    </section>
  );
}

function Stair({ i, title, body, progress, still }: { i: number; title: string; body: string; progress: MotionValue<number>; still: boolean }) {
  const n = STEPS.length;
  const fill = useTransform(progress, [i / n, (i + 1) / n], [0, 1]);
  const y = useTransform(progress, [i / n, (i + 1) / n], [22, 0]);
  return (
    <li style={{ ["--i" as string]: i }}>
      <span className="mo-rail" aria-hidden="true">
        <motion.span style={{ scaleX: still ? 1 : fill }} />
      </span>
      <motion.div style={{ y: still ? 0 : y }}>
        <h3>{title}</h3>
        <p>{body}</p>
      </motion.div>
    </li>
  );
}

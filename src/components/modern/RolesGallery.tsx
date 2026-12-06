import { useLayoutEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { ROLES } from "../../content";
import { useMedia } from "../../hooks";
import { Roles } from "../Roles";

const SPAN: [number, number] = [0.06, 0.94];

/** The four roles as a pinned, sideways gallery driven by vertical scroll. Phones get the tabbed version. */
export function RolesGallery() {
  const wide = useMedia("(min-width: 760px)");
  return wide ? <Gallery /> : <Roles />;
}

function Gallery() {
  const track = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const dist = useRef(0);
  const [active, setActive] = useState(0);

  useLayoutEffect(() => {
    const el = row.current;
    if (!el) return;
    const measure = () => {
      dist.current = Math.max(0, el.scrollWidth - document.documentElement.clientWidth);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const { scrollYProgress: p } = useScroll({ target: track, offset: ["start start", "end end"] });
  const t = useTransform(p, SPAN, [0, 1]);
  const x = useTransform(t, (v) => -v * dist.current);
  useMotionValueEvent(t, "change", (v) => setActive(Math.round(v * (ROLES.length - 1))));

  return (
    <section className="mh-roles" id="about" aria-labelledby="roles-title">
      <div ref={track} className="mh-roles-track">
        <div className="mh-roles-stage">
          <div className="container mh-roles-head">
            <div>
              <h2 id="roles-title">One developer, four ways to hire him</h2>
              <p>Keep scrolling to move through the roles. The person stays the same.</p>
            </div>
            <ol className="mh-roles-progress" aria-label="Roles">
              {ROLES.map((r, i) => (
                <li key={r.id} className={i === active ? "is-active" : i < active ? "is-done" : ""} aria-current={i === active ? "step" : undefined}>
                  <span className="mh-roles-bar" />
                  {r.tab}
                </li>
              ))}
            </ol>
          </div>

          <motion.div ref={row} className="mh-roles-row" style={{ x }}>
            {ROLES.map((r, i) => (
              <article key={r.id} className={`mh-role${i === active ? " is-active" : ""}`} aria-labelledby={`mh-role-${r.id}`}>
                <div className="mh-role-intro">
                  <p className="mh-role-index">{String(i + 1).padStart(2, "0")}</p>
                  <h3 id={`mh-role-${r.id}`}>{r.tab}</h3>
                  <p className="role-lead">{r.lead}</p>
                </div>
                <div className="mh-role-detail">
                  <p className="role-body">{r.body}</p>
                  <ul className="chips" aria-label={`${r.tab} tools and habits`}>
                    {r.chips.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                  <p className="role-proof">{r.proof}</p>
                </div>
              </article>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

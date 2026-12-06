import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { ROLES } from "../../content";
import { useMedia } from "../../hooks";
import { Roles } from "../Roles";

/** The four roles as cards that stack as you scroll. Phones get the tabbed version. */
export function RolesGallery() {
  const wide = useMedia("(min-width: 760px)");
  return wide ? <Stack /> : <Roles />;
}

function Stack() {
  const stack = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: stack,
    offset: ["start start", "end end"],
  });
  const n = ROLES.length;

  return (
    <section className="mr" id="about" aria-labelledby="roles-title">
      <div className="container">
        <div className="mr-head">
          <h2 id="roles-title">One developer, four ways to hire him</h2>
          <p>
            Pick the role you need. The person, and the care, stay the same.
          </p>
        </div>
        <div ref={stack} className="mr-stack">
          {ROLES.map((r, i) => (
            <Card
              key={r.id}
              index={i}
              total={n}
              progress={scrollYProgress}
              role={r}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function Card({
  index,
  total,
  progress,
  role: r,
}: {
  index: number;
  total: number;
  progress: MotionValue<number>;
  role: (typeof ROLES)[number];
}) {
  // Once the next card starts covering this one, it settles back a little.
  const start = Math.min(index / (total - 1), 0.999);
  const last = index === total - 1;
  const scale = useTransform(
    progress,
    [start, 1],
    [1, last ? 1 : 1 - (total - 1 - index) * 0.035],
  );
  const shade = useTransform(progress, [start, 1], [0, last ? 0 : 0.22]);
  return (
    <div
      className="mr-item"
      style={{ top: `calc(var(--header-h) + 28px + ${index * 18}px)` }}
    >
      <motion.article
        className="mh-role"
        style={{ scale }}
        aria-labelledby={`mh-role-${r.id}`}
      >
        <div className="mh-role-intro">
          <p className="mh-role-index">{String(index + 1).padStart(2, "0")}</p>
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
        <motion.span
          className="mr-shade"
          style={{ opacity: shade }}
          aria-hidden="true"
        />
      </motion.article>
    </div>
  );
}

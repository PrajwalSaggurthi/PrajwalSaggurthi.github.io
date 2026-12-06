import { useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "motion/react";
import { STAGES } from "../../content";
import { useMedia } from "../../hooks";
import { Magnetic } from "../Effects";
import { Icon } from "../Icons";
import { Pipeline, Rotator } from "../Hero";

/**
 * A short pin (about 1.3 screens): the hero copy steps back while the pipeline
 * card opens into a dark scene that fills the screen. The dark section that
 * follows continues it seamlessly and scrolls normally.
 */
export function ModernHero() {
  const track = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({
    target: track,
    offset: ["start start", "end end"],
  });
  const wide = useMedia("(min-width: 900px)");
  // Card rectangle as insets from each edge, in % of the stage.
  const r = wide ? { t: 17, r: 6, b: 13, l: 55 } : { t: 61, r: 4, b: 4, l: 4 };

  const copyOpacity = useTransform(p, [0, 0.4], [1, 0]);
  const copyY = useTransform(p, [0, 0.6], [0, -90]);
  const copyScale = useTransform(p, [0, 0.6], [1, 0.94]);

  const grow = useTransform(p, [0.16, 0.8], [0, 1], {
    ease: (t) => 1 - Math.pow(1 - t, 3),
  });
  const clip = useTransform(grow, (g) => {
    const k = 1 - g;
    return `inset(${r.t * k}% ${r.r * k}% ${r.b * k}% ${r.l * k}% round ${22 * k}px)`;
  });
  const darkOpacity = useTransform(p, [0.04, 0.16], [0, 1]);
  const cardOpacity = useTransform(p, [0.1, 0.18], [1, 0]);
  const cardScale = useTransform(p, [0, 0.4], [1, 1.06]);
  // A dark twin of the card rides the opening layer to the centre, so the content never vanishes.
  const twinOpacity = useTransform(p, [0.05, 0.15, 0.44, 0.6], [0, 1, 1, 0]);
  const twinScale = useTransform(p, [0, 0.16, 0.6], [1, 1.024, 1.3]);
  const twinX = useTransform(
    p,
    [0.16, 0.6],
    ["0vw", wide ? `${50 - (r.l + (100 - r.r - r.l) / 2)}vw` : "0vw"],
  );
  const twinY = useTransform(
    p,
    [0.16, 0.6],
    ["0svh", wide ? "0svh" : `${50 - (r.t + (100 - r.b - r.t) / 2)}svh`],
  );
  const titleOpacity = useTransform(p, [0.55, 0.9], [0, 1]);
  const titleY = useTransform(p, [0.55, 1], [60, 0]);

  const [copyHidden, setCopyHidden] = useState(false);
  useMotionValueEvent(p, "change", (v) => setCopyHidden(v > 0.3));

  return (
    <section className="mh" id="top" aria-labelledby="hero-title">
      <div ref={track} className="mh-track">
        <div className="mh-stage">
          <motion.div
            className="container mh-copy"
            style={{ opacity: copyOpacity, y: copyY, scale: copyScale }}
            inert={copyHidden}
          >
            <p className="hero-kicker">
              Hyderabad, India. Open to remote work.
            </p>
            <h1 id="hero-title" className="hero-title">
              I build the whole pipeline, from raw data to the screen people
              use.
            </h1>
            <Rotator />
            <div className="hero-actions">
              <Magnetic className="btn btn-primary" href="#contact">
                Start a project
              </Magnetic>
              <a className="btn btn-ghost" href="#work">
                See the work
              </a>
            </div>
          </motion.div>

          <motion.div
            className="mh-card"
            style={{
              top: `${r.t}%`,
              right: `${r.r}%`,
              bottom: `${r.b}%`,
              left: `${r.l}%`,
              opacity: cardOpacity,
              scale: cardScale,
            }}
            aria-hidden="true"
          >
            <Pipeline />
          </motion.div>

          <motion.div
            className="mh-dark"
            style={{ clipPath: clip, opacity: darkOpacity }}
            aria-hidden="true"
          >
            <div className="mh-grid" />
            <motion.div
              className="mh-card mh-twin"
              style={{
                top: `${r.t}%`,
                right: `${r.r}%`,
                bottom: `${r.b}%`,
                left: `${r.l}%`,
                opacity: twinOpacity,
                scale: twinScale,
                x: twinX,
                y: twinY,
              }}
            >
              <Pipeline captionId="pipeline-caption-dark" />
            </motion.div>
            <motion.p
              className="mh-dark-title"
              style={{ opacity: titleOpacity, y: titleY }}
            >
              Step inside the pipeline.
            </motion.p>
          </motion.div>

          <motion.p
            className="mh-hint"
            style={{ opacity: copyOpacity }}
            aria-hidden="true"
          >
            <span>Scroll to step inside</span>
            <span className="mh-hint-line" />
          </motion.p>
        </div>
      </div>
    </section>
  );
}

/** The six stages scroll by normally; the rail stays in view and tracks them continuously. */
export function PipelineStory() {
  const list = useRef<HTMLOListElement>(null);
  const wide = useMedia("(min-width: 900px)");
  const { scrollYProgress: run } = useScroll({
    target: list,
    offset: ["start center", "end center"],
  });
  const [active, setActive] = useState(0);
  useMotionValueEvent(run, "change", (v) =>
    setActive(
      Math.max(0, Math.min(STAGES.length - 1, Math.floor(v * STAGES.length))),
    ),
  );
  const packetTop = useTransform(run, (v) => `calc(${v} * (100% - 56px))`);
  const packetLeft = useTransform(
    run,
    (v) => `calc(22px + ${v} * (100% - 44px))`,
  );

  return (
    <section className="mp" aria-labelledby="mp-title">
      <div className="mh-grid" aria-hidden="true" />
      <div className="container mp-head">
        <h2 id="mp-title">Six stages, one developer.</h2>
        <p>
          Most projects need three people for this. You get one who has done
          every part in production.
        </p>
      </div>
      <div className="container mp-grid">
        <div className="mp-rail-col" aria-hidden="true">
          <div className="mh-rail">
            <span className="mh-rail-line" />
            <motion.span
              className="mh-rail-fill"
              style={wide ? { scaleY: run } : { scaleX: run }}
            />
            <motion.span
              className="mh-packet"
              style={wide ? { top: packetTop } : { left: packetLeft }}
            />
            <ol className="mh-nodes">
              {STAGES.map((s, i) => (
                <li
                  key={s.name}
                  className={`mh-node${i < active ? " is-done" : ""}${i === active ? " is-active" : ""}`}
                >
                  <span className="mh-node-icon">
                    <Icon name={s.icon} size={wide ? 22 : 18} />
                  </span>
                  <span className="mh-node-label">{s.name}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <ol ref={list} className="mp-stages">
          {STAGES.map((s, i) => (
            <StageBlock key={s.name} index={i} stage={s} />
          ))}
        </ol>
      </div>
    </section>
  );
}

function StageBlock({
  index,
  stage,
}: {
  index: number;
  stage: (typeof STAGES)[number];
}) {
  const ref = useRef<HTMLLIElement>(null);
  const { scrollYProgress: q } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const opacity = useTransform(q, [0.12, 0.4, 0.6, 0.88], [0.12, 1, 1, 0.12]);
  const y = useTransform(q, [0, 0.45, 1], [90, 0, -60]);
  const nameX = useTransform(q, [0, 0.45], [-36, 0]);
  return (
    <li ref={ref} className="mp-stage">
      <motion.div className="mp-stage-inner" style={{ opacity, y }}>
        <p className="mh-step">
          {String(index + 1).padStart(2, "0")} /{" "}
          {String(STAGES.length).padStart(2, "0")}
        </p>
        <motion.h3 className="mh-stage-name" style={{ x: nameX }}>
          {stage.name}
        </motion.h3>
        <p className="mh-detail">{stage.detail}</p>
        <p className="mh-proof">{stage.proof}</p>
        <p className="mh-tools">{stage.tip}</p>
      </motion.div>
    </li>
  );
}

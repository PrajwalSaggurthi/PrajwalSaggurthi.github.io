import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { STAGES } from "../../content";
import { useMedia } from "../../hooks";
import { Magnetic } from "../Effects";
import { Icon } from "../Icons";
import { Pipeline, Rotator } from "../Hero";

/* Scroll budget of the pinned scene, as fractions of its track. */
const ZOOM: [number, number] = [0.02, 0.16]; // the pipeline card grows to fill the screen
const RUN: [number, number] = [0.2, 0.9]; // a packet travels through the six stages
const OUT: [number, number] = [0.93, 1]; // the dark stage hands back to the light page

const INK = "rgba(16, 23, 42, 1)";
const WHITE = "rgba(255, 255, 255, 1)";
const PAGE = "rgba(238, 241, 245, 1)";

export function ModernHero() {
  const track = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: track, offset: ["start start", "end end"] });
  const wide = useMedia("(min-width: 900px)");
  const start = wide ? { l: 55, t: 17, w: 39, h: 70 } : { l: 4, t: 61, w: 92, h: 35 };

  // Hero copy steps back as the card comes forward.
  const copyOpacity = useTransform(p, [0, 0.09], [1, 0]);
  const copyY = useTransform(p, [0, 0.12], [0, -70]);
  const copyScale = useTransform(p, [0, 0.12], [1, 0.95]);

  // The card: from its place in the hero to the whole viewport.
  const left = useTransform(p, ZOOM, [`${start.l}%`, "0%"]);
  const top = useTransform(p, ZOOM, [`${start.t}%`, "0%"]);
  const width = useTransform(p, ZOOM, [`${start.w}%`, "100%"]);
  const height = useTransform(p, ZOOM, [`${start.h}%`, "100%"]);
  const radius = useTransform(p, ZOOM, [22, 0]);
  const cardBg = useTransform(p, [0.1, 0.13, OUT[0], OUT[1]], [WHITE, INK, INK, PAGE]);
  const compactOpacity = useTransform(p, [0.04, 0.1], [1, 0]);
  const compactScale = useTransform(p, ZOOM, [1, 1.18]);
  const insideOpacity = useTransform(p, [0.12, 0.17, OUT[0], OUT[1] - 0.02], [0, 1, 1, 0]);
  const gridY = useTransform(p, [0, 1], [0, -220]);

  // Progress through the stages.
  const run = useTransform(p, RUN, [0, 1]);
  const packetTop = useTransform(run, (v) => `calc(${v} * (100% - 56px))`);
  const packetLeft = useTransform(run, (v) => `calc(22px + ${v} * (100% - 44px))`);
  const [active, setActive] = useState(0);
  const [copyHidden, setCopyHidden] = useState(false);
  useMotionValueEvent(run, "change", (v) => setActive(Math.min(STAGES.length - 1, Math.floor(v * STAGES.length))));
  useMotionValueEvent(p, "change", (v) => setCopyHidden(v > 0.08));

  const stage = STAGES[active];
  const side = active % 2 === 0 ? "is-left" : "is-right";
  const dir = active % 2 === 0 ? -1 : 1;

  return (
    <section className="mh" id="top" aria-labelledby="hero-title">
      <div ref={track} className="mh-track">
        <div className="mh-stage">
          <motion.div className="container mh-copy" style={{ opacity: copyOpacity, y: copyY, scale: copyScale }} inert={copyHidden}>
            <p className="hero-kicker">Hyderabad, India. Open to remote work.</p>
            <h1 id="hero-title" className="hero-title">
              I build the whole pipeline, from raw data to the screen people use.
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

          <motion.p className="mh-hint" style={{ opacity: copyOpacity }} aria-hidden="true">
            <span>Scroll to step inside the pipeline</span>
            <span className="mh-hint-line" />
          </motion.p>

          <motion.div className="mh-card" style={{ left, top, width, height, borderRadius: radius, backgroundColor: cardBg }}>
            <motion.div className="mh-compact" style={{ opacity: compactOpacity, scale: compactScale }} aria-hidden={copyHidden}>
              <Pipeline />
            </motion.div>

            <motion.div className="mh-inside" style={{ opacity: insideOpacity }} aria-hidden={!copyHidden}>
              <motion.div className="mh-grid" style={{ y: gridY }} aria-hidden="true" />

              <div className="mh-layout">
                <div className="mh-rail-wrap" aria-hidden="true">
                  <div className="mh-rail">
                    <span className="mh-rail-line" />
                    <motion.span className="mh-rail-fill" style={wide ? { scaleY: run } : { scaleX: run }} />
                    <motion.span className="mh-packet" style={wide ? { top: packetTop } : { left: packetLeft }} />
                    <ol className="mh-nodes">
                      {STAGES.map((s, i) => (
                        <li key={s.name} className={`mh-node${i < active ? " is-done" : ""}${i === active ? " is-active" : ""}`}>
                          <span className="mh-node-icon">
                            <Icon name={s.icon} size={wide ? 22 : 18} />
                          </span>
                          <span className="mh-node-label">{s.name}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={stage.name}
                    className={`mh-caption ${side}`}
                    aria-hidden="true"
                    initial={{ opacity: 0, x: wide ? dir * 48 : 0, y: wide ? 0 : 16 }}
                    animate={{ opacity: 1, x: 0, y: 0 }}
                    exit={{ opacity: 0, x: wide ? dir * -24 : 0, y: wide ? 0 : -10 }}
                    transition={{ duration: 0.38, ease: [0.2, 0.7, 0.2, 1] }}
                  >
                    <p className="mh-step">
                      {String(active + 1).padStart(2, "0")} / {String(STAGES.length).padStart(2, "0")}
                    </p>
                    <p className="mh-stage-name">{stage.name}</p>
                    <p className="mh-detail">{stage.detail}</p>
                    <p className="mh-proof">{stage.proof}</p>
                    <p className="mh-tools">{stage.tip}</p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      <div className="visually-hidden">
        <h2>How I take a project end to end</h2>
        <ol>
          {STAGES.map((s) => (
            <li key={s.name}>
              {s.name}: {s.detail} {s.proof} Tools: {s.tip}.
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

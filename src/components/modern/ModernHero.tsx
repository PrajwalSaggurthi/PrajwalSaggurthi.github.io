import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { Magnetic } from "../Effects";
import { Pipeline, Rotator } from "../Hero";

/**
 * Modern entry: copy on the left, the pipeline box on the right.
 * No pin: as the page scrolls past, the two layers drift apart slightly and the copy dims.
 */
export function ModernHero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const copyY = useTransform(p, [0, 1], [0, -70]);
  const copyOpacity = useTransform(p, [0, 0.7], [1, 0.25]);
  const cardY = useTransform(p, [0, 1], [0, -150]);

  return (
    <section ref={ref} className="mh" id="top" aria-labelledby="hero-title">
      <div className="container mh-stage">
        <motion.div className="mh-copy" style={{ y: copyY, opacity: copyOpacity }}>
          <p className="hero-kicker">Open to remote projects.</p>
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

        <motion.div className="mh-card" style={{ y: cardY }}>
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
          >
            <Pipeline />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

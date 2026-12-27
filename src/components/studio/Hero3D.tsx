import { useRef, useState } from "react";
import { BIO, STAGES } from "../../content";
import { Pipeline } from "../Hero";
import { useScene } from "./useScene";

export function Hero3D() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [stage, setStage] = useState(-1);
  const [count, setCount] = useState(0);
  const { scene, state } = useScene(canvas, async (c) => new (await import("../../three/machine")).Machine(c, setStage, setCount));
  const s = STAGES[stage];

  return (
    <section className="hero st-hero" id="top" aria-labelledby="hero-title">
      <div className="container st-hero-grid">
        <div className="hero-copy">
          <h1 id="hero-title" className="hero-title">
            I build the whole pipeline, from raw data to the screen people use.
          </h1>
          <p className="hero-lede">{BIO}</p>
          <div className="hero-actions">
            <a className="btn btn-primary" href="#contact">
              Start a project
            </a>
            <a className="btn btn-ghost" href="#work">
              See the work
            </a>
          </div>
        </div>

        {state === "failed" ? (
          <Pipeline />
        ) : (
          <div className="st-machine">
            <canvas ref={canvas} className={`st-canvas${state === "ready" ? " is-ready" : ""}`} role="img" aria-label="A marble machine that shows how I work. A rough marble runs down a brass rail through six stations and comes out as a chart on a small screen." />
            <div className="st-panel">
              <button type="button" className="btn btn-primary" onClick={() => scene.current?.run()} disabled={state !== "ready"}>
                Drop a marble
              </button>
              <p className="st-caption">
                {s ? (
                  <>
                    <strong>{s.name}</strong> {s.tip}
                  </>
                ) : (
                  "Pull the red lever, or drag to turn the machine."
                )}
              </p>
              <ol className="st-stages" aria-label="Stations">
                {STAGES.map((q, i) => (
                  <li key={q.name}>
                    <button type="button" aria-pressed={i === stage} onClick={() => scene.current?.show(i)}>
                      {q.name}
                    </button>
                  </li>
                ))}
              </ol>
              <p className="visually-hidden" role="status">
                {count > 0 ? `${count} delivered` : ""}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

import { useRef } from "react";
import { STACK } from "../../content";
import { usePointerFine } from "../../hooks";
import { useScene } from "./useScene";

export function Stack3D() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { scene, state } = useScene(canvas, async (c) => new (await import("../../three/blocks")).Blocks(c, STACK));
  const fine = usePointerFine();
  return (
    <section className="section st-stack" aria-labelledby="stack-title">
      <div className="container">
        <div className="section-head st-stack-head">
          <div>
            <h2 id="stack-title">Tools I use every week</h2>
            {state !== "failed" && <p>{fine ? "Pick up a block and throw it." : "Tap a block to make it jump."}</p>}
          </div>
          {state === "ready" && (
            <button type="button" className="btn btn-ghost" onClick={() => scene.current?.drop()}>
              Drop them again
            </button>
          )}
        </div>
      </div>
      {state !== "failed" && <canvas ref={canvas} className={`st-canvas st-blocks${state === "ready" ? " is-ready" : ""}`} aria-hidden="true" />}
      <div className="container">
        <dl className="st-list">
          {STACK.map((g) => (
            <div key={g.group}>
              <dt>{g.group}</dt>
              <dd>{g.items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

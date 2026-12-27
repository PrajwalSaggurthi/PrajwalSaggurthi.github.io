import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ROLES } from "../../content";
import { useScene } from "./useScene";

export function Roles3D() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { scene, state } = useScene(canvas, async (c) => new (await import("../../three/platter")).Platter(c, ROLES.map((r) => r.id), setActive));

  // Also runs when the scene arrives, so a tab picked while it was loading is not lost.
  useEffect(() => scene.current?.select(active), [scene, state, active]);

  const pick = (i: number, focus = false) => {
    setActive(i);
    if (focus) tabs.current[i]?.focus();
  };
  const onKey = (e: KeyboardEvent) => {
    const n = ROLES.length;
    const next = { ArrowRight: (active + 1) % n, ArrowLeft: (active + n - 1) % n, Home: 0, End: n - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    pick(next, true);
  };
  const role = ROLES[active];

  return (
    <section className="section st-roles" id="about" aria-labelledby="roles-title">
      <div className="container">
        <div className={`st-roles-grid${state === "failed" ? " no-scene" : ""}`}>
          {state !== "failed" && <canvas ref={canvas} className={`st-canvas${state === "ready" ? " is-ready" : ""}`} aria-hidden="true" />}
          <div className="st-roles-copy">
          <h2 id="roles-title">One developer, four ways to hire him</h2>
          <p className="st-hint">{state === "failed" ? "Pick a role." : "Spin the turntable, or pick a role."}</p>
        <div className="st-tabs" role="tablist" aria-label="Roles" onKeyDown={onKey}>
          {ROLES.map((r, i) => (
            <button key={r.id} ref={(el) => { tabs.current[i] = el; }} type="button" role="tab" id={`tab-${r.id}`} aria-controls="role-panel" aria-selected={i === active} tabIndex={i === active ? 0 : -1} onClick={() => pick(i)}>
              {r.tab}
            </button>
          ))}
        </div>
          <div className="st-role" role="tabpanel" id="role-panel" aria-labelledby={`tab-${role.id}`} tabIndex={0}>
            <div key={role.id} className="st-role-in">
              <p className="role-lead">{role.lead}</p>
              <p className="role-body">{role.body}</p>
              <ul className="chips" aria-label={`${role.tab} tools and habits`}>
                {role.chips.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
              <p className="role-proof">{role.proof}</p>
            </div>
          </div>
          </div>
        </div>
      </div>
    </section>
  );
}

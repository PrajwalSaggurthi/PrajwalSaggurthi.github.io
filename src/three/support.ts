/* Kept apart from three.js so a browser without WebGL never downloads it. */
let ok: boolean | undefined;
export function hasWebGL() {
  if (ok === undefined) {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    ok = !!gl;
  }
  return ok;
}

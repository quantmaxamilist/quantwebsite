// Ink in water behind the hero. Moving the pointer stirs QuantWeb blue into the paper; it curls, thins and clears.
// Our own small fluid solver (velocity, pressure and dye on the graphics card). Desktop pointers only, loaded
// after the page, and it stops drawing a few seconds after the pointer rests.
const VERT = `#version 300 es
in vec2 p; out vec2 uv;
void main(){ uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
const head = `#version 300 es
precision highp float; precision highp sampler2D;
in vec2 uv; out vec4 o; uniform vec2 px;
`;
const FRAG = {
  // carry a field along the flow, losing a little each step
  advect: `uniform sampler2D uVel, uSrc; uniform float dt, keep;
    void main(){ o = keep * texture(uSrc, uv - dt * texture(uVel, uv).xy * px); }`,
  // add a soft round drop of something at a point
  drop: `uniform sampler2D uSrc; uniform vec2 at; uniform vec3 add; uniform float size, aspect;
    void main(){ vec2 d = uv - at; d.x *= aspect; o = texture(uSrc, uv) + vec4(add * exp(-dot(d, d) / size), 0.); }`,
  curl: `uniform sampler2D uVel;
    void main(){ float l = texture(uVel, uv - vec2(px.x, 0.)).y, r = texture(uVel, uv + vec2(px.x, 0.)).y, b = texture(uVel, uv - vec2(0., px.y)).x, t = texture(uVel, uv + vec2(0., px.y)).x;
      o = vec4(.5 * (r - l - t + b), 0., 0., 1.); }`,
  // push the flow round its own eddies so they do not smear out
  swirl: `uniform sampler2D uVel, uCurl; uniform float dt, amount;
    void main(){ float l = abs(texture(uCurl, uv - vec2(px.x, 0.)).x), r = abs(texture(uCurl, uv + vec2(px.x, 0.)).x), b = abs(texture(uCurl, uv - vec2(0., px.y)).x), t = abs(texture(uCurl, uv + vec2(0., px.y)).x);
      float c = texture(uCurl, uv).x; vec2 g = .5 * vec2(r - l, t - b); g /= length(g) + 1e-4;
      vec2 v = texture(uVel, uv).xy + dt * amount * c * vec2(g.y, -g.x);
      o = vec4(clamp(v, -900., 900.), 0., 1.); }`,
  diverge: `uniform sampler2D uVel;
    void main(){ vec2 c = texture(uVel, uv).xy;
      float l = texture(uVel, uv - vec2(px.x, 0.)).x, r = texture(uVel, uv + vec2(px.x, 0.)).x, b = texture(uVel, uv - vec2(0., px.y)).y, t = texture(uVel, uv + vec2(0., px.y)).y;
      if (uv.x - px.x < 0.) l = -c.x; if (uv.x + px.x > 1.) r = -c.x; if (uv.y - px.y < 0.) b = -c.y; if (uv.y + px.y > 1.) t = -c.y;
      o = vec4(.5 * (r - l + t - b), 0., 0., 1.); }`,
  press: `uniform sampler2D uP, uDiv;
    void main(){ float l = texture(uP, uv - vec2(px.x, 0.)).x, r = texture(uP, uv + vec2(px.x, 0.)).x, b = texture(uP, uv - vec2(0., px.y)).x, t = texture(uP, uv + vec2(0., px.y)).x;
      o = vec4((l + r + b + t - texture(uDiv, uv).x) * .25, 0., 0., 1.); }`,
  project: `uniform sampler2D uP, uVel;
    void main(){ float l = texture(uP, uv - vec2(px.x, 0.)).x, r = texture(uP, uv + vec2(px.x, 0.)).x, b = texture(uP, uv - vec2(0., px.y)).x, t = texture(uP, uv + vec2(0., px.y)).x;
      o = vec4(texture(uVel, uv).xy - .5 * vec2(r - l, t - b), 0., 1.); }`,
  scale: `uniform sampler2D uSrc; uniform float k; void main(){ o = k * texture(uSrc, uv); }`,
  // ink takes light out of the paper, so thick ink is deep and thin ink is a wash
  show: `uniform sampler2D uDye; uniform vec3 paper; uniform float cap;
    float n(vec2 s){ return fract(sin(dot(s, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){ vec3 d = texture(uDye, uv).rgb * smoothstep(0., .3, uv.y) * smoothstep(1., .93, uv.y);
      float m = max(d.r, max(d.g, d.b)); d *= cap * (1. - exp(-m / cap)) / max(m, 1e-4);   // never thicker than a wash
      o = vec4(paper * exp(-d) + (n(gl_FragCoord.xy) - .5) / 255., 1.); }`,
};
// how much red, green and blue each ink takes out of the paper: cobalt #2747F5, sky #4C8DFF, indigo #4B2BE8
const INKS = [[1.86, 1.26, 0.01], [1.19, 0.57, 0.0], [1.2, 1.76, 0.07]];

// opts.paper: the colour the ink sits in, 0-255 (white when the canvas is laid over a picture with multiply)
export default function ink(canvas, host, opts = {}) {
  const paper = (opts.paper || [250, 250, 248]).map((c) => c / 255);
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) return false;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const vs = sh(gl.VERTEX_SHADER, VERT);
  const P = {};
  for (const k in FRAG) {
    const pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, head + FRAG[k])); gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
    const u = {}; const n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(pr, i).name; u[name] = gl.getUniformLocation(pr, name); }
    P[k] = { pr, u };
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const made = [];   // every texture and framebuffer in use, so a resize can free the old set
  const target = (w, h, fmt, base) => {
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, fmt, w, h, 0, base, gl.HALF_FLOAT, null);
    const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    made.push([tex, fb]);
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    return { tex, fb, w, h, ok: gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE };
  };
  const pair = (...a) => { let r = target(...a), w = target(...a); return { get r() { return r; }, get w() { return w; }, flip() { [r, w] = [w, r]; } }; };
  let vel, dye, prs, div, crl, sw, sh2;
  const build = () => {
    const W = canvas.clientWidth, H = canvas.clientHeight; if (!W || !H) return false;
    for (const [t, f] of made.splice(0)) { gl.deleteTexture(t); gl.deleteFramebuffer(f); }
    const s = Math.min(devicePixelRatio || 1, 1.5); canvas.width = Math.round(W * s); canvas.height = Math.round(H * s);
    sh2 = 120; sw = Math.round((sh2 * W) / H);
    const dh = Math.min(640, H), dw = Math.round((dh * W) / H);
    vel = pair(sw, sh2, gl.RG16F, gl.RG); prs = pair(sw, sh2, gl.R16F, gl.RED);
    div = target(sw, sh2, gl.R16F, gl.RED); crl = target(sw, sh2, gl.R16F, gl.RED);
    dye = pair(dw, dh, gl.RGBA16F, gl.RGBA);
    return vel.r.ok && dye.r.ok && prs.r.ok;
  };
  if (!build()) return false;

  const run = (name, out, set) => {
    const { pr, u } = P[name]; gl.useProgram(pr);
    let unit = 0;
    const tex = (loc, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t.tex); gl.uniform1i(loc, unit++); };
    gl.uniform2f(u.px, 1 / sw, 1 / sh2);
    set(u, tex);
    if (out) { gl.bindFramebuffer(gl.FRAMEBUFFER, out.fb); gl.viewport(0, 0, out.w, out.h); } else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  // one drop: a push to the flow and some ink
  const drop = (x, y, vx, vy, amount, size) => {
    const aspect = canvas.clientWidth / canvas.clientHeight;
    run('drop', vel.w, (u, tex) => { tex(u.uSrc, vel.r); gl.uniform2f(u.at, x, y); gl.uniform3f(u.add, vx, vy, 0); gl.uniform1f(u.size, size); gl.uniform1f(u.aspect, aspect); }); vel.flip();
    const t = performance.now() / 3400, i = Math.floor(t) % 3, f = t - Math.floor(t), a = INKS[i], b = INKS[(i + 1) % 3], m = f * f * (3 - 2 * f);
    run('drop', dye.w, (u, tex) => { tex(u.uSrc, dye.r); gl.uniform2f(u.at, x, y); gl.uniform3f(u.add, (a[0] + (b[0] - a[0]) * m) * amount, (a[1] + (b[1] - a[1]) * m) * amount, (a[2] + (b[2] - a[2]) * m) * amount); gl.uniform1f(u.size, size); gl.uniform1f(u.aspect, aspect); }); dye.flip();
  };

  const step = (dt) => {
    run('curl', crl, (u, tex) => tex(u.uVel, vel.r));
    run('swirl', vel.w, (u, tex) => { tex(u.uVel, vel.r); tex(u.uCurl, crl); gl.uniform1f(u.dt, dt); gl.uniform1f(u.amount, 13); }); vel.flip();
    run('diverge', div, (u, tex) => tex(u.uVel, vel.r));
    run('scale', prs.w, (u, tex) => { tex(u.uSrc, prs.r); gl.uniform1f(u.k, 0.8); }); prs.flip();
    for (let i = 0; i < 16; i++) { run('press', prs.w, (u, tex) => { tex(u.uP, prs.r); tex(u.uDiv, div); }); prs.flip(); }
    run('project', vel.w, (u, tex) => { tex(u.uP, prs.r); tex(u.uVel, vel.r); }); vel.flip();
    run('advect', vel.w, (u, tex) => { tex(u.uVel, vel.r); tex(u.uSrc, vel.r); gl.uniform1f(u.dt, dt); gl.uniform1f(u.keep, Math.exp(-dt * 0.9)); }); vel.flip();
    run('advect', dye.w, (u, tex) => { tex(u.uVel, vel.r); tex(u.uSrc, dye.r); gl.uniform1f(u.dt, dt); gl.uniform1f(u.keep, Math.exp(-dt * 0.6)); }); dye.flip();
    run('show', null, (u, tex) => { tex(u.uDye, dye.r); gl.uniform3f(u.paper, paper[0], paper[1], paper[2]); gl.uniform1f(u.cap, 0.85); });
  };

  let last = 0, live = false, seen = true, quiet = 0, raf = 0;
  const frame = (now) => {
    raf = 0;
    const dt = Math.min((now - last) / 1000, 1 / 30) || 1 / 60; last = now; quiet += dt;
    step(dt);
    if (quiet < 7 && seen && !document.hidden) raf = requestAnimationFrame(frame); else live = false;
  };
  const wake = () => { quiet = 0; if (!live && seen) { live = true; last = performance.now(); raf = requestAnimationFrame(frame); canvas.classList.add('is-on'); } };

  // the pointer
  let px = -1, py = -1, pt = 0;
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const r = host.getBoundingClientRect(); if (e.clientY > r.bottom || e.clientY < r.top) { px = -1; return; }
    const x = (e.clientX - r.left) / r.width, y = 1 - (e.clientY - r.top) / r.height, now = performance.now();
    if (px >= 0 && now - pt < 120) {
      const dx = x - px, dy = y - py, sp = Math.hypot(dx * r.width, dy * r.height);
      if (sp > 0.5) { wake(); drop(x, y, dx * sw * 15, dy * sh2 * 15, Math.min(0.2, 0.02 + sp * 0.0036), 0.003); }
    }
    px = x; py = y; pt = now;
  }, { passive: true });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && quiet < 7) wake(); }).observe(host);
  let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { build(); }, 200); }, { passive: true });

  // one slow stroke as the page settles, so the water is seen once without being asked for
  const stroke = (pts, ms) => { const t0 = performance.now(); let prev = null; const go = (now) => { const u = Math.min(1, (now - t0) / ms), e = u * u * (3 - 2 * u), x = pts[0] + (pts[2] - pts[0]) * e, y = pts[1] + (pts[3] - pts[1]) * e + Math.sin(e * Math.PI) * 0.06; if (prev) { wake(); drop(x, y, (x - prev[0]) * sw * 16, (y - prev[1]) * sh2 * 16, 0.026, 0.0026); } prev = [x, y]; if (u < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); };
  return { stroke };
}

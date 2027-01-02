// The way in: a pencil drawing of the room, water that rises with what has really arrived, and the finished room under it.
// Runs in a worker where the browser allows it, so that it keeps moving while the page itself is busy.
const VS = `#version 300 es
in vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }`;
const FS = `#version 300 es
precision highp float; out vec4 o; uniform vec2 res, half_, pic; uniform float t, p, q, amp, haveS, haveF, still, dim, em, cy; uniform sampler2D tS, tI, tF, tN; uniform vec4 ch[7]; uniform int cn;
float hash(vec2 v) { return fract(sin(dot(v, vec2(12.9898, 78.233))) * 43758.5453); }
float wave(float x, float t) { return sin(x * 1.1 + t * 1.25) * .5 + sin(x * 2.3 - t * 1.8 + 1.7) * .27 + sin(x * 4.9 + t * 2.5 + .6) * .12 + sin(x * 10.3 - t * 3.3) * .04; }
float digits(vec2 v, float soft) { float a = 0.; for (int i = 0; i < 7; i++) { if (i >= cn) break; vec4 c = ch[i]; float x = (v.x - c.x) / c.y, y = (v.y - cy) / em + .5; if (x < 0. || x > 1. || y < 0. || y > 1.) continue; a = max(a, soft > 0. ? textureLod(tN, vec2(mix(c.z, c.w, x), 1. - y), soft).r : textureLod(tN, vec2(mix(c.z, c.w, x), 1. - y), max(0., log2(200. / em))).r); } return a; }
void main() {
  vec2 f = gl_FragCoord.xy, v = f / res; float as = res.x / res.y, x = v.x * as * 2.3 + (as < 1. ? 1.4 : 0.), e = 1.3 / res.y;
  float yf = p + amp * wave(x, t), yb = p + amp * (.95 * wave(x * .83 + 4., t * .84) + .5), d = yf - v.y, slope = (wave(x + .05, t) - wave(x - .05, t)) * 10. * amp;
  float under = still > .5 ? 0. : smoothstep(-e, e, d), band = exp(-max(d, 0.) * 13.);
  vec2 bend = still > .5 ? vec2(0.) : under * band * vec2(-slope * .10, .020 * sin(d * 46. - t * 5.) + .012), iu = .5 + .5 * (v * 2. - 1.) * half_ / pic; vec2 fu = iu + bend * vec2(1., 1.); 
  // paper, colour that follows the pencil, and the line that is just being drawn
  float step7 = floor(t * 7.); vec2 jit = (vec2(hash(vec2(step7, 1.)), hash(vec2(step7, 2.))) - .5) * .0013 * (1. - still); vec2 su = vec2(iu.x, 1. - iu.y) + jit; vec4 i = texture(tI, su); float shown = i.r * smoothstep(i.g - .012, i.g + .012, q), head = i.r * (1. - smoothstep(0., .05, abs(q - i.g))) * step(q, .999);
  vec3 paper = vec3(.922, .918, .898), wet = vec3(.045); float grain = hash(floor(f * .5)) - .5; vec3 sk = mix(paper, texture(tS, su - jit).rgb, haveS * smoothstep(0., .34, q * 1.5 - .12 - iu.x)); sk += grain * .022; sk = mix(sk, vec3(.13, .125, .11), clamp(shown * .82 + head * .5, 0., 1.));
  vec3 night = mix(wet, vec3(.80, .79, .75), clamp(shown * .62 + head, 0., 1.)), fin = mix(night, texture(tF, vec2(fu.x, 1. - fu.y)).rgb, haveF);
  vec3 c; if (still > .5) c = mix(sk, fin, smoothstep(0., 1., p)); else {
    float back = smoothstep(-e, e, yb - v.y); c = mix(sk, sk * vec3(.80, .79, .74), back * (1. - under)); vec3 w = fin * mix(1., .80, dim) + band * band * .16 * (.6 + .4 * sin(x * 7. + t * 2.)); c = mix(c, w, under);
    c = mix(c, vec3(.96, .95, .92), (1. - smoothstep(e * 1.2, e * 3.2, abs(d))) * .95); c = mix(c, vec3(.85, .71, .37), (1. - smoothstep(e * .4, e * 1.6, abs(yb - v.y))) * .75 * (1. - under)); }
  if (cn > 0) { vec2 nv = f + bend * res * .9; float n = digits(nv, 0.), s = digits(f + vec2(0., em * .02), 4.2); float deep = still > .5 ? smoothstep(.45, .55, p) : under; c *= 1. - s * .55 * deep; c = mix(c, mix(vec3(.043), vec3(1.), deep), n); }
  o = vec4(c, 1.);
}`;
export const viewTan = (w, h, over) => { const f = over ? 48 : w < h ? Math.min(84, Math.max(62, 2 * Math.atan(Math.tan(.5) / (w / h)) * 57.3)) : 62, y = Math.tan(f / 114.6); return [y * w / h, y]; };
export class Wave {
  constructor(canvas, say = () => {}) {
    const g = this.g = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!g) throw new Error('no webgl2'); this.c = canvas; this.say = say;
    const sh = (k, s) => { const x = g.createShader(k); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); return x; }, P = this.P = g.createProgram(); g.attachShader(P, sh(g.VERTEX_SHADER, VS)); g.attachShader(P, sh(g.FRAGMENT_SHADER, FS)); g.bindAttribLocation(P, 0, 'a'); g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(P)); g.useProgram(P);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); this.u = {}; this.T = {}; ['tS', 'tI', 'tF', 'tN'].forEach((k, i) => { g.uniform1i(g.getUniformLocation(P, k), i); this.put(k, null); }); this.reset({});
  }
  U(k) { return this.u[k] ??= this.g.getUniformLocation(this.P, k); }
  put(k, im) { const g = this.g, i = ['tS', 'tI', 'tF', 'tN'].indexOf(k); g.activeTexture(g.TEXTURE0 + i); if (!this.T[k]) this.T[k] = g.createTexture(); g.bindTexture(g.TEXTURE_2D, this.T[k]); g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.NONE); if (im) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im); else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); const m = k === 'tN' && im; if (m) g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, m ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, k === 'tI' ? g.NEAREST : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); }
  reset({ still = false, over = false }) { Object.assign(this, { time: 0, drawn: 0, shown: 0, want: 0, end: 0, fin: 0, hasS: 0, hasI: 0, hasF: 0, still, over, pic: [1, 1], gone: false, seen: 0 }); for (const k of ['tS', 'tI', 'tF']) this.put(k, null); }
  size(w, h, dpr) { this.w = w; this.h = h; const k = Math.min(dpr, w * h * dpr * dpr > 2.6e6 ? Math.sqrt(2.6e6 / (w * h)) : 9); this.c.width = Math.round(w * k); this.c.height = Math.round(h * k); }
  /** m: one message from the page */
  on(m) { if (m.reset) this.reset(m.reset); if (m.size) this.size(...m.size); if (m.digits) { this.put('tN', m.digits.im); this.cells = m.digits.cells; } if (m.pic) this.pic = m.pic; for (const k of ['tS', 'tI', 'tF']) if (m[k]) { this.put(k, m[k]); this['has' + k[1]] = 1; m[k].close?.(); } if (m.p !== undefined) this.want = m.p; }
  frame(dt) {
    if (this.gone || !this.w) return; dt = Math.min(Math.max(dt, 0), .1); this.time += dt; const g = this.g, e = this.end; if (this.hasI) this.drawn = Math.min(1, this.drawn + dt / 2.3); if (this.hasF) this.fin = Math.min(1, this.fin + dt / .5);
    // the number follows what has arrived; it never runs ahead of it
    this.shown = Math.min(this.want, this.shown + Math.min(dt * .95, Math.max((this.want - this.shown) * (1 - Math.exp(-dt * 4.5)), dt * (this.want >= 1 ? .4 : .06)))); if (this.want >= 1 && this.shown > .9994) { this.shown = 1; this.seen += dt; if (this.seen > .22) this.end = Math.min(1, e + dt / (this.still ? .35 : .95)); }
    const E = this.end, ease = E * E * (3 - 2 * E), W = this.c.width, H = this.c.height, em = Math.min(W * .245, H * .30, 250 * W / this.w), p = this.still ? Math.max(this.shown * .55, ease) : this.shown * .86 + .02 + ease * .5, amp = this.still ? 0 : .040 + .014 * Math.sin(this.time * .7) + .055 * Math.sin(Math.PI * Math.min(1, ease * 1.1));
    const [tx, ty] = viewTan(this.w, this.h, this.over), k = Math.max(1, tx / this.pic[0], ty / this.pic[1]); g.viewport(0, 0, W, H); const f = (n, v) => g.uniform1f(this.U(n), v); g.uniform2f(this.U('res'), W, H); g.uniform2f(this.U('half_'), tx / k, ty / k); g.uniform2f(this.U('pic'), ...this.pic); f('t', this.time); f('p', p); f('q', this.hasI ? this.drawn : 0); f('amp', amp); f('haveS', this.hasS); f('haveF', this.fin * this.hasF); f('still', +this.still); f('dim', 1 - ease); f('em', em);
    const s = this.cells && E < .55 ? (Math.floor(this.shown * 1000 + 1e-6) / 10).toFixed(1) + '%' : '', C = [...s].map(x => this.cells[x]), tot = C.reduce((a, c) => a + c.w, 0) * em; let x = (W - tot) / 2; const ch = new Float32Array(28); C.forEach((c, i) => { ch.set([x - c.m * em, (c.w + 2 * c.m) * em, c.u0, c.u1], i * 4); x += c.w * em; }); g.uniform4fv(this.U('ch[0]'), ch); g.uniform1i(this.U('cn'), C.length); f('cy', this.still ? H * .5 : H * Math.min(.80, Math.max(.17, p)) + ease * H * 1.2);
    g.drawArrays(g.TRIANGLES, 0, 3); if (E >= 1 && !this.gone) { this.gone = true; this.say({ gone: 1 }); }
  }
}
// ---- worker side
if (typeof document === 'undefined' && typeof postMessage === 'function') {
  let w = null, last = 0, on = false; const raf = globalThis.requestAnimationFrame || (f => setTimeout(() => f(performance.now()), 16)), loop = t => { if (!on) return; w.frame((t - last) / 1000); last = t; raf(loop); };
  onmessage = ({ data: m }) => { try { if (m.ping) { const c = new OffscreenCanvas(4, 4), ok = !!c.getContext('webgl2'); return postMessage({ pong: ok }); } if (m.canvas) w = new Wave(m.canvas, x => postMessage(x)); w.on(m); if (m.go !== undefined && m.go !== on) { on = m.go; if (on) { last = performance.now(); raf(loop); } } } catch (e) { postMessage({ fail: String(e.message || e) }); } };
}
// ---- page side
/** One pane for the whole visit: {send(message, transfer), onGone}. */
export async function pane(canvas) {
  const o = { onGone: null }, hear = d => { if (d.gone) o.onGone?.(); if (d.fail) { console.warn(d.fail); o.onGone?.(true); } };
  const ask = (make, ms) => new Promise(ok => { let w, t = setTimeout(() => ok(null), ms); try { w = make(); w.onerror = () => { clearTimeout(t); ok(null); }; w.onmessage = e => { clearTimeout(t); ok(e.data.pong ? w : null); }; w.postMessage({ ping: 1 }); } catch { clearTimeout(t); ok(null); } }); let w = null;
  if (typeof OffscreenCanvas !== 'undefined' && canvas.transferControlToOffscreen && typeof Worker !== 'undefined') { w = await ask(() => new Worker('./wave.js', { type: 'module' }), 900); if (!w) { const s = (await (await fetch('./wave.js')).text()).replace(/^export /gm, ''), u = URL.createObjectURL(new Blob([s], { type: 'text/javascript' })); w = await ask(() => new Worker(u), 700); } }
  if (w) { const c = canvas.transferControlToOffscreen(); w.onmessage = e => hear(e.data); w.onerror = e => hear({ fail: e.message || 'worker' }); w.postMessage({ canvas: c }, [c]); o.send = (m, tr) => w.postMessage(m, tr); return o; }
  const v = new Wave(canvas, hear); let on = false, last = 0; const loop = t => { if (!on) return; v.frame((t - last) / 1000); last = t; requestAnimationFrame(loop); }; o.send = m => { v.on(m); if (m.go !== undefined && m.go !== on) { on = m.go; if (on) { last = performance.now(); requestAnimationFrame(loop); } } }; o.wave = v; return o;
}
/** Bold figures, all of one width, as a strip the water can bend. */
export async function digits(font = '700 200px "IBM Plex Sans KR", system-ui, sans-serif') {
  try { await Promise.race([document.fonts.load(font, '0123456789.%'), new Promise(r => setTimeout(r, 900))]); } catch { /* the system's own figures do as well */ }
  const S = '0123456789.%', em = 200, m = .12, c = document.createElement('canvas'), x = c.getContext('2d'); x.font = font; const wide = Math.max(...[...S.slice(0, 10)].map(s => x.measureText(s).width)) / em, w = s => s >= '0' && s <= '9' ? wide : x.measureText(s).width / em; const W = [...S].reduce((a, s) => a + (w(s) + 2 * m) * em, 0); c.width = Math.ceil(W); c.height = em; x.fillStyle = '#000'; x.fillRect(0, 0, c.width, em); x.font = font; x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; const cells = {}; let p = 0; for (const s of S) { const k = w(s), full = (k + 2 * m) * em; x.save(); x.beginPath(); x.rect(p, 0, full, em); x.clip(); x.fillText(s, p + m * em + (k * em - x.measureText(s).width) / 2, em * .85); x.restore(); cells[s] = { w: k - .03, m, u0: p / c.width, u1: (p + full) / c.width }; p += full; } return { im: await createImageBitmap(c), cells };
}

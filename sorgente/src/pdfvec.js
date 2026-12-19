// ===== pdfvec.js — apre PDF e AI come grafica vettoriale =====
// pdf.js disegna la pagina con i normali comandi della tela 2D; qui quei comandi vengono registrati
// (tracciati, colori, sfumature, ritagli, gruppi trasparenti, immagini) e riscritti come SVG.
// Ciò che non si può descrivere a vettori (maschere morbide, motivi, sfumature a maglia) diventa immagine.
const NativePath2D = window.Path2D;
let pdfjsP6 = null;
function loadPdfJs() {
  return pdfjsP6 || (pdfjsP6 = import(new URL(LIBS.pdf.src, document.baseURI).href).then(lib => { lib.GlobalWorkerOptions.workerSrc = new URL(LIBS.pdfw.src, document.baseURI).href; return lib; }).catch(e => { pdfjsP6 = null; throw new Error('non riesco a caricare il lettore PDF'); }));
}
// ---------- matrici [a b c d e f] come in DOMMatrix ----------
const vm = m => m && typeof m.a === 'number' ? [m.a, m.b, m.c, m.d, m.e, m.f] : (m ? [m[0], m[1], m[2], m[3], m[4], m[5]] : [1, 0, 0, 1, 0, 0]);
const vmul = (A, B) => [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3], A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]];
const vap = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
const vinv = m => { const d = m[0] * m[3] - m[1] * m[2]; if (!d) return null; return [m[3] / d, -m[1] / d, -m[2] / d, m[0] / d, (m[2] * m[5] - m[3] * m[4]) / d, (m[1] * m[4] - m[0] * m[5]) / d]; };
const vscale = m => Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])) || Math.max(Math.hypot(m[0], m[1]), Math.hypot(m[2], m[3]));
function vxf(cmds, m) {
  const o = [];
  for (const c of cmds) {
    if (c[0] === 'Z') { o.push(c); continue; }
    const r = [c[0]]; for (let i = 1; i < c.length; i += 2) { const p = vap(m, c[i], c[i + 1]); r.push(p[0], p[1]); } o.push(r);
  }
  return o;
}
function arcCmds(cx, cy, rx, ry, rot, a0, a1, ccw, first) {
  let d = a1 - a0; if (!ccw && d < 0) d = d % (2 * Math.PI) + 2 * Math.PI; if (ccw && d > 0) d = d % (2 * Math.PI) - 2 * Math.PI; if (Math.abs(a1 - a0) >= 2 * Math.PI) d = ccw ? -2 * Math.PI : 2 * Math.PI;
  const n = Math.max(2, Math.ceil(Math.abs(d) / (Math.PI / 16))), o = [], cr = Math.cos(rot), sr = Math.sin(rot);
  for (let i = 0; i <= n; i++) { const a = a0 + d * i / n, x = Math.cos(a) * rx, y = Math.sin(a) * ry; o.push([i === 0 && first ? 'M' : 'L', cx + x * cr - y * sr, cy + x * sr + y * cr]); }
  return o;
}
// tracciato che ricorda i propri comandi (pdf.js costruisce così tracciati e lettere)
class RecPath2D extends NativePath2D {
  constructor(a) { super(a); this.c = a instanceof RecPath2D ? a.c.slice() : typeof a === 'string' ? parseSvgD(a) : []; }
  moveTo(x, y) { super.moveTo(x, y); this.c.push(['M', x, y]); }
  lineTo(x, y) { super.lineTo(x, y); this.c.push(['L', x, y]); }
  bezierCurveTo(a, b, c, d, e, f) { super.bezierCurveTo(a, b, c, d, e, f); this.c.push(['C', a, b, c, d, e, f]); }
  quadraticCurveTo(a, b, c, d) { super.quadraticCurveTo(a, b, c, d); this.c.push(['Q', a, b, c, d]); }
  closePath() { super.closePath(); this.c.push(['Z']); }
  rect(x, y, w, h) { super.rect(x, y, w, h); this.c.push(['M', x, y], ['L', x + w, y], ['L', x + w, y + h], ['L', x, y + h], ['Z']); }
  arc(x, y, r, a0, a1, ccw) { super.arc(x, y, r, a0, a1, ccw); this.c.push(...arcCmds(x, y, r, r, 0, a0, a1, ccw, !this.c.length)); }
  ellipse(x, y, rx, ry, rot, a0, a1, ccw) { super.ellipse(x, y, rx, ry, rot, a0, a1, ccw); this.c.push(...arcCmds(x, y, rx, ry, rot, a0, a1, ccw, !this.c.length)); }
  addPath(p, m) { super.addPath(p, m); if (p && p.c) this.c.push(...(m ? vxf(p.c, vm(m)) : p.c)); }
}
function parseSvgD(d) {
  const t = String(d).match(/[MLCQZmlcqz]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) || [], o = []; let i = 0, cmd = '';
  while (i < t.length) { if (/[A-Za-z]/.test(t[i])) cmd = t[i++].toUpperCase(); const n = { M: 2, L: 2, C: 6, Q: 4, Z: 0 }[cmd]; if (n === undefined) break; if (!n) { o.push(['Z']); continue; } const v = t.slice(i, i + n).map(Number); i += n; if (v.length < n) break; o.push([cmd, ...v]); if (cmd === 'M') cmd = 'L'; }
  return o;
}
// ---------- tele che registrano ----------
const REC = new WeakMap(), GRADI = new WeakMap();
const SVG_BLENDS = new Set(['multiply', 'screen', 'overlay', 'darken', 'lighten', 'color-dodge', 'color-burn', 'hard-light', 'soft-light', 'difference', 'exclusion', 'hue', 'saturation', 'color', 'luminosity']);
const opOk = op => op === 'source-over' || SVG_BLENDS.has(op);
function newRec(canvas) { const r = { items: [], dirty: false }; REC.set(canvas, r); return r; }
function recCtx(canvas, real) {
  real = real || canvas.getContext('2d');
  newRec(canvas);
  let cur = [], clip = [], stack = [];
  const rec = () => REC.get(canvas) || newRec(canvas);
  const T = () => vm(real.getTransform());
  const P = (x, y) => vap(T(), x, y);
  const plain = () => opOk(real.globalCompositeOperation) && (!real.filter || real.filter === 'none');
  const push = it => { const r = rec(); if (!plain()) { r.dirty = true; return; } it.clip = clip.slice(); it.alpha = real.globalAlpha; it.op = real.globalCompositeOperation; r.items.push(it); };
  const pathArg = a => a instanceof NativePath2D;
  const cmdsOf = a => pathArg(a) ? (a.c ? vxf(a.c, T()) : null) : cur.slice();
  function style(st, kind) {
    if (typeof st === 'string') { const a = colorAlpha(st); return a <= 0 ? null : { c: st }; }
    const g = GRADI.get(st); if (g) return { g: gradDevice(g, T()) };
    return { raster: true };
  }
  function rasterOnly(a, rule, kind) {
    // riempimento con un motivo: lo disegno da solo in una tela e lo tengo come immagine
    const m = T(), inv = vinv(m); let cmds = cmdsOf(a); if (!cmds || !cmds.length || !inv) { rec().dirty = true; return; }
    const bb = cmdsBox(cmds), W = canvas.width, H = canvas.height, x0 = Math.max(0, Math.floor(bb[0])), y0 = Math.max(0, Math.floor(bb[1])), x1 = Math.min(W, Math.ceil(bb[2])), y1 = Math.min(H, Math.ceil(bb[3]));
    if (x1 <= x0 || y1 <= y0) return;
    const c = document.createElement('canvas'); c.width = x1 - x0; c.height = y1 - y0; const x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, -x0, -y0); x.transform(...m); const p = new NativePath2D(); for (const q of vxf(cmds, inv)) { if (q[0] === 'M') p.moveTo(q[1], q[2]); else if (q[0] === 'L') p.lineTo(q[1], q[2]); else if (q[0] === 'C') p.bezierCurveTo(q[1], q[2], q[3], q[4], q[5], q[6]); else if (q[0] === 'Q') p.quadraticCurveTo(q[1], q[2], q[3], q[4]); else p.closePath(); }
    if (kind === 'stroke') { for (const k of ['strokeStyle', 'lineWidth', 'lineCap', 'lineJoin', 'miterLimit']) x[k] = real[k]; x.setLineDash(real.getLineDash()); x.stroke(p); } else { x.fillStyle = real.fillStyle; x.fill(p, rule === 'evenodd' ? 'evenodd' : 'nonzero'); }
    push({ k: 'img', url: c.toDataURL('image/png'), w: c.width, h: c.height, M: [1, 0, 0, 1, x0, y0] });
  }
  function fill(a, rule) {
    const st = style(real.fillStyle, 'fill'); if (!st) return;
    if (st.raster) { rasterOnly(a, rule, 'fill'); return; }
    const cmds = cmdsOf(a); if (!cmds) { rec().dirty = true; return; } if (!cmds.length) return;
    push({ k: 'fill', d: cmds, rule: rule === 'evenodd' ? 'evenodd' : 'nonzero', st });
  }
  function stroke(a) {
    const st = style(real.strokeStyle, 'stroke'); if (!st) return;
    if (st.raster) { rasterOnly(a, 'nonzero', 'stroke'); return; }
    const cmds = cmdsOf(a); if (!cmds) { rec().dirty = true; return; } if (!cmds.length) return;
    const s = vscale(T());
    push({ k: 'stroke', d: cmds, st, w: Math.max(0.05, real.lineWidth * s), cap: real.lineCap, join: real.lineJoin, miter: real.miterLimit, dash: real.getLineDash().map(v => v * s), off: real.lineDashOffset * s });
  }
  const H = {
    save() { real.save(); stack.push(clip.slice()); },
    restore() { real.restore(); clip = stack.pop() || []; },
    beginPath() { real.beginPath(); cur = []; },
    moveTo(x, y) { real.moveTo(x, y); cur.push(['M', ...P(x, y)]); },
    lineTo(x, y) { real.lineTo(x, y); cur.push(['L', ...P(x, y)]); },
    bezierCurveTo(a, b, c, d, e, f) { real.bezierCurveTo(a, b, c, d, e, f); cur.push(['C', ...P(a, b), ...P(c, d), ...P(e, f)]); },
    quadraticCurveTo(a, b, c, d) { real.quadraticCurveTo(a, b, c, d); cur.push(['Q', ...P(a, b), ...P(c, d)]); },
    closePath() { real.closePath(); cur.push(['Z']); },
    rect(x, y, w, h) { real.rect(x, y, w, h); cur.push(['M', ...P(x, y)], ['L', ...P(x + w, y)], ['L', ...P(x + w, y + h)], ['L', ...P(x, y + h)], ['Z']); },
    arc(x, y, r, a0, a1, ccw) { real.arc(x, y, r, a0, a1, ccw); cur.push(...vxf(arcCmds(x, y, r, r, 0, a0, a1, ccw, !cur.length), T())); },
    ellipse(x, y, rx, ry, rot, a0, a1, ccw) { real.ellipse(x, y, rx, ry, rot, a0, a1, ccw); cur.push(...vxf(arcCmds(x, y, rx, ry, rot, a0, a1, ccw, !cur.length), T())); },
    fill(a, b) { if (pathArg(a)) { real.fill(a, b || 'nonzero'); fill(a, b); } else { real.fill(a || 'nonzero'); fill(null, a); } },
    stroke(a) { if (pathArg(a)) { real.stroke(a); stroke(a); } else { real.stroke(); stroke(null); } },
    clip(a, b) {
      const isP = pathArg(a), cmds = cmdsOf(isP ? a : null), rule = (isP ? b : a) === 'evenodd' ? 'evenodd' : 'nonzero';
      if (isP) real.clip(a, b || 'nonzero'); else real.clip(a || 'nonzero');
      if (!cmds) { rec().dirty = true; return; } clip.push({ d: cmds, rule });
    },
    fillRect(x, y, w, h) {
      real.fillRect(x, y, w, h);
      const st = style(real.fillStyle, 'fill'); if (!st) return;
      // rettangoli enormi (sfumature su tutta la pagina): li limito alla tela, tanto il ritaglio vale lo stesso
      const m = T(), inv = vinv(m); let X0 = x, Y0 = y, X1 = x + w, Y1 = y + h;
      if (inv && (Math.abs(w) > 1e6 || Math.abs(h) > 1e6)) { const W = canvas.width, Hh = canvas.height, pts = [[0, 0], [W, 0], [0, Hh], [W, Hh]].map(p => vap(inv, p[0], p[1])); X0 = Math.max(Math.min(x, x + w), Math.min(...pts.map(p => p[0]))); X1 = Math.min(Math.max(x, x + w), Math.max(...pts.map(p => p[0]))); Y0 = Math.max(Math.min(y, y + h), Math.min(...pts.map(p => p[1]))); Y1 = Math.min(Math.max(y, y + h), Math.max(...pts.map(p => p[1]))); if (X1 <= X0 || Y1 <= Y0) return; }
      const cmds = [['M', ...vap(m, X0, Y0)], ['L', ...vap(m, X1, Y0)], ['L', ...vap(m, X1, Y1)], ['L', ...vap(m, X0, Y1)], ['Z']];
      if (st.raster) { rasterOnly(Object.assign(new RecPath2D(), { c: vxf(cmds, inv || [1, 0, 0, 1, 0, 0]) }), 'nonzero', 'fill'); return; }
      push({ k: 'fill', d: cmds, rule: 'nonzero', st });
    },
    strokeRect(x, y, w, h) { real.strokeRect(x, y, w, h); const p = new RecPath2D(); p.rect(x, y, w, h); stroke(p); },
    clearRect(x, y, w, h) { real.clearRect(x, y, w, h); const r = rec(); if (r.items.length) r.dirty = true; },
    putImageData(...a) { real.putImageData(...a); rec().dirty = true; },
    drawImage(img, ...a) {
      real.drawImage(img, ...a);
      let sx = 0, sy = 0, sw = img.width || img.naturalWidth || img.displayWidth, sh = img.height || img.naturalHeight || img.displayHeight, dx, dy, dw, dh;
      if (a.length === 2) { [dx, dy] = a; dw = sw; dh = sh; } else if (a.length === 4) { [dx, dy, dw, dh] = a; } else { [sx, sy, sw, sh, dx, dy, dw, dh] = a; }
      if (!sw || !sh || !dw || !dh) return;
      if (!plain()) { rec().dirty = true; return; }
      const M = vmul(T(), [dw / sw, 0, 0, dh / sh, dx - sx * dw / sw, dy - sy * dh / sh]), sub = REC.get(img);
      if (sub && !sub.dirty && sub.items.length) { push({ k: 'group', rec: sub, M, src: [sx, sy, sw, sh], full: sx <= 0 && sy <= 0 && sw >= img.width && sh >= img.height }); return; }
      if (sub && !sub.dirty && !sub.items.length) return;
      // immagine vera (o gruppo non descrivibile): ne copio subito i pixel, la tela potrà essere riusata
      const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(sw)); c.height = Math.max(1, Math.round(sh));
      const x = c.getContext('2d'); x.drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
      push({ k: 'img', url: imgUrl(c), w: c.width, h: c.height, M: vmul(M, [sw / c.width, 0, 0, sh / c.height, sx, sy]) });
    },
    fillText(t, x, y, mw) { mw === undefined ? real.fillText(t, x, y) : real.fillText(t, x, y, mw); const st = style(real.fillStyle, 'fill'); if (st && !st.raster) push({ k: 'text', t: String(t), M: vmul(T(), [1, 0, 0, 1, x, y]), font: real.font, st }); },
    strokeText(t, x, y, mw) { mw === undefined ? real.strokeText(t, x, y) : real.strokeText(t, x, y, mw); },
    createLinearGradient(x0, y0, x1, y1) { const g = real.createLinearGradient(x0, y0, x1, y1); const info = { t: 'lin', c: [x0, y0, x1, y1], stops: [] }; GRADI.set(g, info); g.addColorStop = (o, c) => { CanvasGradient.prototype.addColorStop.call(g, o, c); info.stops.push([o, c]); }; return g; },
    createRadialGradient(x0, y0, r0, x1, y1, r1) { const g = real.createRadialGradient(x0, y0, r0, x1, y1, r1); const info = { t: 'rad', c: [x0, y0, r0, x1, y1, r1], stops: [] }; GRADI.set(g, info); g.addColorStop = (o, c) => { CanvasGradient.prototype.addColorStop.call(g, o, c); info.stops.push([o, c]); }; return g; },
  };
  const own = new Map();
  return new Proxy(real, {
    get(t, k) { if (own.has(k)) return own.get(k); if (Object.prototype.hasOwnProperty.call(H, k)) return H[k]; const v = t[k]; return typeof v === 'function' ? v.bind(t) : v; },
    set(t, k, v) { if (typeof v === 'function' || !(k in t)) own.set(k, v); else t[k] = v; return true; },
    deleteProperty(t, k) { own.delete(k); return true; },
    has(t, k) { return own.has(k) || k in t; },
  });
}
// pdf.js crea così le tele di appoggio (gruppi trasparenti, motivi, maschere)
class RecCanvasFactory {
  constructor() { }
  create(w, h) { if (w <= 0 || h <= 0) throw new Error('Invalid canvas size'); const c = document.createElement('canvas'); c.width = w; c.height = h; return { canvas: c, context: recCtx(c, c.getContext('2d', { willReadFrequently: true })) }; }
  reset(cc, w, h) { if (!cc.canvas) throw new Error('Canvas is not specified'); cc.canvas.width = w; cc.canvas.height = h; newRec(cc.canvas); }
  destroy(cc) { if (cc.canvas) { cc.canvas.width = cc.canvas.height = 0; } cc.canvas = null; cc.context = null; }
  getNoAlphaContext(canvas) { return MAINCTX.get(canvas) || canvas.getContext('2d', { alpha: false }); }
}
const MAINCTX = new WeakMap();
function colorAlpha(s) { const m = /rgba?\(([^)]*)\)/i.exec(s); if (m) { const p = m[1].split(/[\s,\/]+/).filter(Boolean); return p.length >= 4 ? parseFloat(p[3]) * (/%$/.test(p[3]) ? 0.01 : 1) : 1; } if (/^#[0-9a-f]{8}$/i.test(s)) return parseInt(s.slice(7), 16) / 255; if (s === 'transparent') return 0; return 1; }
function cmdsBox(cmds) { let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const c of cmds) for (let i = 1; i < c.length; i += 2) { x0 = Math.min(x0, c[i]); x1 = Math.max(x1, c[i]); y0 = Math.min(y0, c[i + 1]); y1 = Math.max(y1, c[i + 1]); } return [x0, y0, x1, y1]; }
// sfumatura nello spazio della pagina (le coordinate della tela valgono con la trasformazione di quel momento)
function gradDevice(g, m) {
  if (g.t === 'lin') {
    const [x0, y0, x1, y1] = g.c, p0 = vap(m, x0, y0), p1 = vap(m, x1, y1);
    // le linee di uguale colore restano parallele: tengo la direzione giusta anche con trasformazioni oblique
    const u = [-(y1 - y0), x1 - x0], ud = [m[0] * u[0] + m[2] * u[1], m[1] * u[0] + m[3] * u[1]], nl = Math.hypot(ud[0], ud[1]);
    let q1 = p1; if (nl > 1e-9) { const n = [ud[1] / nl, -ud[0] / nl], v = [p1[0] - p0[0], p1[1] - p0[1]], k = v[0] * n[0] + v[1] * n[1]; q1 = [p0[0] + n[0] * k, p0[1] + n[1] * k]; }
    return { t: 'lin', a: p0, b: q1, stops: g.stops.slice() };
  }
  const [x0, y0, r0, x1, y1, r1] = g.c, s = vscale(m), f = vap(m, x0, y0), c = vap(m, x1, y1), R = Math.max(1e-6, r1 * s), fr = r0 * s;
  let stops = g.stops.slice();
  if (fr > 0 && fr < R) { const k = fr / R; stops = stops.map(([o, col]) => [k + o * (1 - k), col]); }
  return { t: 'rad', c, f, r: R, stops };
}
function imgUrl(c) {
  try { const x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) if (d[i] < 255) return c.toDataURL('image/png'); return c.toDataURL('image/jpeg', 0.92); } catch (e) { return c.toDataURL('image/png'); }
}
// ---------- da registrazione a SVG ----------
const n3 = v => { const r = Math.round(v * 1000) / 1000; return Object.is(r, -0) ? '0' : String(r); };
const dOf = cmds => cmds.map(c => c[0] + (c.length > 1 ? c.slice(1).map(n3).join(' ') : '')).join('');
const xmlEsc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]);
const mStr = m => `matrix(${m.map(n3).join(' ')})`;
function cssCol(c) { return /rgba?\(/i.test(c) ? c.replace(/rgba\(([^,]+),([^,]+),([^,]+),[^)]*\)/i, 'rgb($1,$2,$3)') : c.length === 9 ? c.slice(0, 7) : c; }
// colore o sfumatura; A porta le coordinate della tela registrata nello spazio della pagina
function svgPaint(st, out, A) {
  if (st.c) return { paint: cssCol(st.c), a: colorAlpha(st.c) };
  const g = st.g, id = 'g' + (++out.n), stops = g.stops.map(([o, c]) => { const a = colorAlpha(c); return `<stop offset="${n3(clamp(o, 0, 1))}" stop-color="${xmlEsc(cssCol(c))}"${a < 1 ? ` stop-opacity="${n3(a)}"` : ''}/>`; }).join('');
  if (g.t === 'lin') { const p = vap(A, g.a[0], g.a[1]), q = vap(A, g.b[0], g.b[1]); out.defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${n3(p[0])}" y1="${n3(p[1])}" x2="${n3(q[0])}" y2="${n3(q[1])}">${stops}</linearGradient>`); }
  else { const c = vap(A, g.c[0], g.c[1]), f = vap(A, g.f[0], g.f[1]); out.defs.push(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${n3(c[0])}" cy="${n3(c[1])}" r="${n3(g.r * vscale(A))}" fx="${n3(f[0])}" fy="${n3(f[1])}">${stops}</radialGradient>`); }
  return { paint: `url(#${id})`, a: 1 };
}
// i ritagli sono condivisi tra gli elementi: un id per ritaglio e per trasformazione
function clipId(c, out, A) { const k = A.join(','); c.ids = c.ids || new Map(); if (!c.ids.has(k)) { const id = 'c' + (++out.n); c.ids.set(k, id); out.defs.push(`<clipPath id="${id}" clipPathUnits="userSpaceOnUse"><path d="${dOf(vxf(c.d, A))}"${c.rule === 'evenodd' ? ' clip-rule="evenodd"' : ''}/></clipPath>`); } return c.ids.get(k); }
// tutto viene riportato nello spazio della pagina (anche spessori e tratteggi): niente trasformazioni annidate
function recSvg(rec, out, depth, A) {
  if (depth > 40) return '';
  let s = '', i = 0; const items = rec.items, S = vscale(A);
  const key = cl => cl.map(c => clipId(c, out, A)).join(',');
  while (i < items.length) {
    const cl = items[i].clip, k0 = key(cl); let j = i + 1; while (j < items.length && key(items[j].clip) === k0) j++;
    let body = '';
    for (let q = i; q < j; q++) {
      const it = items[q], blend = it.op && it.op !== 'source-over' ? ` style="mix-blend-mode:${it.op}"` : '';
      if (it.k === 'fill') {
        // riempimenti uguali in fila (per esempio le lettere di una riga) diventano un solo tracciato
        let d = dOf(vxf(it.d, A)); while (q + 1 < j) { const nx = items[q + 1]; if (nx.k !== 'fill' || nx.rule !== it.rule || nx.alpha !== it.alpha || nx.op !== it.op || !it.st.c || nx.st.c !== it.st.c) break; d += dOf(vxf(nx.d, A)); q++; }
        const p = svgPaint(it.st, out, A), a = p.a * it.alpha;
        body += `<path d="${d}" fill="${xmlEsc(p.paint)}"${a < 1 ? ` fill-opacity="${n3(a)}"` : ''}${it.rule === 'evenodd' ? ' fill-rule="evenodd"' : ''}${blend}/>`;
      } else if (it.k === 'stroke') {
        const p = svgPaint(it.st, out, A), a = p.a * it.alpha;
        body += `<path d="${dOf(vxf(it.d, A))}" fill="none" stroke="${xmlEsc(p.paint)}" stroke-width="${n3(it.w * S)}"${a < 1 ? ` stroke-opacity="${n3(a)}"` : ''}${it.cap !== 'butt' ? ` stroke-linecap="${it.cap}"` : ''}${it.join !== 'miter' ? ` stroke-linejoin="${it.join}"` : ''}${it.miter !== 10 ? ` stroke-miterlimit="${n3(it.miter)}"` : ''}${it.dash.length ? ` stroke-dasharray="${it.dash.map(v => n3(v * S)).join(' ')}"${it.off ? ` stroke-dashoffset="${n3(it.off * S)}"` : ''}` : ''}${blend}/>`;
      } else if (it.k === 'img') {
        body += `<image width="${it.w}" height="${it.h}" preserveAspectRatio="none" transform="${mStr(vmul(A, it.M))}" xlink:href="${it.url}"${it.alpha < 1 ? ` opacity="${n3(it.alpha)}"` : ''}${blend}/>`;
      } else if (it.k === 'group') {
        const A2 = vmul(A, it.M); let inner = recSvg(it.rec, out, depth + 1, A2); if (!inner) continue;
        if (!it.full) { const [sx, sy, sw, sh] = it.src, id = 'c' + (++out.n); out.defs.push(`<clipPath id="${id}" clipPathUnits="userSpaceOnUse"><path d="${dOf(vxf([['M', sx, sy], ['L', sx + sw, sy], ['L', sx + sw, sy + sh], ['L', sx, sy + sh], ['Z']], A2))}"/></clipPath>`); inner = `<g clip-path="url(#${id})">${inner}</g>`; }
        body += it.alpha < 1 || blend ? `<g${it.alpha < 1 ? ` opacity="${n3(it.alpha)}"` : ''}${blend}>${inner}</g>` : inner;
      } else if (it.k === 'text') {
        // testo con un carattere che il PDF non contiene: resta testo modificabile
        let t = it.t; while (q + 1 < j) { const nx = items[q + 1]; if (nx.k !== 'text' || nx.font !== it.font || nx.st.c !== it.st.c || Math.abs(nx.M[5] - it.M[5]) > 0.5 || nx.M[0] !== it.M[0]) break; t += nx.t; q++; }
        const fm = /(\d+(?:\.\d+)?)px\s+(.*)$/.exec(it.font || ''), size = fm ? +fm[1] : 12, fam = fm ? fm[2].split(',').map(f => f.trim().replace(/^["']|["']$/g, '')).filter(f => !/^g_d\d/.test(f)).join(', ') || 'sans-serif' : 'sans-serif', bold = /\b(bold|[6-9]00)\b/.test(it.font || ''), ital = /\bitalic\b/.test(it.font || '');
        const p = svgPaint(it.st, out, A), a = p.a * it.alpha, M = vmul(A, it.M), k = vscale(M);
        // la scala va nella dimensione del carattere, così il testo resta comodo da modificare
        const R = k ? [M[0] / k, M[1] / k, M[2] / k, M[3] / k, M[4], M[5]] : M;
        body += `<text transform="${mStr(R)}" font-family="${xmlEsc(fam)}" font-size="${n3(size * k)}"${bold ? ' font-weight="bold"' : ''}${ital ? ' font-style="italic"' : ''} fill="${xmlEsc(p.paint)}"${a < 1 ? ` fill-opacity="${n3(a)}"` : ''}${blend}>${xmlEsc(t)}</text>`;
      }
    }
    for (let k = cl.length - 1; k >= 0; k--) body = `<g clip-path="url(#${clipId(cl[k], out, A)})">${body}</g>`;
    s += body; i = j;
  }
  return s;
}
// una pagina del PDF → SVG (in punti tipografici, come prima)
async function pdfPageToSvg(page) {
  const vp1 = page.getViewport({ scale: 1 }), W = vp1.width, H = vp1.height;
  const sc = Math.max(1, Math.min(3, Math.sqrt(16e6 / Math.max(1, W * H)))), vp = page.getViewport({ scale: sc });
  const canvas = document.createElement('canvas'); canvas.width = Math.ceil(vp.width); canvas.height = Math.ceil(vp.height);
  const ctx = recCtx(canvas, canvas.getContext('2d', { willReadFrequently: true })); MAINCTX.set(canvas, ctx);
  window.Path2D = RecPath2D;
  try { await page.render({ canvas, canvasContext: ctx, viewport: vp, background: 'rgba(0,0,0,0)', annotationMode: 0 }).promise; }
  finally { window.Path2D = NativePath2D; }
  const out = { defs: [], n: 0 }, body = recSvg(REC.get(canvas), out, 0, [W / vp.width, 0, 0, H / vp.height, 0, 0]);
  if (!body) throw new Error('pagina vuota');
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${n3(W)}" height="${n3(H)}" viewBox="0 0 ${n3(W)} ${n3(H)}"><defs>${out.defs.join('')}</defs>${body}</svg>`;
}
async function pdfOpenDoc(buf) {
  const lib = await loadPdfJs();
  return lib.getDocument({ data: new Uint8Array(buf), isEvalSupported: false, disableFontFace: true, useSystemFonts: false, enableXfa: false, CanvasFactory: RecCanvasFactory }).promise;
}

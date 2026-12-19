// ===== fotoV — regolazioni, filtri, correzione, operazioni su livelli, immagine e selezione =====

// ---------- correzione (fusione di Poisson) ----------
function solveMembrane(diff, inside, w, h, iters) {
  // diff: Float32Array(w*h*4) valori fissi fuori, stima iniziale dentro; risolve Laplace dentro
  if (w * h > 3600 && w > 8 && h > 8) {
    const w2 = Math.ceil(w / 2), h2 = Math.ceil(h / 2), in2 = new Uint8Array(w2 * h2), d2 = new Float32Array(w2 * h2 * 4);
    for (let y = 0; y < h2; y++) for (let x = 0; x < w2; x++) {
      let allIn = true, n = 0; const acc = [0, 0, 0, 0];
      for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) { const X = 2 * x + dx, Y = 2 * y + dy; if (X >= w || Y >= h) continue; const i = Y * w + X; if (!inside[i]) { allIn = false; n++; for (let c = 0; c < 4; c++) acc[c] += diff[i * 4 + c]; } }
      const k = y * w2 + x; in2[k] = allIn ? 1 : 0; if (!allIn) for (let c = 0; c < 4; c++) d2[k * 4 + c] = acc[c] / n;
    }
    // stima iniziale grossolana dentro: media dei bordi
    seedMean(d2, in2, w2, h2); solveMembrane(d2, in2, w2, h2, iters);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!inside[i]) continue; const k = (Math.min(h2 - 1, y >> 1)) * w2 + Math.min(w2 - 1, x >> 1); for (let c = 0; c < 4; c++) diff[i * 4 + c] = d2[k * 4 + c]; }
  }
  const om = 1.85;
  for (let it = 0; it < iters; it++) {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (!inside[i]) continue;
      for (let c = 0; c < 4; c++) {
        let s = 0, n = 0;
        if (x > 0) { s += diff[(i - 1) * 4 + c]; n++; } if (x < w - 1) { s += diff[(i + 1) * 4 + c]; n++; }
        if (y > 0) { s += diff[(i - w) * 4 + c]; n++; } if (y < h - 1) { s += diff[(i + w) * 4 + c]; n++; }
        if (n) { const j = i * 4 + c; diff[j] += om * (s / n - diff[j]); }
      }
    }
  }
}
function seedMean(diff, inside, w, h) { const acc = [0, 0, 0, 0]; let n = 0; for (let i = 0; i < w * h; i++) if (!inside[i]) { n++; for (let c = 0; c < 4; c++) acc[c] += diff[i * 4 + c]; } if (!n) return; for (let i = 0; i < w * h; i++) if (inside[i]) for (let c = 0; c < 4; c++) diff[i * 4 + c] = acc[c] / n; }
function healRegion(L, bb, mask, off, ts) {
  const W = L.c.width, H = L.c.height, lx = cx(L.c), R0 = rInter(rPad(bb, 3), Rc(0, 0, W, H)); if (!R0) return false;
  const w = R0.w, h = R0.h, n = w * h, m2 = new Float32Array(n), inside = new Uint8Array(n);
  for (let y = 0; y < bb.h; y++) for (let x = 0; x < bb.w; x++) { const X = bb.x + x - R0.x, Y = bb.y + y - R0.y; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const v = mask[y * bb.w + x]; m2[Y * w + X] = v; if (v > 0.003) inside[Y * w + X] = 1; }
  for (let x = 0; x < w; x++) { inside[x] = 0; inside[(h - 1) * w + x] = 0; } for (let y = 0; y < h; y++) { inside[y * w] = 0; inside[y * w + w - 1] = 0; }
  const dst = lx.getImageData(R0.x, R0.y, w, h);
  if (!off) off = autoOffset(L, R0, inside, dst.data); if (!off) return false;
  const sr = rShift(R0, -off[0], -off[1]); if (sr.x < 0 || sr.y < 0 || sr.x + sr.w > W || sr.y + sr.h > H) { if (!rInter(sr, Rc(0, 0, W, H))) return false; }
  const src = getImageDataClamped(lx, sr, W, H), d = dst.data, s = src.data, diff = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) for (let c = 0; c < 4; c++) diff[i * 4 + c] = inside[i] ? 0 : d[i * 4 + c] - s[i * 4 + c];
  seedMean(diff, inside, w, h); solveMembrane(diff, inside, w, h, 60);
  for (let i = 0; i < n; i++) { const a = m2[i]; if (!a) continue; for (let c = 0; c < 4; c++) { const j = i * 4 + c, v = clamp(s[j] + diff[j], 0, 255); d[j] = d[j] + (v - d[j]) * a; } }
  ts.touch(R0); lx.putImageData(dst, R0.x, R0.y); return true;
}
function getImageDataClamped(x, r, W, H) { // fuori dalla tela ripete il bordo
  const ir = rInter(r, Rc(0, 0, W, H)); const out = new ImageData(r.w, r.h); if (!ir) return out;
  const part = x.getImageData(ir.x, ir.y, ir.w, ir.h).data, o = out.data;
  for (let y = 0; y < r.h; y++) for (let xx = 0; xx < r.w; xx++) { const sx = clamp(r.x + xx, ir.x, ir.x + ir.w - 1) - ir.x, sy = clamp(r.y + y, ir.y, ir.y + ir.h - 1) - ir.y, j = (sy * ir.w + sx) * 4, k = (y * r.w + xx) * 4; o[k] = part[j]; o[k + 1] = part[j + 1]; o[k + 2] = part[j + 2]; o[k + 3] = part[j + 3]; }
  return out;
}
// sceglie da dove copiare: la zona vicina il cui contorno somiglia di più
function autoOffset(L, R0, inside, dd) {
  const w = R0.w, h = R0.h, band = [];
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (inside[i]) continue; let near = false; for (let dy = -2; dy <= 2 && !near; dy++) for (let dx = -2; dx <= 2; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < w && Y < h && inside[Y * w + X]) { near = true; break; } } if (near) band.push(i); }
  if (!band.length) return null;
  let ix0 = w, iy0 = h, ix1 = 0, iy1 = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (inside[y * w + x]) { ix0 = Math.min(ix0, x); ix1 = Math.max(ix1, x); iy0 = Math.min(iy0, y); iy1 = Math.max(iy1, y); }
  const sz = Math.max(ix1 - ix0 + 1, iy1 - iy0 + 1, 4), W = L.c.width, H = L.c.height, dists = [1.1, 1.6, 2.3].map(k => Math.round(sz * k + 3));
  const maxD = dists[dists.length - 1], win = rInter(rPad(R0, maxD + 2), Rc(0, 0, W, H)); if (!win) return null;
  const wd = cx(L.c).getImageData(win.x, win.y, win.w, win.h).data;
  let best = null, bestE = Infinity;
  for (const dist of dists) for (let k = 0; k < 16; k++) {
    const a = k * Math.PI / 8, dx = Math.round(Math.cos(a) * dist), dy = Math.round(Math.sin(a) * dist);
    const sx0 = R0.x - dx, sy0 = R0.y - dy; if (sx0 < 0 || sy0 < 0 || sx0 + w > W || sy0 + h > H) continue;
    let e = 0; for (const i of band) { const x = i % w, y = (i / w) | 0, j = i * 4, q = ((sy0 + y - win.y) * win.w + (sx0 + x - win.x)) * 4; for (let c = 0; c < 4; c++) { const t = dd[j + c] - wd[q + c]; e += t * t; } }
    e = e / band.length * (1 + dist / (sz * 10)); if (e < bestE) { bestE = e; best = [dx, dy]; }
  }
  return best;
}

// ---------- regolazioni: anteprima su una copia, poi applica ----------
function adjRegion(L) { const b = D.sel ? rInter(D.sel.b, layerRect(L)) : layerRect(L); return b ? rShift(b, -L.x, -L.y) : null; }
// ---------- regolazioni e filtri: anteprima su una copia ridotta, risultato pieno in sottofondo ----------
let ADJS = null;
const viewKey = () => [V.z, V.cx, V.cy, V.w, V.h, V.dpr].join(',');
function visibleDocRect() { const [x0, y0] = s2d(0, 0), [x1, y1] = s2d(V.w, V.h); return rInter(Rc(Math.floor(x0) - 2, Math.floor(y0) - 2, Math.ceil(x1 - x0) + 4, Math.ceil(y1 - y0) + 4), docRect()); }
// copia RGBA di un rettangolo di una tela, con il bordo replicato di p pixel (per i filtri che guardano i vicini)
function paddedData(src, r, p) {
  if (!p) return { data: cx(src).getImageData(r.x, r.y, r.w, r.h).data, sw: r.w, sh: r.h };
  const sw = r.w + 2 * p, sh = r.h + 2 * p, ext = rInter(rPad(r, p), Rc(0, 0, src.width, src.height)), t = newCanvas(sw, sh), x = cx(t);
  x.imageSmoothingEnabled = false;
  const ox = ext.x - (r.x - p), oy = ext.y - (r.y - p), rw = sw - ox - ext.w, bh = sh - oy - ext.h;
  x.drawImage(src, ext.x, ext.y, ext.w, ext.h, ox, oy, ext.w, ext.h);
  if (ox > 0) x.drawImage(t, ox, oy, 1, ext.h, 0, oy, ox, ext.h);
  if (rw > 0) x.drawImage(t, ox + ext.w - 1, oy, 1, ext.h, ox + ext.w, oy, rw, ext.h);
  if (oy > 0) x.drawImage(t, 0, oy, sw, 1, 0, 0, sw, oy);
  if (bh > 0) x.drawImage(t, 0, oy + ext.h - 1, sw, 1, 0, oy + ext.h, sw, bh);
  return { data: x.getImageData(0, 0, sw, sh).data, sw, sh };
}
// selezione come alfa (0-255) di un rettangolo del documento
function selAlpha(S, rr) { const a = new Uint8Array(rr.w * rr.h); for (let y = 0; y < rr.h; y++) { const sy = rr.y + y; if (sy < 0 || sy >= S.h) continue; const x0 = Math.max(0, rr.x), x1 = Math.min(S.w, rr.x + rr.w); if (x1 > x0) a.set(S.m.subarray(sy * S.w + x0, sy * S.w + x1), y * rr.w + (x0 - rr.x)); } return a; }
// livelli composti in una tela ridotta che copre va (coordinate del documento)
function proxyComposite(layers, va, sx, sy, pw, ph) { const c = newCanvas(pw, ph); if (!layers.length) return c; const x = cx(c); x.setTransform(sx, 0, 0, sy, -va.x * sx, -va.y * sy); composeInto(x, va, layers, false); x.setTransform(1, 0, 0, 1, 0, 0); return c; }
class AdjSession {
  constructor(L, label, quick) { this.L = L; this.label = label; this.r = adjRegion(L); if (!this.r) throw new Error('niente da modificare nella selezione'); this.spec = null; if (quick) return; ADJS = this; this.build(); }
  build() {
    const L = this.L, i = layerIndex(L), va = visibleDocRect() || docRect();
    let k = Math.min(1, V.z * V.dpr); const MAXP = 2.6e6; if (va.w * va.h * k * k > MAXP) k = Math.sqrt(MAXP / (va.w * va.h));
    const pw = Math.max(1, Math.round(va.w * k)), ph = Math.max(1, Math.round(va.h * k)), sx = pw / va.w, sy = ph / va.h;
    Object.assign(this, { va, k: Math.min(sx, sy), sx, sy, pw, ph, key: viewKey() });
    this.below = proxyComposite(D.layers.slice(0, i), va, sx, sy, pw, ph);
    this.above = i < D.layers.length - 1 ? proxyComposite(D.layers.slice(i + 1), va, sx, sy, pw, ph) : null;
    const b = newCanvas(pw, ph), bx = cx(b); bx.setTransform(sx, 0, 0, sy, -va.x * sx, -va.y * sy); bx.drawImage(L.c, L.x, L.y); bx.setTransform(1, 0, 0, 1, 0, 0); this.base = b;
    this.mask = null;
    if (L.mask && L.mask.on) { const M = L.mask, m = newCanvas(pw, ph), mx = cx(m); mx.setTransform(sx, 0, 0, sy, -va.x * sx, -va.y * sy); if (M.def) { mx.fillStyle = '#fff'; mx.fillRect(va.x, va.y, va.w, va.h); mx.clearRect(M.x, M.y, M.c.width, M.c.height); } mx.drawImage(M.c, M.x, M.y); this.mask = m; }
    const rr = rInter(rShift(this.r, L.x, L.y), va);
    this.rp = rr ? rInter(Rc(Math.floor((rr.x - va.x) * sx), Math.floor((rr.y - va.y) * sy), Math.ceil(rr.w * sx) + 1, Math.ceil(rr.h * sy) + 1), Rc(0, 0, pw, ph)) : null;
    this.selA = null;
    if (this.rp && D.sel) { const S = D.sel, c = newCanvas(pw, ph), x = cx(c); x.setTransform(sx, 0, 0, sy, -va.x * sx, -va.y * sy); x.drawImage(selCanvas(S), S.b.x, S.b.y); const rp = this.rp, dd = x.getImageData(rp.x, rp.y, rp.w, rp.h).data, a = new Uint8Array(rp.w * rp.h); for (let q = 0; q < a.length; q++) a[q] = dd[q * 4 + 3]; this.selA = a; }
    this.orig = { data: this.rp ? cx(b).getImageData(this.rp.x, this.rp.y, this.rp.w, this.rp.h).data : new Uint8ClampedArray(4) };
    this.out = newCanvas(pw, ph);
  }
  run(spec) {
    if (spec) this.spec = spec; if (!this.spec) return;
    if (this.key !== viewKey()) this.build();
    const o = this.out, ox = cx(o), rp = this.rp; ox.clearRect(0, 0, o.width, o.height); ox.drawImage(this.base, 0, 0);
    if (rp) {
      const pad = kernPad(this.spec, this.k), { data, sw, sh } = paddedData(this.base, rp, pad);
      const env = { k: this.k, ox: this.va.x * this.sx + rp.x, oy: this.va.y * this.sy + rp.y, dw: D.w * this.sx, dh: D.h * this.sy, canvas: newCanvas, filter: hasFilter };
      ox.putImageData(new ImageData(kernRun(this.spec, data, sw, sh, pad, rp.w, rp.h, env, this.selA), rp.w, rp.h), rp.x, rp.y);
    }
    if (this.mask) { ox.globalCompositeOperation = 'destination-in'; ox.drawImage(this.mask, 0, 0); ox.globalCompositeOperation = 'source-over'; }
    this.show();
  }
  show() { const L = this.L; FLOAT = { pv: true, L, c: this.out, below: this.below, above: this.above, va: this.va, opacity: L.opacity, blend: L.blend }; requestDraw(); }
  hide() { if (FLOAT && FLOAT.pv) FLOAT = null; requestDraw(); }
  end() { if (ADJS === this) ADJS = null; if (FLOAT && FLOAT.pv) FLOAT = null; requestDraw(); }
  cancel() { this.end(); }
  // risultato pieno: calcolato in sottofondo con la barra di avanzamento, poi registrato nella cronologia
  async apply() {
    const L = this.L, r = this.r, spec = this.spec; if (!spec) { this.end(); return; }
    const pad = kernPad(spec, 1), { data, sw, sh } = paddedData(L.c, r, pad), rr = rShift(r, L.x, L.y);
    const sel = D.sel ? selAlpha(D.sel, rr) : null, env = { k: 1, ox: rr.x, oy: rr.y, dw: D.w, dh: D.h };
    let out;
    try { out = await runKernelJob(this.label, spec, data, sw, sh, pad, r.w, r.h, env, sel); }
    catch (e) { this.end(); toast(e && e.message === 'annullato' ? 'Annullato' : 'Non riuscito: ' + (e && e.message || e), 2000); return; }
    const ts = layerTiles(L, 'px'); ts.touch(r); cx(L.c).putImageData(new ImageData(out, r.w, r.h), r.x, r.y); bump(L); ts.commit(this.label);
    this.end(); invalidate(rr);
  }
}
// calcolo pieno: nel lavoratore in sottofondo se c'è, altrimenti qui
async function runKernelJob(label, spec, data, sw, sh, pad, w, h, env, sel) {
  if (await Work.ready()) {
    const tr = [data.buffer]; if (sel) tr.push(sel.buffer);
    const r = await busyJob(label, kernHeavy(spec), prog => Work.call({ op: 'kernel', spec, src: data.buffer, sw, sh, pad, w, h, env, sel: sel ? sel.buffer : null }, tr, prog));
    return new Uint8ClampedArray(r.out);
  }
  toast('Elaboro ' + label + '…', 1500); await nextFrame();
  return kernRun(spec, data, sw, sh, pad, w, h, Object.assign({}, env, { canvas: newCanvas, filter: hasFilter }), sel);
}
function drawHist(canvas, h, color) { const x = canvas.getContext('2d'), W = canvas.width, H = canvas.height; x.clearRect(0, 0, W, H); let mx = 1; for (let i = 0; i < 256; i++) mx = Math.max(mx, h[i]); const lg = v => Math.sqrt(v / mx); x.fillStyle = color || 'rgba(205,198,255,.75)'; for (let i = 0; i < 256; i++) { const v = lg(h[i]) * H; x.fillRect(i * W / 256, H - v, Math.ceil(W / 256), v); } }

// definizioni: html dei controlli, funzione dai parametri
const sl = (k, label, min, max, val, step = 1, unit = '') => `<div class="row frow"><span class="lb">${label}</span><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${val}"><div class="fld fnum"><input data-v="${k}" value="${val}" inputmode="decimal">${unit ? `<span>${unit}</span>` : ''}</div></div>`;
const ADJ = {
  bc: { title: 'Luminosità/Contrasto', body: () => sl('b', 'Luminosità', -150, 150, 0) + sl('c', 'Contrasto', -50, 100, 0), fn: p => { const g = Math.pow(2, -p.b / 100), f = p.c >= 0 ? 1 + p.c / 45 : 1 + p.c / 100; const t = mkLut(v => { const u = Math.pow(v / 255, g) * 255; return 128 + (u - 128) * f; }); return { k: 'lut', luts: [t, t, t] }; } },
  levels: {
    title: 'Livelli', wide: true,
    body: () => `<div class="row"><span class="lb">Canale</span><div class="seg" id="lvCh"><button data-c="rgb" class="on">RGB</button><button data-c="r">Rosso</button><button data-c="g">Verde</button><button data-c="b">Blu</button></div><button class="btn" id="lvAuto" style="margin-left:auto">Automatico</button></div><canvas id="lvH" width="512" height="120" class="fhist"></canvas>` + sl('ib', 'Nero in entrata', 0, 253, 0) + sl('g', 'Mezzitoni (gamma)', 0.1, 9.99, 1, 0.01) + sl('iw', 'Bianco in entrata', 2, 255, 255) + sl('ob', 'Nero in uscita', 0, 255, 0) + sl('ow', 'Bianco in uscita', 0, 255, 255),
    init(d, ctl) {
      const st = { rgb: { ib: 0, g: 1, iw: 255, ob: 0, ow: 255 }, r: null, g: null, b: null }; let ch = 'rgb'; ctl.state = st;
      const show = () => { const v = st[ch] || { ib: 0, g: 1, iw: 255, ob: 0, ow: 255 }; Object.entries(v).forEach(([k, x]) => ctl.set(k, x)); drawHist(d.querySelector('#lvH'), histogram(ctl.pv.orig.data, ch === 'rgb' ? 'l' : ch), ch === 'r' ? '#ff6b6b' : ch === 'g' ? '#35d49a' : ch === 'b' ? '#5b8cff' : null); };
      d.querySelector('#lvCh').onclick = e => { const b = e.target.closest('button'); if (!b) return; ch = b.dataset.c; d.querySelectorAll('#lvCh button').forEach(x => x.classList.toggle('on', x === b)); show(); };
      ctl.onChange = p => { st[ch] = { ib: p.ib, g: p.g, iw: p.iw, ob: p.ob, ow: p.ow }; };
      d.querySelector('#lvAuto').onclick = () => { for (const c of ['r', 'g', 'b']) { const [a, b] = clipPoints(histogram(ctl.pv.orig.data, c), 0.001); st[c] = { ib: a, g: 1, iw: b, ob: 0, ow: 255 }; } st.rgb = { ib: 0, g: 1, iw: 255, ob: 0, ow: 255 }; ch = 'rgb'; d.querySelectorAll('#lvCh button').forEach(x => x.classList.toggle('on', x.dataset.c === 'rgb')); show(); ctl.update(); };
      show();
    },
    fn: (p, ctl) => { const st = ctl.state, L = k => { const v = st[k]; return v ? levelsLut(v.ib, v.g, v.iw, v.ob, v.ow) : mkLut(x => x); }, M = L('rgb'), ch = [L('r'), L('g'), L('b')].map(t => mkLut(v => M[t[v]])); return { k: 'lut', luts: ch }; },
  },
  curves: {
    title: 'Curve', wide: true,
    body: () => `<div class="row"><span class="lb">Canale</span><div class="seg" id="cvCh"><button data-c="rgb" class="on">RGB</button><button data-c="r">Rosso</button><button data-c="g">Verde</button><button data-c="b">Blu</button></div><button class="btn" id="cvReset" style="margin-left:auto">Ripristina</button></div><div class="fcurve"><canvas id="cvC" width="512" height="512"></canvas></div><p class="note">Trascina la curva per aggiungere punti; trascina un punto fuori dal riquadro per eliminarlo.</p>`,
    init(d, ctl) {
      const st = { rgb: [[0, 0], [255, 255]], r: [[0, 0], [255, 255]], g: [[0, 0], [255, 255]], b: [[0, 0], [255, 255]] }; let ch = 'rgb'; ctl.state = st;
      const cv = d.querySelector('#cvC'), x = cv.getContext('2d'), hist = {}; ['l', 'r', 'g', 'b'].forEach(k => hist[k] = histogram(ctl.pv.orig.data, k));
      const draw = () => {
        x.clearRect(0, 0, 512, 512); const hc = document.createElement('canvas'); hc.width = 512; hc.height = 512; drawHist(hc, hist[ch === 'rgb' ? 'l' : ch], 'rgba(255,255,255,.12)'); x.drawImage(hc, 0, 0);
        x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = 1; x.beginPath(); for (let k = 1; k < 4; k++) { x.moveTo(k * 128, 0); x.lineTo(k * 128, 512); x.moveTo(0, k * 128); x.lineTo(512, k * 128); } x.stroke();
        x.strokeStyle = 'rgba(255,255,255,.25)'; x.beginPath(); x.moveTo(0, 512); x.lineTo(512, 0); x.stroke();
        const lut = curveLut(st[ch]); x.strokeStyle = ch === 'r' ? '#ff6b6b' : ch === 'g' ? '#35d49a' : ch === 'b' ? '#5b8cff' : '#ff4fd8'; x.lineWidth = 3; x.beginPath(); for (let v = 0; v < 256; v++) { const px = v * 2, py = 512 - lut[v] * 2; v ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke();
        st[ch].forEach(([a, b]) => { x.fillStyle = '#fff'; x.strokeStyle = '#000'; x.lineWidth = 1.5; x.beginPath(); x.rect(a * 2 - 6, 512 - b * 2 - 6, 12, 12); x.fill(); x.stroke(); });
      };
      let drag = -1;
      const pos = e => { const r = cv.getBoundingClientRect(); return [clamp((e.clientX - r.left) / r.width * 255, -40, 295), clamp(255 - (e.clientY - r.top) / r.height * 255, -40, 295)]; };
      cv.addEventListener('pointerdown', e => { const [a, b] = pos(e), pts = st[ch]; drag = pts.findIndex(p => Math.hypot(p[0] - a, p[1] - b) < 10); if (drag < 0) { pts.push([clamp(a, 0, 255), clamp(b, 0, 255)]); pts.sort((p, q) => p[0] - q[0]); drag = pts.findIndex(p => p[0] === clamp(a, 0, 255)); } cv.setPointerCapture(e.pointerId); draw(); ctl.update(); });
      cv.addEventListener('pointermove', e => { if (drag < 0) return; const [a, b] = pos(e), pts = st[ch]; const out = a < -20 || a > 275 || b < -20 || b > 275; if (out && pts.length > 2 && drag > 0 && drag < pts.length - 1) { pts.splice(drag, 1); drag = -1; } else { const lo = drag > 0 ? pts[drag - 1][0] + 1 : 0, hi = drag < pts.length - 1 ? pts[drag + 1][0] - 1 : 255; pts[drag] = [clamp(a, lo, hi), clamp(b, 0, 255)]; } draw(); ctl.update(); });
      cv.addEventListener('pointerup', () => { drag = -1; });
      d.querySelector('#cvCh').onclick = e => { const b = e.target.closest('button'); if (!b) return; ch = b.dataset.c; d.querySelectorAll('#cvCh button').forEach(x => x.classList.toggle('on', x === b)); draw(); };
      d.querySelector('#cvReset').onclick = () => { st[ch] = [[0, 0], [255, 255]]; draw(); ctl.update(); };
      draw();
    },
    fn: (p, ctl) => { const st = ctl.state, M = curveLut(st.rgb), ch = ['r', 'g', 'b'].map(k => { const t = curveLut(st[k]); return mkLut(v => M[t[v]]); }); return { k: 'lut', luts: ch }; },
  },
  exposure: { title: 'Esposizione', body: () => sl('ev', 'Esposizione', -5, 5, 0, 0.01, 'EV') + sl('off', 'Spostamento', -0.5, 0.5, 0, 0.001) + sl('g', 'Gamma', 0.1, 9.99, 1, 0.01), fn: p => { const k = Math.pow(2, p.ev), t = mkLut(v => { const l = Math.max(0, s2l(v) * k + p.off); return 255 * Math.pow(clamp(l2s(l) / 255, 0, 1), 1 / p.g); }); return { k: 'lut', luts: [t, t, t] }; } },
  vibrance: {
    title: 'Vividezza', body: () => sl('v', 'Vividezza', -100, 100, 0) + sl('s', 'Saturazione', -100, 100, 0),
    fn: p => ({ k: 'vib', v: p.v, s: p.s }),
  },
  hsl: {
    title: 'Tonalità/Saturazione', body: () => sl('h', 'Tonalità', -180, 180, 0, 1, '°') + sl('s', 'Saturazione', -100, 100, 0) + sl('l', 'Luminosità', -100, 100, 0) + `<div class="row"><label class="chk"><input type="checkbox" data-k="col"> Colora (usa una sola tinta)</label></div>`,
    fn: p => ({ k: 'hsl', h: p.h, s: p.s, l: p.l, col: !!p.col }),
  },
  balance: {
    title: 'Bilanciamento colore', wide: true,
    body: () => `<div class="row"><span class="lb">Toni</span><div class="seg" id="cbT"><button data-t="s">Ombre</button><button data-t="m" class="on">Mezzitoni</button><button data-t="h">Luci</button></div></div>` + sl('cr', 'Ciano ⟷ Rosso', -100, 100, 0) + sl('mg', 'Magenta ⟷ Verde', -100, 100, 0) + sl('yb', 'Giallo ⟷ Blu', -100, 100, 0) + `<div class="row"><label class="chk"><input type="checkbox" data-k="lum" checked> Mantieni luminosità</label></div>`,
    init(d, ctl) { const st = { s: [0, 0, 0], m: [0, 0, 0], h: [0, 0, 0] }; let t = 'm'; ctl.state = st; ctl.onChange = p => { st[t] = [p.cr, p.mg, p.yb]; }; d.querySelector('#cbT').onclick = e => { const b = e.target.closest('button'); if (!b) return; t = b.dataset.t; d.querySelectorAll('#cbT button').forEach(x => x.classList.toggle('on', x === b)); ctl.set('cr', st[t][0]); ctl.set('mg', st[t][1]); ctl.set('yb', st[t][2]); }; },
    fn: (p, ctl) => {
      const st = ctl.state, w = v => [Math.max(0, 1 - v / 110) ** 2, Math.max(0, 1 - Math.abs(v - 128) / 128), Math.max(0, 1 - (255 - v) / 110) ** 2];
      const luts = [0, 1, 2].map(c => mkLut(v => { const [a, b, h] = w(v); return v + (a * st.s[c] + b * st.m[c] + h * st.h[c]) * 0.55; }));
      return { k: 'lutl', luts, lum: !!p.lum };
    },
  },
  bw: {
    title: 'Bianco e nero', body: () => sl('r', 'Rossi', -200, 300, 40, 1, '%') + sl('y', 'Gialli', -200, 300, 60, 1, '%') + sl('g', 'Verdi', -200, 300, 40, 1, '%') + sl('c', 'Ciani', -200, 300, 60, 1, '%') + sl('b', 'Blu', -200, 300, 20, 1, '%') + sl('m', 'Magenta', -200, 300, 80, 1, '%') + `<div class="row"><label class="chk"><input type="checkbox" data-k="tint"> Tinta</label></div>` + sl('th', 'Tinta: tonalità', 0, 359, 30, 1, '°') + sl('ts', 'Tinta: saturazione', 0, 100, 25, 1, '%'),
    fn: p => ({ k: 'bw', W: { r: p.r / 100, g: p.g / 100, b: p.b / 100, c: p.c / 100, m: p.m / 100, y: p.y / 100 }, tint: !!p.tint, th: p.th, ts: p.ts }),
  },
  photo: {
    title: 'Filtro fotografico', body: () => `<div class="row"><span class="lb">Filtro</span><div class="fld"><select data-k="f"><option value="#ec8a00">Riscaldante</option><option value="#006dff">Raffreddante</option><option value="#ff2a2a">Rosso</option><option value="#ffd400">Giallo</option><option value="#19c34a">Verde</option><option value="#b000ff">Viola</option><option value="#d9a066">Seppia</option></select></div></div>` + sl('dn', 'Densità', 1, 100, 25, 1, '%') + `<div class="row"><label class="chk"><input type="checkbox" data-k="lum" checked> Mantieni luminosità</label></div>`,
    fn: p => ({ k: 'photo', c: hex2rgb(p.f), dn: p.dn, lum: !!p.lum }),
  },
  posterize: { title: 'Posterizza', body: () => sl('n', 'Livelli', 2, 64, 4), fn: p => { const n = Math.round(p.n), t = mkLut(v => Math.round(Math.round(v / 255 * (n - 1)) / (n - 1) * 255)); return { k: 'lut', luts: [t, t, t] }; } },
  threshold: { title: 'Soglia', body: () => sl('t', 'Livello soglia', 1, 255, 128), fn: p => ({ k: 'thr', t: p.t }) },
  gradmap: { title: 'Mappa sfumatura', body: () => `<p class="note">Usa i colori di primo piano (ombre) e di sfondo (luci).</p><div class="row"><label class="chk"><input type="checkbox" data-k="rev"> Inverti</label></div>`, fn: p => { let a = hex2rgb(FS.fg), b = hex2rgb(FS.bg); if (p.rev) [a, b] = [b, a]; return { k: 'gmap', a, b }; } },
};
// regolazioni immediate (senza finestra)
const QUICK = {
  invert: ['Inverti', () => { const t = mkLut(v => 255 - v); return { k: 'lut', luts: [t, t, t] }; }],
  desat: ['Togli saturazione', () => ({ k: 'desat' })],
  autotone: ['Tono automatico', () => ({ k: 'auto', m: 'tone' })],
  autocontrast: ['Contrasto automatico', () => ({ k: 'auto', m: 'contrast' })],
  autocolor: ['Colore automatico', () => ({ k: 'auto', m: 'color' })],
  equalize: ['Equalizza', () => ({ k: 'auto', m: 'eq' })],
};
function quickAdjust(id) {
  const L = AL(); if (!L) return;
  if (id === 'invert' && target(L) === 'mask') { invertMaskOf(L); return; }
  needPixels(L, () => { if (target(L) === 'mask') { toast('Seleziona i pixel del livello'); return; } let ses; try { ses = new AdjSession(L, QUICK[id][0], true); } catch (e) { toast(e.message); return; } ses.spec = QUICK[id][1](); ses.apply(); });
}
function invertMaskOf(L) { const M = L.mask, ts = layerTiles(L, 'mask'); ts.touch(Rc(0, 0, M.c.width, M.c.height)); const x = cx(M.c), id = x.getImageData(0, 0, M.c.width, M.c.height), d = id.data; for (let j = 0; j < d.length; j += 4) { d[j] = d[j + 1] = d[j + 2] = 255; d[j + 3] = 255 - d[j + 3]; } x.putImageData(id, 0, 0); const st0 = snapState(); L.mask = { ...M, def: 255 - M.def }; bump(L); ts.commit('Inverti maschera', { a: st0, b: snapState() }); }
// finestra con anteprima per regolazioni e filtri
function adjustDialog(id) {
  const A = ADJ[id] || FIL[id]; const L = AL(); if (!A || !L) return;
  needPixels(L, () => {
    if (target(L) === 'mask') { toast('Seleziona i pixel del livello (non la maschera)'); return; }
    let ses; try { ses = new AdjSession(L, A.title.replace('…', '')); } catch (e) { toast(e.message); return; }
    const ctl = { pv: ses, state: null, onChange: null };
    fDialog({
      title: A.title, body: A.body(), wide: A.wide,
      onOpen(d, api) { ctl.set = api.set; ctl.update = api.update; if (A.init) A.init(d, ctl); },
      onInput(p) { if (ctl.onChange) ctl.onChange(p); ses.run(A.fn(p, ctl)); },
      onPreview(on) { if (on) ses.show(); else ses.hide(); },
      onOK() { ses.apply(); }, onCancel() { ses.cancel(); },
    });
  });
}

// ---------- filtri ----------
const hasFilter = (() => { try { const x = document.createElement('canvas').getContext('2d'); return 'filter' in x; } catch (e) { return false; } })();
const FIL = {
  gblur: { title: 'Sfocatura gaussiana', body: () => sl('r', 'Raggio', 0.1, 250, 4, 0.1, 'px'), fn: p => ({ k: 'gblur', r: p.r }) },
  mblur: { title: 'Sfocatura movimento', body: () => sl('a', 'Angolo', -90, 90, 0, 1, '°') + sl('dist', 'Distanza', 1, 400, 20, 1, 'px'), fn: p => ({ k: 'mblur', a: p.a, dist: p.dist }) },
  usm: { title: 'Maschera di contrasto', body: () => sl('amt', 'Fattore', 1, 500, 80, 1, '%') + sl('r', 'Raggio', 0.1, 100, 1.5, 0.1, 'px') + sl('th', 'Soglia', 0, 255, 0, 1, 'livelli'), fn: p => ({ k: 'usm', amt: p.amt, r: p.r, th: p.th }) },
  highpass: { title: 'Accentua passaggio', body: () => sl('r', 'Raggio', 0.1, 250, 10, 0.1, 'px'), fn: p => ({ k: 'hpass', r: p.r }) },
  noise: { title: 'Aggiungi disturbo', body: () => sl('amt', 'Quantità', 0.1, 100, 8, 0.1, '%') + `<div class="row"><span class="lb">Distribuzione</span><div class="fld"><select data-k="dist"><option value="g">Gaussiana</option><option value="u">Uniforme</option></select></div></div><div class="row"><label class="chk"><input type="checkbox" data-k="mono"> Monocromatico</label></div>`, fn: p => ({ k: 'noise', amt: p.amt, dist: p.dist, mono: !!p.mono }) },
  mosaic: { title: 'Mosaico', body: () => sl('n', 'Dimensione cella', 2, 200, 12, 1, 'px'), fn: p => ({ k: 'mosaic', n: Math.round(p.n) }) },
  emboss: { title: 'Rilievo', body: () => sl('a', 'Angolo', -180, 180, 135, 1, '°') + sl('ht', 'Altezza', 1, 10, 3, 1, 'px') + sl('amt', 'Fattore', 1, 500, 100, 1, '%'), fn: p => ({ k: 'emboss', a: p.a, ht: p.ht, amt: p.amt }) },
  vignette: { title: 'Vignettatura', body: () => sl('amt', 'Quantità', -100, 100, -50, 1) + sl('mid', 'Punto medio', 0, 100, 50, 1) + sl('fe', 'Sfumatura', 0, 100, 50, 1), fn: p => ({ k: 'vign', amt: p.amt, mid: p.mid, fe: p.fe }) },
};

// ---------- livelli ----------
function addLayer(name) { const L = mkLayer({ name: name || 'Livello ' + (D.layers.length + 1), c: newCanvas(D.w, D.h) }); D.layers.splice(Math.max(0, layerIndex(AL())) + 1, 0, L); D.active = L.id; return L; }
function dupLayer(L, name) { const N = mkLayer({ ...L, id: undefined, name: name || L.name + ' copia', c: cloneCanvas(L.c), mask: L.mask ? { ...L.mask, c: cloneCanvas(L.mask.c) } : null, text: L.text ? { ...L.text } : null, ver: 1 }); N.id = ++lid; D.layers.splice(layerIndex(L) + 1, 0, N); D.active = N.id; return N; }
function delLayer(L) { if (D.layers.length <= 1) { toast('Il documento deve avere almeno un livello'); return false; } const i = layerIndex(L); D.layers.splice(i, 1); D.active = D.layers[Math.max(0, i - 1)].id; }
function layerViaCopy(cut) {
  const L = AL(); if (!L) return;
  if (!D.sel) { stateOp('Duplica livello', () => { dupLayer(L); }); return; }
  needPixels(L, () => {
    const S = D.sel, b = S.b, c = newCanvas(b.w, b.h), x = cx(c); x.drawImage(L.c, b.x - L.x, b.y - L.y, b.w, b.h, 0, 0, b.w, b.h); x.globalCompositeOperation = 'destination-in'; x.drawImage(selCanvas(S), 0, 0);
    if (cut) { const st0 = snapState(), ts = layerTiles(L, 'px'); ts.touch(rShift(b, -L.x, -L.y)); const lx = cx(L.c); lx.globalCompositeOperation = 'destination-out'; lx.drawImage(selCanvas(S), b.x - L.x, b.y - L.y); lx.globalCompositeOperation = 'source-over'; bump(L); const N = mkLayer({ name: 'Livello ' + (D.layers.length + 1), c, x: b.x, y: b.y }); D.layers.splice(layerIndex(L) + 1, 0, N); D.active = N.id; D.sel = null; ts.commit('Livello tramite taglio', { a: st0, b: snapState() }); invalidate(null); return; }
    stateOp('Livello tramite copia', () => { const N = mkLayer({ name: 'Livello ' + (D.layers.length + 1), c, x: b.x, y: b.y }); D.layers.splice(layerIndex(L) + 1, 0, N); D.active = N.id; D.sel = null; });
  });
}
function bakeMask(L) { if (!L.mask || !L.mask.on) return cloneCanvas(L.c); const c = cloneCanvas(L.c), m = maskRegion(L, layerRect(L)), x = cx(c); x.globalCompositeOperation = 'destination-in'; x.drawImage(m, 0, 0, L.c.width, L.c.height, 0, 0, L.c.width, L.c.height); return c; }
function mergeDown() {
  const L = AL(), i = layerIndex(L); if (i <= 0) { toast('Non c’è un livello sotto con cui unire'); return; } const B = D.layers[i - 1];
  stateOp('Unisci sotto', () => {
    const r = rUnion(layerRect(L), layerRect(B)), c = newCanvas(r.w, r.h), x = cx(c);
    x.drawImage(bakeMask(B), B.x - r.x, B.y - r.y);
    if (L.visible) { x.globalAlpha = L.opacity; x.globalCompositeOperation = OP(L.blend); const src = bakeMask(L); if (L.clip) { const t = newCanvas(src.width, src.height), tx = cx(t); tx.drawImage(src, 0, 0); tx.globalCompositeOperation = 'destination-in'; tx.drawImage(bakeMask(B), B.x - L.x, B.y - L.y); x.drawImage(t, L.x - r.x, L.y - r.y); } else x.drawImage(src, L.x - r.x, L.y - r.y); }
    B.c = c; B.x = r.x; B.y = r.y; B.mask = null; B.kind = 'pixel'; B.text = null; bump(B);
    D.layers.splice(i, 1); D.active = B.id;
  });
}
function mergeVisible() { const vis = D.layers.filter(l => l.visible); if (vis.length < 2) { toast('Servono almeno due livelli visibili'); return; } stateOp('Unisci visibili', () => { const c = flatten(vis), first = vis[0]; const N = mkLayer({ name: first.name, c }); const i = layerIndex(first); D.layers = D.layers.filter(l => !l.visible || l === first); D.layers.splice(D.layers.indexOf(first), 1, N); D.active = N.id; void i; }); }
function flattenImage() { stateOp('Unico livello', () => { const c = flatten(D.layers, '#ffffff'); const N = mkLayer({ name: 'Sfondo', c }); D.layers = [N]; D.active = N.id; }); }
function addMask(kind) {
  const L = AL(); if (!L) return;
  stateOp('Maschera di livello', () => {
    const r = rUnion(layerRect(L), docRect()), c = newCanvas(r.w, r.h), x = cx(c); let def = 255;
    if (kind === 'reveal') { x.fillStyle = '#fff'; x.fillRect(0, 0, r.w, r.h); }
    else if (kind === 'hide') def = 0;
    else if (D.sel) { const S = D.sel; if (kind === 'sel') { def = 0; x.drawImage(selCanvas(S), S.b.x - r.x, S.b.y - r.y); } else { x.fillStyle = '#fff'; x.fillRect(0, 0, r.w, r.h); x.globalCompositeOperation = 'destination-out'; x.drawImage(selCanvas(S), S.b.x - r.x, S.b.y - r.y); } }
    else { x.fillStyle = '#fff'; x.fillRect(0, 0, r.w, r.h); }
    L.mask = { c, x: r.x, y: r.y, def, on: true }; L.tgt = 'mask'; bump(L); if (kind === 'sel' || kind === 'selinv') D.sel = null;
  });
}
function applyMask() { const L = AL(); if (!L || !L.mask) return; stateOp('Applica maschera', () => { L.c = bakeMask({ ...L, mask: { ...L.mask, on: true } }); L.mask = null; L.tgt = 'px'; bump(L); }); }
function deleteMask() { const L = AL(); if (!L || !L.mask) return; stateOp('Elimina maschera', () => { L.mask = null; L.tgt = 'px'; bump(L); }); }
function toggleMask() { const L = AL(); if (!L || !L.mask) return; stateOp(L.mask.on ? 'Disattiva maschera' : 'Attiva maschera', () => { L.mask = { ...L.mask, on: !L.mask.on }; bump(L); }); }
function arrange(how) { const L = AL(); if (!L) return; const i = layerIndex(L), n = D.layers.length; const j = how === 'front' ? n - 1 : how === 'back' ? 0 : how === 'forward' ? Math.min(n - 1, i + 1) : Math.max(0, i - 1); if (i === j) return; stateOp('Disponi', () => { D.layers.splice(i, 1); D.layers.splice(j, 0, L); }); }
function layerProp(L, k, v, label) { stateOp(label, () => { L[k] = v; bump(L); }, { merge: 'p' + k + L.id }); }
function rasterizeText(L) { if (!L || L.kind !== 'text') return; stateOp('Rasterizza testo', () => { L.kind = 'pixel'; L.text = null; bump(L); }); }
function selFromLayer(L, mode) {
  const r = rInter(layerRect(L), docRect()); if (!r) return; const d = readLayer(L, r).data, m = new Uint8Array(D.w * D.h);
  let ma = null; if (L.mask && L.mask.on) ma = cx(maskRegion(L, r)).getImageData(0, 0, r.w, r.h).data;
  for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) { const j = (y * r.w + x) * 4; m[(r.y + y) * D.w + r.x + x] = ma ? d[j + 3] * ma[j + 3] / 255 : d[j + 3]; }
  setSelection(combineSel(D.sel, m, mode || 'new', r), 'Carica selezione');
}
// soggetto: separa lo sfondo che tocca i bordi (funziona bene con sfondi uniformi)
function subjectMask(L) {
  recomposite(); const W = D.w, H = D.h, k = Math.min(1, Math.sqrt(1.6e6 / (W * H))), w = Math.max(2, Math.round(W * k)), h = Math.max(2, Math.round(H * k));
  const t = tmp('subj', w, h), x = cx(t); x.imageSmoothingQuality = 'high';
  if (L) x.drawImage(L.c, 0, 0, L.c.width, L.c.height, L.x * k, L.y * k, L.c.width * k, L.c.height * k); else x.drawImage(comp, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data;
  const bg = new Uint8Array(w * h), seedC = new Int16Array(w * h * 4), q = new Int32Array(w * h); let qh = 0, qt = 0;
  const push = (i, from) => { bg[i] = 1; for (let c = 0; c < 4; c++) seedC[i * 4 + c] = from < 0 ? d[i * 4 + c] : seedC[from * 4 + c]; q[qt++] = i; };
  for (let xx = 0; xx < w; xx++) { push(xx, -1); push((h - 1) * w + xx, -1); } for (let y = 1; y < h - 1; y++) { push(y * w, -1); push(y * w + w - 1, -1); }
  const diff = (a, b) => { let m = 0; for (let c = 0; c < 4; c++) m = Math.max(m, Math.abs(d[a * 4 + c] - d[b * 4 + c])); return m; };
  while (qh < qt) {
    const i = q[qh++], xx = i % w, y = (i / w) | 0;
    for (const n of [xx > 0 ? i - 1 : -1, xx < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1]) {
      if (n < 0 || bg[n]) continue; if (diff(n, i) > 14) continue;
      let sd = 0; for (let c = 0; c < 4; c++) sd = Math.max(sd, Math.abs(d[n * 4 + c] - seedC[i * 4 + c])); if (sd > 58) continue;
      push(n, i);
    }
  }
  const small = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) small[i] = bg[i] ? 0 : 255;
  const sm = blurMask(small, w, h, 1.2, null, 1), sc = tmp('subj2', w, h), sx = cx(sc), id = sx.createImageData(w, h); for (let i = 0; i < w * h; i++) { id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = 255; id.data[i * 4 + 3] = sm[i]; } sx.putImageData(id, 0, 0);
  const res = maskFromDraw(docRect(), xx => { xx.imageSmoothingQuality = 'high'; xx.drawImage(sc, 0, 0, w, h, 0, 0, W, H); });
  let n = 0; for (let i = 0; i < res.m.length; i += 7) if (res.m[i] > 128) n++;
  return n ? res.m : null;
}
function selectSubject() { const m = subjectMask(); if (!m) { toast('Non riesco a distinguere il soggetto dallo sfondo'); return; } setSelection(mkSel(m), 'Seleziona soggetto'); }
function removeBackground() {
  const L = AL(); if (!L) return; const m = subjectMask(L); if (!m) { toast('Non riesco a distinguere il soggetto dallo sfondo'); return; }
  stateOp('Rimuovi sfondo', () => {
    const r = rUnion(layerRect(L), docRect()), c = newCanvas(r.w, r.h), S = mkSel(m); if (!S) return false;
    cx(c).drawImage(selCanvas(S), S.b.x - r.x, S.b.y - r.y);
    L.mask = { c, x: r.x, y: r.y, def: 0, on: true }; L.tgt = 'mask'; bump(L);
  });
  toast('Sfondo nascosto con una maschera: dipingi sulla maschera per ritoccare i bordi');
}

// ---------- selezione: modifica ----------
function modifySel(kind, v) {
  const S = D.sel; if (!S) { toast('Non c’è nessuna selezione'); return; }
  let m; const b = S.b;
  if (kind === 'feather') m = blurMask(S.m, S.w, S.h, v, b);
  else if (kind === 'expand') m = growMask(S.m, S.w, S.h, v, b);
  else if (kind === 'contract') m = growMask(S.m, S.w, S.h, -v, b);
  else if (kind === 'smooth') { m = blurMask(S.m, S.w, S.h, v, b); for (let i = 0; i < m.length; i++) m[i] = clamp((m[i] - 128) * 6 + 128, 0, 255); }
  else if (kind === 'border') { const a = growMask(S.m, S.w, S.h, v / 2, b), c = growMask(S.m, S.w, S.h, -v / 2, b); m = new Uint8Array(a.length); for (let i = 0; i < m.length; i++) m[i] = a[i] * (255 - c[i]) / 255; }
  setSelection(mkSel(m, rInter(rPad(b, Math.ceil(v * 3) + 3), docRect())), ({ feather: 'Sfuma', expand: 'Espandi', contract: 'Contrai', smooth: 'Arrotonda', border: 'Bordo' })[kind]);
}
function strokeSel(width, color, where, opacity) {
  const S = D.sel, L = AL(); if (!S || !L) return;
  needPixels(L, () => {
    const b = S.b; let m;
    if (where === 'inside') { const c = growMask(S.m, S.w, S.h, -width, b); m = new Uint8Array(S.m.length); for (let i = 0; i < m.length; i++) m[i] = S.m[i] * (255 - c[i]) / 255; }
    else if (where === 'outside') { const a = growMask(S.m, S.w, S.h, width, b); m = new Uint8Array(S.m.length); for (let i = 0; i < m.length; i++) m[i] = a[i] * (255 - S.m[i]) / 255; }
    else { const a = growMask(S.m, S.w, S.h, width / 2, b), c = growMask(S.m, S.w, S.h, -width / 2, b); m = new Uint8Array(S.m.length); for (let i = 0; i < m.length; i++) m[i] = a[i] * (255 - c[i]) / 255; }
    fillMask(L, m, rInter(rPad(b, Math.ceil(width) + 3), docRect()), color, opacity, 'Traccia');
  });
}
function colorRangeMask(hex, fuzz) { const s = srcData(true), d = s.data, c = hex2rgb(hex), m = new Uint8Array(D.w * D.h), f = Math.max(1, fuzz); for (let i = 0, j = 0; i < m.length; i++, j += 4) { const dd = Math.max(Math.abs(d[j] - c.r), Math.abs(d[j + 1] - c.g), Math.abs(d[j + 2] - c.b)); m[i] = dd <= f / 2 ? 255 : dd >= f ? 0 : Math.round(255 * (f - dd) / (f / 2)); } return m; }

// ---------- immagine ----------
function resizeImage(nw, nh, smooth) {
  const sx = nw / D.w, sy = nh / D.h;
  stateOp('Dimensione immagine', () => {
    for (const L of D.layers) {
      const sc = (c, X, Y) => { const w = Math.max(1, Math.round(c.width * sx)), h = Math.max(1, Math.round(c.height * sy)), n = newCanvas(w, h), x = cx(n); x.imageSmoothingEnabled = smooth; x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, w, h); return { c: n, x: Math.round(X * sx), y: Math.round(Y * sy) }; };
      if (L.kind === 'text' && L.text) { const T = L.text; L.text = { ...T, size: T.size * (sx + sy) / 2, ax: T.ax * sx, ay: T.ay * sy }; renderText(L); }
      else { const r = sc(L.c, L.x, L.y); L.c = r.c; L.x = r.x; L.y = r.y; }
      if (L.mask) { const r = sc(L.mask.c, L.mask.x, L.mask.y); L.mask = { ...L.mask, c: r.c, x: r.x, y: r.y }; }
      bump(L);
    }
    D.w = nw; D.h = nh; D.sel = null;
  });
  docResized();
}
function canvasSize(nw, nh, ax, ay, fill) {
  const dx = Math.round((nw - D.w) * ax), dy = Math.round((nh - D.h) * ay);
  stateOp('Dimensione quadro', () => {
    const bottom = D.layers[0];
    for (const L of D.layers) { L.x += dx; L.y += dy; if (L.mask) L.mask = { ...L.mask, x: L.mask.x + dx, y: L.mask.y + dy }; if (L.text) L.text = { ...L.text, ax: L.text.ax + dx, ay: L.text.ay + dy }; bump(L); }
    if (bottom && bottom.name === 'Sfondo' && fill && fill !== 'transparent') { const c = newCanvas(nw, nh), x = cx(c); x.fillStyle = fill; x.fillRect(0, 0, nw, nh); x.drawImage(bottom.c, bottom.x, bottom.y); bottom.c = c; bottom.x = 0; bottom.y = 0; }
    D.w = nw; D.h = nh; D.sel = null;
  });
  docResized();
}
function rotateCanvas(kind) {
  stateOp(({ cw: 'Ruota 90° orario', ccw: 'Ruota 90° antiorario', '180': 'Ruota 180°', fh: 'Rifletti quadro orizzontale', fv: 'Rifletti quadro verticale' })[kind], () => {
    const W = D.w, H = D.h, rot = (c, X, Y) => {
      const w = c.width, h = c.height, sw = kind === 'cw' || kind === 'ccw', n = newCanvas(sw ? h : w, sw ? w : h), x = cx(n);
      if (kind === 'cw') { x.translate(h, 0); x.rotate(Math.PI / 2); } else if (kind === 'ccw') { x.translate(0, w); x.rotate(-Math.PI / 2); } else if (kind === '180') { x.translate(w, h); x.rotate(Math.PI); } else if (kind === 'fh') { x.translate(w, 0); x.scale(-1, 1); } else { x.translate(0, h); x.scale(1, -1); }
      x.drawImage(c, 0, 0);
      const pos = kind === 'cw' ? [H - (Y + h), X] : kind === 'ccw' ? [Y, W - (X + w)] : kind === '180' ? [W - (X + w), H - (Y + h)] : kind === 'fh' ? [W - (X + w), Y] : [X, H - (Y + h)];
      return { c: n, x: pos[0], y: pos[1] };
    };
    for (const L of D.layers) { const r = rot(L.c, L.x, L.y); L.c = r.c; L.x = r.x; L.y = r.y; if (L.kind === 'text') { L.kind = 'pixel'; L.text = null; } if (L.mask) { const m = rot(L.mask.c, L.mask.x, L.mask.y); L.mask = { ...L.mask, c: m.c, x: m.x, y: m.y }; } bump(L); }
    if (kind === 'cw' || kind === 'ccw') { D.w = H; D.h = W; } D.sel = null;
  });
  docResized();
}
function transformLayer(kind) {
  const L = AL(); if (!L || L.lock) return;
  const r = layerRect(L), c = { cw: 1, ccw: 1, '180': 1, fh: 1, fv: 1 }[kind] && L;
  stateOp('Trasforma livello', () => {
    const cxp = r.x + r.w / 2, cyp = r.y + r.h / 2, f = (cv, X, Y) => {
      const w = cv.width, h = cv.height, sw = kind === 'cw' || kind === 'ccw', n = newCanvas(sw ? h : w, sw ? w : h), x = cx(n);
      if (kind === 'cw') { x.translate(h, 0); x.rotate(Math.PI / 2); } else if (kind === 'ccw') { x.translate(0, w); x.rotate(-Math.PI / 2); } else if (kind === '180') { x.translate(w, h); x.rotate(Math.PI); } else if (kind === 'fh') { x.translate(w, 0); x.scale(-1, 1); } else { x.translate(0, h); x.scale(1, -1); }
      x.drawImage(cv, 0, 0);
      const ox = X - cxp, oy = Y - cyp; let nx, ny; if (kind === 'cw') { nx = -(oy + h); ny = ox; } else if (kind === 'ccw') { nx = oy; ny = -(ox + w); } else if (kind === '180') { nx = -(ox + w); ny = -(oy + h); } else if (kind === 'fh') { nx = -(ox + w); ny = oy; } else { nx = ox; ny = -(oy + h); }
      return { c: n, x: Math.round(cxp + nx), y: Math.round(cyp + ny) };
    };
    const a = f(L.c, L.x, L.y); L.c = a.c; L.x = a.x; L.y = a.y; if (L.kind === 'text') { L.kind = 'pixel'; L.text = null; }
    if (L.mask) { const m = f(L.mask.c, L.mask.x, L.mask.y); L.mask = { ...L.mask, c: m.c, x: m.x, y: m.y }; } bump(L); void c;
  });
}
function trimImage() { recomposite(); const d = cx(comp).getImageData(0, 0, D.w, D.h).data; let x0 = D.w, y0 = D.h, x1 = -1, y1 = -1; for (let y = 0; y < D.h; y++) for (let x = 0; x < D.w; x++) if (d[(y * D.w + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; } if (x1 < 0) { toast('L’immagine è vuota'); return; } if (x0 === 0 && y0 === 0 && x1 === D.w - 1 && y1 === D.h - 1) { toast('Non ci sono bordi trasparenti da rifilare'); return; } cropTo(Rc(x0, y0, x1 - x0 + 1, y1 - y0 + 1), true, 'Rifila'); fit(); }

// ---------- appunti ----------
let clipF = null, clipFresh = false;
function copySel(merged, cut) {
  const L = AL(); if (!L) return; const r = D.sel ? D.sel.b : (merged ? docRect() : rInter(layerRect(L), docRect())); if (!r) return;
  const c = newCanvas(r.w, r.h), x = cx(c);
  if (merged) { recomposite(); x.drawImage(comp, r.x, r.y, r.w, r.h, 0, 0, r.w, r.h); } else x.drawImage(bakeMask(L), r.x - L.x, r.y - L.y, r.w, r.h, 0, 0, r.w, r.h);
  if (D.sel) { x.globalCompositeOperation = 'destination-in'; x.drawImage(selCanvas(D.sel), D.sel.b.x - r.x, D.sel.b.y - r.y); }
  clipF = { c, x: r.x, y: r.y, t: Date.now() }; clipFresh = true;
  try { if (navigator.clipboard && window.ClipboardItem) c.toBlob(b => { if (b) navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]).catch(() => { }); }, 'image/png'); } catch (e) { }
  if (cut && !merged) clearSel(); else toast(merged ? 'Copiato (tutti i livelli)' : 'Copiato');
}
function clearSel() {
  const L = AL(); if (!L) return; if (!D.sel) { stateOp('Elimina livello', () => delLayer(L)); return; }
  needPixels(L, () => { const S = D.sel, tg = target(L); if (tg === 'mask') { fillMask(L, S.m, S.b, '#000000', 1, 'Cancella'); return; } const ts = layerTiles(L, 'px'); ts.touch(rShift(S.b, -L.x, -L.y)); const x = cx(L.c); x.globalCompositeOperation = 'destination-out'; x.drawImage(selCanvas(S), S.b.x - L.x, S.b.y - L.y); x.globalCompositeOperation = 'source-over'; bump(L); ts.commit('Cancella'); invalidate(S.b); });
}
function pasteF(canvas, name) {
  const src = canvas || (clipF && clipF.c); if (!src) { toast('Gli appunti sono vuoti'); return; }
  stateOp('Incolla', () => {
    const L = mkLayer({ name: name || 'Livello ' + (D.layers.length + 1), c: cloneCanvas(src) });
    if (!canvas && clipF && clipF.x + src.width <= D.w + 1 && clipF.y + src.height <= D.h + 1) { L.x = clipF.x; L.y = clipF.y; }
    else { L.x = Math.round((D.w - src.width) / 2); L.y = Math.round((D.h - src.height) / 2); }
    D.layers.splice(layerIndex(AL()) + 1, 0, L); D.active = L.id; D.sel = null;
  });
}
function fillSel(color, opacity, mode) { const L = AL(); if (!L) return; needPixels(L, () => { const m = D.sel ? D.sel.m : (() => { const a = new Uint8Array(D.w * D.h); a.fill(255); return a; })(); fillMask(L, m, D.sel ? D.sel.b : docRect(), color, opacity, 'Riempi', mode); }); }

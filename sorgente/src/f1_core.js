// ===== fotoV — nucleo: documento, livelli, composizione, cronologia, selezioni =====
const Foto = (() => {

// ---------- tele e rettangoli ----------
function newCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w) || 1); c.height = Math.max(1, Math.round(h) || 1); c.x2 = c.getContext('2d', { willReadFrequently: true }); return c; }
const cx = c => c.x2 || (c.x2 = c.getContext('2d', { willReadFrequently: true }));
const Rc = (x, y, w, h) => ({ x, y, w, h });
const rEmpty = r => !r || r.w <= 0 || r.h <= 0;
function rInter(a, b) { if (!a || !b) return null; const x = Math.max(a.x, b.x), y = Math.max(a.y, b.y), x2 = Math.min(a.x + a.w, b.x + b.w), y2 = Math.min(a.y + a.h, b.y + b.h); return x2 > x && y2 > y ? Rc(x, y, x2 - x, y2 - y) : null; }
function rUnion(a, b) { if (rEmpty(a)) return b ? { ...b } : null; if (rEmpty(b)) return { ...a }; const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y); return Rc(x, y, Math.max(a.x + a.w, b.x + b.w) - x, Math.max(a.y + a.h, b.y + b.h) - y); }
function rRound(r) { const x = Math.floor(r.x), y = Math.floor(r.y); return Rc(x, y, Math.ceil(r.x + r.w) - x, Math.ceil(r.y + r.h) - y); }
const rPad = (r, p) => Rc(r.x - p, r.y - p, r.w + 2 * p, r.h + 2 * p);
const rShift = (r, dx, dy) => Rc(r.x + dx, r.y + dy, r.w, r.h);
function cloneCanvas(src, r) { r = r || Rc(0, 0, src.width, src.height); const c = newCanvas(r.w, r.h); cx(c).drawImage(src, r.x, r.y, r.w, r.h, 0, 0, r.w, r.h); return c; }
const pool = {};
function tmp(key, w, h) {
  w = Math.max(1, Math.ceil(w)); h = Math.max(1, Math.ceil(h));
  let c = pool[key];
  if (!c || c.width < w || c.height < h) { c = pool[key] = newCanvas(Math.max(w, c ? c.width : 0), Math.max(h, c ? c.height : 0)); }
  const x = cx(c); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.imageSmoothingEnabled = true; x.clearRect(0, 0, w, h);
  return c;
}
function releasePool() { for (const k in pool) { const c = pool[k]; if (c.width * c.height > 4e6) delete pool[k]; } }

// ---------- colori ----------
function hex2rgb(h) { h = String(h || '#000').replace('#', '').trim(); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h.slice(0, 6), 16) || 0; return { r: n >> 16 & 255, g: n >> 8 & 255, b: n & 255 }; }
const rgb2hex = (r, g, b) => '#' + [r, g, b].map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
function rgb2hsv(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d) { if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h *= 60; if (h < 0) h += 360; } return { h, s: mx ? d / mx : 0, v: mx }; }
function hsv2rgb(h, s, v) { const c = v * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = v - c; let r = 0, g = 0, b = 0; if (h < 60) [r, g, b] = [c, x, 0]; else if (h < 120) [r, g, b] = [x, c, 0]; else if (h < 180) [r, g, b] = [0, c, x]; else if (h < 240) [r, g, b] = [0, x, c]; else if (h < 300) [r, g, b] = [x, 0, c]; else [r, g, b] = [c, 0, x]; return { r: (r + m) * 255, g: (g + m) * 255, b: (b + m) * 255 }; }
const luma = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;

// ---------- metodi di fusione ----------
const BLENDS = [['normal', 'Normale'], '-', ['darken', 'Scurisci'], ['multiply', 'Moltiplica'], ['color-burn', 'Brucia colore'], '-', ['lighten', 'Schiarisci'], ['screen', 'Scolora'], ['color-dodge', 'Colore scherma'], ['linear-dodge', 'Scherma lineare (aggiungi)'], '-', ['overlay', 'Sovrapponi'], ['soft-light', 'Luce soffusa'], ['hard-light', 'Luce intensa'], '-', ['difference', 'Differenza'], ['exclusion', 'Esclusione'], '-', ['hue', 'Tonalità'], ['saturation', 'Saturazione'], ['color', 'Colore'], ['luminosity', 'Luminosità']];
const OP = b => b === 'normal' || !b ? 'source-over' : b === 'linear-dodge' ? 'lighter' : b;
const blendOptions = cur => BLENDS.map(b => b === '-' ? '<option disabled>──────────</option>' : `<option value="${b[0]}" ${b[0] === cur ? 'selected' : ''}>${b[1]}</option>`).join('');

// ---------- documento ----------
let D = null, lid = 0;
function mkLayer(o) { const id = ++lid; return Object.assign({ id, name: 'Livello ' + id, kind: 'pixel', c: null, x: 0, y: 0, opacity: 1, blend: 'normal', visible: true, lock: false, lockAlpha: false, clip: false, mask: null, text: null, tgt: 'px', ver: 1 }, o); }
function newDoc({ w, h, name, bg, dpi }) {
  w = clamp(Math.round(w), 1, 30000); h = clamp(Math.round(h), 1, 30000);
  D = { w, h, name: name || 'Senza titolo', dpi: dpi || 72, layers: [], active: null, sel: null, lastSel: null, dirty: false, ver: 1 };
  if (bg !== 'none') {
    const L = mkLayer({ name: bg === 'transparent' ? 'Livello 1' : 'Sfondo', c: newCanvas(w, h) });
    if (bg && bg !== 'transparent') { const x = cx(L.c); x.fillStyle = bg; x.fillRect(0, 0, w, h); }
    D.layers.push(L); D.active = L.id;
  }
  return D;
}
const AL = () => D ? D.layers.find(l => l.id === D.active) || null : null;
const layerIndex = L => D.layers.indexOf(L);
const layerRect = L => Rc(L.x, L.y, L.c.width, L.c.height);
const docRect = () => Rc(0, 0, D.w, D.h);
function bump(L) { if (L) L.ver++; D.ver++; }

// copertura: il livello deve coprire almeno l'area del documento (per dipingerci sopra)
function coverDoc(L, extra) {
  const need = rUnion(rUnion(layerRect(L), docRect()), extra || null);
  const cur = layerRect(L);
  if (need.x === cur.x && need.y === cur.y && need.w === cur.w && need.h === cur.h) return false;
  if (need.w * need.h > 400e6) return false;
  const c = newCanvas(need.w, need.h); cx(c).drawImage(L.c, L.x - need.x, L.y - need.y);
  if (L.mask) {
    const M = L.mask, m = newCanvas(need.w, need.h), mx = cx(m);
    if (M.def) { mx.fillStyle = '#fff'; mx.fillRect(0, 0, need.w, need.h); mx.clearRect(M.x - need.x, M.y - need.y, M.c.width, M.c.height); }
    mx.drawImage(M.c, M.x - need.x, M.y - need.y);
    L.mask = { ...M, c: m, x: need.x, y: need.y };
  }
  L.c = c; L.x = need.x; L.y = need.y; bump(L); return true;
}

// ---------- cronologia ----------
const HIST = { list: [], i: -1, bytes: 0, cap: 900e6, max: 80 };
let onHistory = () => { };
function histReset(label) { HIST.list = [{ label: label || 'Apertura', undo() { }, redo() { }, bytes: 0 }]; HIST.i = 0; HIST.bytes = 0; onHistory(); }
function hPush(e) {
  for (const x of HIST.list.splice(HIST.i + 1)) HIST.bytes -= x.bytes || 0;
  HIST.list.push(e); HIST.i++; HIST.bytes += e.bytes || 0;
  while ((HIST.list.length > HIST.max || HIST.bytes > HIST.cap) && HIST.list.length > 3) { const x = HIST.list.splice(1, 1)[0]; HIST.bytes -= x.bytes || 0; HIST.i--; HIST.list[0].label = '(passi precedenti)'; }
  markDirty(); onHistory();
}
function undo() { if (HIST.i <= 0) return false; const e = HIST.list[HIST.i]; HIST.i--; e.undo(); afterHist(); return true; }
function redo() { if (HIST.i >= HIST.list.length - 1) return false; HIST.i++; HIST.list[HIST.i].redo(); afterHist(); return true; }
function goHist(k) { k = clamp(k, 0, HIST.list.length - 1); while (HIST.i > k) { HIST.list[HIST.i].undo(); HIST.i--; } while (HIST.i < k) { HIST.i++; HIST.list[HIST.i].redo(); } afterHist(); }
let afterHistHook = () => { };
function afterHist() { markDirty(); invalidate(null); afterHistHook(); onHistory(); }

// istantanee della struttura (riferimenti alle tele: chi cambia i pixel crea tele nuove o usa le tessere)
function snapState() {
  return { w: D.w, h: D.h, order: D.layers.slice(), active: D.active, sel: D.sel, props: D.layers.map(L => [L, { c: L.c, x: L.x, y: L.y, mask: L.mask ? { ...L.mask } : null, text: L.text ? { ...L.text } : null, kind: L.kind, name: L.name, opacity: L.opacity, blend: L.blend, visible: L.visible, clip: L.clip, lock: L.lock, lockAlpha: L.lockAlpha, tgt: L.tgt }]) };
}
function restoreState(s) {
  D.w = s.w; D.h = s.h; D.layers = s.order.slice();
  for (const [L, p] of s.props) { Object.assign(L, p); L.mask = p.mask ? { ...p.mask } : null; L.text = p.text ? { ...p.text } : null; L.ver++; }
  D.active = D.layers.some(l => l.id === s.active) ? s.active : (D.layers[D.layers.length - 1] || {}).id; D.sel = s.sel; D.ver++;
}
function stateOp(label, fn, opts = {}) {
  const a = snapState(); let r;
  try { r = fn(); } catch (e) { restoreState(a); throw e; }
  if (r === false) { restoreState(a); return false; }
  const b = snapState();
  let bytes = 0; const seen = new Set(a.props.map(p => p[1].c));
  for (const [, p] of b.props) { if (!seen.has(p.c)) bytes += p.c.width * p.c.height * 4; if (p.mask && !a.props.some(q => q[1].mask && q[1].mask.c === p.mask.c)) bytes += p.mask.c.width * p.mask.c.height * 4; }
  const prev = HIST.list[HIST.i];
  if (opts.merge && prev && prev.mergeKey === opts.merge && Date.now() - prev.t < 900) { prev.b = b; prev.t = Date.now(); prev.redo = () => restoreState(prev.b); markDirty(); onHistory(); }
  else { const e = { label, a, b, t: Date.now(), mergeKey: opts.merge, undo: () => restoreState(e.a), redo: () => restoreState(e.b), bytes }; hPush(e); }
  invalidate(null); afterHistHook();
  return r;
}

// tessere: salvano solo le zone toccate di una tela prima di modificarla
const TS = 256;
class Tiles {
  constructor(c, onRestore) { this.c = c; this.t = new Map(); this.onRestore = onRestore; }
  touch(r) {
    const c = this.c; r = rInter(rRound(r), Rc(0, 0, c.width, c.height)); if (!r) return;
    for (let ty = Math.floor(r.y / TS); ty <= Math.floor((r.y + r.h - 1) / TS); ty++) for (let tx = Math.floor(r.x / TS); tx <= Math.floor((r.x + r.w - 1) / TS); tx++) {
      const k = ty * 65536 + tx; if (this.t.has(k)) continue;
      const x = tx * TS, y = ty * TS, w = Math.min(TS, c.width - x), h = Math.min(TS, c.height - y);
      this.t.set(k, { x, y, w, h, b: cloneCanvas(c, Rc(x, y, w, h)) });
    }
  }
  get size() { return this.t.size; }
  // st = { a, b }: istantanee della struttura prima e dopo (estensione del livello, selezione spostata…)
  commit(label, st) {
    if (!this.t.size && !st) return null;
    const tiles = [...this.t.values()], c = this.c, on = this.onRestore;
    let bounds = null;
    for (const t of tiles) { t.a = cloneCanvas(c, Rc(t.x, t.y, t.w, t.h)); bounds = rUnion(bounds, Rc(t.x, t.y, t.w, t.h)); }
    const put = k => { const x = cx(c); for (const t of tiles) { x.clearRect(t.x, t.y, t.w, t.h); x.drawImage(t[k], t.x, t.y); } if (on && bounds) on(bounds); };
    const e = { label, undo: () => { put('b'); if (st) restoreState(st.a); }, redo: () => { if (st) restoreState(st.b); put('a'); }, bytes: tiles.reduce((s, t) => s + t.w * t.h * 8, 0) };
    hPush(e); this.t = new Map(); return e;
  }
}
// tessere per i pixel o la maschera del livello attivo
function layerTiles(L, which) {
  const isMask = which === 'mask';
  return new Tiles(isMask ? L.mask.c : L.c, b => { const ox = isMask ? L.mask.x : L.x, oy = isMask ? L.mask.y : L.y; bump(L); invalidate(rShift(b, ox, oy)); });
}

// ---------- composizione ----------
let comp = null, compAll = true, compDirty = null, PV = null;
let requestDraw = () => { };
function invalidate(r) { if (!D) return; if (!r) compAll = true; else compDirty = rUnion(compDirty, r); requestDraw(); }
function recomposite() {
  if (!D) return;
  if (!comp || comp.width !== D.w || comp.height !== D.h) { comp = newCanvas(D.w, D.h); compAll = true; }
  let r = compAll ? docRect() : compDirty; compAll = false; compDirty = null;
  if (!r) return; r = rInter(rRound(r), docRect()); if (!r) return;
  composeInto(cx(comp), r, D.layers, true);
}
function composeInto(x, r, layers, clear, skip) {
  x.save(); x.beginPath(); x.rect(r.x, r.y, r.w, r.h); x.clip(); if (clear) x.clearRect(r.x, r.y, r.w, r.h);
  let base = null;
  for (const L of layers) {
    const clipped = L.clip && base;
    if (!L.clip) base = L;
    if (!L.visible || (clipped && !base.visible) || L === skip) continue;
    drawLayer(x, L, r, clipped ? base : null);
  }
  x.restore();
}
function layerSrc(L) { if (PV && PV.id === L.id && PV.c) return { c: PV.c, ox: PV.ox, oy: PV.oy }; if (PV && PV.id === L.id && PV.hide) return null; return { c: L.c, ox: L.x, oy: L.y }; }
// maschera come canale alfa (fuori dalla tela vale def)
function maskRegion(L, sr, key = 'msk') {
  const M = L.mask, m = tmp(key, sr.w, sr.h), mx = cx(m);
  if (M.def) { mx.fillStyle = '#fff'; mx.fillRect(0, 0, sr.w, sr.h); mx.clearRect(M.x - sr.x, M.y - sr.y, M.c.width, M.c.height); }
  const mc = PV && PV.id === L.id && PV.maskC ? PV.maskC : M.c;
  mx.drawImage(mc, sr.x - M.x, sr.y - M.y, sr.w, sr.h, 0, 0, sr.w, sr.h);
  if (PV && PV.id === L.id && PV.kind === 'stroke' && PV.onMask) strokeOntoMask(mx, PV, sr, M);
  return m;
}
function drawLayer(x, L, r, base) {
  const s = layerSrc(L); if (!s) return;
  const sr = rInter(r, Rc(s.ox, s.oy, s.c.width, s.c.height)); if (!sr) return;
  const stroke = PV && PV.id === L.id && PV.kind === 'stroke' && !PV.onMask;
  const needTmp = stroke || (L.mask && L.mask.on) || base;
  x.globalAlpha = L.opacity; x.globalCompositeOperation = OP(L.blend);
  if (!needTmp) { x.drawImage(s.c, sr.x - s.ox, sr.y - s.oy, sr.w, sr.h, sr.x, sr.y, sr.w, sr.h); }
  else {
    const t = tmp('lay', sr.w, sr.h), tx = cx(t);
    tx.drawImage(s.c, sr.x - s.ox, sr.y - s.oy, sr.w, sr.h, 0, 0, sr.w, sr.h);
    if (stroke) strokeOntoLayer(tx, PV, sr, s.ox, s.oy);
    if (L.mask && L.mask.on) { const m = maskRegion(L, sr); tx.globalCompositeOperation = 'destination-in'; tx.drawImage(m, 0, 0, sr.w, sr.h, 0, 0, sr.w, sr.h); tx.globalCompositeOperation = 'source-over'; }
    if (base) {
      const bs = layerSrc(base), b = tmp('base', sr.w, sr.h), bx = cx(b);
      if (bs) { bx.drawImage(bs.c, sr.x - bs.ox, sr.y - bs.oy, sr.w, sr.h, 0, 0, sr.w, sr.h); if (base.mask && base.mask.on) { const m = maskRegion(base, sr, 'msk2'); bx.globalCompositeOperation = 'destination-in'; bx.drawImage(m, 0, 0, sr.w, sr.h, 0, 0, sr.w, sr.h); bx.globalCompositeOperation = 'source-over'; } }
      tx.globalCompositeOperation = 'destination-in'; tx.globalAlpha = 1; tx.drawImage(b, 0, 0, sr.w, sr.h, 0, 0, sr.w, sr.h); tx.globalCompositeOperation = 'source-over';
    }
    x.drawImage(t, 0, 0, sr.w, sr.h, sr.x, sr.y, sr.w, sr.h);
  }
  x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
}
// tratto in corso: il buffer (coordinate del livello) applicato con opacità e selezione
function strokeOntoLayer(tx, pv, sr, ox, oy) {
  const b = strokeRegion(pv, sr, ox, oy);
  tx.globalAlpha = pv.alpha; tx.globalCompositeOperation = pv.erase ? 'destination-out' : pv.op;
  tx.drawImage(b, 0, 0, sr.w, sr.h, 0, 0, sr.w, sr.h); tx.globalAlpha = 1; tx.globalCompositeOperation = 'source-over';
}
function strokeOntoMask(mx, pv, sr, M) {
  const b = strokeRegion(pv, sr, M.x, M.y);
  mx.globalAlpha = pv.alpha; mx.globalCompositeOperation = 'destination-out'; mx.drawImage(b, 0, 0, sr.w, sr.h, 0, 0, sr.w, sr.h);
  if (pv.gray > 0) { mx.globalAlpha = pv.alpha * pv.gray / 255; mx.globalCompositeOperation = 'lighter'; mx.drawImage(b, 0, 0, sr.w, sr.h, 0, 0, sr.w, sr.h); }
  mx.globalAlpha = 1; mx.globalCompositeOperation = 'source-over';
}
function strokeRegion(pv, sr, ox, oy) {
  const b = tmp('strk', sr.w, sr.h), bx = cx(b);
  bx.drawImage(pv.buf, sr.x - ox, sr.y - oy, sr.w, sr.h, 0, 0, sr.w, sr.h);
  if (pv.sel) { const sc = selCanvas(pv.sel); bx.globalCompositeOperation = 'destination-in'; bx.drawImage(sc, sr.x - pv.sel.b.x, sr.y - pv.sel.b.y, sr.w, sr.h, 0, 0, sr.w, sr.h); bx.globalCompositeOperation = 'source-over'; }
  return b;
}
// composizione completa (per esportare), opzionalmente solo alcuni livelli
function flatten(layers, bg) { const c = newCanvas(D.w, D.h), x = cx(c); if (bg) { x.fillStyle = bg; x.fillRect(0, 0, D.w, D.h); } composeInto(x, docRect(), layers || D.layers, false); return c; }

// pixel di un livello come ImageData (coordinate del documento, ritagliate al rettangolo r)
function readLayer(L, r) { const s = layerSrc(L) || { c: L.c, ox: L.x, oy: L.y }; return cx(s.c).getImageData(r.x - s.ox, r.y - s.oy, r.w, r.h); }

// ---------- selezioni ----------
// Sel = { m: Uint8Array (D.w*D.h), w, h, b: limiti, cnv: tela dei limiti (bianca con alfa), path }
function maskBounds(m, w, h, hint) {
  let x0 = w, y0 = h, x1 = -1, y1 = -1; const r = hint ? rInter(hint, Rc(0, 0, w, h)) : Rc(0, 0, w, h); if (!r) return null;
  for (let y = r.y; y < r.y + r.h; y++) { let row = y * w, any = false; for (let x = r.x; x < r.x + r.w; x++) if (m[row + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; any = true; } if (any) { if (y < y0) y0 = y; y1 = y; } }
  return x1 < 0 ? null : Rc(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
}
function mkSel(m, hint) { const b = maskBounds(m, D.w, D.h, hint); return b ? { m, w: D.w, h: D.h, b } : null; }
function selCanvas(S) {
  if (S.cnv) return S.cnv;
  const { b } = S, c = newCanvas(b.w, b.h), id = cx(c).createImageData(b.w, b.h), d = id.data;
  for (let y = 0; y < b.h; y++) { const row = (b.y + y) * S.w + b.x; let j = y * b.w * 4; for (let x = 0; x < b.w; x++, j += 4) { d[j] = d[j + 1] = d[j + 2] = 255; d[j + 3] = S.m[row + x]; } }
  cx(c).putImageData(id, 0, 0); return S.cnv = c;
}
// contorno a formiche: bordi dei pixel tra dentro (>=128) e fuori
function selPath(S) {
  if (S.path) return S.path;
  const { m, w, h } = S, b = S.b, p = new Path2D(); let n = 0;
  const inn = (x, y) => x >= 0 && y >= 0 && x < w && y < h && m[y * w + x] >= 128;
  for (let y = b.y; y <= b.y + b.h; y++) { let run = -1; for (let x = b.x; x <= b.x + b.w; x++) { const e = x < b.x + b.w && inn(x, y) !== inn(x, y - 1); if (e && run < 0) run = x; if (!e && run >= 0) { p.moveTo(run, y); p.lineTo(x, y); run = -1; n++; } } }
  for (let x = b.x; x <= b.x + b.w; x++) { let run = -1; for (let y = b.y; y <= b.y + b.h; y++) { const e = y < b.y + b.h && inn(x, y) !== inn(x - 1, y); if (e && run < 0) run = y; if (!e && run >= 0) { p.moveTo(x, run); p.lineTo(x, y); run = -1; n++; } } }
  S.path = p; S.segs = n; return p;
}
const selAt = (S, x, y) => S && x >= 0 && y >= 0 && x < S.w && y < S.h && S.m[(y | 0) * S.w + (x | 0)] >= 128;
// combina una nuova maschera con la selezione esistente
function combineSel(old, nm, mode, hint) {
  if (mode === 'new' || !old || old.w !== D.w || old.h !== D.h) { if (mode === 'sub' || mode === 'int') return old && mode === 'sub' ? old : null; return mkSel(nm, hint); }
  const o = old.m, r = new Uint8Array(o.length);
  if (mode === 'add') for (let i = 0; i < r.length; i++) r[i] = o[i] > nm[i] ? o[i] : nm[i];
  else if (mode === 'sub') for (let i = 0; i < r.length; i++) r[i] = o[i] * (255 - nm[i]) / 255;
  else for (let i = 0; i < r.length; i++) r[i] = o[i] * nm[i] / 255;
  return mkSel(r, mode === 'add' ? rUnion(old.b, hint) : old.b);
}
// maschera da una forma disegnata su tela (rettangolo dei limiti)
function maskFromDraw(r, draw) {
  r = rInter(rRound(r), docRect()); const m = new Uint8Array(D.w * D.h); if (!r) return { m, r: null };
  const c = tmp('selshape', r.w, r.h), x = cx(c); x.save(); x.translate(-r.x, -r.y); x.fillStyle = '#fff'; draw(x); x.restore();
  const d = x.getImageData(0, 0, r.w, r.h).data;
  for (let y = 0; y < r.h; y++) { const row = (r.y + y) * D.w + r.x; let j = y * r.w * 4 + 3; for (let xx = 0; xx < r.w; xx++, j += 4) m[row + xx] = d[j]; }
  return { m, r };
}
function rectMask(r) { const m = new Uint8Array(D.w * D.h); r = rInter(rRound(r), docRect()); if (r) for (let y = r.y; y < r.y + r.h; y++) m.fill(255, y * D.w + r.x, y * D.w + r.x + r.w); return { m, r }; }
function invertMask(m) { const r = new Uint8Array(m.length); for (let i = 0; i < m.length; i++) r[i] = 255 - m[i]; return r; }

// sfocatura di una maschera (tre passate di media mobile = quasi gaussiana)
function blurMask(m, w, h, rad, region, passes = 3) {
  rad = Math.max(0, rad); if (!rad) return m; const out = m.slice();
  const r = region ? rInter(rPad(region, Math.ceil(rad * 3) + 2), Rc(0, 0, w, h)) : Rc(0, 0, w, h); if (!r) return out;
  const box = Math.max(1, Math.round(passes === 3 ? rad / 1.5 : rad)), bw = r.w, bh = r.h; let a = new Float32Array(bw * bh), t = new Float32Array(bw * bh);
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) a[y * bw + x] = m[(r.y + y) * w + r.x + x];
  for (let pass = 0; pass < passes; pass++) {
    for (let y = 0; y < bh; y++) { const o = y * bw; let s = 0; for (let x = -box; x <= box; x++) s += a[o + clamp(x, 0, bw - 1)]; for (let x = 0; x < bw; x++) { t[o + x] = s / (2 * box + 1); s += a[o + Math.min(bw - 1, x + box + 1)] - a[o + Math.max(0, x - box)]; } }
    for (let x = 0; x < bw; x++) { let s = 0; for (let y = -box; y <= box; y++) s += t[clamp(y, 0, bh - 1) * bw + x]; for (let y = 0; y < bh; y++) { a[y * bw + x] = s / (2 * box + 1); s += t[Math.min(bh - 1, y + box + 1) * bw + x] - t[Math.max(0, y - box) * bw + x]; } }
  }
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) out[(r.y + y) * w + r.x + x] = a[y * bw + x] + 0.5;
  return out;
}
// distanza euclidea (Felzenszwalb) dai pixel "dentro" (>=128); restituisce distanze al quadrato
function edt1(f, n, d, v, z) {
  let k = 0; v[0] = 0; z[0] = -Infinity; z[1] = Infinity;
  for (let q = 1; q < n; q++) { let s; do { const p = v[k]; s = ((f[q] + q * q) - (f[p] + p * p)) / (2 * q - 2 * p); if (s <= z[k]) k--; else break; } while (k >= 0); k++; v[k] = q; z[k] = s; z[k + 1] = Infinity; }
  k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; const p = v[k]; d[q] = (q - p) * (q - p) + f[p]; }
}
function distField(inside, w, h) {
  const INF = 1e20, g = new Float32Array(w * h), n = Math.max(w, h), f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
  for (let i = 0; i < w * h; i++) g[i] = inside[i] ? 0 : INF;
  for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) f[y] = g[y * w + x]; edt1(f, h, d, v, z); for (let y = 0; y < h; y++) g[y * w + x] = d[y]; }
  for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) f[x] = g[y * w + x]; edt1(f, w, d, v, z); for (let x = 0; x < w; x++) g[y * w + x] = d[x]; }
  return g;
}
// espandi (r>0) o contrai (r<0) una maschera; region limita il calcolo
function growMask(m, w, h, rad, region) {
  const pad = Math.ceil(Math.abs(rad)) + 2, r = region ? rInter(rPad(region, pad), Rc(0, 0, w, h)) : Rc(0, 0, w, h), out = new Uint8Array(m.length); if (!r) return out;
  const bw = r.w, bh = r.h, ins = new Uint8Array(bw * bh);
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { const v = m[(r.y + y) * w + r.x + x] >= 128; ins[y * bw + x] = rad >= 0 ? v : !v; }
  const dist = distField(ins, bw, bh), R2 = rad * rad;
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { const i = y * bw + x, dd = Math.sqrt(dist[i]), o = (r.y + y) * w + r.x + x; out[o] = rad >= 0 ? (dist[i] <= R2 ? 255 : clamp(Math.round((rad + 1 - dd) * 255), 0, 255)) : (dist[i] <= R2 ? 0 : clamp(Math.round((dd - Math.abs(rad)) * 255), 0, 255)); }
  if (rad < 0) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (x < r.x || y < r.y || x >= r.x + r.w || y >= r.y + r.h) out[y * w + x] = m[y * w + x]; }
  return out;
}

// ---------- riempimento a macchia (bacchetta, secchiello) ----------
// data: RGBA del rettangolo r (coordinate documento); restituisce una maschera documento
function floodMask(data, r, sx, sy, tol, contiguous, aa) {
  const W = r.w, H = r.h, m = new Uint8Array(D.w * D.h); sx = Math.floor(sx - r.x); sy = Math.floor(sy - r.y);
  if (sx < 0 || sy < 0 || sx >= W || sy >= H) return { m, b: null };
  const o = (sy * W + sx) * 4, R0 = data[o], G0 = data[o + 1], B0 = data[o + 2], A0 = data[o + 3];
  const near = i => { const j = i * 4; return Math.max(Math.abs(data[j] - R0), Math.abs(data[j + 1] - G0), Math.abs(data[j + 2] - B0), Math.abs(data[j + 3] - A0)) <= tol; };
  const hit = new Uint8Array(W * H);
  if (!contiguous) { for (let i = 0; i < W * H; i++) if (near(i)) hit[i] = 1; }
  else {
    const st = [sx, sy];
    while (st.length) {
      const y = st.pop(), x0 = st.pop(); let x = x0;
      while (x >= 0 && !hit[y * W + x] && near(y * W + x)) x--;
      x++; let up = false, dn = false;
      while (x < W && !hit[y * W + x] && near(y * W + x)) {
        hit[y * W + x] = 1;
        if (y > 0) { const i = (y - 1) * W + x; if (!hit[i] && near(i)) { if (!up) { st.push(x, y - 1); up = true; } } else up = false; }
        if (y < H - 1) { const i = (y + 1) * W + x; if (!hit[i] && near(i)) { if (!dn) { st.push(x, y + 1); dn = true; } } else dn = false; }
        x++;
      }
    }
  }
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (hit[y * W + x]) { m[(r.y + y) * D.w + r.x + x] = 255; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  let b = x1 < 0 ? null : Rc(r.x + x0, r.y + y0, x1 - x0 + 1, y1 - y0 + 1);
  if (aa && b) { m.set(blurMask(m, D.w, D.h, 1, b, 1)); b = rInter(rPad(b, 2), docRect()); }
  return { m, b };
}

// ---------- vista ----------
const V = { z: 1, cx: 0, cy: 0, w: 1, h: 1, dpr: 1 };
const d2s = (x, y) => [(x - V.cx) * V.z + V.w / 2, (y - V.cy) * V.z + V.h / 2];
const s2d = (x, y) => [(x - V.w / 2) / V.z + V.cx, (y - V.h / 2) / V.z + V.cy];
const ZSTEPS = [1 / 32, 1 / 24, 1 / 16, 1 / 12, 1 / 8, 1 / 6, 1 / 4, 1 / 3, 1 / 2, 2 / 3, 1, 1.5, 2, 3, 4, 5, 6, 8, 12, 16, 24, 32, 64];

// ===== trattoV — nucleo =====
const P = paper;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const uid = () => Math.random().toString(36).slice(2, 10);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rnd = (v, d = 2) => { const f = 10 ** d; return Math.round(v * f) / f; };
const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
const MODK = isMac ? '⌘' : 'Ctrl';
const raf = fn => requestAnimationFrame(fn);
const SVGNS = 'http://www.w3.org/2000/svg';

const UNITS = { px: { f: 1, d: 2, n: 'px' }, pt: { f: 1, d: 2, n: 'pt' }, mm: { f: 72 / 25.4, d: 2, n: 'mm' }, cm: { f: 72 / 2.54, d: 3, n: 'cm' }, in: { f: 72, d: 3, n: 'in' } };
const GRID_DEF = { px: 20, pt: 12, mm: 5 * 72 / 25.4, cm: 0.5 * 72 / 2.54, in: 0.25 * 72 };
const toU = v => v / UNITS[doc.units].f;
const fromU = v => v * UNITS[doc.units].f;
const fmt = v => String(rnd(toU(v), UNITS[doc.units].d));
const fmtU = v => fmt(v) + ' ' + doc.units;

const vp = $('#vp'), cv = $('#cv'), under = $('#under'), over = $('#over'), hudEl = $('#hud'), texted = $('#texted'), stage = $('#stage'), rh = $('#rh'), rv = $('#rv');

P.setup(cv);
P.settings.handleSize = 6;
const view = P.view;

const LAYER_COLORS = ['#8b7bff', '#ff4fd8', '#3de0ff', '#35d49a', '#ffb547', '#ff6b6b', '#5b8cff', '#c084fc'];
const DEFAULT_SWATCHES = ['#ffffff', '#121212', '#5c6770', '#a9b4ba', '#7c5cff', '#b44dff', '#ff4fd8', '#3de0ff', '#35d49a', '#ffb547', '#ff6b6b', '#2e6f8e', '#12062b', '#3b0f5c', '#ff7a59', '#ffd36e'];

let doc = null;
let docFonts = []; // font caricati dall'utente: {family, data(base64), mime}
function makeDoc(o = {}) {
  return { name: o.name || 'Senza titolo', units: o.units || 'px', artboards: [{ id: uid(), name: 'Tavola 1', x: 0, y: 0, w: o.w || 800, h: o.h || 600 }], active: 0, guides: [], grid: o.grid || GRID_DEF[o.units || 'px'] || 20, swatches: (o.swatches || DEFAULT_SWATCHES).slice() };
}
const AB = () => doc.artboards[clamp(doc.active, 0, doc.artboards.length - 1)];
const abRect = ab => new P.Rectangle(ab.x, ab.y, ab.w, ab.h);

const st = {
  tool: 'select', focus: 'fill',
  fill: { t: 'solid', c: '#ffffff' }, stroke: { t: 'solid', c: '#121212' }, sw: 1, cap: 'butt', join: 'miter', dash: null,
  textFill: { t: 'solid', c: '#121212' },
  text: { family: 'Inter', size: 48, weight: '400', italic: false, leading: null, just: 'left' },
  shape: { radius: 0, sides: 6, points: 5, ratio: 50 },
  pencil: { fidelity: 3, fill: false, close: true },
  grad: { t: 'linear', stops: [{ c: '#ffffff', o: 0 }, { c: '#121212', o: 1 }], angle: 0 },
  rulers: true, grid: false, snapGrid: false, guides: true, lockGuides: false, smart: true, outline: false, cornerWidgets: true,
  scaleStrokes: false, linkWH: true, ref: 'cc', alignTo: 'sel', moveArt: true,
  clip: null, lastTx: null, space: false, hoverItem: null, cursorView: null, smartLines: [],
};
const PREF_KEYS = ['rulers', 'grid', 'snapGrid', 'guides', 'smart', 'scaleStrokes', 'alignTo', 'moveArt', 'pencil', 'shape', 'cornerWidgets'];
function savePrefs() { try { const o = {}; PREF_KEYS.forEach(k => o[k] = st[k]); localStorage.setItem('tratto.prefs.v1', JSON.stringify(o)); } catch (e) { } }
function loadPrefs() { try { const o = JSON.parse(localStorage.getItem('tratto.prefs.v1') || 'null'); if (o) PREF_KEYS.forEach(k => { if (k in o) st[k] = o[k]; }); } catch (e) { } }

// ---------- livelli e oggetti ----------
let layerCount = 0;
function newLayer(name, opts = {}) {
  const prev = P.project.layers.length ? P.project.activeLayer : null;
  const l = new P.Layer({ name: name || ('Livello ' + (P.project.layers.length + 1)) });
  l.data = { uid: uid(), color: opts.color || LAYER_COLORS[(layerCount++) % LAYER_COLORS.length] };
  l.selectedColor = l.data.color;
  if (opts.above && prev && prev !== l && prev.parent !== undefined) l.insertAbove(prev);
  if (opts.bottom) P.project.insertLayer(0, l);
  l.activate();
  return l;
}
function fixLayers() {
  if (!P.project.layers.length) newLayer('Livello 1');
  P.project.layers.forEach((l, i) => { if (!l.data.uid) l.data.uid = uid(); if (!l.data.color) l.data.color = LAYER_COLORS[i % LAYER_COLORS.length]; l.selectedColor = l.data.color; });
  layerCount = P.project.layers.length;
}
function activeLayer() { let l = P.project.activeLayer; if (!l || !l.parent && !P.project.layers.includes(l)) { l = P.project.layers[P.project.layers.length - 1]; l && l.activate(); } return l; }
function layerWritable() { const l = activeLayer(); if (!l || l.locked || !l.visible) { toast('Il livello attivo è bloccato o nascosto: sbloccalo o scegline un altro nel pannello Livelli.'); return false; } return true; }
function topOf(item) { let it = item; while (it && it.parent && !(it.parent instanceof P.Layer)) it = it.parent; return it; }
function eachTop(fn) { for (const l of P.project.layers.slice()) for (const c of l.children.slice()) fn(c, l); }
function allTops() { const a = []; eachTop(c => a.push(c)); return a; }
function canEdit(it) { for (let x = it; x; x = x.parent) { if (!x.visible || x.locked) return false; } return true; }
function isLeaf(i) { return i instanceof P.Path || i instanceof P.PointText || i instanceof P.Raster || i instanceof P.Shape || i instanceof P.SymbolItem; }
function leaves(item, out = []) { if (isLeaf(item)) out.push(item); else if (item.children) for (const c of item.children) leaves(c, out); return out; }
function countPaths(item, max = 400) { let n = 0; (function w(i) { if (n > max) return; if (i instanceof P.Path) n++; else if (i.children) i.children.forEach(w); })(item); return n; }
function ensureUid(it) { if (!it.data.uid) it.data.uid = uid(); return it; }
function freshData(it) { it.data = JSON.parse(JSON.stringify(it.data || {})); it.data.uid = uid(); (it.children || []).forEach(c => { if (c.data && c.data.uid) { c.data = JSON.parse(JSON.stringify(c.data)); delete c.data.uid; } }); return it; }
function uidMap() { const m = new Map(); eachTop(c => { if (c.data.uid) m.set(c.data.uid, c); }); return m; }
function zkey(it) { const k = []; for (let x = it; x; x = x.parent) k.unshift(x.index); return k; }
function zcmp(a, b) { const ka = zkey(a), kb = zkey(b); for (let i = 0; i < Math.min(ka.length, kb.length); i++) if (ka[i] !== kb[i]) return ka[i] - kb[i]; return ka.length - kb.length; }
function globalM(it) { const m = it.matrix.clone(); for (let p = it.parent; p; p = p.parent) m.prepend(p.matrix); return m; }

const TYPE_NAMES = { rect: 'Rettangolo', ellipse: 'Ellisse', polygon: 'Poligono', star: 'Stella', line: 'Linea', bg: 'Sfondo' };
function itemLabel(it) {
  if (it.name) return it.name;
  if (it instanceof P.PointText) return 'Testo: ' + ((it.data.area ? it.data.area.raw : it.content).split('\n')[0].slice(0, 26) || '…');
  if (it instanceof P.Raster) return 'Immagine';
  if (it instanceof P.CompoundPath) return 'Tracciato composto';
  if (it instanceof P.Group) return it.clipped ? 'Gruppo di ritaglio' : 'Gruppo';
  if (it instanceof P.Path) return TYPE_NAMES[it.data.shape] || (it.clipMask ? 'Tracciato di ritaglio' : 'Tracciato');
  if (it instanceof P.SymbolItem) return 'Simbolo';
  if (it instanceof P.Shape) return 'Forma';
  return 'Oggetto';
}

// ---------- selezione ----------
let sel = [];
let direct = false;
function setSel(items, opts = {}) {
  P.project.deselectAll();
  sel = [...new Set((items || []).filter(i => i && i.parent))];
  direct = !!opts.direct;
  for (const it of sel) { if (countPaths(it) <= 300) it.selected = true; }
  selChanged();
}
function syncDirect() {
  sel = P.project.selectedItems.filter(i => isLeaf(i) && i.parent);
  direct = true;
  selChanged();
}
function toObjectSel() { const tops = [...new Set(sel.map(topOf))].filter(Boolean); setSel(tops); }
function toDirectSel() {
  const ls = [];
  for (const it of sel) leaves(it, ls);
  P.project.deselectAll();
  for (const l of ls) { if (l instanceof P.Path) l.fullySelected = true; else l.selected = true; }
  sel = ls; direct = true; selChanged();
}
function selBounds(items = sel) {
  let b = null;
  for (const it of items) { if (!it.parent) continue; const ib = it.bounds; if (!ib) continue; b = b ? b.unite(ib) : ib.clone(); }
  return b;
}
let uiPending = false;
function selChanged() {
  if (!uiPending) { uiPending = true; raf(() => { uiPending = false; refreshUI(false); }); }
  requestRender();
}

// ---------- colori / pitture ----------
function paintOf(col) {
  if (!col) return null;
  if (col.gradient) {
    const g = col.gradient;
    const stops = g.stops.map((s, i, a) => ({ c: s.color.toCSS(true), a: s.color.alpha, o: s.offset != null ? s.offset : i / Math.max(1, a.length - 1) }));
    const v = col.destination.subtract(col.origin);
    return { t: g.radial ? 'radial' : 'linear', stops, angle: rnd(v.angle, 2) };
  }
  return { t: 'solid', c: col.toCSS(true), a: col.alpha };
}
function colorOf(p, item) {
  if (!p) return null;
  if (p.t === 'solid') { const c = new P.Color(p.c); if (p.a != null && p.a < 1) c.alpha = p.a; return c; }
  const b = item && item.bounds && item.bounds.width + item.bounds.height > 0 ? item.bounds : new P.Rectangle(0, 0, 100, 100);
  const stops = p.stops.slice().sort((x, y) => x.o - y.o).map(s => { const c = new P.Color(s.c); if (s.a != null && s.a < 1) c.alpha = s.a; return new P.GradientStop(c, clamp(s.o, 0, 1)); });
  const grad = new P.Gradient(stops, p.t === 'radial');
  let o, d;
  if (p.t === 'radial') { o = b.center; d = b.center.add([Math.max(b.width, b.height) / 2, 0]); }
  else { const dir = new P.Point({ angle: p.angle || 0, length: 1 }); const half = (Math.abs(b.width * dir.x) + Math.abs(b.height * dir.y)) / 2 || 1; o = b.center.subtract(dir.multiply(half)); d = b.center.add(dir.multiply(half)); }
  return new P.Color(grad, o, d);
}
function paintCss(p) {
  if (!p) return null;
  if (p.t === 'solid') return p.c;
  const s = p.stops.slice().sort((a, b) => a.o - b.o).map(x => `${x.c} ${rnd(x.o * 100, 1)}%`).join(',');
  return p.t === 'radial' ? `radial-gradient(circle,${s})` : `linear-gradient(${90 + (p.angle || 0)}deg,${s})`;
}
// gradiente mantenendo la geometria esistente
function famCss(name) { return `"${String(name).replace(/["\\]/g, '')}", sans-serif`; }
function famName(ff) { const m = String(ff || '').match(/^\s*(?:"([^"]+)"|'([^']+)'|([^,]+))/); return m ? (m[1] || m[2] || m[3] || '').trim() : 'Inter'; }
function weightCss(w, italic) { return (italic ? 'italic ' : '') + (w || '400'); }
function parseWeight(fw) { const s = String(fw || '400'); return { italic: /italic/.test(s), weight: (s.replace('italic', '').trim() || '400').replace('normal', '400').replace('bold', '700') }; }

function applyNewStyle(it, opts = {}) {
  if (opts.line) { it.fillColor = null; it.strokeColor = colorOf(st.stroke || { t: 'solid', c: '#121212' }, it); }
  else { it.fillColor = opts.noFill ? null : colorOf(st.fill, it); it.strokeColor = colorOf(st.stroke, it); }
  it.strokeWidth = st.sw; it.strokeCap = st.cap; it.strokeJoin = st.join; it.dashArray = st.dash ? st.dash.slice() : [];
  ensureUid(it);
}

// ---------- storia (annulla / ripeti) ----------
const hist = { stack: [], i: -1 };
let dirty = false;
// le immagini incorporate restano in memoria una sola volta: nella storia vanno come riferimenti
const imgStore = new Map(), imgKeys = new Map(); let imgN = 0;
function packImages(o) {
  if (Array.isArray(o)) { o.forEach(packImages); return o; }
  if (o && typeof o === 'object') for (const k in o) { const v = o[k]; if (k === 'source' && typeof v === 'string' && v.length > 1500 && v.startsWith('data:')) { let key = imgKeys.get(v); if (!key) { key = 'img:' + (++imgN); imgKeys.set(v, key); imgStore.set(key, v); } o[k] = key; } else if (v && typeof v === 'object') packImages(v); }
  return o;
}
function unpackImages(o) {
  if (Array.isArray(o)) { o.forEach(unpackImages); return o; }
  if (o && typeof o === 'object') for (const k in o) { const v = o[k]; if (k === 'source' && typeof v === 'string' && v.startsWith('img:')) o[k] = imgStore.get(v) || ''; else if (v && typeof v === 'object') unpackImages(v); }
  return o;
}
function layersJSON() {
  const ed = TextEd.item; if (ed) ed.visible = true;
  try { return P.project.exportJSON({ asString: false }); } finally { if (ed) ed.visible = false; }
}
function snapshot() {
  return JSON.stringify({ d: doc, l: packImages(layersJSON()), a: Math.max(0, P.project.layers.indexOf(activeLayer())), s: direct ? [] : sel.map(i => i.data && i.data.uid).filter(Boolean) });
}
function commit(label) {
  const s = snapshot();
  hist.stack.length = hist.i + 1;
  hist.stack.push({ s, label: label || 'Modifica' });
  hist.i = hist.stack.length - 1;
  let total = hist.stack.reduce((n, h) => n + h.s.length, 0);
  while (hist.stack.length > 2 && (hist.stack.length > 120 || total > 80e6)) { total -= hist.stack[0].s.length; hist.stack.shift(); hist.i--; }
  setDirty(true); scheduleAutosave(); refreshUI(true); requestRender();
}
function resetHistory() { hist.stack = [{ s: snapshot(), label: 'Apri' }]; hist.i = 0; setDirty(false); refreshUI(true); }
function restore(s) {
  const o = JSON.parse(s);
  doc = o.d;
  P.project.clear();
  if (o.l) P.project.importJSON(unpackImages(o.l));
  fixLayers();
  const al = P.project.layers[clamp(o.a || 0, 0, P.project.layers.length - 1)]; al && al.activate();
  P.project.deselectAll();
  const m = uidMap();
  setSel((o.s || []).map(u => m.get(u)).filter(Boolean));
  if (typeof refreshFontsIn === 'function') refreshFontsIn();
}
function undo() {
  if (TextEd.item) { TextEd.end(true); }
  if (Tools.pen && Tools.pen.path) { Tools.pen.finish(); }
  if (hist.i <= 0) return;
  const label = hist.stack[hist.i].label;
  hist.i--; restore(hist.stack[hist.i].s);
  setDirty(true); scheduleAutosave(); refreshUI(true); requestRender(); toast('Annullato: ' + label, 1400);
}
function redo() {
  if (hist.i >= hist.stack.length - 1) return;
  hist.i++; restore(hist.stack[hist.i].s);
  setDirty(true); scheduleAutosave(); refreshUI(true); requestRender(); toast('Ripetuto: ' + hist.stack[hist.i].label, 1400);
}
function setDirty(v) { dirty = v; const e = $('#stSave'); if (e) { const l = saveLabel(v, saveInfo); e.textContent = l.bar + autoNote(); e.className = l.cls + (autoNote() ? ' off' : ''); e.title = l.bar + autoNote(); } }

// ---------- vista ----------
const S = p => view.projectToView(p);
const ZSTEPS = [0.03125, 0.0625, 0.083333, 0.125, 0.16667, 0.25, 0.33333, 0.5, 0.66667, 1, 1.5, 2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 64];
function zoomTo(z, at) {
  z = clamp(z, 0.02, 64);
  const c = at || new P.Point(view.viewSize.width / 2, view.viewSize.height / 2);
  const before = view.viewToProject(c);
  view.zoom = z;
  const after = view.viewToProject(c);
  view.center = view.center.add(before.subtract(after));
  viewChanged();
}
function zoomStep(dir, at) {
  const z = view.zoom;
  const n = dir > 0 ? (ZSTEPS.find(s => s > z * 1.001) || 64) : ([...ZSTEPS].reverse().find(s => s < z / 1.001) || 0.02);
  zoomTo(n, at);
}
let WA = null;
function workArea() {
  const W = innerWidth, H = innerHeight, mob = matchMedia('(max-width: 760px)').matches;
  const rb = id => { const e = document.getElementById(id); if (!e) return null; const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return null; return e.getBoundingClientRect(); };
  const bar = rb('bar'), ctl = rb('ctl'), tools = rb('tools'), pan = rb('panels'), stt = rb('status');
  const top = Math.max(bar ? bar.bottom : 0, ctl && ctl.height ? ctl.bottom : 0) + 10;
  let l, t = top, r, b;
  if (mob) { l = 8; r = W - 8; b = (tools ? tools.top : H) - 10; }
  else {
    l = (tools ? tools.right : 0) + 10;
    const pclosed = document.body.classList.contains('pclosed');
    r = (!pclosed && pan ? pan.left : W) - 10;
    b = (stt ? stt.top : H) - 10;
  }
  if (r - l < 120) { l = 8; r = W - 8; }
  if (b - t < 120) { t = 8; b = H - 8; }
  return { l, t, r, b, W, H };
}
function layoutChanged() {
  WA = workArea();
  const st0 = document.documentElement.style;
  st0.setProperty('--wl', WA.l + 'px'); st0.setProperty('--wt', WA.t + 'px'); st0.setProperty('--wr', (WA.W - WA.r) + 'px'); st0.setProperty('--wb', (WA.H - WA.b) + 'px');
  requestRender();
}
function safeArea() {
  const a = WA || workArea(); const rl = st.rulers && !stage.classList.contains('norulers') && getComputedStyle(rh).display !== 'none' ? 20 : 0;
  return { l: a.l + rl, t: a.t + rl, r: a.r, b: a.b };
}
function fitRect(r, pad) {
  if (!r) return;
  const a = safeArea(), w = Math.max(40, a.r - a.l), h = Math.max(40, a.b - a.t);
  if (pad == null) pad = Math.max(10, Math.min(40, Math.min(w, h) * 0.06));
  const z = clamp(Math.min((w - pad * 2) / Math.max(r.width, 1), (h - pad * 2) / Math.max(r.height, 1)), 0.02, 64);
  view.zoom = z;
  const vs = view.viewSize, ac = new P.Point((a.l + a.r) / 2, (a.t + a.b) / 2), vc = new P.Point(vs.width / 2, vs.height / 2);
  view.center = r.center.add(vc.subtract(ac).divide(z));
  viewChanged();
}
function fitBoard() { fitRect(abRect(AB())); }
function fitAll() { let r = null; doc.artboards.forEach(a => r = r ? r.unite(abRect(a)) : abRect(a)); const c = contentBounds(); if (c) r = r.unite(c); fitRect(r); }
function contentBounds() { let r = null; eachTop(it => { if (it.visible) { const b = it.bounds; r = r ? r.unite(b) : b.clone(); } }); return r; }
function viewChanged() { requestRender(); if (typeof updateZoomField === 'function') updateZoomField(); if (TextEd.item) TextEd.place(); }

// ---------- aggancio ----------
function buildSnap(exclude = []) {
  const ex = new Set(exclude); const xs = [], ys = [], pts = []; let n = 0;
  const addR = (b, tag) => { xs.push({ v: b.left, r: b, tag }, { v: b.center.x, r: b, tag }, { v: b.right, r: b, tag }); ys.push({ v: b.top, r: b, tag }, { v: b.center.y, r: b, tag }, { v: b.bottom, r: b, tag }); };
  eachTop(it => {
    if (ex.has(it) || !it.visible || !it.layer.visible) return;
    addR(it.bounds);
    if (n < 5000) (function walk(i) { if (ex.has(i)) return; if (i instanceof P.Path) { const m = i.parent && !(i.parent instanceof P.Layer) ? globalM(i) : null; for (const s of i.segments) { pts.push(m ? m.transform(s.point) : s.point); n++; } } else if (i.children && !(i instanceof P.PointText)) i.children.forEach(walk); })(it);
  });
  for (const ab of doc.artboards) { const b = abRect(ab); addR(b, 'ab'); pts.push(b.topLeft, b.topRight, b.bottomLeft, b.bottomRight, b.center); }
  for (const g of doc.guides) (g.axis === 'x' ? xs : ys).push({ v: g.pos, guide: true });
  return { xs, ys, pts };
}
function snapTol() { return 6 / view.zoom; }
function snapRect(r, sc, lock) {
  st.smartLines = [];
  if (st.snapGrid) { const g = doc.grid; return { dx: lock === 'x' ? 0 : Math.round(r.left / g) * g - r.left, dy: lock === 'y' ? 0 : Math.round(r.top / g) * g - r.top }; }
  if (!sc) return { dx: 0, dy: 0 };
  const tol = snapTol(); let bx = null, by = null;
  const rx = [r.left, r.center.x, r.right], ry = [r.top, r.center.y, r.bottom];
  if (lock !== 'x') for (const c of sc.xs) { if (c.guide ? !st.guides : !st.smart) continue; for (const v of rx) { const d = c.v - v; if (Math.abs(d) <= tol && (!bx || Math.abs(d) < Math.abs(bx.d))) bx = { d, c }; } }
  if (lock !== 'y') for (const c of sc.ys) { if (c.guide ? !st.guides : !st.smart) continue; for (const v of ry) { const d = c.v - v; if (Math.abs(d) <= tol && (!by || Math.abs(d) < Math.abs(by.d))) by = { d, c }; } }
  const dx = bx ? bx.d : 0, dy = by ? by.d : 0;
  const rr = new P.Rectangle(r.x + dx, r.y + dy, r.width, r.height);
  if (bx && !bx.c.guide) st.smartLines.push({ x: bx.c.v, from: Math.min(rr.top, bx.c.r.top), to: Math.max(rr.bottom, bx.c.r.bottom) });
  if (by && !by.c.guide) st.smartLines.push({ y: by.c.v, from: Math.min(rr.left, by.c.r.left), to: Math.max(rr.right, by.c.r.right) });
  return { dx, dy };
}
function snapPt(p, sc) {
  st.smartLines = [];
  if (st.snapGrid) { const g = doc.grid; return new P.Point(Math.round(p.x / g) * g, Math.round(p.y / g) * g); }
  if (!sc) return p;
  const tol = snapTol();
  if (st.smart) { let best = null; for (const a of sc.pts) { const d = Math.abs(a.x - p.x) + Math.abs(a.y - p.y); if (d <= tol * 1.4 && (!best || d < best.d)) best = { d, a }; } if (best) { st.smartLines.push({ pt: best.a }); return best.a.clone(); } }
  let bx = null, by = null;
  for (const c of sc.xs) { if (c.guide ? !st.guides : !st.smart) continue; const d = c.v - p.x; if (Math.abs(d) <= tol && (!bx || Math.abs(d) < Math.abs(bx.d))) bx = { d, c }; }
  for (const c of sc.ys) { if (c.guide ? !st.guides : !st.smart) continue; const d = c.v - p.y; if (Math.abs(d) <= tol && (!by || Math.abs(d) < Math.abs(by.d))) by = { d, c }; }
  const q = p.clone();
  if (bx) { q.x += bx.d; if (!bx.c.guide) st.smartLines.push({ x: bx.c.v, from: Math.min(q.y, bx.c.r.top), to: Math.max(q.y, bx.c.r.bottom) }); }
  if (by) { q.y += by.d; if (!by.c.guide) st.smartLines.push({ y: by.c.v, from: Math.min(q.x, by.c.r.left), to: Math.max(q.x, by.c.r.right) }); }
  return q;
}
function constrain45(v) { const a = Math.round(v.angle / 45) * 45; return new P.Point({ angle: a, length: v.length * Math.cos((v.angle - a) * Math.PI / 180) }); }

// ---------- trasformazioni interattive ----------
function txBegin(items, keepStroke) {
  return items.map(it => {
    const apply = it.applyMatrix; if (apply) it.applyMatrix = false;
    if (keepStroke && !st.scaleStrokes) setStrokeScaling(it, false);
    return { it, apply, m: it.matrix.clone(), ks: keepStroke && !st.scaleStrokes };
  });
}
function txSet(recs, T) { for (const r of recs) { const m = T.clone(); m.append(r.m); r.it.matrix = m; } }
function txEnd(recs, s) {
  for (const r of recs) {
    if (r.ks) setStrokeScaling(r.it, true);
    if (r.apply) r.it.applyMatrix = true;
    if (s && st.scaleStrokes) scaleStrokeW(r.it, s);
    bakeText(r.it);
  }
}
function txCancel(recs) { for (const r of recs) { r.it.matrix = r.m; if (r.ks) setStrokeScaling(r.it, true); if (r.apply) r.it.applyMatrix = true; } }
function setStrokeScaling(it, v) { if (it instanceof P.Path || it instanceof P.CompoundPath) it.strokeScaling = v; else if (it.children && !(it instanceof P.PointText)) it.children.forEach(c => setStrokeScaling(c, v)); }
function scaleStrokeW(it, s) { if (it instanceof P.Path || it instanceof P.CompoundPath) { if (it.strokeWidth) it.strokeWidth *= s; } else if (it.children) it.children.forEach(c => scaleStrokeW(c, s)); }
// porta la scala uniforme del testo nella dimensione del font
function bakeText(it) {
  if (it instanceof P.PointText) {
    const d = it.matrix.decompose(); if (!d) return;
    const sx = Math.abs(d.scaling.x), sy = Math.abs(d.scaling.y);
    if (Math.abs(sx - sy) < 1e-3 && Math.abs(d.skewing.x) < 1e-3 && Math.abs(d.skewing.y) < 1e-3 && Math.abs(sx - 1) > 1e-4 && d.scaling.x > 0 && d.scaling.y > 0) {
      const ld = it.style.leading;
      it.fontSize = it.fontSize * sx;
      if (ld != null) it.leading = ld * sx;
      if (it.data.area) { it.data.area.w *= sx; }
      it.matrix = new P.Matrix().translate(d.translation).rotate(d.rotation);
      if (it.data.area) rewrap(it);
    }
  } else if (it.children) it.children.forEach(bakeText);
}

// ---------- disegno: sottofondo, sovrapposizione, righelli ----------
let rq = false;
function requestRender() { if (!rq) { rq = true; raf(() => { rq = false; try { renderUnder(); renderOver(); renderRulers(); } catch (e) { console.error(e); } }); } }
function renderUnder() {
  const z = view.zoom, o = S(new P.Point(0, 0));
  let ds = 24 * z; while (ds < 14) ds *= 2; while (ds > 48) ds /= 2;
  let h = `<defs><pattern id="pdot" width="${ds}" height="${ds}" patternUnits="userSpaceOnUse" x="${o.x}" y="${o.y}"><circle class="dot" cx="1" cy="1" r="1"/></pattern><filter id="absh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="14" stdDeviation="20" flood-color="#000" flood-opacity=".6"/></filter>`;
  if (st.grid) { let ms = doc.grid * z; while (ms < 8) ms *= 2; const Ms = ms * 5; h += `<pattern id="pg1" width="${ms}" height="${ms}" patternUnits="userSpaceOnUse" x="${o.x}" y="${o.y}"><path class="gr1" d="M${ms} 0H0V${ms}" fill="none"/></pattern><pattern id="pg2" width="${Ms}" height="${Ms}" patternUnits="userSpaceOnUse" x="${o.x}" y="${o.y}"><path class="gr2" d="M${Ms} 0H0V${Ms}" fill="none"/></pattern>`; }
  h += '</defs><rect width="100%" height="100%" fill="url(#pdot)"/>';
  const vs = view.viewSize;
  doc.artboards.forEach((ab, i) => { const a = S(new P.Point(ab.x, ab.y)), w = ab.w * z, hh = ab.h * z, big = w > vs.width * 3 || hh > vs.height * 3; const k = w > 4 && hh > 4 ? 0.5 : 0; h += `<rect class="ab" x="${a.x + k}" y="${a.y + k}" width="${w - 2 * k}" height="${hh - 2 * k}"${big ? '' : ' filter="url(#absh)"'}/>`; if (i === doc.active && doc.artboards.length > 1) h += `<rect class="abr" x="${a.x - 3.5}" y="${a.y - 3.5}" width="${w + 7}" height="${hh + 7}" rx="3"/>`; });
  if (st.grid) h += '<rect width="100%" height="100%" fill="url(#pg1)"/><rect width="100%" height="100%" fill="url(#pg2)"/>';
  under.innerHTML = h;
}
function pathD(item) {
  try {
    if (item instanceof P.Path || item instanceof P.CompoundPath) { const c = item.clone({ insert: false, deep: true }); c.transform(view.matrix.clone().append(item.parent ? globalM(item.parent) : new P.Matrix())); return c.pathData; }
  } catch (e) { }
  return null;
}
function boxD(item) {
  const r = item.internalBounds || item.bounds; const m = view.matrix.clone().append(globalM(item));
  const ps = [r.topLeft, r.topRight, r.bottomRight, r.bottomLeft].map(p => m.transform(p));
  return 'M' + ps.map(p => `${rnd(p.x, 1)} ${rnd(p.y, 1)}`).join('L') + 'Z';
}
function outlineOf(item, cls, limit = { n: 150 }) {
  if (limit.n <= 0) return '';
  if (item instanceof P.Path || item instanceof P.CompoundPath) { limit.n--; const d = pathD(item); return d ? `<path class="${cls}" d="${d}"/>` : ''; }
  if (item instanceof P.Group || item instanceof P.Layer) return item.children.filter(c => c.visible).map(c => outlineOf(c, cls, limit)).join('');
  limit.n--; return `<path class="${cls}" d="${boxD(item)}"/>`;
}
function handlesOf(b) {
  const a = S(b.topLeft), c = S(b.bottomRight), mx = (a.x + c.x) / 2, my = (a.y + c.y) / 2;
  const H = [{ n: 'tl', x: a.x, y: a.y, fx: 0, fy: 0 }, { n: 'tr', x: c.x, y: a.y, fx: 1, fy: 0 }, { n: 'bl', x: a.x, y: c.y, fx: 0, fy: 1 }, { n: 'br', x: c.x, y: c.y, fx: 1, fy: 1 }];
  if (c.x - a.x > 22) H.push({ n: 'tc', x: mx, y: a.y, fx: .5, fy: 0 }, { n: 'bc', x: mx, y: c.y, fx: .5, fy: 1 });
  if (c.y - a.y > 22) H.push({ n: 'ml', x: a.x, y: my, fx: 0, fy: .5 }, { n: 'mr', x: c.x, y: my, fx: 1, fy: .5 });
  return H;
}
function bboxSvg(b, cls = 'bb', hcls = 'hd') {
  const a = S(b.topLeft), c = S(b.bottomRight);
  let h = `<rect class="${cls}" x="${a.x}" y="${a.y}" width="${Math.max(0, c.x - a.x)}" height="${Math.max(0, c.y - a.y)}"/>`;
  for (const d of handlesOf(b)) h += `<rect class="${hcls}" x="${d.x - 4}" y="${d.y - 4}" width="8" height="8" rx="2"/>`;
  return h;
}
function rectSvg(r, cls) { const a = S(r.topLeft), c = S(r.bottomRight); return `<rect class="${cls}" x="${Math.min(a.x, c.x)}" y="${Math.min(a.y, c.y)}" width="${Math.abs(c.x - a.x)}" height="${Math.abs(c.y - a.y)}"/>`; }
let guideDrag = null;
function renderOver() {
  let h = '';
  const vs = view.viewSize;
  if (st.guides) for (const g of doc.guides) {
    if (g.axis === 'x') { const x = rnd(S(new P.Point(g.pos, 0)).x, 1) + .5; h += `<line class="gd${g === guideDrag ? ' sel' : ''}" x1="${x}" x2="${x}" y1="0" y2="${vs.height}"/>`; }
    else { const y = rnd(S(new P.Point(0, g.pos)).y, 1) + .5; h += `<line class="gd${g === guideDrag ? ' sel' : ''}" y1="${y}" y2="${y}" x1="0" x2="${vs.width}"/>`; }
  }
  doc.artboards.forEach((ab, i) => { const a = S(new P.Point(ab.x, ab.y)); h += `<text class="abl${i === doc.active ? ' on' : ''}" x="${a.x}" y="${a.y - 7}">${esc((i + 1) + '  ' + ab.name)}</text>`; });
  if (st.outline) { const lim = { n: 3000 }; for (const l of P.project.layers) if (l.visible) h += outlineOf(l, 'ol', lim); }
  const t = Tools[st.tool];
  if (st.hoverItem && st.hoverItem.parent && !sel.includes(st.hoverItem) && !(t && t.busy && t.busy())) h += outlineOf(st.hoverItem, 'hv');
  for (const it of sel) if (it.parent && (it instanceof P.PointText || it instanceof P.Raster || it instanceof P.SymbolItem) && !(TextEd.item === it)) h += `<path class="bb" d="${boxD(it)}"/>`;
  if (!direct && sel.length && t && t.showBox && !TextEd.item) { const b = selBounds(); if (b) h += bboxSvg(b); }
  for (const s of st.smartLines) {
    if (s.pt) { const p = S(s.pt); h += `<path class="sg" d="M${p.x - 5} ${p.y - 5}L${p.x + 5} ${p.y + 5}M${p.x + 5} ${p.y - 5}L${p.x - 5} ${p.y + 5}"/>`; }
    else if (s.x != null) { const a = S(new P.Point(s.x, s.from)), b = S(new P.Point(s.x, s.to)); h += `<line class="sg" x1="${a.x}" x2="${b.x}" y1="${a.y}" y2="${b.y}"/>`; }
    else { const a = S(new P.Point(s.from, s.y)), b = S(new P.Point(s.to, s.y)); h += `<line class="sg" x1="${a.x}" x2="${b.x}" y1="${a.y}" y2="${b.y}"/>`; }
  }
  if (typeof lcOverlay === 'function') h += lcOverlay();
  if (t && t.overlay) h += t.overlay() || '';
  over.innerHTML = h; emptyHintUpdate();
}
function sizeCanvas(c) { const r = c.getBoundingClientRect(), d = window.devicePixelRatio || 1; const w = Math.max(1, Math.round(r.width * d)), h = Math.max(1, Math.round(r.height * d)); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return { w: r.width, h: r.height, d }; }
function niceStep(ppu) { const target = 70 / ppu; const p = 10 ** Math.floor(Math.log10(target)); for (const m of [1, 2, 5, 10]) if (p * m >= target) return p * m; return p * 10; }
function fmtNum(u) { const v = Math.abs(u) < 1e-9 ? 0 : u; return String(rnd(v, 3)); }
function renderRulers() {
  if (!st.rulers) return;
  const ab = AB(), z = view.zoom, f = UNITS[doc.units].f, ppu = z * f, step = niceStep(ppu), sub = step * ppu >= 90 ? 10 : 5;
  const cs = getComputedStyle(document.documentElement), ink = (cs.getPropertyValue('--faint').trim() || '#666'), mark = '#ff4fd8';
  const vr = vp.getBoundingClientRect(), hr = rh.getBoundingClientRect(), vrr = rv.getBoundingClientRect();
  const o0 = S(new P.Point(ab.x, ab.y)), o = new P.Point(o0.x - (hr.left - vr.left), o0.y - (vrr.top - vr.top));
  const cvw = st.cursorView ? new P.Point(st.cursorView.x - (hr.left - vr.left), st.cursorView.y - (vrr.top - vr.top)) : null;
  {
    const { w, h, d } = sizeCanvas(rh); const c = rh.getContext('2d');
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); c.fillStyle = ink; c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1; c.font = '500 10px Inter, system-ui, sans-serif';
    const u0 = Math.floor((0 - o.x) / ppu / step) * step, u1 = (w - o.x) / ppu;
    c.beginPath();
    for (let u = u0; u <= u1 + step; u += step) {
      const x = Math.round(o.x + u * ppu) + .5; c.moveTo(x, h); c.lineTo(x, 3); c.fillText(fmtNum(u), x + 3, 10);
      for (let k = 1; k < sub; k++) { const xx = Math.round(o.x + (u + k * step / sub) * ppu) + .5; const len = (sub === 10 && k === 5) ? 8 : 5; c.moveTo(xx, h); c.lineTo(xx, h - len); }
    }
    c.stroke();
    if (cvw) { c.strokeStyle = mark; c.beginPath(); c.moveTo(Math.round(cvw.x) + .5, 0); c.lineTo(Math.round(cvw.x) + .5, h); c.stroke(); }
  }
  {
    const { w, h, d } = sizeCanvas(rv); const c = rv.getContext('2d');
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); c.fillStyle = ink; c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1; c.font = '500 10px Inter, system-ui, sans-serif';
    const u0 = Math.floor((0 - o.y) / ppu / step) * step, u1 = (h - o.y) / ppu;
    c.beginPath();
    for (let u = u0; u <= u1 + step; u += step) {
      const y = Math.round(o.y + u * ppu) + .5; c.moveTo(w, y); c.lineTo(3, y);
      c.save(); c.translate(10, y + 3); c.rotate(-Math.PI / 2); c.textAlign = 'right'; c.fillText(fmtNum(u), 0, 0); c.restore();
      for (let k = 1; k < sub; k++) { const yy = Math.round(o.y + (u + k * step / sub) * ppu) + .5; const len = (sub === 10 && k === 5) ? 8 : 5; c.moveTo(w, yy); c.lineTo(w - len, yy); }
    }
    c.stroke();
    if (cvw) { c.strokeStyle = mark; c.beginPath(); c.moveTo(0, Math.round(cvw.y) + .5); c.lineTo(w, Math.round(cvw.y) + .5); c.stroke(); }
  }
}

// ---------- utilità interfaccia ----------
function hud(txt, v) {
  if (!txt) { hudEl.style.display = 'none'; return; }
  hudEl.textContent = txt; hudEl.style.display = 'block';
  const vs = view.viewSize; const x = Math.min(v.x + 16, vs.width - hudEl.offsetWidth - 4), y = Math.min(v.y + 18, vs.height - 26);
  hudEl.style.transform = `translate(${x}px,${y}px)`;
}
let toastT = null;
function toast(msg, ms = 2600) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms); }

// ---------- misurazione testo ----------
const measureCtx = document.createElement('canvas').getContext('2d');
function fontMetrics(css) {
  measureCtx.font = css;
  const m = measureCtx.measureText('Hg');
  const size = parseFloat((css.match(/([\d.]+)px/) || [0, 16])[1]);
  const asc = m.fontBoundingBoxAscent != null ? m.fontBoundingBoxAscent : size * 0.9;
  const desc = m.fontBoundingBoxDescent != null ? m.fontBoundingBoxDescent : size * 0.22;
  return { asc, desc };
}
function textWidth(css, s) { measureCtx.font = css; return measureCtx.measureText(s).width; }
function textCss(it) { return `${it.fontWeight} ${it.fontSize}px ${it.fontFamily}`; }
function wrapLines(raw, width, css) {
  measureCtx.font = css; const out = [];
  const W = s => measureCtx.measureText(s).width;
  const longWord = w => { let part = ''; for (const ch of w) { if (part && W(part + ch) > width) { out.push(part); part = ch; } else part += ch; } return part; };
  for (const para of String(raw).split('\n')) {
    const tokens = para.match(/\s+|\S+/g) || [];
    let line = '', start = true;
    for (const tk of tokens) {
      if (/^\s+$/.test(tk)) { if (line || start) line += tk; continue; }
      start = false;
      const test = line + tk;
      if (W(test) <= width) { line = test; continue; }
      if (line.trim()) { out.push(line.replace(/\s+$/, '')); line = ''; }
      line = W(tk) > width ? longWord(tk) : tk;
    }
    out.push(line.replace(/\s+$/, ''));
  }
  return out.join('\n');
}
function rewrap(it) { if (it.data.area) { const c = wrapLines(it.data.area.raw, it.data.area.w, textCss(it)); if (c !== it.content) it.content = c; } }

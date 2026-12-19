// ===== fotoV — vista, input, pennelli =====
const FS = {
  tool: 'brush', fg: '#000000', bg: '#ffffff', recent: [],
  brush: { size: 30, hard: 0.8, opacity: 1, flow: 1, mode: 'normal' },
  pencil: { size: 4, opacity: 1, mode: 'normal' },
  eraser: { size: 40, hard: 0.6, opacity: 1, flow: 1 },
  clone: { size: 40, hard: 0.6, opacity: 1, flow: 1, aligned: true, all: false },
  heal: { size: 30, hard: 0.6, aligned: true }, spot: { size: 24, hard: 0.6 },
  blur: { size: 40, strength: 0.5 }, sharpen: { size: 40, strength: 0.35 }, smudge: { size: 30, strength: 0.6 },
  dodge: { size: 60, range: 'mid', exposure: 0.35 }, burn: { size: 60, range: 'mid', exposure: 0.35 }, sponge: { size: 60, mode: 'desat', flow: 0.4 },
  sel: { mode: 'new', feather: 0 }, wand: { tol: 32, contig: true, all: false, aa: true }, quick: { size: 30, all: false },
  bucket: { tol: 32, contig: true, all: false, opacity: 1 },
  grad: { type: 'linear', preset: 'fgbg', reverse: false, opacity: 1, mode: 'normal' },
  text: { family: 'Inter', size: 72, weight: 400, italic: false, align: 'left' },
  shape: { kind: 'rect', radius: 24, line: 8 },
  crop: { ratio: 'free', del: true }, move: { auto: false }, eyed: { size: 1, all: true },
};
const PREF_FV = ['fg', 'bg', 'brush', 'pencil', 'eraser', 'clone', 'heal', 'spot', 'blur', 'sharpen', 'smudge', 'dodge', 'burn', 'sponge', 'sel', 'wand', 'quick', 'bucket', 'grad', 'text', 'shape', 'crop', 'move', 'eyed', 'recent'];
function savePrefsF() { try { const o = {}; PREF_FV.forEach(k => o[k] = FS[k]); localStorage.setItem('fotov.prefs.v1', JSON.stringify(o)); } catch (e) { } }
function loadPrefsF() { try { const o = JSON.parse(localStorage.getItem('fotov.prefs.v1') || 'null'); if (o) PREF_FV.forEach(k => { if (k in o && o[k] != null) FS[k] = typeof FS[k] === 'object' && !Array.isArray(FS[k]) ? Object.assign(FS[k], o[k]) : o[k]; }); } catch (e) { } }

let el = null, live = false;
let ovQ = false, drawQ = false, hiQ = false, hiT = null, antsPhase = 0, antsT = null, cursorAt = null, FLOAT = null;
requestDraw = () => { if (!drawQ) { drawQ = true; raf(frame); } };
function requestOverlay() { if (!ovQ) { ovQ = true; raf(frameOv); } }
let checker = null;
function checkerPattern(x) { if (!checker) { const c = newCanvas(16, 16), k = cx(c); k.fillStyle = '#ffffff'; k.fillRect(0, 0, 16, 16); k.fillStyle = '#d7d7dc'; k.fillRect(0, 0, 8, 8); k.fillRect(8, 8, 8, 8); checker = c; } return x.createPattern(checker, 'repeat'); }
function sizeView() {
  const r = el.vp.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (!r.width || !r.height) return false;
  const W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
  for (const c of [el.cv, el.ov]) if (c.width !== W || c.height !== H) { c.width = W; c.height = H; c.style.width = r.width + 'px'; c.style.height = r.height + 'px'; }
  V.w = r.width; V.h = r.height; V.dpr = dpr; return true;
}
function docScreenRect() { const [ax, ay] = d2s(0, 0); return Rc(ax, ay, D.w * V.z, D.h * V.z); }
function paintBoard(x) {
  const R0 = docScreenRect(), vis = rInter(R0, Rc(-40, -40, V.w + 80, V.h + 80)); if (!vis) return null;
  if (R0.w < V.w * 2.5 && R0.h < V.h * 2.5) { x.save(); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 30; x.shadowOffsetY = 12; x.fillStyle = '#16161c'; x.fillRect(R0.x, R0.y, R0.w, R0.h); x.restore(); }
  x.fillStyle = checkerPattern(x); x.fillRect(vis.x, vis.y, vis.w, vis.h);
  return { R0, vis };
}
function blitDoc(x, src, R0, vis) {
  x.imageSmoothingEnabled = V.z < 1.99; x.imageSmoothingQuality = hiQ ? 'high' : 'low';
  const sx = (vis.x - R0.x) / V.z, sy = (vis.y - R0.y) / V.z;
  x.drawImage(src, sx, sy, vis.w / V.z, vis.h / V.z, vis.x, vis.y, vis.w, vis.h);
}
function frame() {
  drawQ = false; if (!el || !live) return;
  if (!sizeView()) return;
  const x = cx(el.cv); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, el.cv.width, el.cv.height);
  if (!D) { requestOverlay(); return; }
  x.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
  if (FLOAT && FLOAT.pv) {
    // anteprima di una regolazione: tre tele ridotte (sotto, livello modificato, sopra) sulla zona visibile
    const b = paintBoard(x); if (b) {
      const F = FLOAT, z = V.z, ox = V.w / 2 - V.cx * z, oy = V.h / 2 - V.cy * z, sx = F.va.w / F.c.width, sy = F.va.h / F.c.height;
      x.save(); x.beginPath(); x.rect(b.R0.x, b.R0.y, b.R0.w, b.R0.h); x.clip();
      x.setTransform(V.dpr * z * sx, 0, 0, V.dpr * z * sy, V.dpr * (z * F.va.x + ox), V.dpr * (z * F.va.y + oy)); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'low';
      x.drawImage(F.below, 0, 0); x.globalAlpha = F.opacity; x.globalCompositeOperation = OP(F.blend); x.drawImage(F.c, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
      if (F.above) x.drawImage(F.above, 0, 0);
      x.restore(); x.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
    }
  } else if (FLOAT) {
    const b = paintBoard(x); if (b) {
      blitDoc(x, FLOAT.below, b.R0, b.vis);
      x.save(); x.beginPath(); x.rect(b.R0.x, b.R0.y, b.R0.w, b.R0.h); x.clip();
      const m = FLOAT.m, z = V.z, ox = V.w / 2 - V.cx * z, oy = V.h / 2 - V.cy * z;
      x.setTransform(V.dpr * z * m.a, V.dpr * z * m.b, V.dpr * z * m.c, V.dpr * z * m.d, V.dpr * (z * m.e + ox), V.dpr * (z * m.f + oy));
      x.globalAlpha = FLOAT.opacity; x.globalCompositeOperation = OP(FLOAT.blend); x.imageSmoothingEnabled = !(V.z >= 2 && FLOAT.rigid);
      x.drawImage(FLOAT.c, 0, 0); x.restore();
      x.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); if (FLOAT.above) blitDoc(x, FLOAT.above, b.R0, b.vis);
    }
  } else {
    recomposite();
    const b = paintBoard(x); if (b) blitDoc(x, comp, b.R0, b.vis);
  }
  if (!hiQ && V.z < 1) { clearTimeout(hiT); hiT = setTimeout(() => { hiQ = true; requestDraw(); }, 180); } else if (hiQ) hiQ = false;
  requestOverlay();
}
function frameOv() {
  ovQ = false; if (!el || !live) return;
  const x = el.ov.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, el.ov.width, el.ov.height);
  if (!D) return;
  x.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
  const t = tool();
  if (D.sel && !XF.on && !(t && t.hideAnts && t.hideAnts())) drawAnts(x, D.sel, 0, 0);
  if (XF.on) { x.save(); XF.overlay(x); x.restore(); return; }
  if (t && t.overlay) { x.save(); t.overlay(x); x.restore(); }
  if (cursorAt && t && t.ring && !ptr) drawRing(x, cursorAt, t.ring());
  else if (cursorAt && t && t.ring && ptr && ptr.dragging) drawRing(x, cursorAt, t.ring());
}
function docTransform(x) { const z = V.z; x.setTransform(V.dpr * z, 0, 0, V.dpr * z, V.dpr * (V.w / 2 - V.cx * z), V.dpr * (V.h / 2 - V.cy * z)); }
function drawAnts(x, S, dx, dy) {
  const p = selPath(S); x.save(); docTransform(x); if (dx || dy) x.translate(dx, dy);
  x.lineWidth = 1 / V.z; x.strokeStyle = '#ffffff'; x.stroke(p);
  x.strokeStyle = '#000000'; x.setLineDash([4 / V.z, 4 / V.z]); x.lineDashOffset = -antsPhase / V.z; x.stroke(p); x.restore();
}
function drawRing(x, p, size) {
  const [sx, sy] = d2s(p[0], p[1]), r = size * V.z / 2;
  x.save(); x.lineWidth = 1;
  if (r < 3) { x.strokeStyle = '#fff'; x.beginPath(); x.moveTo(sx - 6, sy); x.lineTo(sx + 6, sy); x.moveTo(sx, sy - 6); x.lineTo(sx, sy + 6); x.stroke(); }
  else { x.strokeStyle = 'rgba(0,0,0,.65)'; x.beginPath(); x.arc(sx, sy, r + 0.5, 0, Math.PI * 2); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.arc(sx, sy, r - 0.5, 0, Math.PI * 2); x.stroke(); }
  x.restore();
}
function startAnts() { stopAnts(); antsT = setInterval(() => { if (D && D.sel && live) { antsPhase = (antsPhase + 1) % 8; requestOverlay(); } }, 110); }
function stopAnts() { if (antsT) clearInterval(antsT); antsT = null; }
// helper per gli overlay (coordinate schermo)
function sRect(r) { const [x0, y0] = d2s(r.x, r.y); return Rc(x0, y0, r.w * V.z, r.h * V.z); }
function dashed(x, path, color) { x.save(); x.lineWidth = 1; x.strokeStyle = 'rgba(0,0,0,.7)'; x.stroke(path); x.setLineDash([5, 4]); x.strokeStyle = color || '#fff'; x.stroke(path); x.restore(); }
function handle(x, sx, sy, kind) { x.save(); x.fillStyle = '#fff'; x.strokeStyle = '#7c5cff'; x.lineWidth = 1.5; x.beginPath(); if (x.roundRect) x.roundRect(sx - 4.5, sy - 4.5, 9, 9, 2); else x.rect(sx - 4.5, sy - 4.5, 9, 9); x.fill(); x.stroke(); x.restore(); }

// ---------- zoom e posizionamento ----------
function workAreaF() {
  const W = innerWidth, H = innerHeight, mob = matchMedia('(max-width: 760px)').matches;
  const rb = e => { if (!e) return null; const cs = getComputedStyle(e); if (cs.display === 'none') return null; return e.getBoundingClientRect(); };
  const bar = rb($('#bar')), ctl = rb(el.ctl), tools = rb(el.tools), pan = rb(el.panels), stt = rb(el.status), vr = el.vp.getBoundingClientRect();
  let t = Math.max(bar ? bar.bottom : 0, ctl ? ctl.bottom : 0) + 10, l, r, b;
  if (mob) { l = 8; r = W - 8; b = (tools ? tools.top : H) - 10; }
  else { l = (tools ? tools.right : 0) + 10; r = (!document.body.classList.contains('pclosed') && pan ? pan.left : W) - 10; b = (stt ? stt.top : H) - 10; }
  if (r - l < 120) { l = 8; r = W - 8; } if (b - t < 120) { t = 8; b = H - 8; }
  return { l: l - vr.left, t: t - vr.top, r: r - vr.left, b: b - vr.top };
}
function fit(pad) {
  if (!D || !sizeView()) return;
  const a = workAreaF(), w = a.r - a.l, h = a.b - a.t; pad = pad == null ? Math.max(12, Math.min(40, Math.min(w, h) * 0.05)) : pad;
  V.z = clamp(Math.min((w - pad * 2) / D.w, (h - pad * 2) / D.h), 1 / 64, 64);
  V.cx = D.w / 2 - ((a.l + a.r) / 2 - V.w / 2) / V.z; V.cy = D.h / 2 - ((a.t + a.b) / 2 - V.h / 2) / V.z;
  viewChangedF();
}
function zoomAt(z, sx, sy) {
  if (!D) return; z = clamp(z, 1 / 64, 64); if (sx == null) { const a = workAreaF(); sx = (a.l + a.r) / 2; sy = (a.t + a.b) / 2; }
  const [dx, dy] = s2d(sx, sy); V.z = z; V.cx = dx - (sx - V.w / 2) / z; V.cy = dy - (sy - V.h / 2) / z; viewChangedF();
}
function zoomStepF(dir, sx, sy) { const z = V.z; let n; if (dir > 0) n = ZSTEPS.find(s => s > z * 1.001) || 64; else n = [...ZSTEPS].reverse().find(s => s < z / 1.001) || 1 / 64; zoomAt(n, sx, sy); }
function actualPixels() { if (!D) return; zoomAt(1); }
let onView = () => { };
function viewChangedF() { hiQ = false; requestDraw(); onView(); if (TXT.L) TXT.place(); if (ADJS && ADJS.spec && FLOAT && FLOAT.pv) { clearTimeout(ADJS.vt); const a = ADJS; a.vt = setTimeout(() => { if (ADJS === a && FLOAT && FLOAT.pv) a.run(); }, 140); } }

// ---------- input ----------
const ptrsF = new Map(); let ptr = null, pinchF = null, panF = null, spaceF = false;
function evOf(e) {
  const r = el.vp.getBoundingClientRect(), sx = e.clientX - r.left, sy = e.clientY - r.top, [x, y] = s2d(sx, sy);
  return { x, y, sx, sy, shift: e.shiftKey, alt: e.altKey, mod: e.ctrlKey || e.metaKey, button: e.button, pressure: e.pointerType === 'pen' ? (e.pressure || 0.5) : 1, pen: e.pointerType === 'pen', touch: e.pointerType === 'touch' };
}
function setCursorF(c) { el.vp.style.cursor = spaceF || panF ? (panF ? 'grabbing' : 'grab') : (c || (tool() && tool().cursor) || 'default'); }
function bindInput() {
  const vp = el.vp;
  vp.addEventListener('pointerdown', e => {
    if (!D || e.target === el.text) return;
    if (typeof hideMenus === 'function') hideMenus();
    if (document.activeElement && document.activeElement !== vp && document.activeElement !== el.text) document.activeElement.blur && document.activeElement.blur();
    ptrsF.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrsF.size === 2) { cancelOpF(); const [a, b] = [...ptrsF.values()]; pinchF = { d: Math.hypot(a.x - b.x, a.y - b.y), z: V.z, mid: [(a.x + b.x) / 2, (a.y + b.y) / 2], c: [V.cx, V.cy] }; return; }
    if (ptrsF.size > 2) return;
    vp.setPointerCapture(e.pointerId);
    const ev = evOf(e);
    if (e.button === 1 || spaceF || (FS.tool === 'hand' && e.button === 0)) { panF = { x: e.clientX, y: e.clientY, cx: V.cx, cy: V.cy, id: e.pointerId }; setCursorF(); return; }
    if (e.button !== 0) return;
    if (TXT.L && FS.tool !== 'text') TXT.commit();
    ptr = { id: e.pointerId, down: ev, dragging: false, last: ev };
    const t = XF.on ? XF : tool(); try { t.down && t.down(ev); } catch (err) { console.error(err); toast('Operazione non riuscita: ' + (err.message || err)); ptr = null; }
    requestOverlay();
  });
  vp.addEventListener('pointermove', e => {
    if (!D) return;
    if (ptrsF.has(e.pointerId)) ptrsF.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinchF && ptrsF.size === 2) {
      const [a, b] = [...ptrsF.values()], d = Math.hypot(a.x - b.x, a.y - b.y), mid = [(a.x + b.x) / 2, (a.y + b.y) / 2], r = el.vp.getBoundingClientRect();
      V.z = clamp(pinchF.z * d / Math.max(1, pinchF.d), 1 / 64, 64);
      const [px, py] = [pinchF.mid[0] - r.left, pinchF.mid[1] - r.top];
      const dX = (px - V.w / 2) / pinchF.z + pinchF.c[0], dY = (py - V.h / 2) / pinchF.z + pinchF.c[1];
      V.cx = dX - (mid[0] - r.left - V.w / 2) / V.z; V.cy = dY - (mid[1] - r.top - V.h / 2) / V.z; viewChangedF(); return;
    }
    if (panF && panF.id === e.pointerId) { V.cx = panF.cx - (e.clientX - panF.x) / V.z; V.cy = panF.cy - (e.clientY - panF.y) / V.z; viewChangedF(); return; }
    const ev = evOf(e); cursorAt = [ev.x, ev.y]; onCursor(ev);
    if (ptr && ptr.id === e.pointerId) {
      if (!ptr.dragging && Math.hypot(ev.sx - ptr.down.sx, ev.sy - ptr.down.sy) < (e.pointerType === 'touch' ? 5 : 2)) { requestOverlay(); return; }
      ptr.dragging = true; const t = XF.on ? XF : tool();
      const list = e.getCoalescedEvents && t.coalesce ? e.getCoalescedEvents() : [e];
      for (const ce of (list.length ? list : [e])) { const ev2 = evOf(ce); ev2.down = ptr.down; ev2.dragged = true; try { t.move && t.move(ev2); } catch (err) { console.error(err); } ptr.last = ev2; }
    } else if (XF.on) setCursorF(XF.cursor(XF.hit(ev))); else { const t = tool(); if (t && t.hover) t.hover(ev); }
    requestOverlay();
  });
  const end = e => {
    ptrsF.delete(e.pointerId);
    if (pinchF) { if (ptrsF.size < 2) pinchF = null; return; }
    if (panF && panF.id === e.pointerId) { panF = null; setCursorF(); return; }
    if (ptr && ptr.id === e.pointerId) { const ev = evOf(e); ev.down = ptr.down; ev.dragged = ptr.dragging; const t = XF.on ? XF : tool(); ptr = null; try { t.up && t.up(ev); } catch (err) { console.error(err); toast('Operazione non riuscita: ' + (err.message || err)); } requestOverlay(); }
  };
  vp.addEventListener('pointerup', end);
  vp.addEventListener('pointercancel', e => { if (ptr && ptr.id === e.pointerId) cancelOpF(); end(e); });
  vp.addEventListener('pointerleave', () => { cursorAt = null; requestOverlay(); onCursor(null); });
  vp.addEventListener('dblclick', e => { if (!D || e.target === el.text) return; const t = tool(); t.dblclick && t.dblclick(evOf(e)); });
  vp.addEventListener('wheel', e => {
    e.preventDefault(); if (!D) return; const r = el.vp.getBoundingClientRect(), sx = e.clientX - r.left, sy = e.clientY - r.top;
    if (e.ctrlKey || e.metaKey || e.altKey) zoomAt(V.z * Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0022)), sx, sy);
    else { const k = e.deltaMode ? 16 : 1; V.cx += (e.shiftKey ? e.deltaY : e.deltaX) * k / V.z; V.cy += (e.shiftKey ? 0 : e.deltaY) * k / V.z; viewChangedF(); }
  }, { passive: false });
  vp.addEventListener('contextmenu', e => { e.preventDefault(); if (!D) return; if (e.pointerType === 'touch' || (e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents)) return; openCtx(e.clientX, e.clientY, false); });
  let lpT = null;
  vp.addEventListener('pointerdown', e => { clearTimeout(lpT); if (e.pointerType !== 'touch' || !D) return; const x0 = e.clientX, y0 = e.clientY; lpT = setTimeout(() => { if (ptr && !ptr.dragging && ptrsF.size === 1) { cancelOpF(); openCtx(x0 + 14, y0 + 14, true); } }, 600); });
  vp.addEventListener('pointermove', e => { if (lpT && ptr && ptr.dragging) { clearTimeout(lpT); lpT = null; } });
  vp.addEventListener('pointerup', () => { clearTimeout(lpT); lpT = null; });
}
function cancelOpF() { const t = tool(); if (ptr && t && t.cancel) t.cancel(); ptr = null; FLOAT = null; PV = null; invalidate(null); requestOverlay(); }
let onCursor = () => { };

// ---------- pennelli ----------
const dabCache = new Map();
function rgba(hex, a) { const c = hex2rgb(hex); return `rgba(${c.r},${c.g},${c.b},${a})`; }
function dab(size, hard, color, pixel) {
  size = Math.max(1, size); const key = (Math.round(size * 4) / 4) + '|' + hard.toFixed(2) + '|' + color + '|' + (pixel ? 1 : 0);
  let c = dabCache.get(key); if (c) return c;
  const s = Math.ceil(size) + 2 + (Math.ceil(size) % 2), d = newCanvas(s, s), x = cx(d), r = size / 2, m = s / 2;
  if (pixel) {
    const id = x.createImageData(s, s), dd = id.data, col = hex2rgb(color);
    for (let yy = 0; yy < s; yy++) for (let xx = 0; xx < s; xx++) { const dx = xx + 0.5 - m, dy = yy + 0.5 - m; if (dx * dx + dy * dy <= r * r + 0.25 || size <= 1.5 && Math.abs(dx) < 0.6 && Math.abs(dy) < 0.6) { const j = (yy * s + xx) * 4; dd[j] = col.r; dd[j + 1] = col.g; dd[j + 2] = col.b; dd[j + 3] = 255; } }
    x.putImageData(id, 0, 0);
  } else if (hard >= 0.98 || size < 2.5) { x.fillStyle = color; x.beginPath(); x.arc(m, m, r, 0, Math.PI * 2); x.fill(); }
  else {
    const g = x.createRadialGradient(m, m, 0, m, m, r), h = clamp(hard, 0, 0.98);
    g.addColorStop(0, rgba(color, 1)); g.addColorStop(h, rgba(color, 1));
    for (let k = 1; k <= 8; k++) { const t = k / 8, a = 1 - t * t * (3 - 2 * t); g.addColorStop(h + (1 - h) * t, rgba(color, a)); }
    x.fillStyle = g; x.fillRect(0, 0, s, s);
  }
  if (dabCache.size > 48) dabCache.clear(); dabCache.set(key, d); return d;
}
function dabWeight(size, hard) { // profilo del pennello per i pixel (0..1) in funzione della distanza normalizzata
  const h = clamp(hard, 0, 0.98); return d => d >= 1 ? 0 : d <= h ? 1 : (t => 1 - t * t * (3 - 2 * t))((d - h) / (1 - h));
}
let strokeBuf = null;
function getBuf(w, h) { if (!strokeBuf || strokeBuf.width < w || strokeBuf.height < h) strokeBuf = newCanvas(Math.max(w, strokeBuf ? strokeBuf.width : 0), Math.max(h, strokeBuf ? strokeBuf.height : 0)); const x = cx(strokeBuf); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, strokeBuf.width, strokeBuf.height); return strokeBuf; }
// tratto con buffer: dipinge, cancella, clona; i pixel del livello cambiano solo alla fine
class Stroke {
  constructor(L, o) {
    this.L = L; this.o = o; this.onMask = o.target === 'mask';
    this.st0 = snapState(); this.covered = coverDoc(L);
    const tc = this.onMask ? L.mask.c : L.c; this.tc = tc;
    this.ox = this.onMask ? L.mask.x : L.x; this.oy = this.onMask ? L.mask.y : L.y;
    this.buf = getBuf(tc.width, tc.height); this.bb = null; this.last = null; this.rest = 0;
    PV = { id: L.id, kind: 'stroke', buf: this.buf, alpha: o.opacity, erase: !!o.erase, op: OP(o.mode), onMask: this.onMask, gray: o.gray, sel: D.sel };
    if (L.lockAlpha) PV.op = 'source-atop';
  }
  to(x, y, pr = 1) {
    const sp = Math.max(1, this.o.size * (this.o.spacing || 0.2));
    if (!this.last) { this.stamp(x, y, pr); this.last = [x, y, pr]; return; }
    const [lx, ly, lp] = this.last, d = Math.hypot(x - lx, y - ly); let t = sp - this.rest;
    if (d < 1e-6) return;
    while (t <= d) { const k = t / d; this.stamp(lx + (x - lx) * k, ly + (y - ly) * k, lp + (pr - lp) * k); t += sp; }
    this.rest = d - (t - sp); this.last = [x, y, pr];
  }
  stamp(x, y, pr) {
    const o = this.o, size = Math.max(1, o.size * (o.pen ? 0.25 + 0.75 * pr : 1)), bx = cx(this.buf);
    let img, w, h;
    if (o.source) { [img, w] = this.cloneDab(x, y, size); h = w; } else { img = dab(size, o.hard, o.color || '#ffffff', o.pixel); w = img.width; h = img.height; }
    const lx = Math.round(x - this.ox - w / 2), ly = Math.round(y - this.oy - h / 2);
    bx.globalAlpha = clamp(o.flow, 0, 1); bx.drawImage(img, 0, 0, w, h, lx, ly, w, h); bx.globalAlpha = 1;
    const r = Rc(lx, ly, w, h); this.bb = rUnion(this.bb, r); invalidate(rShift(r, this.ox, this.oy));
  }
  cloneDab(x, y, size) {
    const o = this.o, d = dab(size, o.hard, '#ffffff'), s = d.width, t = tmp('clone', s, s), tx = cx(t);
    const sx = Math.round(x - o.off[0] - s / 2 - o.srcOx), sy = Math.round(y - o.off[1] - s / 2 - o.srcOy);
    tx.drawImage(o.source, sx, sy, s, s, 0, 0, s, s);
    tx.globalCompositeOperation = 'destination-in'; tx.drawImage(d, 0, 0); tx.globalCompositeOperation = 'source-over';
    return [t, s];
  }
  end(label) {
    const L = this.L; PV = null;
    if (!this.bb) { if (this.covered) restoreState(this.st0); invalidate(null); return null; }
    const r = rInter(rRound(this.bb), Rc(0, 0, this.tc.width, this.tc.height)); if (!r) return null;
    const ts = this.onMask ? layerTiles(L, 'mask') : layerTiles(L, 'px'); ts.touch(r);
    const pv = { buf: this.buf, alpha: this.o.opacity, erase: !!this.o.erase, op: OP(this.o.mode), sel: D.sel, gray: this.o.gray };
    if (L.lockAlpha) pv.op = 'source-atop';
    const dr = rShift(r, this.ox, this.oy), x = cx(this.tc);
    if (this.onMask) { const m = tmp('mcommit', r.w, r.h), mx = cx(m); mx.drawImage(this.tc, r.x, r.y, r.w, r.h, 0, 0, r.w, r.h); strokeOntoMask(mx, pv, dr, { x: this.ox, y: this.oy }); x.clearRect(r.x, r.y, r.w, r.h); x.drawImage(m, 0, 0, r.w, r.h, r.x, r.y, r.w, r.h); }
    else { const b = strokeRegion(pv, dr, this.ox, this.oy); x.globalAlpha = pv.alpha; x.globalCompositeOperation = pv.erase ? 'destination-out' : pv.op; x.drawImage(b, 0, 0, r.w, r.h, r.x, r.y, r.w, r.h); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
    bump(L); const st = this.covered ? { a: this.st0, b: snapState() } : null;
    const e = ts.commit(label, st); invalidate(dr); return e;
  }
  cancel() { PV = null; if (this.covered) restoreState(this.st0); invalidate(null); }
}
// operazioni dirette sui pixel sotto il pennello (sfoca, nitidezza, sfumino, scherma, brucia, spugna)
class DabOp {
  constructor(L, size, hard, fn) { this.L = L; this.size = size; this.hard = hard; this.fn = fn; this.st0 = snapState(); this.covered = coverDoc(L); this.ts = layerTiles(L, 'px'); this.last = null; this.rest = 0; this.w = dabWeight(size, hard); this.any = false; }
  to(x, y) {
    const sp = Math.max(1, this.size * 0.2);
    if (!this.last) { this.apply(x, y); this.last = [x, y]; return; }
    const [lx, ly] = this.last, d = Math.hypot(x - lx, y - ly); let t = sp - this.rest; if (d < 1e-6) return;
    while (t <= d) { const k = t / d; this.apply(lx + (x - lx) * k, ly + (y - ly) * k); t += sp; }
    this.rest = d - (t - sp); this.last = [x, y];
  }
  apply(x, y) {
    const L = this.L, s = this.size, r = rInter(rRound(Rc(x - s / 2 - 2 - L.x, y - s / 2 - 2 - L.y, s + 4, s + 4)), Rc(0, 0, L.c.width, L.c.height)); if (!r) return;
    this.ts.touch(r); const id = cx(L.c).getImageData(r.x, r.y, r.w, r.h);
    const wt = new Float32Array(r.w * r.h), cxp = x - L.x, cyp = y - L.y, rad = s / 2, S = D.sel;
    for (let yy = 0; yy < r.h; yy++) for (let xx = 0; xx < r.w; xx++) {
      let w = this.w(Math.hypot(r.x + xx + 0.5 - cxp, r.y + yy + 0.5 - cyp) / rad);
      if (w && S) { const dx = r.x + xx + L.x, dy = r.y + yy + L.y; w *= dx >= 0 && dy >= 0 && dx < S.w && dy < S.h ? S.m[dy * S.w + dx] / 255 : 0; }
      wt[yy * r.w + xx] = w;
    }
    this.fn(id.data, r.w, r.h, wt, this, x, y);
    cx(L.c).putImageData(id, r.x, r.y); this.any = true; invalidate(rShift(r, L.x, L.y));
  }
  end(label) { if (!this.any) { if (this.covered) restoreState(this.st0); return; } bump(this.L); this.ts.commit(label, this.covered ? { a: this.st0, b: snapState() } : null); }
}
function boxBlur3(src, w, h) {
  const out = new Uint8ClampedArray(src.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let r = 0, g = 0, b = 0, a = 0, n = 0;
    for (let dy = -1; dy <= 1; dy++) { const yy = y + dy; if (yy < 0 || yy >= h) continue; for (let dx = -1; dx <= 1; dx++) { const xx = x + dx; if (xx < 0 || xx >= w) continue; const j = (yy * w + xx) * 4, al = src[j + 3]; r += src[j] * al; g += src[j + 1] * al; b += src[j + 2] * al; a += al; n++; } }
    const j = (y * w + x) * 4; if (a) { out[j] = r / a; out[j + 1] = g / a; out[j + 2] = b / a; } out[j + 3] = a / n;
  }
  return out;
}

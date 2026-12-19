// ===== fotoV — strumenti =====
const TOOLS = {};
const tool = () => TOOLS[FS.tool];
let onToolChange = () => { };
function setToolF(id) {
  if (!TOOLS[id]) return; const prev = tool();
  if (prev && prev !== TOOLS[id] && prev.leave) prev.leave();
  if (TXT.L && id !== 'text') TXT.commit();
  FS.tool = id; const t = tool(); if (t.enter) t.enter();
  setCursorF(); onToolChange(); requestOverlay();
}
// controlli comuni
function canEditPixels(L, quiet) {
  if (!L) { if (!quiet) toast('Nessun livello attivo'); return false; }
  if (!L.visible) { if (!quiet) toast('Il livello è nascosto: rendilo visibile per modificarlo'); return false; }
  if (L.lock) { if (!quiet) toast('Il livello è bloccato'); return false; }
  return true;
}
function needPixels(L, then) {
  if (!canEditPixels(L)) return;
  if (L.kind !== 'text') { then(); return; }
  openDialog({ title: 'Livello di testo', body: '<p>Per usare questo strumento il testo va convertito in pixel e non sarà più modificabile come testo.</p>', buttons: [{ label: 'Annulla' }, { label: 'Converti in pixel', pri: true, run: () => { stateOp('Rasterizza testo', () => { L.kind = 'pixel'; L.text = null; bump(L); }); then(); } }] });
}
const target = L => L && L.tgt === 'mask' && L.mask ? 'mask' : 'px';
function selModeOf(e) { return e.shift && e.alt ? 'int' : e.shift ? 'add' : e.alt ? 'sub' : FS.sel.mode; }
function setSelection(S, label) { stateOp(label || (S ? 'Selezione' : 'Deseleziona'), () => { D.sel = S || null; if (S) D.lastSel = S; }); startAnts(); }
function moveSelMask(S, dx, dy) {
  const m = new Uint8Array(S.m.length), w = S.w, h = S.h;
  for (let y = 0; y < h; y++) { const sy = y - dy; if (sy < 0 || sy >= h) continue; for (let x = 0; x < w; x++) { const sx = x - dx; if (sx >= 0 && sx < w) m[y * w + x] = S.m[sy * w + sx]; } }
  return mkSel(m, rInter(rShift(S.b, dx, dy), docRect()));
}
// pixel sorgente (tutti i livelli = composito, oppure livello attivo) con cache
let srcCache = null;
function srcData(all) {
  const L = AL(), key = (all ? 'all' : 'L' + (L && L.id)) + '|' + D.ver + '|' + D.w + 'x' + D.h;
  if (srcCache && srcCache.key === key) return srcCache;
  const r = docRect(); let data;
  if (all || !L) { recomposite(); data = cx(comp).getImageData(0, 0, D.w, D.h).data; }
  else data = readLayer(L, r).data;
  return srcCache = { key, data, r };
}
function sampleColor(x, y, all, size = 1) {
  x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= D.w || y >= D.h) return null;
  const h = Math.floor(size / 2), r = rInter(Rc(x - h, y - h, size, size), docRect()); if (!r) return null;
  let d; if (all) { recomposite(); d = cx(comp).getImageData(r.x, r.y, r.w, r.h).data; } else { const L = AL(); if (!L) return null; d = readLayer(L, r).data; }
  let R = 0, G = 0, B = 0, A = 0; for (let i = 0; i < d.length; i += 4) { const a = d[i + 3]; R += d[i] * a; G += d[i + 1] * a; B += d[i + 2] * a; A += a; }
  return A ? rgb2hex(R / A, G / A, B / A) : null;
}
function setFg(c) { if (!c) return; FS.fg = c; pushRecent(c); savePrefsF(); onColors(); }
function setBg(c) { if (!c) return; FS.bg = c; savePrefsF(); onColors(); }
function pushRecent(c) { FS.recent = [c, ...FS.recent.filter(x => x !== c)].slice(0, 16); }
let onColors = () => { };
// overlay: rettangolo tratteggiato in coordinate documento
function ovRect(x, r, ell) { const s = sRect(r), p = new Path2D(); if (ell) p.ellipse(s.x + s.w / 2, s.y + s.h / 2, Math.abs(s.w / 2), Math.abs(s.h / 2), 0, 0, Math.PI * 2); else p.rect(s.x + 0.5, s.y + 0.5, s.w, s.h); dashed(x, p); }
function ovPoly(x, pts, close, extra) { if (!pts.length) return; const p = new Path2D(); pts.forEach((q, i) => { const [sx, sy] = d2s(q[0], q[1]); i ? p.lineTo(sx, sy) : p.moveTo(sx, sy); }); if (extra) { const [sx, sy] = d2s(extra[0], extra[1]); p.lineTo(sx, sy); } if (close) p.closePath(); dashed(x, p); }
function normRect(a, b, square, center) {
  let dx = b[0] - a[0], dy = b[1] - a[1];
  if (square) { const m = Math.max(Math.abs(dx), Math.abs(dy)); dx = Math.sign(dx || 1) * m; dy = Math.sign(dy || 1) * m; }
  if (center) return Rc(a[0] - Math.abs(dx), a[1] - Math.abs(dy), Math.abs(dx) * 2, Math.abs(dy) * 2);
  return Rc(Math.min(a[0], a[0] + dx), Math.min(a[1], a[1] + dy), Math.abs(dx), Math.abs(dy));
}

// ---------- sposta ----------
function layerAt(x, y) {
  for (let i = D.layers.length - 1; i >= 0; i--) { const L = D.layers[i]; if (!L.visible) continue; const lx = Math.floor(x - L.x), ly = Math.floor(y - L.y); if (lx < 0 || ly < 0 || lx >= L.c.width || ly >= L.c.height) continue; if (cx(L.c).getImageData(lx, ly, 1, 1).data[3] > 8) return L; }
  return null;
}
function maskedCopy(L) { // pixel del livello con la maschera applicata
  const c = cloneCanvas(L.c); if (L.mask && L.mask.on) { const m = maskRegion(L, layerRect(L)), x = cx(c); x.globalCompositeOperation = 'destination-in'; x.drawImage(m, 0, 0, L.c.width, L.c.height, 0, 0, L.c.width, L.c.height); }
  return c;
}
function startFloat(L, c, m, extra) {
  const i = layerIndex(L);
  FLOAT = Object.assign({ L, c, m, opacity: L.opacity, blend: L.blend, rigid: true, below: flatten(D.layers.slice(0, i)), above: i < D.layers.length - 1 ? flatten(D.layers.slice(i + 1)) : null }, extra || {});
  requestDraw();
}
TOOLS.move = {
  label: 'Sposta', sc: 'V', cursor: 'move', icon: 'f_move',
  down(e) {
    if (FS.move.auto || e.mod) { const L = layerAt(e.x, e.y); if (L && L.id !== D.active) { D.active = L.id; afterHistHook(); } }
    const L = AL(); if (!L) return; if (L.lock) { toast('Il livello è bloccato'); return; }
    this.op = null;
    if (D.sel && L.kind === 'pixel' && target(L) === 'px' && selAt(D.sel, e.x, e.y)) {
      // solleva i pixel selezionati
      const S = D.sel, b = S.b, c = newCanvas(b.w, b.h), x = cx(c);
      x.drawImage(L.c, b.x - L.x, b.y - L.y, b.w, b.h, 0, 0, b.w, b.h); x.globalCompositeOperation = 'destination-in'; x.drawImage(selCanvas(S), 0, 0); x.globalCompositeOperation = 'source-over';
      const hole = cloneCanvas(L.c), hx = cx(hole); hx.globalCompositeOperation = 'destination-out'; hx.drawImage(selCanvas(S), b.x - L.x, b.y - L.y); hx.globalCompositeOperation = 'source-over';
      const i = layerIndex(L), saved = L.c; L.c = hole; const below = flatten(D.layers.slice(0, i + 1)); L.c = saved;
      FLOAT = { L, c, m: new DOMMatrix([1, 0, 0, 1, b.x, b.y]), opacity: L.opacity, blend: L.blend, rigid: true, below, above: i < D.layers.length - 1 ? flatten(D.layers.slice(i + 1)) : null };
      this.op = { kind: 'sel', x0: e.x, y0: e.y, b, copy: e.alt }; requestDraw(); return;
    }
    let M = L;
    if (e.alt) { stateOp('Duplica livello', () => { M = dupLayer(L); }); }
    this.op = { kind: 'layer', L: M, x0: e.x, y0: e.y };
    startFloat(M, maskedCopy(M), new DOMMatrix([1, 0, 0, 1, M.x, M.y]));
  },
  move(e) {
    const o = this.op; if (!o) return; let dx = e.x - o.x0, dy = e.y - o.y0;
    if (e.shift) { if (Math.abs(dx) > Math.abs(dy)) dy = 0; else dx = 0; }
    o.dx = Math.round(dx); o.dy = Math.round(dy);
    const bx = o.kind === 'sel' ? o.b.x : o.L.x, by = o.kind === 'sel' ? o.b.y : o.L.y;
    FLOAT.m = new DOMMatrix([1, 0, 0, 1, bx + o.dx, by + o.dy]); requestDraw();
  },
  up(e) {
    const o = this.op; this.op = null; const F = FLOAT; FLOAT = null;
    if (!o) return; const dx = o.dx || 0, dy = o.dy || 0;
    if (!dx && !dy) { invalidate(null); return; }
    if (o.kind === 'layer') moveLayerBy(o.L, dx, dy);
    else commitFloat(F, o.copy ? 'Copia e sposta' : 'Sposta selezione', dx, dy, o.copy);
  },
  cancel() { this.op = null; FLOAT = null; invalidate(null); },
  hideAnts() { return this.op && this.op.kind === 'sel'; },
  overlay(x) { if (this.op && this.op.kind === 'sel' && D.sel) drawAnts(x, D.sel, this.op.dx || 0, this.op.dy || 0); },
};
function moveLayerBy(L, dx, dy, merge) {
  stateOp('Sposta', () => { L.x += dx; L.y += dy; if (L.mask) L.mask = { ...L.mask, x: L.mask.x + dx, y: L.mask.y + dy }; if (L.text) L.text = { ...L.text, ax: L.text.ax + dx, ay: L.text.ay + dy }; bump(L); }, merge ? { merge: 'nudge' + L.id } : {});
}
// applica pixel sollevati (sposta/trasforma con selezione)
function commitFloat(F, label, dx, dy, copy, newSel) {
  const L = F.L, st0 = snapState(); coverDoc(L);
  const m = F.m, nb = rRound(transformedBounds(F.c.width, F.c.height, m)), ts = layerTiles(L, 'px'), S = D.sel;
  ts.touch(rShift(S.b, -L.x, -L.y)); ts.touch(rShift(nb, -L.x, -L.y));
  const x = cx(L.c);
  if (!copy) { x.globalCompositeOperation = 'destination-out'; x.drawImage(selCanvas(S), S.b.x - L.x, S.b.y - L.y); x.globalCompositeOperation = 'source-over'; }
  x.save(); x.translate(-L.x, -L.y); x.transform(m.a, m.b, m.c, m.d, m.e, m.f); x.imageSmoothingQuality = 'high'; x.drawImage(F.c, 0, 0); x.restore();
  D.sel = newSel !== undefined ? newSel : moveSelMask(S, dx, dy); if (D.sel) D.lastSel = D.sel;
  bump(L); ts.commit(label, { a: st0, b: snapState() }); invalidate(null);
}
function transformedBounds(w, h, m) { const pts = [[0, 0], [w, 0], [w, h], [0, h]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]); const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); return Rc(Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)); }

// ---------- selezioni ----------
const marquee = ell => ({
  label: ell ? 'Selezione ellittica' : 'Selezione rettangolare', sc: 'M', cursor: 'crosshair', icon: ell ? 'f_ellipse' : 'f_marquee', selTool: true,
  down(e) { this.mode = selModeOf(e); this.a = [e.x, e.y]; this.r = null; this.mv = this.mode === 'new' && D.sel && selAt(D.sel, e.x, e.y) ? { dx: 0, dy: 0 } : null; },
  move(e) {
    if (this.mv) { this.mv.dx = Math.round(e.x - this.a[0]); this.mv.dy = Math.round(e.y - this.a[1]); return; }
    const dn = (ptr && ptr.down) || {}; this.r = normRect(this.a, [e.x, e.y], e.shift && !(dn.shift && D.sel), e.alt && !(dn.alt && D.sel));
    if (!ell) { const r = this.r, x0 = Math.round(r.x), y0 = Math.round(r.y); this.r = Rc(x0, y0, Math.round(r.x + r.w) - x0, Math.round(r.y + r.h) - y0); }
    onCursor(e, `${Math.round(this.r.w)} × ${Math.round(this.r.h)} px`);
  },
  up(e) {
    if (this.mv) { const { dx, dy } = this.mv; this.mv = null; if (!e.dragged) { setSelection(null, 'Deseleziona'); return; } if (dx || dy) setSelection(moveSelMask(D.sel, dx, dy), 'Sposta selezione'); return; }
    const r = this.r; this.r = null;
    if (!e.dragged || !r || r.w < 1 || r.h < 1) { if (this.mode === 'new' && D.sel) setSelection(null, 'Deseleziona'); return; }
    const res = ell ? maskFromDraw(rPad(r, 1), x => { x.beginPath(); x.ellipse(r.x + r.w / 2, r.y + r.h / 2, r.w / 2, r.h / 2, 0, 0, Math.PI * 2); x.fill(); }) : rectMask(r);
    let m = res.m; const f = FS.sel.feather; if (f > 0 && res.r) m = blurMask(m, D.w, D.h, f, res.r);
    setSelection(combineSel(D.sel, m, this.mode, res.r ? rInter(rPad(res.r, Math.ceil(f * 3) + 3), docRect()) : null), this.label);
  },
  cancel() { this.r = null; this.mv = null; },
  hideAnts() { return !!this.mv; },
  overlay(x) { if (this.r) ovRect(x, this.r, ell); if (this.mv && D.sel) drawAnts(x, D.sel, this.mv.dx, this.mv.dy); },
});
TOOLS.marquee = marquee(false); TOOLS.ellipse = marquee(true);
function polySel(pts, mode, label) {
  if (pts.length < 3) return;
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), r = Rc(Math.min(...xs) - 1, Math.min(...ys) - 1, Math.max(...xs) - Math.min(...xs) + 2, Math.max(...ys) - Math.min(...ys) + 2);
  const res = maskFromDraw(r, x => { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fill('evenodd'); });
  let m = res.m; const f = FS.sel.feather; if (f > 0 && res.r) m = blurMask(m, D.w, D.h, f, res.r);
  setSelection(combineSel(D.sel, m, mode, res.r ? rInter(rPad(res.r, Math.ceil(f * 3) + 3), docRect()) : null), label);
}
TOOLS.lasso = {
  label: 'Lazo', sc: 'L', cursor: 'crosshair', icon: 'f_lasso', selTool: true, coalesce: true,
  down(e) { this.mode = selModeOf(e); this.pts = [[e.x, e.y]]; },
  move(e) { const l = this.pts[this.pts.length - 1]; if (Math.hypot(e.x - l[0], e.y - l[1]) * V.z >= 2) this.pts.push([e.x, e.y]); },
  up(e) { const pts = this.pts; this.pts = null; if (!e.dragged || pts.length < 3) { if (this.mode === 'new' && D.sel) setSelection(null, 'Deseleziona'); return; } polySel(pts, this.mode, 'Lazo'); },
  cancel() { this.pts = null; }, overlay(x) { if (this.pts) ovPoly(x, this.pts, false); },
};
TOOLS.polylasso = {
  label: 'Lazo poligonale', sc: 'L', cursor: 'crosshair', icon: 'f_poly', selTool: true,
  down(e) {
    if (!this.pts) { this.mode = selModeOf(e); this.pts = [[e.x, e.y]]; return; }
    const f = this.pts[0]; if (this.pts.length > 2 && Math.hypot(e.x - f[0], e.y - f[1]) * V.z < 9) { this.finish(); return; }
    let p = [e.x, e.y]; if (e.shift) p = snap45(this.pts[this.pts.length - 1], p); this.pts.push(p);
  },
  hover(e) { this.hv = [e.x, e.y]; if (this.pts && e.shift) this.hv = snap45(this.pts[this.pts.length - 1], this.hv); },
  dblclick() { if (this.pts) { this.pts.pop(); this.finish(); } },
  finish() { const pts = this.pts; this.pts = null; if (pts && pts.length > 2) polySel(pts, this.mode, 'Lazo poligonale'); requestOverlay(); },
  key(e) { if (!this.pts) return false; if (e.key === 'Enter') { this.finish(); return true; } if (e.key === 'Escape') { this.pts = null; requestOverlay(); return true; } if (e.key === 'Backspace' || e.key === 'Delete') { this.pts.pop(); if (!this.pts.length) this.pts = null; requestOverlay(); return true; } return false; },
  leave() { this.pts = null; }, cancel() { },
  overlay(x) { if (this.pts) ovPoly(x, this.pts, false, this.hv); },
};
function snap45(a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], ang = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI / 4, d = Math.hypot(dx, dy); return [a[0] + Math.cos(ang) * d, a[1] + Math.sin(ang) * d]; }
TOOLS.wand = {
  label: 'Bacchetta magica', sc: 'W', cursor: 'crosshair', icon: 'f_wand', selTool: true,
  down(e) {
    if (e.x < 0 || e.y < 0 || e.x >= D.w || e.y >= D.h) { if (selModeOf(e) === 'new') setSelection(null); return; }
    const o = FS.wand, s = srcData(o.all), res = floodMask(s.data, s.r, e.x, e.y, o.tol, o.contig, o.aa);
    if (!res.b) return; setSelection(combineSel(D.sel, res.m, selModeOf(e), res.b), 'Bacchetta magica');
  },
};
TOOLS.quick = {
  label: 'Selezione rapida', sc: 'W', cursor: 'crosshair', icon: 'f_quick', selTool: true, coalesce: true,
  ring() { return FS.quick.size; },
  down(e) { this.mode = e.alt ? 'sub' : 'add'; if (!D.sel && !e.alt) this.mode = 'add'; this.sel0 = D.sel; this.acc = new Uint8Array(D.w * D.h); this.bb = null; this.src = srcData(FS.quick.all); this.last = null; this.grow(e.x, e.y); },
  move(e) { const l = this.last, sp = Math.max(2, FS.quick.size / 3); if (l && Math.hypot(e.x - l[0], e.y - l[1]) < sp) return; this.grow(e.x, e.y); },
  grow(x, y) {
    this.last = [x, y]; const s = FS.quick.size, R = Math.ceil(s * 1.6), reg = rInter(rRound(Rc(x - R, y - R, 2 * R, 2 * R)), docRect()); if (!reg) return;
    const d = this.src.data, W = D.w; let sr = 0, sg = 0, sb = 0, n = 0, ss = 0; const r0 = s / 2;
    for (let yy = Math.max(0, Math.floor(y - r0)); yy < Math.min(D.h, Math.ceil(y + r0)); yy++) for (let xx = Math.max(0, Math.floor(x - r0)); xx < Math.min(W, Math.ceil(x + r0)); xx++) { if ((xx - x) ** 2 + (yy - y) ** 2 > r0 * r0) continue; const j = (yy * W + xx) * 4; sr += d[j]; sg += d[j + 1]; sb += d[j + 2]; n++; }
    if (!n) return; sr /= n; sg /= n; sb /= n;
    for (let yy = Math.max(0, Math.floor(y - r0)); yy < Math.min(D.h, Math.ceil(y + r0)); yy++) for (let xx = Math.max(0, Math.floor(x - r0)); xx < Math.min(W, Math.ceil(x + r0)); xx++) { const j = (yy * W + xx) * 4; ss += Math.max(Math.abs(d[j] - sr), Math.abs(d[j + 1] - sg), Math.abs(d[j + 2] - sb)); }
    const tol = clamp(18 + ss / n * 1.6, 18, 70), hit = new Uint8Array(reg.w * reg.h), st = [];
    const near = (xx, yy) => { const j = (yy * W + xx) * 4; return Math.max(Math.abs(d[j] - sr), Math.abs(d[j + 1] - sg), Math.abs(d[j + 2] - sb)) <= tol; };
    const cx0 = clamp(Math.floor(x), reg.x, reg.x + reg.w - 1), cy0 = clamp(Math.floor(y), reg.y, reg.y + reg.h - 1); st.push(cx0, cy0);
    for (let yy = Math.floor(y - r0); yy < y + r0; yy++) for (let xx = Math.floor(x - r0); xx < x + r0; xx++) if (xx >= reg.x && yy >= reg.y && xx < reg.x + reg.w && yy < reg.y + reg.h && (xx - x) ** 2 + (yy - y) ** 2 <= r0 * r0 * 0.5) st.push(xx, yy);
    while (st.length) { const yy = st.pop(), xx = st.pop(), k = (yy - reg.y) * reg.w + (xx - reg.x); if (hit[k]) continue; if (!near(xx, yy) && (xx - x) ** 2 + (yy - y) ** 2 > r0 * r0 * 0.25) continue; hit[k] = 1; if (xx > reg.x) st.push(xx - 1, yy); if (xx < reg.x + reg.w - 1) st.push(xx + 1, yy); if (yy > reg.y) st.push(xx, yy - 1); if (yy < reg.y + reg.h - 1) st.push(xx, yy + 1); }
    for (let yy = 0; yy < reg.h; yy++) for (let xx = 0; xx < reg.w; xx++) if (hit[yy * reg.w + xx]) this.acc[(reg.y + yy) * W + reg.x + xx] = 255;
    this.bb = rUnion(this.bb, reg);
    const sm = blurMask(this.acc, D.w, D.h, 1, this.bb, 1);
    D.sel = combineSel(this.sel0, sm, this.mode, this.bb); requestOverlay();
  },
  up() { const S = D.sel; D.sel = this.sel0; setSelection(S, 'Selezione rapida'); this.acc = null; },
  cancel() { if (this.acc) { D.sel = this.sel0; this.acc = null; } },
};

// ---------- contagocce ----------
TOOLS.eyedropper = {
  label: 'Contagocce', sc: 'I', cursor: 'crosshair', icon: 'f_eyed',
  down(e) { this.pick(e); }, move(e) { this.pick(e); },
  pick(e) { const c = sampleColor(e.x, e.y, FS.eyed.all, FS.eyed.size); if (!c) return; this.c = c; this.at = [e.x, e.y]; if (e.alt) setBg(c); else setFg(c); },
  up() { this.at = null; },
  overlay(x) { if (!this.at || !ptr) return; const [sx, sy] = d2s(this.at[0], this.at[1]); x.lineWidth = 12; x.strokeStyle = this.c; x.beginPath(); x.arc(sx, sy, 34, Math.PI, 0); x.stroke(); x.strokeStyle = FS.bg; x.beginPath(); x.arc(sx, sy, 34, 0, Math.PI); x.stroke(); x.lineWidth = 1; x.strokeStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.arc(sx, sy, 41, 0, Math.PI * 2); x.stroke(); },
};

// ---------- pittura ----------
function paintTool(id, label, sc, icon, conf) {
  return Object.assign({
    label, sc, icon, cursor: 'none', coalesce: true,
    ring() { return FS[id].size; },
    down(e) {
      const L = AL(); if (!L) return;
      if (conf.alt !== false && e.alt && !conf.altSource) { const c = sampleColor(e.x, e.y, true); if (c) setFg(c); return; }
      if (conf.altSource && e.alt) { conf.altSource.call(this, e); return; }
      if (conf.pre && conf.pre.call(this, e) === false) return;
      needPixels(L, () => {
        if (!canEditPixels(L)) return;
        const tg = target(L); if (tg === 'mask' && conf.noMask) { toast('Seleziona i pixel del livello (non la maschera) per usare questo strumento'); return; }
        const o = Object.assign({ target: tg, pen: e.pen }, conf.opts.call(this, tg, e));
        this.s = new Stroke(L, o);
        if (e.shift && this.lastPt && this.lastL === L.id) { this.s.to(this.lastPt[0], this.lastPt[1], 1); }
        this.s.to(e.x, e.y, e.pressure);
      });
    },
    move(e) { if (this.s) this.s.to(e.x, e.y, e.pressure); },
    up(e) { if (!this.s) return; const s = this.s; this.s = null; this.lastPt = [e.x, e.y]; this.lastL = s.L.id; if (conf.finish) conf.finish.call(this, s); else s.end(conf.label || label); },
    cancel() { if (this.s) { this.s.cancel(); this.s = null; } },
  }, conf.extra || {});
}
TOOLS.brush = paintTool('brush', 'Pennello', 'B', 'f_brush', { opts(tg) { const b = FS.brush; return { size: b.size, hard: b.hard, flow: b.flow, opacity: b.opacity, mode: tg === 'mask' ? 'normal' : b.mode, color: FS.fg, gray: Math.round(luma(...Object.values(hex2rgb(FS.fg)))) }; } });
TOOLS.pencil = paintTool('pencil', 'Matita', 'B', 'f_pencil', { opts(tg) { const b = FS.pencil; return { size: b.size, hard: 1, pixel: true, flow: 1, opacity: b.opacity, mode: tg === 'mask' ? 'normal' : b.mode, color: FS.fg, spacing: 0.1, gray: Math.round(luma(...Object.values(hex2rgb(FS.fg)))) }; } });
TOOLS.eraser = paintTool('eraser', 'Gomma', 'E', 'f_eraser', { alt: false, opts(tg) { const b = FS.eraser; return tg === 'mask' ? { size: b.size, hard: b.hard, flow: b.flow, opacity: b.opacity, mode: 'normal', gray: 0, color: '#000000' } : { size: b.size, hard: b.hard, flow: b.flow, opacity: b.opacity, erase: true, color: '#000000' }; } });
// timbro clone
TOOLS.clone = paintTool('clone', 'Timbro clone', 'S', 'f_clone', {
  noMask: true,
  altSource(e) { this.src = [e.x, e.y]; this.off = null; toast('Punto di origine impostato: ora dipingi dove vuoi copiare'); requestOverlay(); },
  pre(e) { if (!this.src) { toast('Tieni premuto Alt (⌥) e fai clic sul punto da copiare'); return false; } },
  opts(tg, e) {
    const o = FS.clone, L = AL();
    if (!this.off || !o.aligned) this.off = [e.x - this.src[0], e.y - this.src[1]];
    let source, srcOx = 0, srcOy = 0; if (o.all) { recomposite(); source = cloneCanvas(comp); } else { source = L.c; srcOx = L.x; srcOy = L.y; }
    return { size: o.size, hard: o.hard, flow: o.flow, opacity: o.opacity, mode: 'normal', source, off: this.off, srcOx, srcOy };
  },
  extra: { overlay(x) { if (!this.src) return; let p = this.src; if (this.s && this.off && cursorAt) p = [cursorAt[0] - this.off[0], cursorAt[1] - this.off[1]]; const [sx, sy] = d2s(p[0], p[1]); x.strokeStyle = '#fff'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(sx - 9, sy); x.lineTo(sx + 9, sy); x.moveTo(sx, sy - 9); x.lineTo(sx, sy + 9); x.stroke(); x.beginPath(); x.arc(sx, sy, FS.clone.size * V.z / 2, 0, Math.PI * 2); x.setLineDash([3, 3]); x.stroke(); } },
});
// correttivi: il tratto segna l'area, alla fine si ripara
TOOLS.spot = paintTool('spot', 'Pennello correttivo al volo', 'J', 'f_spot', {
  noMask: true, alt: false,
  opts() { return { size: FS.spot.size, hard: FS.spot.hard, flow: 1, opacity: 0.55, mode: 'normal', color: '#2b0f3a' }; },
  finish(s) { finishHeal(s, null, 'Pennello correttivo al volo'); },
});
TOOLS.heal = paintTool('heal', 'Pennello correttivo', 'J', 'f_heal', {
  noMask: true,
  altSource(e) { this.src = [e.x, e.y]; this.off = null; toast('Punto di origine impostato: ora dipingi sull’imperfezione'); requestOverlay(); },
  pre(e) { if (!this.src) { toast('Tieni premuto Alt (⌥) e fai clic su una zona pulita da usare come origine'); return false; } },
  opts(tg, e) { if (!this.off || !FS.heal.aligned) this.off = [e.x - this.src[0], e.y - this.src[1]]; return { size: FS.heal.size, hard: FS.heal.hard, flow: 1, opacity: 0.55, mode: 'normal', color: '#2b0f3a' }; },
  finish(s) { finishHeal(s, this.off, 'Pennello correttivo'); },
  extra: { overlay(x) { if (!this.src) return; const [sx, sy] = d2s(this.src[0], this.src[1]); x.strokeStyle = '#fff'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(sx - 9, sy); x.lineTo(sx + 9, sy); x.moveTo(sx, sy - 9); x.lineTo(sx, sy + 9); x.stroke(); } },
});
function finishHeal(s, off, label) {
  PV = null; const L = s.L; if (!s.bb) { s.cancel(); return; }
  const bb = rInter(rRound(rPad(s.bb, 1)), Rc(0, 0, L.c.width, L.c.height)); if (!bb) { s.cancel(); return; }
  const md = cx(s.buf).getImageData(bb.x, bb.y, bb.w, bb.h).data, mask = new Float32Array(bb.w * bb.h);
  const S = D.sel; for (let i = 0; i < mask.length; i++) { let a = md[i * 4 + 3] / 255; if (a && S) { const x = bb.x + (i % bb.w) + L.x, y = bb.y + Math.floor(i / bb.w) + L.y; a *= x >= 0 && y >= 0 && x < S.w && y < S.h ? S.m[y * S.w + x] / 255 : 0; } mask[i] = a; }
  const ts = layerTiles(L, 'px');
  const ok = healRegion(L, bb, mask, off ? [Math.round(off[0]), Math.round(off[1])] : null, ts);
  if (!ok) { toast('Non trovo una zona adatta da cui copiare: prova con un pennello più piccolo'); invalidate(null); return; }
  bump(L); ts.commit(label, s.covered ? { a: s.st0, b: snapState() } : null); invalidate(null);
}
// strumenti diretti
function dabTool(id, label, sc, icon, fn) {
  return {
    label, sc, icon, cursor: 'none', coalesce: true, ring() { return FS[id].size; },
    down(e) { const L = AL(); if (!L) return; needPixels(L, () => { if (target(L) === 'mask') { toast('Seleziona i pixel del livello per usare questo strumento'); return; } this.op = new DabOp(L, FS[id].size, id === 'smudge' ? 0.5 : 0.35, fn); this.op.to(e.x, e.y); }); },
    move(e) { if (this.op) this.op.to(e.x, e.y); },
    up() { if (this.op) { this.op.end(label); this.op = null; } },
    cancel() { if (this.op) { this.op.end(label); this.op = null; } },
  };
}
TOOLS.blur = dabTool('blur', 'Sfoca', '', 'f_blur', (d, w, h, wt) => { const b = boxBlur3(boxBlur3(d, w, h), w, h), k = FS.blur.strength; for (let i = 0, j = 0; i < wt.length; i++, j += 4) { const a = wt[i] * k; if (!a) continue; for (let c = 0; c < 4; c++) d[j + c] += (b[j + c] - d[j + c]) * a; } });
TOOLS.sharpen = dabTool('sharpen', 'Nitidezza', '', 'f_sharpen', (d, w, h, wt) => { const b = boxBlur3(d, w, h), k = FS.sharpen.strength * 0.9; for (let i = 0, j = 0; i < wt.length; i++, j += 4) { const a = wt[i] * k; if (!a) continue; for (let c = 0; c < 3; c++) d[j + c] = d[j + c] + (d[j + c] - b[j + c]) * a; } });
TOOLS.smudge = dabTool('smudge', 'Sfumino', '', 'f_smudge', (d, w, h, wt, op, x, y) => {
  const s = FS.smudge.strength, L = op.L, r0 = Rc(Math.round(x - op.size / 2 - 2 - L.x), Math.round(y - op.size / 2 - 2 - L.y), w, h);
  if (!op.finger) { op.finger = { data: d.slice(), w, h }; return; }
  const f = op.finger;
  for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) { const i = yy * w + xx, a = wt[i] * s; if (!a || xx >= f.w || yy >= f.h) continue; const j = i * 4, k = (yy * f.w + xx) * 4; for (let c = 0; c < 4; c++) d[j + c] += (f.data[k + c] - d[j + c]) * a; }
  op.finger = { data: d.slice(), w, h }; void r0;
});
function toneTool(id, label, icon, kind) {
  return dabTool(id, label, 'O', icon, (d, w, h, wt) => {
    const o = FS[id];
    for (let i = 0, j = 0; i < wt.length; i++, j += 4) {
      const a = wt[i]; if (!a) continue; const r = d[j], g = d[j + 1], b = d[j + 2];
      if (kind === 'sponge') { const gr = luma(r, g, b), k = o.flow * a * 0.12 * (o.mode === 'sat' ? 1 : -1); for (let c = 0; c < 3; c++) d[j + c] = gr + (d[j + c] - gr) * (1 + k); continue; }
      const l = luma(r, g, b) / 255, rw = o.range === 'shadows' ? (1 - l) ** 2 : o.range === 'highlights' ? l * l : 1 - Math.min(1, Math.abs(l - 0.5) * 2) * 0.75, k = o.exposure * a * rw * 0.12;
      for (let c = 0; c < 3; c++) d[j + c] = kind === 'dodge' ? d[j + c] + (255 - d[j + c]) * k : d[j + c] * (1 - k);
    }
  });
}
TOOLS.dodge = toneTool('dodge', 'Scherma', 'f_dodge', 'dodge'); TOOLS.burn = toneTool('burn', 'Brucia', 'f_burn', 'burn'); TOOLS.sponge = toneTool('sponge', 'Spugna', 'f_sponge', 'sponge');

// ---------- sfumatura e secchiello ----------
function gradStops(o) {
  const fg = FS.fg, bg = FS.bg;
  let s = o.preset === 'fgtr' ? [[0, rgba(fg, 1)], [1, rgba(fg, 0)]] : o.preset === 'bw' ? [[0, '#000'], [1, '#fff']] : o.preset === 'neon' ? [[0, '#6d5cff'], [0.5, '#ff4fd8'], [1, '#3de0ff']] : o.preset === 'rainbow' ? [[0, '#ff0000'], [0.17, '#ffa500'], [0.33, '#ffff00'], [0.5, '#00c000'], [0.67, '#00b0ff'], [0.83, '#4b0082'], [1, '#ee82ee']] : [[0, fg], [1, bg]];
  if (o.reverse) s = s.map(([p, c]) => [1 - p, c]).reverse();
  return s;
}
TOOLS.gradient = {
  label: 'Sfumatura', sc: 'G', cursor: 'crosshair', icon: 'f_grad',
  down(e) { this.a = [e.x, e.y]; this.b = null; },
  move(e) { let b = [e.x, e.y]; if (e.shift) b = snap45(this.a, b); this.b = b; },
  up(e) { const a = this.a, b = this.b; this.a = this.b = null; if (!b || !e.dragged) return; const L = AL(); needPixels(L, () => applyGradient(L, a, b)); },
  cancel() { this.a = this.b = null; },
  overlay(x) { if (!this.a || !this.b) return; const [ax, ay] = d2s(...this.a), [bx, by] = d2s(...this.b); x.lineWidth = 3; x.strokeStyle = 'rgba(0,0,0,.6)'; x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke(); x.lineWidth = 1.5; x.strokeStyle = '#fff'; x.stroke(); [[ax, ay], [bx, by]].forEach(([px, py]) => { x.fillStyle = '#fff'; x.beginPath(); x.arc(px, py, 4, 0, Math.PI * 2); x.fill(); }); },
};
function applyGradient(L, a, b) {
  if (!canEditPixels(L)) return; const o = FS.grad, tg = target(L), st0 = snapState(), cov = coverDoc(L);
  const tc = tg === 'mask' ? L.mask.c : L.c, ox = tg === 'mask' ? L.mask.x : L.x, oy = tg === 'mask' ? L.mask.y : L.y;
  const r = rInter(D.sel ? D.sel.b : docRect(), Rc(ox, oy, tc.width, tc.height)); if (!r) return;
  const t = tmp('grad', r.w, r.h), x = cx(t);
  const g = o.type === 'radial' ? x.createRadialGradient(a[0] - r.x, a[1] - r.y, 0, a[0] - r.x, a[1] - r.y, Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1]))) : x.createLinearGradient(a[0] - r.x, a[1] - r.y, b[0] - r.x, b[1] - r.y);
  gradStops(o).forEach(([p, c]) => g.addColorStop(clamp(p, 0, 1), c)); x.fillStyle = g; x.fillRect(0, 0, r.w, r.h);
  const ts = tg === 'mask' ? layerTiles(L, 'mask') : layerTiles(L, 'px'); ts.touch(rShift(r, -ox, -oy));
  if (tg === 'mask') {
    const gd = x.getImageData(0, 0, r.w, r.h).data, mx = cx(tc), md = mx.getImageData(r.x - ox, r.y - oy, r.w, r.h), dd = md.data, S = D.sel;
    for (let i = 0; i < r.w * r.h; i++) { const j = i * 4, v = luma(gd[j], gd[j + 1], gd[j + 2]) * gd[j + 3] / 255; let s = 1; if (S) { const px = r.x + i % r.w, py = r.y + Math.floor(i / r.w); s = S.m[py * S.w + px] / 255; } const old = dd[j + 3]; dd[j] = dd[j + 1] = dd[j + 2] = 255; dd[j + 3] = old + (v - old) * s * o.opacity; }
    mx.putImageData(md, r.x - ox, r.y - oy);
  } else {
    if (D.sel) { x.globalCompositeOperation = 'destination-in'; x.drawImage(selCanvas(D.sel), D.sel.b.x - r.x, D.sel.b.y - r.y); x.globalCompositeOperation = 'source-over'; }
    const lx = cx(tc); lx.globalAlpha = o.opacity; lx.globalCompositeOperation = L.lockAlpha ? 'source-atop' : OP(o.mode); lx.drawImage(t, 0, 0, r.w, r.h, r.x - ox, r.y - oy, r.w, r.h); lx.globalAlpha = 1; lx.globalCompositeOperation = 'source-over';
  }
  bump(L); ts.commit('Sfumatura', cov ? { a: st0, b: snapState() } : null); invalidate(r);
}
TOOLS.bucket = {
  label: 'Secchiello', sc: 'G', cursor: 'crosshair', icon: 'f_bucket',
  down(e) { const L = AL(); if (e.x < 0 || e.y < 0 || e.x >= D.w || e.y >= D.h) return; needPixels(L, () => fillAt(L, e.x, e.y)); },
};
function fillAt(L, x, y) {
  if (!canEditPixels(L)) return; const o = FS.bucket, s = srcData(o.all), res = floodMask(s.data, s.r, x, y, o.tol, o.contig, true); if (!res.b) return;
  let m = res.m; if (D.sel) { const sm = D.sel.m; m = m.map((v, i) => v * sm[i] / 255); }
  fillMask(L, m, res.b, FS.fg, o.opacity, 'Secchiello');
}
// riempie i pixel indicati da una maschera documento con un colore
function fillMask(L, m, b, color, opacity, label, mode) {
  const tg = target(L), st0 = snapState(), cov = coverDoc(L), tc = tg === 'mask' ? L.mask.c : L.c, ox = tg === 'mask' ? L.mask.x : L.x, oy = tg === 'mask' ? L.mask.y : L.y;
  const r = rInter(rRound(b), Rc(ox, oy, tc.width, tc.height)); if (!r) return;
  const ts = tg === 'mask' ? layerTiles(L, 'mask') : layerTiles(L, 'px'); ts.touch(rShift(r, -ox, -oy));
  const xx = cx(tc), id = xx.getImageData(r.x - ox, r.y - oy, r.w, r.h), d = id.data, c = hex2rgb(color), gv = luma(c.r, c.g, c.b);
  if (tg === 'mask') { for (let yy = 0; yy < r.h; yy++) for (let x = 0; x < r.w; x++) { const a = m[(r.y + yy) * D.w + r.x + x] / 255 * opacity; if (!a) continue; const j = (yy * r.w + x) * 4; d[j] = d[j + 1] = d[j + 2] = 255; d[j + 3] += (gv - d[j + 3]) * a; } xx.putImageData(id, r.x - ox, r.y - oy); }
  else {
    const t = tmp('fill', r.w, r.h), tx = cx(t), td = tx.createImageData(r.w, r.h), q = td.data;
    for (let yy = 0; yy < r.h; yy++) for (let x = 0; x < r.w; x++) { const a = m[(r.y + yy) * D.w + r.x + x] * opacity; if (!a) continue; const j = (yy * r.w + x) * 4; q[j] = c.r; q[j + 1] = c.g; q[j + 2] = c.b; q[j + 3] = a; }
    tx.putImageData(td, 0, 0); xx.globalCompositeOperation = L.lockAlpha ? 'source-atop' : OP(mode || 'normal'); xx.drawImage(t, 0, 0, r.w, r.h, r.x - ox, r.y - oy, r.w, r.h); xx.globalCompositeOperation = 'source-over';
  }
  bump(L); ts.commit(label, cov ? { a: st0, b: snapState() } : null); invalidate(r);
}

// ---------- ritaglio ----------
const RATIOS = { free: 0, orig: -1, '1:1': 1, '4:5': 4 / 5, '5:4': 5 / 4, '3:2': 3 / 2, '2:3': 2 / 3, '16:9': 16 / 9, '9:16': 9 / 16 };
TOOLS.crop = {
  label: 'Taglierina', sc: 'C', cursor: 'crosshair', icon: 'f_crop',
  enter() { this.r = D ? docRect() : null; }, leave() { this.r = null; },
  ratio() { const v = RATIOS[FS.crop.ratio]; return v === -1 ? D.w / D.h : v; },
  hit(e) { if (!this.r) return null; const s = sRect(this.r), hs = [['tl', s.x, s.y], ['tr', s.x + s.w, s.y], ['bl', s.x, s.y + s.h], ['br', s.x + s.w, s.y + s.h], ['t', s.x + s.w / 2, s.y], ['b', s.x + s.w / 2, s.y + s.h], ['l', s.x, s.y + s.h / 2], ['r', s.x + s.w, s.y + s.h / 2]]; for (const [n, hx, hy] of hs) if (Math.abs(e.sx - hx) < 10 && Math.abs(e.sy - hy) < 10) return n; if (e.sx > s.x && e.sx < s.x + s.w && e.sy > s.y && e.sy < s.y + s.h) return 'in'; return null; },
  hover(e) { const h = this.hit(e); setCursorF(h === 'in' ? 'move' : h ? ({ tl: 'nwse-resize', br: 'nwse-resize', tr: 'nesw-resize', bl: 'nesw-resize', t: 'ns-resize', b: 'ns-resize', l: 'ew-resize', r: 'ew-resize' })[h] : 'crosshair'); },
  down(e) { if (!this.r) this.r = docRect(); const h = this.hit(e); this.op = { h: h || 'new', a: [e.x, e.y], r0: { ...this.r } }; },
  move(e) {
    const o = this.op; if (!o) return; const dx = e.x - o.a[0], dy = e.y - o.a[1], q = this.ratio(); let r = { ...o.r0 };
    if (o.h === 'in') { r.x += dx; r.y += dy; }
    else if (o.h === 'new') { r = normRect(o.a, [e.x, e.y], false, e.alt); if (q) { const w = Math.max(r.w, r.h * q); r = Rc(e.x < o.a[0] ? o.a[0] - w : o.a[0], e.y < o.a[1] ? o.a[1] - w / q : o.a[1], w, w / q); } }
    else {
      if (o.h.includes('l')) { r.x += dx; r.w -= dx; } if (o.h.includes('r')) r.w += dx; if (o.h.includes('t')) { r.y += dy; r.h -= dy; } if (o.h.includes('b')) r.h += dy;
      if (q) { if (o.h === 't' || o.h === 'b') { const w = r.h * q; r.x += (r.w - w) / 2; r.w = w; } else { const h = r.w / q; if (o.h.includes('t')) r.y += r.h - h; r.h = h; } }
      if (r.w < 0) { r.x += r.w; r.w = -r.w; } if (r.h < 0) { r.y += r.h; r.h = -r.h; }
    }
    this.r = r; onCursor(e, `${Math.round(r.w)} × ${Math.round(r.h)} px`);
  },
  up() { this.op = null; },
  key(e) { if (e.key === 'Enter') { this.apply(); return true; } if (e.key === 'Escape') { this.r = docRect(); requestOverlay(); return true; } return false; },
  apply() { const r = this.r && rRound(this.r); if (!r || r.w < 1 || r.h < 1) return; cropTo(r, FS.crop.del, 'Taglierina'); this.r = docRect(); fit(); },
  overlay(x) {
    if (!this.r) return; const s = sRect(this.r), b = docScreenRect();
    x.fillStyle = 'rgba(5,5,10,.55)'; x.beginPath(); x.rect(-10, -10, V.w + 20, V.h + 20); x.rect(s.x, s.y, s.w, s.h); x.fill('evenodd');
    x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 1; x.beginPath(); for (let k = 1; k < 3; k++) { x.moveTo(s.x + s.w * k / 3, s.y); x.lineTo(s.x + s.w * k / 3, s.y + s.h); x.moveTo(s.x, s.y + s.h * k / 3); x.lineTo(s.x + s.w, s.y + s.h * k / 3); } x.stroke();
    x.strokeStyle = '#fff'; x.lineWidth = 1.5; x.strokeRect(s.x, s.y, s.w, s.h); void b;
    [[s.x, s.y], [s.x + s.w, s.y], [s.x, s.y + s.h], [s.x + s.w, s.y + s.h], [s.x + s.w / 2, s.y], [s.x + s.w / 2, s.y + s.h], [s.x, s.y + s.h / 2], [s.x + s.w, s.y + s.h / 2]].forEach(([hx, hy]) => handle(x, hx, hy));
  },
};
function cropTo(r, del, label) {
  stateOp(label || 'Ritaglia', () => {
    for (const L of D.layers) {
      if (del) {
        const nr = rInter(layerRect(L), r);
        if (L.kind === 'text') { /* il testo resta modificabile: si sposta e basta */ }
        else if (!nr) { L.c = newCanvas(1, 1); L.x = r.x; L.y = r.y; }
        else { const c = newCanvas(nr.w, nr.h); cx(c).drawImage(L.c, nr.x - L.x, nr.y - L.y, nr.w, nr.h, 0, 0, nr.w, nr.h); L.c = c; L.x = nr.x; L.y = nr.y; }
      }
      L.x -= r.x; L.y -= r.y; if (L.text) L.text = { ...L.text, ax: L.text.ax - r.x, ay: L.text.ay - r.y };
      if (L.mask) L.mask = { ...L.mask, x: L.mask.x - r.x, y: L.mask.y - r.y };
      bump(L);
    }
    D.w = r.w; D.h = r.h; D.sel = null;
  });
  docResized();
}
let docResized = () => { };

// ---------- testo ----------
function textFont(T, scale = 1) { return `${T.italic ? 'italic ' : ''}${T.weight || 400} ${T.size * scale}px ${famCss(T.family)}`; }
function textMetrics(T) {
  const x = cx(tmp('tm', 4, 4)); x.font = textFont(T); const lines = String(T.text).split('\n'), ws = lines.map(l => x.measureText(l).width), m = x.measureText('Hgjy');
  const asc = m.fontBoundingBoxAscent || T.size * 0.92, desc = m.fontBoundingBoxDescent || T.size * 0.26;
  return { lines, ws, asc, desc, lead: T.size * (T.lead || 1.2), W: Math.max(1, ...ws) };
}
function renderText(L) {
  const T = L.text, M = textMetrics(T), pad = Math.ceil(T.size * 0.35) + 2;
  const left = M.lines.map((l, i) => T.ax - (T.align === 'center' ? M.ws[i] / 2 : T.align === 'right' ? M.ws[i] : 0));
  const x0 = Math.floor(Math.min(...left) - pad), x1 = Math.ceil(Math.max(...left.map((v, i) => v + M.ws[i])) + pad);
  const y0 = Math.floor(T.ay - M.asc - pad), y1 = Math.ceil(T.ay + (M.lines.length - 1) * M.lead + M.desc + pad);
  const c = newCanvas(Math.max(1, x1 - x0), Math.max(1, y1 - y0)), x = cx(c); x.font = textFont(T); x.fillStyle = T.color; x.textBaseline = 'alphabetic';
  M.lines.forEach((l, i) => x.fillText(l, left[i] - x0, T.ay - y0 + i * M.lead));
  L.c = c; L.x = x0; L.y = y0; L.kind = 'text'; bump(L);
}
function rerenderTexts() { if (!D) return; let any = false; for (const L of D.layers) if (L.kind === 'text' && L.text) { renderText(L); any = true; } if (any) invalidate(null); if (TXT.L) TXT.place(); }
const TXT = {
  L: null, isNew: false,
  start(L, isNew) {
    this.L = L; this.isNew = isNew; this.cur = { ...L.text }; const ta = el.text; ta.value = L.text.text; ta.style.display = 'block';
    if (!isNew) { PV = { id: L.id, hide: true }; invalidate(layerRect(L)); }
    loadFont(L.text.family); this.place();
    setTimeout(() => { ta.focus({ preventScroll: true }); ta.setSelectionRange(ta.value.length, ta.value.length); }, 0);
    onToolChange();
  },
  T() { return { ...this.cur, text: el.text.value }; },
  place() {
    if (!this.L) return; const T = this.T(), ta = el.text, M = textMetrics({ ...T, text: T.text || ' ' }), z = V.z;
    ta.style.font = textFont(T, z); ta.style.lineHeight = M.lead * z + 'px'; ta.style.color = T.color; ta.style.textAlign = T.align;
    const W = (M.W + T.size * 0.8) * z, H = M.lines.length * M.lead * z + 2, half = (M.lead - (M.asc + M.desc)) / 2;
    const leftDoc = T.ax - (T.align === 'center' ? W / z / 2 : T.align === 'right' ? W / z : 0), topDoc = T.ay - (half + M.asc);
    const [sx, sy] = d2s(leftDoc, topDoc); Object.assign(ta.style, { left: sx + 'px', top: sy + 'px', width: W + 'px', height: H + 'px' });
  },
  set(patch) { if (!this.L) return false; this.cur = { ...this.cur, ...patch }; if (patch.family) loadFont(patch.family); this.place(); return true; },
  commit() {
    const L = this.L; if (!L) return; this.L = null; const T = { ...this.cur, text: el.text.value.replace(/\s+$/, '') }, isNew = this.isNew;
    el.text.style.display = 'none'; el.text.blur(); PV = null;
    if (!T.text) { if (!isNew) stateOp('Elimina testo', () => { D.layers = D.layers.filter(l => l !== L); D.active = (D.layers[D.layers.length - 1] || {}).id; }); invalidate(null); onToolChange(); return; }
    if (!isNew && JSON.stringify(T) === JSON.stringify(L.text)) { invalidate(null); onToolChange(); return; }
    stateOp(isNew ? 'Livello di testo' : 'Modifica testo', () => {
      L.text = T; renderText(L); L.name = T.text.split('\n')[0].slice(0, 40) || 'Testo';
      if (isNew) { const i = Math.max(0, layerIndex(AL())); D.layers.splice(i + 1, 0, L); D.active = L.id; }
    });
    onToolChange();
  },
  cancel() { const L = this.L; if (!L) return; this.L = null; el.text.style.display = 'none'; el.text.blur(); PV = null; invalidate(null); onToolChange(); },
};
TOOLS.text = {
  label: 'Testo', sc: 'T', cursor: 'text', icon: 'f_text',
  down(e) {
    if (TXT.L) { TXT.commit(); return; }
    // clic su un testo esistente: modificalo
    for (let i = D.layers.length - 1; i >= 0; i--) { const L = D.layers[i]; if (L.kind === 'text' && L.visible && !L.lock && e.x >= L.x && e.y >= L.y && e.x <= L.x + L.c.width && e.y <= L.y + L.c.height) { D.active = L.id; L.textBefore = L.text.text; TXT.start(L, false); return; } }
    const o = FS.text, L = mkLayer({ name: 'Testo', kind: 'text', c: newCanvas(1, 1), text: { text: '', family: o.family, size: o.size, weight: o.weight, italic: o.italic, align: o.align, color: FS.fg, lead: 1.2, ax: e.x, ay: e.y } });
    TXT.start(L, true);
  },
  leave() { if (TXT.L) TXT.commit(); },
};

// ---------- forme ----------
TOOLS.shape = {
  label: 'Forme', sc: 'U', cursor: 'crosshair', icon: 'f_shape',
  down(e) { this.a = [e.x, e.y]; this.b = null; },
  move(e) { let b = [e.x, e.y]; if (FS.shape.kind === 'line' && e.shift) b = snap45(this.a, b); this.b = b; this.sh = e.shift; this.al = e.alt; },
  up(e) {
    const a = this.a, b = this.b; this.a = this.b = null; if (!b || !e.dragged) return;
    const o = FS.shape, r = o.kind === 'line' ? null : normRect(a, b, this.sh, this.al);
    const path = x => { x.beginPath(); if (o.kind === 'line') { x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); } else if (o.kind === 'ellipse') x.ellipse(r.x + r.w / 2, r.y + r.h / 2, r.w / 2, r.h / 2, 0, 0, Math.PI * 2); else if (o.kind === 'round' && x.roundRect) x.roundRect(r.x, r.y, r.w, r.h, Math.min(o.radius, r.w / 2, r.h / 2)); else x.rect(r.x, r.y, r.w, r.h); };
    stateOp('Forma', () => {
      const L = mkLayer({ name: ({ rect: 'Rettangolo', round: 'Rettangolo arrotondato', ellipse: 'Ellisse', line: 'Linea' })[o.kind] + ' ' + (D.layers.length + 1), c: newCanvas(D.w, D.h) });
      const x = cx(L.c); path(x); if (o.kind === 'line') { x.strokeStyle = FS.fg; x.lineWidth = o.line; x.lineCap = 'round'; x.stroke(); } else { x.fillStyle = FS.fg; x.fill(); }
      D.layers.splice(layerIndex(AL()) + 1, 0, L); D.active = L.id;
    });
  },
  overlay(x) {
    if (!this.a || !this.b) return; const o = FS.shape;
    if (o.kind === 'line') { ovPoly(x, [this.a, this.b], false); return; }
    const r = normRect(this.a, this.b, this.sh, this.al), s = sRect(r), p = new Path2D();
    if (o.kind === 'ellipse') p.ellipse(s.x + s.w / 2, s.y + s.h / 2, s.w / 2, s.h / 2, 0, 0, Math.PI * 2); else if (o.kind === 'round' && p.roundRect) p.roundRect(s.x, s.y, s.w, s.h, Math.min(o.radius * V.z, s.w / 2, s.h / 2)); else p.rect(s.x, s.y, s.w, s.h);
    x.fillStyle = rgba(FS.fg, 0.35); x.fill(p); dashed(x, p);
  },
};

// ---------- mano e zoom ----------
TOOLS.hand = { label: 'Mano', sc: 'H', cursor: 'grab', icon: 'f_hand' };
TOOLS.zoom = {
  label: 'Zoom', sc: 'Z', cursor: 'zoom-in', icon: 'f_zoom',
  down(e) { this.a = [e.sx, e.sy]; this.b = null; },
  move(e) { this.b = [e.sx, e.sy]; },
  up(e) {
    const a = this.a, b = this.b; this.a = this.b = null;
    if (b && Math.abs(b[0] - a[0]) > 8 && Math.abs(b[1] - a[1]) > 8) { const [x0, y0] = s2d(Math.min(a[0], b[0]), Math.min(a[1], b[1])), [x1, y1] = s2d(Math.max(a[0], b[0]), Math.max(a[1], b[1])); const ar = workAreaF(); V.z = clamp(Math.min((ar.r - ar.l) / (x1 - x0), (ar.b - ar.t) / (y1 - y0)), 1 / 64, 64); V.cx = (x0 + x1) / 2 - ((ar.l + ar.r) / 2 - V.w / 2) / V.z; V.cy = (y0 + y1) / 2 - ((ar.t + ar.b) / 2 - V.h / 2) / V.z; viewChangedF(); return; }
    zoomStepF(e.alt ? -1 : 1, e.sx, e.sy);
  },
  overlay(x) { if (this.a && this.b) { const p = new Path2D(); p.rect(Math.min(this.a[0], this.b[0]) + 0.5, Math.min(this.a[1], this.b[1]) + 0.5, Math.abs(this.b[0] - this.a[0]), Math.abs(this.b[1] - this.a[1])); dashed(x, p, '#3de0ff'); } },
};

// ---------- trasformazione libera ----------
const XF = {
  on: false,
  start() {
    const L = AL(); if (!L) return; if (L.lock) { toast('Il livello è bloccato'); return; }
    const go = () => {
      let c, b, fromSel = false;
      if (D.sel && L.kind === 'pixel') {
        const S = D.sel; b = S.b; c = newCanvas(b.w, b.h); const x = cx(c); x.drawImage(L.c, b.x - L.x, b.y - L.y, b.w, b.h, 0, 0, b.w, b.h); x.globalCompositeOperation = 'destination-in'; x.drawImage(selCanvas(S), 0, 0); fromSel = true;
        const hole = cloneCanvas(L.c), hx = cx(hole); hx.globalCompositeOperation = 'destination-out'; hx.drawImage(selCanvas(S), b.x - L.x, b.y - L.y);
        const i = layerIndex(L), saved = L.c; L.c = hole; const below = flatten(D.layers.slice(0, i + 1)); L.c = saved;
        FLOAT = { L, c, m: new DOMMatrix([1, 0, 0, 1, b.x, b.y]), opacity: L.opacity, blend: L.blend, below, above: i < D.layers.length - 1 ? flatten(D.layers.slice(i + 1)) : null };
      } else {
        const cb = contentBounds(L); if (!cb) { toast('Il livello è vuoto'); return; }
        c = newCanvas(cb.w, cb.h); cx(c).drawImage(maskedCopy(L), cb.x - L.x, cb.y - L.y, cb.w, cb.h, 0, 0, cb.w, cb.h); b = cb;
        startFloat(L, c, new DOMMatrix([1, 0, 0, 1, b.x, b.y]));
      }
      FLOAT.rigid = false; this.on = true; this.L = L; this.fromSel = fromSel; this.cb = b; this.w = b.w; this.h = b.h; this.p = { x: b.x, y: b.y, sx: 1, sy: 1, rot: 0 }; this.p0 = { ...this.p }; this.update(); this.prevTool = FS.tool; onToolChange(); requestDraw();
    };
    if (L.kind === 'text' && D.sel) needPixels(L, go); else go();
  },
  matrix(p = this.p) { const cxp = this.w / 2, cyp = this.h / 2; return new DOMMatrix().translate(p.x + cxp * Math.abs(1), p.y + cyp).rotate(p.rot).scale(p.sx, p.sy).translate(-cxp, -cyp); },
  update() { FLOAT.m = this.matrix(); requestDraw(); onToolChange(true); },
  corners() { const m = this.matrix(); return [[0, 0], [this.w, 0], [this.w, this.h], [0, this.h], [this.w / 2, 0], [this.w, this.h / 2], [this.w / 2, this.h], [0, this.h / 2]].map(([x, y]) => { const q = m.transformPoint(new DOMPoint(x, y)); return d2s(q.x, q.y); }); },
  hit(e) { const cs = this.corners(), names = ['tl', 'tr', 'br', 'bl', 't', 'r', 'b', 'l']; for (let i = 0; i < 8; i++) if (Math.hypot(e.sx - cs[i][0], e.sy - cs[i][1]) < 10) return names[i]; const inv = this.matrix().inverse(), [dx, dy] = [e.x, e.y], q = inv.transformPoint(new DOMPoint(dx, dy)); if (q.x >= 0 && q.y >= 0 && q.x <= this.w && q.y <= this.h) return 'in'; for (let i = 0; i < 4; i++) if (Math.hypot(e.sx - cs[i][0], e.sy - cs[i][1]) < 30) return 'rot'; return null; },
  cursor(h) { return h === 'in' ? 'move' : h === 'rot' ? 'alias' : h ? (['t', 'b'].includes(h) ? 'ns-resize' : ['l', 'r'].includes(h) ? 'ew-resize' : ['tl', 'br'].includes(h) ? 'nwse-resize' : 'nesw-resize') : 'default'; },
  down(e) { this.hn = this.hit(e); this.d0 = { e: [e.x, e.y], p: { ...this.p }, ang: Math.atan2(e.y - this.center()[1], e.x - this.center()[0]) }; },
  center() { const m = this.matrix(), q = m.transformPoint(new DOMPoint(this.w / 2, this.h / 2)); return [q.x, q.y]; },
  move(e) {
    const h = this.hn, d = this.d0; if (!h) return; const p = { ...d.p };
    if (h === 'in') { p.x = d.p.x + e.x - d.e[0]; p.y = d.p.y + e.y - d.e[1]; }
    else if (h === 'rot') { const c = this.center(); let a = d.p.rot + (Math.atan2(e.y - c[1], e.x - c[0]) - d.ang) * 180 / Math.PI; if (e.shift) a = Math.round(a / 15) * 15; p.rot = a; }
    else {
      const m0 = this.matrix(d.p), inv = m0.inverse(), q = inv.transformPoint(new DOMPoint(e.x, e.y)), w = this.w, hh = this.h;
      let ax = h.includes('l') ? w : h.includes('r') ? 0 : w / 2, ay = h.includes('t') ? hh : h.includes('b') ? 0 : hh / 2;
      if (e.alt) { ax = w / 2; ay = hh / 2; }
      let fx = h.includes('l') || h.includes('r') ? (q.x - ax) / ((h.includes('l') ? 0 : w) - ax) : 1, fy = h.includes('t') || h.includes('b') ? (q.y - ay) / ((h.includes('t') ? 0 : hh) - ay) : 1;
      const prop = h.length === 2 ? !e.shift : false; if (prop) { const f = Math.abs(fx) > Math.abs(fy) ? fx : fy; fx = Math.sign(fx || 1) * Math.abs(f); fy = Math.sign(fy || 1) * Math.abs(f); }
      if (!isFinite(fx)) fx = 1; if (!isFinite(fy)) fy = 1;
      p.sx = d.p.sx * fx; p.sy = d.p.sy * fy;
      const anchor = m0.transformPoint(new DOMPoint(ax, ay)); this.p = p; const m1 = this.matrix(p), na = m1.transformPoint(new DOMPoint(ax, ay)); p.x += anchor.x - na.x; p.y += anchor.y - na.y;
    }
    this.p = p; this.update();
  },
  up() { this.hn = null; },
  commit() {
    if (!this.on) return; const L = this.L, F = FLOAT, m = this.matrix(); this.on = false; FLOAT = null;
    const same = ['x', 'y', 'sx', 'sy', 'rot'].every(k => Math.abs(this.p[k] - this.p0[k]) < 1e-6);
    if (same) { invalidate(null); onToolChange(); return; }
    if (this.fromSel) {
      // trasforma anche la selezione
      const S = D.sel, nb = rRound(transformedBounds(S.b.w, S.b.h, m)), res = maskFromDraw(nb, x => { x.save(); x.transform(m.a, m.b, m.c, m.d, m.e, m.f); x.drawImage(selCanvas(S), 0, 0); x.restore(); });
      commitFloat(F, 'Trasformazione libera', 0, 0, false, mkSel(res.m, res.r));
    } else {
      stateOp('Trasformazione libera', () => {
        const nb = rRound(transformedBounds(F.c.width, F.c.height, m)), c = newCanvas(nb.w, nb.h), x = cx(c); x.imageSmoothingQuality = 'high';
        x.setTransform(m.a, m.b, m.c, m.d, m.e - nb.x, m.f - nb.y);
        if (L.mask) {
          // la maschera viene trasformata insieme ai pixel (non applicata)
          const cb = this.cb, raw = newCanvas(F.c.width, F.c.height); cx(raw).drawImage(L.c, cb.x - L.x, cb.y - L.y, F.c.width, F.c.height, 0, 0, F.c.width, F.c.height); x.drawImage(raw, 0, 0);
          const M = L.mask, mc = newCanvas(nb.w, nb.h), mx = cx(mc); mx.imageSmoothingQuality = 'high'; mx.setTransform(new DOMMatrix([m.a, m.b, m.c, m.d, m.e - nb.x, m.f - nb.y]).translate(M.x - cb.x, M.y - cb.y)); mx.drawImage(M.c, 0, 0);
          L.mask = { ...M, c: mc, x: nb.x, y: nb.y, def: 0 };
        } else x.drawImage(F.c, 0, 0);
        L.c = c; L.x = nb.x; L.y = nb.y; if (L.kind === 'text') { L.kind = 'pixel'; L.text = null; } bump(L);
      });
    }
    onToolChange();
  },
  cancel() { if (!this.on) return; this.on = false; FLOAT = null; invalidate(null); onToolChange(); },
  overlay(x) { if (!this.on) return; const cs = this.corners(), p = new Path2D(); [0, 1, 2, 3].forEach(i => i ? p.lineTo(cs[i][0], cs[i][1]) : p.moveTo(cs[i][0], cs[i][1])); p.closePath(); x.strokeStyle = '#8b7bff'; x.lineWidth = 1.25; x.stroke(p); cs.forEach(([sx, sy]) => handle(x, sx, sy)); const c = d2s(...this.center()); x.strokeStyle = '#fff'; x.beginPath(); x.arc(c[0], c[1], 4, 0, Math.PI * 2); x.stroke(); },
};
function contentBounds(L) {
  const w = L.c.width, h = L.c.height, d = cx(L.c).getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) { let row = y * w * 4; for (let x = 0; x < w; x++) if (d[row + x * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; } }
  return x1 < 0 ? null : Rc(L.x + x0, L.y + y0, x1 - x0 + 1, y1 - y0 + 1);
}

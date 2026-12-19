// ===== trattoV — comandi sugli oggetti =====
function tops() { return direct ? [...new Set(sel.map(topOf))].filter(i => i && i.parent) : sel.filter(i => i.parent); }
function cleanupGroups() {
  let again = true;
  while (again) { again = false; P.project.getItems({ class: P.Group }).forEach(g => { if (!(g instanceof P.Layer) && g.parent && !g.children.length) { g.remove(); again = true; } }); }
}
// ---------- paint ----------
function curPaint(target) {
  const l = firstLeaf(sel[0]);
  if (l && !(l instanceof P.Raster)) return paintOf(target === 'fill' ? l.fillColor : l.strokeColor);
  return target === 'fill' ? st.fill : st.stroke;
}
function applyPaint(target, p, live, keepGeo) {
  if (target === 'fill') st.fill = p; else st.stroke = p;
  if (p && p.t !== 'solid') st.grad = JSON.parse(JSON.stringify(p));
  if (sel.length) {
    for (const it of sel) forLeaves(it, l => {
      if (l instanceof P.Raster) return;
      const prop = target === 'fill' ? 'fillColor' : 'strokeColor', old = l[prop];
      if (keepGeo && p && p.t !== 'solid' && old && old.gradient && old.gradient.radial === (p.t === 'radial')) l[prop] = new P.Color(colorOf(p, l).gradient, old.origin, old.destination);
      else l[prop] = colorOf(p, l);
      if (target === 'fill' && l instanceof P.PointText && p) st.textFill = p;
    });
    if (!live) commit(target === 'fill' ? 'Riempimento' : 'Traccia'); else requestRender();
  } else if (!live) refreshUI(false);
  if (live) updateFS();
}
function setStyleProp(k, v) {
  if (k === 'sw') st.sw = v; if (k === 'cap') st.cap = v; if (k === 'join') st.join = v; if (k === 'dash') st.dash = v;
  if (!sel.length) { refreshUI(false); return; }
  for (const it of sel) forLeaves(it, l => {
    if (l instanceof P.Raster) return;
    if (k === 'sw') { l.strokeWidth = v; if (v > 0 && !l.strokeColor) l.strokeColor = colorOf(st.stroke || { t: 'solid', c: '#121212' }, l); }
    if (k === 'cap') l.strokeCap = v; if (k === 'join') l.strokeJoin = v; if (k === 'dash') l.dashArray = v || [];
  });
  commit('Traccia');
}
function setItemProp(k, v, live) {
  const items = tops(); if (!items.length) return;
  for (const it of (direct ? sel : items)) { if (k === 'opacity') it.opacity = v; if (k === 'blend') it.blendMode = v; }
  if (live) requestRender(); else commit(k === 'opacity' ? 'Opacità' : 'Metodo di fusione');
}

// ---------- appunti ----------
function copySel(cut) {
  const items = tops().sort(zcmp); if (!items.length) return;
  st.clip = { json: items.map(i => i.exportJSON({ asString: false })), t: Date.now() }; st.clipFresh = true;
  try { const svg = itemsToSVG(items); st.clipText = svg; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(svg).catch(() => { }); } catch (e) { }
  if (cut) { items.forEach(i => i.remove()); setSel([]); commit('Taglia'); } else toast(items.length > 1 ? items.length + ' oggetti copiati' : 'Oggetto copiato', 1300);
}
function pasteInternal(mode = 'center') {
  if (!st.clip) { toast('Niente da incollare'); return; }
  if (!layerWritable()) return;
  const l = activeLayer(), items = [];
  for (const j of st.clip.json) { const it = l.importJSON(JSON.parse(JSON.stringify(j))); if (it) { freshData(it); items.push(it); } }
  if (!items.length) return;
  if (mode === 'front' && sel.length) { const top = tops().sort(zcmp).pop(); items.slice().reverse().forEach(i => i.insertAbove(top)); }
  else if (mode === 'back' && sel.length) { const bot = tops().sort(zcmp)[0]; items.forEach(i => i.insertBelow(bot)); }
  else if (mode === 'center') { const b = selBounds(items); const d = view.center.subtract(b.center); items.forEach(i => i.translate(d)); }
  setSel(items); commit('Incolla');
}
function deleteSel() {
  if (direct) {
    let changed = false;
    for (const it of sel.slice()) {
      if (it instanceof P.Path) { const segs = it.segments.filter(s => s.point.selected); if (!segs.length) continue; if (segs.length === it.segments.length) it.remove(); else { segs.forEach(s => s.remove()); delete it.data.shape; if (it.segments.length < 2) it.remove(); } changed = true; }
      else if (it.selected) { it.remove(); changed = true; }
    }
    cleanupGroups(); P.project.deselectAll(); syncDirect(); if (changed) commit('Elimina'); return;
  }
  const items = tops(); if (!items.length) return;
  items.forEach(i => i.remove()); setSel([]); commit('Elimina');
}
function duplicateSel() { const items = tops().sort(zcmp); if (!items.length) return; const c = items.map(dupItem); const off = 10 / Math.max(view.zoom, 0.1); c.forEach(i => i.translate([off, off])); setSel(c); commit('Duplica'); }

// ---------- selezione ----------
function selectAll() {
  if (direct) { P.project.deselectAll(); eachTop(t => { if (canEdit(t)) leaves(t).forEach(l => { if (canEdit(l)) { if (l instanceof P.Path) l.fullySelected = true; else l.selected = true; } }); }); syncDirect(); return; }
  setSel(allTops().filter(canEdit));
}
function deselect() { if (direct) { P.project.deselectAll(); syncDirect(); } else setSel([]); }
function invertSel() { const cur = new Set(tops()); setSel(allTops().filter(i => canEdit(i) && !cur.has(i))); }
function selectSame(kind) {
  const src = firstLeaf(sel[0]); if (!src) { toast('Seleziona prima un oggetto di riferimento'); return; }
  const key = l => kind === 'fill' ? JSON.stringify(paintOf(l.fillColor)) : kind === 'stroke' ? JSON.stringify(paintOf(l.strokeColor)) : String(l.strokeColor ? l.strokeWidth : 'none');
  const k0 = key(src), out = [];
  eachTop(t => { if (!canEdit(t)) return; let hit = false; forLeaves(t, l => { if (!hit && !(l instanceof P.Raster) && key(l) === k0) hit = true; }); if (hit) out.push(t); });
  setSel(out); toast(out.length + ' oggetti selezionati', 1400);
}
function selectLayerObjects() { setSel(activeLayer().children.filter(canEdit)); }

// ---------- gruppi e disposizione ----------
function groupSel() {
  const items = tops().sort(zcmp); if (!items.length) return;
  const g = new P.Group({ insert: false }); g.insertAbove(items[items.length - 1]); g.addChildren(items);
  ensureUid(g); setSel([g]); commit('Raggruppa');
}
function ungroupSel() {
  const out = []; let any = false;
  for (const g of tops()) {
    if (!(g instanceof P.Group)) { out.push(g); continue; }
    any = true;
    if (g.clipped) { const m = g.children[0]; g.clipped = false; if (m) m.clipMask = false; }
    const M = g.matrix.clone();
    for (const c of g.children.slice()) {
      c.insertBelow(g);
      if (!M.isIdentity()) c.transform(M);
      if (g.opacity !== 1) c.opacity = c.opacity * g.opacity;
      if (g.blendMode !== 'normal' && c.blendMode === 'normal') c.blendMode = g.blendMode;
      ensureUid(c); out.push(c);
    }
    g.remove();
  }
  if (!any) { toast('Nessun gruppo selezionato'); return; }
  setSel(out); commit('Separa');
}
function arrange(kind) {
  const items = tops().sort(zcmp); if (!items.length) return;
  if (kind === 'front') items.forEach(i => i.bringToFront());
  if (kind === 'back') items.slice().reverse().forEach(i => i.sendToBack());
  if (kind === 'forward') items.slice().reverse().forEach(i => { const n = i.nextSibling; if (n && !items.includes(n)) i.insertAbove(n); });
  if (kind === 'backward') items.forEach(i => { const p = i.previousSibling; if (p && !items.includes(p)) i.insertBelow(p); });
  selChanged(); commit('Disponi');
}
function lockSel() { const items = tops(); if (!items.length) return; items.forEach(i => i.locked = true); setSel([]); commit('Blocca'); }
function unlockAll() { const out = []; P.project.layers.forEach(l => (function w(p) { p.children.forEach(c => { if (c.locked) { c.locked = false; out.push(c); } if (c.children && !(c instanceof P.PointText)) w(c); }); })(l)); setSel(out.filter(i => i.parent instanceof P.Layer)); commit('Sblocca tutto'); }
function hideSel() { const items = tops(); if (!items.length) return; items.forEach(i => i.visible = false); setSel([]); commit('Nascondi'); }
function showAll() { const out = []; P.project.layers.forEach(l => (function w(p) { p.children.forEach(c => { if (!c.visible && c !== TextEd.item) { c.visible = true; out.push(c); } if (c.children && !(c instanceof P.PointText)) w(c); }); })(l)); setSel(out.filter(i => i.parent instanceof P.Layer)); commit('Mostra tutto'); }

// ---------- trasformazioni ----------
function applyT(items, T, label, lt) {
  items.forEach(i => { i.transform(T); bakeText(i); });
  if (lt) st.lastTx = lt;
  selChanged(); commit(label);
}
function transformAgain() {
  const t = st.lastTx; let items = tops(); if (!t || !items.length) { toast('Nessuna trasformazione da ripetere'); return; }
  if (t.copy) { items = items.map(dupItem); setSel(items); }
  const b = selBounds(items); let T;
  if (t.type === 'move') T = new P.Matrix().translate(t.dx, t.dy);
  else if (t.type === 'rotate') T = new P.Matrix().rotate(t.angle, b.center);
  else if (t.type === 'reflect') T = new P.Matrix().rotate(t.angle, b.center).scale(1, -1, b.center).rotate(-t.angle, b.center);
  else { const a = t.alt || t.fx == null ? b.center : new P.Point(b.x + (1 - t.fx) * b.width, b.y + (1 - t.fy) * b.height); T = new P.Matrix().translate(a).scale(t.sx, t.sy).translate(a.negate()); }
  items.forEach(i => { i.transform(T); bakeText(i); if (t.type === 'rotate') { i.data.rotation = rnd((((i.data.rotation || 0) + t.angle) % 360 + 360) % 360, 3); delete i.data.shape; } });
  selChanged(); commit('Trasforma di nuovo');
}
function flip(axis) { const items = tops(); if (!items.length) return; const c = selBounds(items).center; applyT(items, new P.Matrix().scale(axis === 'h' ? -1 : 1, axis === 'v' ? -1 : 1, c), axis === 'h' ? 'Rifletti orizzontalmente' : 'Rifletti verticalmente'); }
function rotateBy(a, copy) {
  let items = tops(); if (!items.length) return;
  if (copy) { items = items.map(dupItem); setSel(items); }
  const c = selBounds(items).center;
  items.forEach(i => { i.transform(new P.Matrix().rotate(a, c)); bakeText(i); i.data.rotation = rnd((((i.data.rotation || 0) + a) % 360 + 360) % 360, 3); delete i.data.shape; });
  st.lastTx = { type: 'rotate', angle: a, copy: !!copy }; selChanged(); commit('Ruota');
}
function moveBy(dx, dy, copy) { let items = tops(); if (!items.length) return; if (copy) { items = items.map(dupItem); setSel(items); } applyT(items, new P.Matrix().translate(dx, dy), copy ? 'Sposta copia' : 'Sposta', { type: 'move', dx, dy, copy: !!copy }); }
function scaleBy(sx, sy, copy) {
  let items = tops(); if (!items.length) return; if (copy) { items = items.map(dupItem); setSel(items); }
  const c = selBounds(items).center;
  items.forEach(i => { i.transform(new P.Matrix().scale(sx, sy, c)); if (st.scaleStrokes) scaleStrokeW(i, Math.sqrt(Math.abs(sx * sy))); bakeText(i); });
  st.lastTx = { type: 'scale', sx, sy, alt: true, copy: !!copy }; selChanged(); commit('Scala');
}
function reflectBy(angle, copy) { let items = tops(); if (!items.length) return; if (copy) { items = items.map(dupItem); setSel(items); } const c = selBounds(items).center; applyT(items, new P.Matrix().rotate(angle, c).scale(1, -1, c).rotate(-angle, c), 'Rifletti', { type: 'reflect', angle, copy: !!copy }); }
// posizione/dimensione numerica dal pannello
function refPoint(b, ref) { const fx = { l: 0, c: .5, r: 1 }[ref[1]], fy = { t: 0, c: .5, b: 1 }[ref[0]]; return new P.Point(b.x + fx * b.width, b.y + fy * b.height); }
function setGeom(k, val) {
  const items = tops(); if (!items.length || !isFinite(val)) return;
  const b = selBounds(items), ab = AB(), rp = refPoint(b, st.ref);
  let T;
  if (k === 'x') T = new P.Matrix().translate(fromU(val) + ab.x - rp.x, 0);
  else if (k === 'y') T = new P.Matrix().translate(0, fromU(val) + ab.y - rp.y);
  else if (k === 'w' || k === 'h') {
    const nv = Math.max(0.001, fromU(val));
    let sx = k === 'w' ? (b.width ? nv / b.width : 1) : 1, sy = k === 'h' ? (b.height ? nv / b.height : 1) : 1;
    if (st.linkWH) { if (k === 'w') sy = sx; else sx = sy; }
    T = new P.Matrix().scale(sx, sy, rp);
    items.forEach(i => { i.transform(T); if (st.scaleStrokes) scaleStrokeW(i, Math.sqrt(sx * sy)); bakeText(i); });
    selChanged(); commit('Dimensioni'); return;
  }
  else if (k === 'rot') { const cur = items.length === 1 ? (items[0].data.rotation || 0) : 0; const a = val - cur; if (!a) return; items.forEach(i => { i.transform(new P.Matrix().rotate(a, rp)); bakeText(i); i.data.rotation = rnd(((val % 360) + 360) % 360, 3); delete i.data.shape; }); selChanged(); commit('Ruota'); return; }
  items.forEach(i => i.transform(T)); selChanged(); commit('Posizione');
}

// ---------- tracciati ----------
function selPaths(closedOnly) { const out = []; for (const it of sel) leaves(it).forEach(l => { if (l instanceof P.Path && (!closedOnly || l.closed)) out.push(l); }); return [...new Set(out)]; }
function joinSel() {
  const paths = selPaths().filter(p => !p.closed);
  if (!paths.length) { toast('Seleziona uno o due tracciati aperti'); return; }
  if (paths.length === 1) { paths[0].closed = true; delete paths[0].data.shape; commit('Unisci punti'); return; }
  let a = paths[0];
  for (const b of paths.slice(1)) {
    const pairs = [[a.lastSegment.point, b.firstSegment.point, 0], [a.lastSegment.point, b.lastSegment.point, 1], [a.firstSegment.point, b.lastSegment.point, 2], [a.firstSegment.point, b.firstSegment.point, 3]];
    pairs.sort((x, y) => x[0].getDistance(x[1]) - y[0].getDistance(y[1]));
    const k = pairs[0][2]; if (k === 1) b.reverse(); if (k === 2) { a.reverse(); b.reverse(); } if (k === 3) a.reverse();
    const close = a.lastSegment.point.getDistance(b.firstSegment.point) < 0.01;
    const segs = b.removeSegments();
    if (close) { a.lastSegment.handleOut = segs[0].handleOut; segs.shift(); }
    a.addSegments(segs); b.remove();
  }
  delete a.data.shape; cleanupGroups();
  if (direct) { P.project.deselectAll(); a.selected = true; syncDirect(); } else setSel([topOf(a)]);
  commit('Unisci tracciati');
}
function simplifySel() { const ps = selPaths(); if (!ps.length) { toast('Seleziona dei tracciati'); return; } let a = 0, b = 0; ps.forEach(p => { a += p.segments.length; p.simplify(Math.max(0.5, 2.5 / Math.max(view.zoom, .2))); delete p.data.shape; b += p.segments.length; }); commit('Semplifica'); toast(`Punti: da ${a} a ${b}`); }
function smoothSel() { const ps = selPaths(); if (!ps.length) { toast('Seleziona dei tracciati'); return; } ps.forEach(p => { p.smooth({ type: 'continuous' }); delete p.data.shape; }); commit('Arrotonda'); }
function reverseSel() { const ps = selPaths(); ps.forEach(p => p.reverse()); if (ps.length) commit('Inverti direzione'); }
function makeCompound() {
  const items = tops().sort(zcmp).filter(i => i instanceof P.Path || i instanceof P.CompoundPath);
  if (items.length < 2) { toast('Seleziona almeno due tracciati'); return; }
  const bottom = items[0];
  const cp = new P.CompoundPath({ insert: false }); cp.insertBelow(bottom);
  cp.style = bottom.style; cp.opacity = bottom.opacity; cp.blendMode = bottom.blendMode;
  cp.addChildren(items); cp.fillRule = 'evenodd';
  items.forEach(i => { if (i instanceof P.CompoundPath && i.parent && !i.children.length) i.remove(); });
  ensureUid(cp); setSel([cp]); commit('Tracciato composto');
}
function releaseCompound() {
  const out = []; let any = false;
  for (const cp of tops()) {
    if (!(cp instanceof P.CompoundPath)) { out.push(cp); continue; }
    any = true; const style = cp.style;
    cp.removeChildren().forEach(k => { k.insertBelow(cp); k.style = style; ensureUid(k); out.push(k); });
    cp.remove();
  }
  if (any) { setSel(out); commit('Rilascia tracciato composto'); }
}
function makeClip() {
  const items = tops().sort(zcmp);
  if (items.length < 2) { toast('Seleziona la forma-maschera (in primo piano) e gli oggetti da ritagliare'); return; }
  const mask = items[items.length - 1];
  if (!(mask instanceof P.Path || mask instanceof P.CompoundPath)) { toast('L’oggetto in primo piano deve essere una forma o un tracciato'); return; }
  const g = new P.Group({ insert: false }); g.insertAbove(mask); g.addChildren(items); g.insertChild(0, mask); g.clipped = true;
  ensureUid(g); setSel([g]); commit('Maschera di ritaglio');
}
function releaseClip() {
  let any = false;
  for (const g of tops()) if (g instanceof P.Group && g.clipped) { const m = g.children[0]; g.clipped = false; if (m) { m.clipMask = false; m.strokeColor = '#121212'; m.strokeWidth = 0.5; } any = true; }
  if (any) { selChanged(); commit('Rilascia maschera'); } else toast('Seleziona un gruppo con maschera di ritaglio');
}
function shapeOf(it) {
  if (it instanceof P.Path || it instanceof P.CompoundPath) return it;
  if (it instanceof P.Group && !it.clipped) { const ps = leaves(it).filter(l => l instanceof P.Path && l.closed); if (!ps.length) return null; let u = ps[0].clone({ insert: false }); for (const p of ps.slice(1)) u = u.unite(p, { insert: false }); u.style = ps[0].style; return u; }
  return null;
}
const isEmptyShape = x => !x || x.isEmpty() || Math.abs(x.area || 0) < 1e-6 && !(x.strokeColor && x.length > 0);
function boolOp(op) {
  const items = tops().sort(zcmp);
  if (items.length < 2) { toast('Seleziona almeno due forme sovrapposte'); return; }
  const shapes = items.map(shapeOf);
  if (shapes.some(s => !s)) { toast('Funziona con forme e tracciati: testi e immagini vanno esclusi'); return; }
  const top = items[items.length - 1], bottom = items[0];
  let res, styleSrc = top, label;
  try {
    if (op === 'unite') { label = 'Unisci'; res = shapes[0]; for (const s of shapes.slice(1)) res = res.unite(s, { insert: false }); }
    else if (op === 'intersect') { label = 'Interseca'; res = shapes[0]; for (const s of shapes.slice(1)) res = res.intersect(s, { insert: false }); }
    else if (op === 'exclude') { label = 'Escludi'; res = shapes[0]; for (const s of shapes.slice(1)) res = res.exclude(s, { insert: false }); }
    else if (op === 'minus') { label = 'Sottrai'; let f = shapes[1]; for (const s of shapes.slice(2)) f = f.unite(s, { insert: false }); res = shapes[0].subtract(f, { insert: false }); styleSrc = bottom; }
    else if (op === 'divide') {
      label = 'Dividi';
      let pieces = [{ p: shapes[0], src: items[0] }];
      for (let k = 1; k < shapes.length; k++) {
        const s2 = shapes[k], next = [];
        for (const pc of pieces) { const a = pc.p.intersect(s2, { insert: false }), b = pc.p.subtract(s2, { insert: false }); if (!isEmptyShape(a)) next.push({ p: a, src: items[k] }); if (!isEmptyShape(b)) next.push({ p: b, src: pc.src }); }
        let rest = s2; for (const pc of pieces) rest = rest.subtract(pc.p, { insert: false });
        if (!isEmptyShape(rest)) next.push({ p: rest, src: items[k] });
        pieces = next;
      }
      const g = new P.Group({ insert: false }); g.insertAbove(top);
      for (const pc of pieces) { pc.p.style = pc.src.style; pc.p.opacity = pc.src.opacity; pc.p.data = {}; ensureUid(pc.p); g.addChild(pc.p); }
      items.forEach(i => i.remove()); ensureUid(g); setSel([g]); commit(label); return;
    }
  } catch (err) { console.error(err); toast('Operazione non riuscita su queste forme'); return; }
  if (isEmptyShape(res)) { toast('Il risultato è vuoto: le forme non si sovrappongono'); return; }
  res.style = styleSrc.style; res.opacity = styleSrc.opacity; res.blendMode = styleSrc.blendMode;
  res.data = {}; ensureUid(res); res.name = null;
  res.insertAbove(top); items.forEach(i => i.remove());
  setSel([res]); commit(label);
}

// ---------- allineamento ----------
function alignSel(kind) {
  const items = tops(); if (!items.length) return;
  const toBoard = st.alignTo === 'ab' || items.length === 1;
  const ref = toBoard ? abRect(AB()) : selBounds(items);
  for (const it of items) {
    const b = it.bounds, d = new P.Point(0, 0);
    if (kind === 'l') d.x = ref.left - b.left; if (kind === 'ch') d.x = ref.center.x - b.center.x; if (kind === 'r') d.x = ref.right - b.right;
    if (kind === 't') d.y = ref.top - b.top; if (kind === 'cv') d.y = ref.center.y - b.center.y; if (kind === 'b') d.y = ref.bottom - b.bottom;
    it.translate(d);
  }
  selChanged(); commit('Allinea');
}
function distribute(kind) {
  const items = tops(); const h = kind === 'h' || kind === 'sh';
  if (items.length < 3) { toast('Per distribuire servono almeno tre oggetti'); return; }
  items.sort((a, b) => h ? a.bounds.center.x - b.bounds.center.x : a.bounds.center.y - b.bounds.center.y);
  if (kind === 'h' || kind === 'v') {
    const f = items[0].bounds.center, l = items[items.length - 1].bounds.center;
    items.forEach((it, i) => { const t = i / (items.length - 1), c = it.bounds.center; it.translate(h ? [f.x + (l.x - f.x) * t - c.x, 0] : [0, f.y + (l.y - f.y) * t - c.y]); });
  } else {
    const first = items[0].bounds, last = items[items.length - 1].bounds;
    const span = h ? last.right - first.left : last.bottom - first.top;
    const total = items.reduce((n, it) => n + (h ? it.bounds.width : it.bounds.height), 0);
    const gap = (span - total) / (items.length - 1); let pos = h ? first.left : first.top;
    items.forEach(it => { const b = it.bounds; it.translate(h ? [pos - b.left, 0] : [0, pos - b.top]); pos += (h ? b.width : b.height) + gap; });
  }
  selChanged(); commit('Distribuisci');
}
function fitToBoard(mode) {
  const items = tops(); if (!items.length) { toast('Seleziona l’immagine o lo sfondo da adattare'); return; }
  const r = abRect(AB()), b = selBounds(items);
  let sx = r.width / b.width, sy = r.height / b.height;
  if (mode === 'cover') sx = sy = Math.max(sx, sy); else if (mode === 'contain') sx = sy = Math.min(sx, sy);
  const T = new P.Matrix().translate(r.center).scale(sx, sy).translate(b.center.negate());
  items.forEach(i => { i.transform(T); bakeText(i); });
  selChanged(); commit('Adatta alla tavola');
}
function rasterizeSel() {
  const items = tops(); if (!items.length) return;
  const out = items.map(it => { const r = it.rasterize({ resolution: 300, insert: false }); r.insertAbove(it); r.data = {}; ensureUid(r); it.remove(); return r; });
  setSel(out); commit('Rasterizza');
}

// ---------- forme dinamiche ----------
function regenShape(it, params) {
  const kind = it.data.shape; if (!kind || it.data.rotation) return it;
  const b = it.bounds.clone(); Object.assign(it.data, params);
  const keep = kind !== 'rect' ? lcUniform(it) : null;
  let np;
  if (kind === 'rect') np = makeRect(b, it.data.radius || 0);
  else if (kind === 'polygon') np = new P.Path.RegularPolygon(b.center, clamp(it.data.sides | 0, 3, 64), 100);
  else if (kind === 'star') np = new P.Path.Star(b.center, clamp(it.data.points | 0, 3, 64), 100, 100 * clamp(it.data.ratio, 1, 99) / 100);
  else return it;
  if (kind !== 'rect') { const nb = np.bounds; np.scale(b.width / nb.width, b.height / nb.height, nb.center); np.position = b.center; }
  np.style = it.style; np.opacity = it.opacity; np.blendMode = it.blendMode; np.locked = it.locked; if (it.name) np.name = it.name;
  const own = np.data.lc; np.data = JSON.parse(JSON.stringify(it.data)); if (own) np.data.lc = own; else delete np.data.lc;
  if (keep) lcSetAll(np, keep.r, keep.k);
  np.insertAbove(it); it.remove();
  return np;
}
function setShapeParam(k, v) {
  const out = sel.map(it => it.data && it.data.shape ? regenShape(it, { [k]: v }) : it);
  if (k === 'radius') st.shape.radius = v; if (k === 'sides') st.shape.sides = v; if (k === 'points') st.shape.points = v; if (k === 'ratio') st.shape.ratio = v;
  setSel(out); commit('Forma');
}

// ---------- testo ----------
function textItems() { const out = []; for (const it of sel) (function w(i) { if (i instanceof P.PointText) out.push(i); else if (i.children) i.children.forEach(w); })(it); if (TextEd.item && !out.includes(TextEd.item)) out.push(TextEd.item); return out; }
function setJust(t, v) {
  if (t.data.area) { const w = t.data.area.w, off = j => j === 'center' ? w / 2 : j === 'right' ? w : 0; const dx = off(v) - off(t.justification); const m = t.matrix.clone(); m.translate(dx, 0); t.justification = v; t.matrix = m; }
  else t.justification = v;
}
function setTextProp(k, v) {
  if (k === 'family') { st.text.family = v; loadFont(v); }
  if (k === 'size') st.text.size = v; if (k === 'weight') st.text.weight = v; if (k === 'italic') st.text.italic = v; if (k === 'leading') st.text.leading = v; if (k === 'just') st.text.just = v;
  const ts = textItems(); if (!ts.length) { updateCtl(); refreshUI(false); return; }
  for (const t of ts) {
    if (k === 'family') t.fontFamily = famCss(v);
    if (k === 'size') { const ld = t.style.leading; const r = ld != null ? ld / t.fontSize : null; t.fontSize = v; if (r != null) t.leading = r * v; }
    if (k === 'weight' || k === 'italic') { const c = parseWeight(t.fontWeight); t.fontWeight = weightCss(k === 'weight' ? v : c.weight, k === 'italic' ? v : c.italic); }
    if (k === 'leading') t.leading = v;
    if (k === 'just') setJust(t, v);
    rewrap(t);
  }
  if (TextEd.item) TextEd.place();
  else commit('Testo');
  updateCtl();
}

// ---------- livelli ----------
function addLayer() { const l = newLayer(null, { above: true }); commit('Nuovo livello'); return l; }
function deleteLayer(l) {
  if (P.project.layers.length < 2) { toast('Il documento deve avere almeno un livello'); return; }
  const n = l.children.length; const idx = l.index; l.remove();
  const nl = P.project.layers[Math.min(idx, P.project.layers.length - 1)]; nl.activate();
  setSel(sel.filter(i => i.parent && i.layer !== l)); commit('Elimina livello');
  if (n) toast(`Livello eliminato con ${n} oggetti · ${MODK}+Z per annullare`);
}
function duplicateLayer(l) {
  const c = l.clone(); c.insertAbove(l); c.name = (l.name || 'Livello') + ' copia';
  c.data = { uid: uid(), color: LAYER_COLORS[(layerCount++) % LAYER_COLORS.length] }; c.selectedColor = c.data.color;
  c.children.forEach(freshData); c.activate(); commit('Duplica livello');
}
function moveSelToLayer(l) { const items = tops(); if (!items.length || !l) return; items.forEach(i => l.addChild(i)); l.activate(); selChanged(); commit('Sposta nel livello'); }

// ---------- tavole ----------
const AB_PRESETS = [
  ['A4', 595.28, 841.89], ['A3', 841.89, 1190.55], ['A5', 419.53, 595.28], ['Lettera', 612, 792],
  ['Quadrato social 1080', 1080, 1080], ['Storia 1080×1920', 1080, 1920], ['Post verticale 1080×1350', 1080, 1350],
  ['HD 1920×1080', 1920, 1080], ['Presentazione 1280×720', 1280, 720], ['Biglietto da visita 85×55 mm', 240.94, 155.91],
  ['Cartolina A6', 297.64, 419.53], ['Banner web 1200×628', 1200, 628]
];
function addArtboard(w, h, name) {
  const last = doc.artboards.reduce((m, a) => Math.max(m, a.x + a.w), -Infinity);
  const ab = AB(); w = w || ab.w; h = h || ab.h;
  doc.artboards.push({ id: uid(), name: name || ('Tavola ' + (doc.artboards.length + 1)), x: rnd(last + 60, 3), y: ab.y, w, h });
  doc.active = doc.artboards.length - 1; commit('Nuova tavola'); fitBoard();
}
function deleteArtboard(i) {
  if (doc.artboards.length < 2) { toast('Serve almeno una tavola da disegno'); return; }
  doc.artboards.splice(i, 1); doc.active = clamp(doc.active, 0, doc.artboards.length - 1); commit('Elimina tavola');
}
function duplicateArtboard(i) {
  const a = doc.artboards[i]; const last = doc.artboards.reduce((m, x) => Math.max(m, x.x + x.w), -Infinity);
  const n = { id: uid(), name: a.name + ' copia', x: rnd(last + 60, 3), y: a.y, w: a.w, h: a.h };
  const d = new P.Point(n.x - a.x, n.y - a.y);
  allTops().filter(it => abRect(a).contains(it.bounds)).forEach(it => { const c = dupItem(it); c.translate(d); });
  doc.artboards.push(n); doc.active = doc.artboards.length - 1; commit('Duplica tavola'); fitBoard();
}
function setArtboard(props, label) { const a = AB(); Object.assign(a, props); a.w = Math.max(1, a.w); a.h = Math.max(1, a.h); commit(label || 'Tavola'); }
function fitArtboardToArt() {
  const items = tops().length ? tops() : allTops().filter(i => i.visible);
  const b = items.length ? selBounds(items) : null; if (!b) { toast('Non c’è nessuna grafica'); return; }
  setArtboard({ x: rnd(b.x, 3), y: rnd(b.y, 3), w: rnd(b.width, 3), h: rnd(b.height, 3) }, 'Adatta tavola alla grafica');
}
function gotoArtboard(i) { doc.active = clamp(i, 0, doc.artboards.length - 1); fitBoard(); refreshUI(true); }

// ===== trattoV — strumenti =====
const curSvg = (svg, x, y, fb) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">${svg}</svg>`)}") ${x} ${y}, ${fb || 'default'}`;
const PEN_SVG = '<path d="M3 3l7.5 2.8 6 6-4.7 4.7-6-6z" fill="#fff" stroke="#121212" stroke-width="1.3" stroke-linejoin="round"/><path d="M3 3l5.6 5.6" stroke="#121212" stroke-width="1.1"/><circle cx="9.2" cy="9.2" r="1.2" fill="#121212"/><path d="M13.2 18.6l5.4-5.4" stroke="#121212" stroke-width="2.4" stroke-linecap="round"/>';
const CUR = {
  pen: curSvg(PEN_SVG, 3, 3, 'crosshair'),
  penClose: curSvg(PEN_SVG + '<circle cx="19.5" cy="19.5" r="2.6" fill="#fff" stroke="#121212" stroke-width="1.4"/>', 3, 3, 'crosshair'),
  penCont: curSvg(PEN_SVG + '<path d="M17 20h5" stroke="#121212" stroke-width="1.6"/><path d="M19.5 17.5v5" stroke="#121212" stroke-width="1.6" opacity="0"/>', 3, 3, 'crosshair'),
  penAdd: curSvg(PEN_SVG + '<path d="M16.5 20.5h6M19.5 17.5v6" stroke="#fff" stroke-width="3.4"/><path d="M16.5 20.5h6M19.5 17.5v6" stroke="#121212" stroke-width="1.6"/>', 3, 3, 'crosshair'),
  penDel: curSvg(PEN_SVG + '<path d="M16.5 20.5h6" stroke="#fff" stroke-width="3.4"/><path d="M16.5 20.5h6" stroke="#121212" stroke-width="1.6"/>', 3, 3, 'crosshair'),
  conv: curSvg('<path d="M4 20L12 5l8 15" fill="none" stroke="#fff" stroke-width="3.4"/><path d="M4 20L12 5l8 15" fill="none" stroke="#121212" stroke-width="1.5"/><rect x="10" y="3" width="4" height="4" fill="#fff" stroke="#121212"/>', 12, 5, 'crosshair'),
  direct: curSvg('<path d="M4 2.5v15.2l4-3.6 2.8 6.3 2.6-1.1-2.8-6.2 5.4-.3z" fill="#fff" stroke="#121212" stroke-width="1.3" stroke-linejoin="round"/>', 4, 3),
  drop: curSvg('<path d="M3.5 20.5l1.6-4.6 8.6-8.6 3 3-8.6 8.6z" fill="#fff" stroke="#121212" stroke-width="1.3" stroke-linejoin="round"/><path d="M13 6l3.2-3.2a2.1 2.1 0 013 3L16 9z" fill="#121212"/><path d="M11.5 5.5l7 7" stroke="#121212" stroke-width="1.6"/>', 3, 21, 'crosshair'),
  zin: curSvg('<circle cx="9.5" cy="9.5" r="6.5" fill="#fff" fill-opacity=".85" stroke="#121212" stroke-width="1.6"/><path d="M14.3 14.3l6 6" stroke="#121212" stroke-width="2.6" stroke-linecap="round"/><path d="M6.5 9.5h6M9.5 6.5v6" stroke="#121212" stroke-width="1.6"/>', 9, 9, 'zoom-in'),
  zout: curSvg('<circle cx="9.5" cy="9.5" r="6.5" fill="#fff" fill-opacity=".85" stroke="#121212" stroke-width="1.6"/><path d="M14.3 14.3l6 6" stroke="#121212" stroke-width="2.6" stroke-linecap="round"/><path d="M6.5 9.5h6" stroke="#121212" stroke-width="1.6"/>', 9, 9, 'zoom-out'),
  rot: curSvg('<path d="M6 15a7 7 0 1 1 8.5 4.2" fill="none" stroke="#fff" stroke-width="3.6"/><path d="M6 15a7 7 0 1 1 8.5 4.2" fill="none" stroke="#121212" stroke-width="1.5"/><path d="M3 12.5l3 3.2 3.2-3" fill="none" stroke="#121212" stroke-width="1.5"/>', 12, 12, 'crosshair'),
};

const Tools = {};
function tool() { return Tools[st.tool] || Tools.select; }
let spacePan = null;
function setCursor(c) { vp.style.cursor = st.space || spacePan ? (spacePan ? 'grabbing' : 'grab') : (c || tool().cursor || 'default'); }
function setTool(name) {
  if (!Tools[name]) return;
  if (TextEd.item && name !== 'text') TextEd.end(true);
  const prev = Tools[st.tool];
  if (prev && prev !== Tools[name] && prev.deactivate) prev.deactivate();
  st.tool = name;
  const t = Tools[name];
  if (t.mode === 'object' && direct) toObjectSel();
  else if (t.mode === 'direct' && !direct) toDirectSel();
  if (t.activate) t.activate();
  st.hoverItem = null; st.smartLines = [];
  if (typeof updateToolUI === 'function') { updateToolUI(); updateCtl(); }
  setCursor(); requestRender();
}

function hitAt(pt, opts = {}) {
  const tol = (opts.tol || 4) / view.zoom;
  return P.project.hitTest(pt, { fill: true, stroke: true, segments: !!opts.segments, tolerance: tol, match: r => canEdit(r.item) && (!opts.match || opts.match(r)) });
}
function hitBox(v) {
  const b = selBounds(); if (!b) return null;
  const hs = handlesOf(b);
  for (const h of hs) if (Math.abs(v.x - h.x) <= 6 && Math.abs(v.y - h.y) <= 6) return h;
  const a = S(b.topLeft), c = S(b.bottomRight);
  const inside = v.x >= a.x - 2 && v.x <= c.x + 2 && v.y >= a.y - 2 && v.y <= c.y + 2;
  if (!inside) for (const h of hs.slice(0, 4)) { const d = Math.hypot(v.x - h.x, v.y - h.y); if (d > 6 && d < 22) return Object.assign({}, h, { rot: true }); }
  return null;
}
function hitGuide(v) {
  if (!st.guides) return null;
  for (let i = doc.guides.length - 1; i >= 0; i--) { const g = doc.guides[i]; if (g.axis === 'x') { if (Math.abs(S(new P.Point(g.pos, 0)).x - v.x) <= 3) return g; } else if (Math.abs(S(new P.Point(0, g.pos)).y - v.y) <= 3) return g; }
  return null;
}
function touchesRect(it, r, rp) {
  const b = it.strokeBounds; if (!b || !b.intersects(r)) return false;
  if (r.contains(b)) return true;
  if (it instanceof P.Path || it instanceof P.CompoundPath) {
    try { if (it.getIntersections(rp).length) return true; } catch (e) { }
    const segs = it instanceof P.Path ? it.segments : it.children.flatMap(c => c.segments || []);
    if (segs.some(s => r.contains(s.point))) return true;
    if (it.hasFill() && it.contains(r.center)) return true;
    return false;
  }
  if (it.children && !(it instanceof P.PointText)) return it.children.some(c => c.visible && !c.clipMask && touchesRect(c, r, rp));
  return true;
}
function itemsInRect(r) {
  const rp = new P.Path.Rectangle({ rectangle: r, insert: false });
  return allTops().filter(it => canEdit(it) && touchesRect(it, r, rp));
}
function xorSel(a, b) { const s = new Set(a); for (const i of b) s.has(i) ? s.delete(i) : s.add(i); return [...s]; }
function dupItem(it) { const c = it.clone(); freshData(c); return c; }
function isSmooth(s) { return !s.handleIn.isZero() && !s.handleOut.isZero() && Math.abs(s.handleIn.normalize().dot(s.handleOut.normalize()) + 1) < 0.03; }
function hitSegHandle(v) {
  for (const it of sel) {
    if (!(it instanceof P.Path) || !it.parent) continue;
    const m = view.matrix.clone().append(globalM(it));
    for (const s of it.segments) {
      if (!(s.point.selected || s.handleIn.selected || s.handleOut.selected)) continue;
      for (const w of ['handleIn', 'handleOut']) { const hv = s[w]; if (hv.isZero()) continue; const p = m.transform(s.point.add(hv)); if (Math.abs(p.x - v.x) <= 5 && Math.abs(p.y - v.y) <= 5) return { seg: s, which: w }; }
    }
  }
  return null;
}
function forLeaves(it, fn) { if (it instanceof P.Group && !(it instanceof P.Layer)) it.children.forEach(c => { if (!c.clipMask) forLeaves(c, fn); }); else fn(it); }
function firstLeaf(it) { let f = null; if (it) forLeaves(it, l => { if (!f) f = l; }); return f; }

// ---------- Selezione ----------
Tools.select = {
  label: 'Selezione', sc: 'V', mode: 'object', showBox: true, cursor: 'default',
  hint: 'Clic seleziona · Maiusc+clic aggiunge · trascina per spostare (Alt duplica) · maniglie: scala · vicino agli angoli: ruota',
  busy() { return !!this.op; },
  down(e) {
    this.op = null;
    { const cw = lcHit(e.view); if (cw) { this.op = lcBegin(cw, e); return; } }
    if (st.guides && !st.lockGuides) { const g = hitGuide(e.view); if (g) { this.op = { kind: 'guide', g }; guideDrag = g; return; } }
    if (sel.length) { const h = hitBox(e.view); if (h) { this.box(h, e); return; } }
    const res = hitAt(e.point);
    if (res) {
      const top = topOf(res.item);
      if (e.shift) { if (sel.includes(top)) { this.op = { kind: 'toggle', item: top, start: e.point }; return; } setSel([...sel, top]); }
      else if (!sel.includes(top)) setSel([top]);
      this.op = { kind: 'move', start: e.point };
      return;
    }
    this.op = { kind: 'marquee', a: e.point, b: e.point, base: e.shift ? sel.slice() : [] };
    if (!e.shift) setSel([]);
  },
  box(h, e) {
    const items = sel.slice(), b0 = selBounds(items);
    if (h.rot) { this.op = { kind: 'rotate', recs: txBegin(items), c: b0.center, a0: e.point.subtract(b0.center).angle, angle: 0 }; return; }
    if (items.length === 1 && items[0].data.area && (h.n === 'ml' || h.n === 'mr')) { const it = items[0]; this.op = { kind: 'areaw', it, h, w0: it.data.area.w, x0: e.point, m0: it.matrix.clone() }; return; }
    this.op = { kind: 'scale', h, b0, recs: txBegin(items, true), sx: 1, sy: 1, sc: buildSnap(items) };
  },
  drag(e) {
    const op = this.op; if (!op) return;
    if (op.kind === 'corner') { lcDrag(op, e); return; }
    if (op.kind === 'toggle') { this.op = { kind: 'move', start: op.start }; return this.drag(e); }
    if (op.kind === 'move') {
      if (!op.recs) {
        let items = sel.slice(); if (!items.length) { this.op = null; return; }
        if (e.alt) { items = items.map(dupItem); setSel(items); op.copy = true; }
        op.recs = txBegin(items); op.b0 = selBounds(items); op.sc = buildSnap(items);
      }
      let d = e.point.subtract(op.start), lock = null;
      if (e.shift) { d = constrain45(d); lock = Math.abs(d.y) < 1e-6 ? 'y' : Math.abs(d.x) < 1e-6 ? 'x' : 'xy'; }
      if (lock !== 'xy') { const r = op.b0.clone(); r.x += d.x; r.y += d.y; const sn = snapRect(r, op.sc, lock); d = d.add([sn.dx, sn.dy]); } else st.smartLines = [];
      op.d = d; txSet(op.recs, new P.Matrix().translate(d));
      hud(`Δx ${fmt(d.x)}   Δy ${fmt(d.y)}`, e.view); return;
    }
    if (op.kind === 'scale') {
      const { h, b0 } = op;
      const anchor = e.alt ? b0.center : new P.Point(b0.x + (1 - h.fx) * b0.width, b0.y + (1 - h.fy) * b0.height);
      const hp = new P.Point(b0.x + h.fx * b0.width, b0.y + h.fy * b0.height);
      const p = snapPt(e.point, op.sc);
      let sx = h.fx === .5 || !b0.width ? 1 : (p.x - anchor.x) / (hp.x - anchor.x);
      let sy = h.fy === .5 || !b0.height ? 1 : (p.y - anchor.y) / (hp.y - anchor.y);
      if (e.shift) { if (h.fx === .5) sx = Math.abs(sy); else if (h.fy === .5) sy = Math.abs(sx); else { const s = Math.max(Math.abs(sx), Math.abs(sy)); sx = Math.sign(sx || 1) * s; sy = Math.sign(sy || 1) * s; } }
      if (Math.abs(sx) < 1e-3) sx = 1e-3 * (Math.sign(sx) || 1);
      if (Math.abs(sy) < 1e-3) sy = 1e-3 * (Math.sign(sy) || 1);
      op.sx = sx; op.sy = sy; op.alt = e.alt;
      txSet(op.recs, new P.Matrix().translate(anchor).scale(sx, sy).translate(anchor.negate()));
      hud(`L ${fmt(Math.abs(b0.width * sx))}   A ${fmt(Math.abs(b0.height * sy))}`, e.view); return;
    }
    if (op.kind === 'rotate') {
      let a = e.point.subtract(op.c).angle - op.a0; if (e.shift) a = Math.round(a / 15) * 15;
      op.angle = a; txSet(op.recs, new P.Matrix().rotate(a, op.c));
      hud(`${rnd(((a % 360) + 360) % 360, 1)}°`, e.view); return;
    }
    if (op.kind === 'areaw') {
      const loc = op.m0.inverseTransform(e.point).subtract(op.m0.inverseTransform(op.x0));
      const w = Math.max(10, op.h.n === 'mr' ? op.w0 + loc.x : op.w0 - loc.x);
      setAreaWidth(op.it, w, op.h.n === 'ml', op); hud(`L ${fmt(w)}`, e.view); return;
    }
    if (op.kind === 'marquee') { op.b = e.point; return; }
    if (op.kind === 'guide') { const g = op.g; let v = g.axis === 'x' ? e.point.x : e.point.y; if (st.snapGrid) v = Math.round(v / doc.grid) * doc.grid; g.pos = v; op.moved = true; op.out = overRuler(g.axis, e.view); }
  },
  up(e) {
    const op = this.op; this.op = null; hud(null); st.smartLines = [];
    if (!op) return;
    if (op.kind === 'corner') { lcEnd(op); requestRender(); return; }
    switch (op.kind) {
      case 'toggle': setSel(sel.filter(i => i !== op.item)); break;
      case 'move': if (op.recs) { txEnd(op.recs); if (op.d) st.lastTx = { type: 'move', dx: op.d.x, dy: op.d.y, copy: !!op.copy }; selChanged(); commit(op.copy ? 'Duplica' : 'Sposta'); } break;
      case 'scale': txEnd(op.recs, Math.sqrt(Math.abs(op.sx * op.sy))); st.lastTx = { type: 'scale', sx: op.sx, sy: op.sy, fx: op.h.fx, fy: op.h.fy, alt: op.alt }; selChanged(); commit('Ridimensiona'); break;
      case 'rotate': txEnd(op.recs); for (const r of op.recs) { r.it.data.rotation = rnd((((r.it.data.rotation || 0) + op.angle) % 360 + 360) % 360, 3); delete r.it.data.shape; } st.lastTx = { type: 'rotate', angle: op.angle }; selChanged(); commit('Ruota'); break;
      case 'areaw': commit('Casella di testo'); break;
      case 'marquee': { const r = new P.Rectangle(op.a, op.b); if (r.width * view.zoom > 2 || r.height * view.zoom > 2) { const items = itemsInRect(r); setSel(e.shift ? xorSel(op.base, items) : items); } break; }
      case 'guide': guideDrag = null; if (op.out) doc.guides = doc.guides.filter(g => g !== op.g); if (op.moved) commit(op.out ? 'Elimina guida' : 'Sposta guida'); break;
    }
    requestRender();
  },
  cancel() { const op = this.op; this.op = null; hud(null); st.smartLines = []; if (!op) return; if (op.kind === 'corner') { lcCancel(op); return; } if (op.recs) { txCancel(op.recs); if (op.copy) { sel.forEach(i => i.remove()); setSel([]); } } if (op.kind === 'areaw') { op.it.matrix = op.m0; op.it.data.area.w = op.w0; rewrap(op.it); } requestRender(); },
  move(e) {
    let c = null;
    const cw = lcHit(e.view); st.lcHover = cw ? { p: cw.p, i: cw.i } : null;
    if (cw) { st.hoverItem = null; setCursor(CUR.corner); return; }
    const g = st.guides && !st.lockGuides ? hitGuide(e.view) : null;
    if (g) c = g.axis === 'x' ? 'ew-resize' : 'ns-resize';
    else if (sel.length) { const h = hitBox(e.view); if (h) c = h.rot ? CUR.rot : ({ tl: 'nwse-resize', br: 'nwse-resize', tr: 'nesw-resize', bl: 'nesw-resize', tc: 'ns-resize', bc: 'ns-resize', ml: 'ew-resize', mr: 'ew-resize' })[h.n]; }
    const res = c ? null : hitAt(e.point);
    const hi = res ? topOf(res.item) : null;
    if (hi !== st.hoverItem) st.hoverItem = hi;
    setCursor(c || 'default');
  },
  dblclick(e) {
    { const cw = lcHit(e.view); if (cw) { lcDialog(cw); return; } }
    const res = hitAt(e.point); if (!res) return;
    const it = res.item;
    if (it instanceof P.PointText) { setSel([topOf(it)]); TextEd.begin(it); return; }
    setTool('direct');
    P.project.deselectAll();
    if (it instanceof P.Path) it.fullySelected = true; else if (it instanceof P.CompoundPath) it.children.forEach(c => c.fullySelected = true); else it.selected = true;
    syncDirect();
  },
  overlay() { return this.op && this.op.kind === 'marquee' ? rectSvg(new P.Rectangle(this.op.a, this.op.b), 'mq') : ''; }
};

// ---------- Selezione diretta ----------
Tools.direct = {
  label: 'Selezione diretta', sc: 'A', mode: 'direct', cursor: CUR.direct,
  hint: 'Clic su un punto di ancoraggio o su un oggetto dentro un gruppo · trascina punti e maniglie (Alt: maniglia indipendente) · Canc elimina i punti',
  busy() { return !!this.op; },
  down(e) {
    this.op = null;
    const hh = hitSegHandle(e.view);
    if (hh) { this.op = { kind: 'handle', seg: hh.seg, which: hh.which, other: hh.which === 'handleIn' ? 'handleOut' : 'handleIn', smooth: isSmooth(hh.seg), len: hh.seg[hh.which === 'handleIn' ? 'handleOut' : 'handleIn'].length }; return; }
    { const cw = lcHit(e.view); if (cw) { this.op = lcBegin(cw, e); return; } }
    const res = P.project.hitTest(e.point, { segments: true, stroke: true, fill: true, tolerance: 5 / view.zoom, match: r => canEdit(r.item) });
    if (res) {
      const it = res.item;
      if (res.type === 'segment') {
        const sg = res.segment;
        if (e.shift) { sg.selected = !sg.point.selected; if (sg.point.selected) sg.path.selected = true; syncDirect(); this.op = { kind: 'points', start: e.point }; return; }
        if (!sg.point.selected) { P.project.deselectAll(); sg.path.selected = true; sg.selected = true; }
        syncDirect(); this.op = { kind: 'points', start: e.point }; return;
      }
      if (it instanceof P.Path && res.type === 'stroke' && res.location) {
        const c = res.location.curve;
        if (!e.shift) P.project.deselectAll();
        it.selected = true; c.segment1.selected = true; c.segment2.selected = true;
        syncDirect(); this.op = { kind: 'points', start: e.point }; return;
      }
      if (!e.shift || !it.selected) {
        if (!e.shift) P.project.deselectAll();
        if (it instanceof P.Path) it.fullySelected = true; else if (it instanceof P.CompoundPath) it.children.forEach(c => c.fullySelected = true); else it.selected = true;
      }
      syncDirect(); this.op = { kind: 'points', start: e.point }; return;
    }
    if (!e.shift) { P.project.deselectAll(); syncDirect(); }
    this.op = { kind: 'marquee', a: e.point, b: e.point };
  },
  drag(e) {
    const op = this.op; if (!op) return;
    if (op.kind === 'corner') { lcDrag(op, e); return; }
    if (op.kind === 'points') {
      if (!op.pts) {
        op.pts = []; op.items = [];
        for (const it of sel) {
          if (it instanceof P.Path) { const m = globalM(it); const inv = m.isIdentity() ? null : m.inverted(); let any = false; for (const s of it.segments) if (s.point.selected) { op.pts.push({ s, p: s.point.clone(), inv }); any = true; } if (any) delete it.data.shape; }
          else if (it.selected) op.items.push({ it, p: it.position.clone() });
        }
        const ex = new Set(op.pts.map(q => q.s.path));
        op.sc = buildSnap([...ex].map(topOf));
      }
      let d = e.point.subtract(op.start); if (e.shift) d = constrain45(d);
      if (op.pts.length === 1 && !op.items.length && !e.shift) { const q = op.pts[0]; const g0 = q.inv ? globalM(q.s.path).transform(q.p) : q.p; const t = snapPt(g0.add(d), op.sc); d = t.subtract(g0); }
      for (const q of op.pts) { if (q.inv) { const m = globalM(q.s.path); q.s.point = q.inv.transform(m.transform(q.p).add(d)); } else q.s.point = q.p.add(d); }
      for (const q of op.items) q.it.position = q.p.add(d);
      op.moved = true; hud(`Δx ${fmt(d.x)}   Δy ${fmt(d.y)}`, e.view); return;
    }
    if (op.kind === 'handle') {
      const m = globalM(op.seg.path); const pt = m.isIdentity() ? e.point : m.inverted().transform(e.point);
      const v = pt.subtract(op.seg.point);
      op.seg[op.which] = v;
      if (e.alt) op.smooth = false;
      if (op.smooth && op.len > 0 && !v.isZero()) op.seg[op.other] = v.normalize(op.len).negate();
      delete op.seg.path.data.shape; op.moved = true; return;
    }
    if (op.kind === 'marquee') { op.b = e.point; }
  },
  up(e) {
    const op = this.op; this.op = null; hud(null); st.smartLines = [];
    if (!op) return;
    if (op.kind === 'corner') { lcEnd(op); requestRender(); return; }
    if ((op.kind === 'points' || op.kind === 'handle') && op.moved) { selChanged(); commit('Modifica tracciato'); }
    if (op.kind === 'marquee') {
      const r = new P.Rectangle(op.a, op.b);
      if (r.width * view.zoom > 2 || r.height * view.zoom > 2) {
        eachTop(top => { if (!canEdit(top)) return; leaves(top).forEach(l => { if (!canEdit(l)) return; if (l instanceof P.Path) { const m = globalM(l); let any = false; for (const s of l.segments) { if (r.contains(m.transform(s.point))) { s.selected = true; any = true; } } if (any) l.selected = true; } else if (r.intersects(l.bounds) && r.contains(l.bounds.center)) l.selected = true; }); });
        syncDirect();
      }
    }
    requestRender();
  },
  cancel() { const op = this.op; this.op = null; if (op && op.kind === 'corner') { lcCancel(op); return; } if (op && op.pts) { op.pts.forEach(q => q.s.point = q.p); op.items.forEach(q => q.it.position = q.p); } hud(null); requestRender(); },
  move(e) { const cw = lcHit(e.view); st.lcHover = cw ? { p: cw.p, i: cw.i } : null; if (cw) { st.hoverItem = null; setCursor(CUR.corner); return; } const res = hitAt(e.point, { segments: true }); const hi = res ? res.item : null; if (hi !== st.hoverItem) st.hoverItem = hi; setCursor(); },
  dblclick(e) { const cw = lcHit(e.view); if (cw) lcDialog(cw); },
  overlay() { return this.op && this.op.kind === 'marquee' ? rectSvg(new P.Rectangle(this.op.a, this.op.b), 'mq') : ''; }
};

// ---------- Penna ----------
Tools.pen = {
  label: 'Penna', sc: 'P', mode: 'object', cursor: CUR.pen, path: null,
  hint: 'Clic: punto d’angolo · trascina: curva · Alt mentre trascini: maniglia libera · clic sul primo punto: chiudi · Invio o Esc: termina',
  busy() { return !!this.path; },
  deactivate() { this.finish(); },
  down(e) {
    const tol = 7;
    if (this.path) {
      const p = this.path, first = p.firstSegment, last = p.lastSegment;
      if (p.segments.length > 1 && S(first.point).getDistance(e.view) <= tol) { p.closed = true; this.dg = { seg: first, mode: 'close' }; return; }
      if (S(last.point).getDistance(e.view) <= tol) { last.handleOut = new P.Point(0, 0); this.dg = { seg: last, mode: 'out' }; return; }
      let pt = snapPt(e.point, this.snap); if (e.shift) pt = last.point.add(constrain45(pt.subtract(last.point)));
      last.selected = false;
      const s = p.add(pt); s.selected = true; this.dg = { seg: s, mode: 'new' }; return;
    }
    if (!layerWritable()) return;
    const res = P.project.hitTest(e.point, { segments: true, tolerance: tol / view.zoom, match: r => r.item instanceof P.Path && !r.item.closed && canEdit(r.item) && (r.segment === r.item.firstSegment || r.segment === r.item.lastSegment) });
    if (res) {
      const p = res.item; if (res.segment === p.firstSegment && p.segments.length > 1) p.reverse();
      setSel([]); this.path = p; delete p.data.shape; p.selected = true; p.lastSegment.selected = true;
      this.snap = buildSnap([topOf(p)]); this.dg = { seg: p.lastSegment, mode: 'out' }; return;
    }
    this.snap = buildSnap([]);
    const pt = snapPt(e.point, this.snap);
    setSel([]);
    const p = new P.Path({ segments: [pt] }); applyNewStyle(p);
    p.selected = true; p.firstSegment.selected = true;
    this.path = p; this.dg = { seg: p.firstSegment, mode: 'new' };
  },
  drag(e) {
    const d = this.dg; if (!d) return;
    let v = e.point.subtract(d.seg.point); if (e.shift) v = constrain45(v);
    if (d.mode === 'new') { d.seg.handleOut = v; if (!e.alt) d.seg.handleIn = v.negate(); }
    else if (d.mode === 'out') d.seg.handleOut = v;
    else if (d.mode === 'close') { d.seg.handleIn = v.negate(); if (!e.alt) d.seg.handleOut = v; }
    this.hover = null;
  },
  up() { const d = this.dg; this.dg = null; if (d && d.mode === 'close') this.finish(); },
  move(e) {
    this.hover = e.point; let c = CUR.pen;
    if (this.path) { const f = this.path.firstSegment; if (this.path.segments.length > 1 && S(f.point).getDistance(e.view) <= 7) c = CUR.penClose; }
    setCursor(c);
  },
  finish() {
    const p = this.path; if (!p) return; this.path = null; this.dg = null; this.hover = null;
    p.fullySelected = false;
    if (!p.parent) return;
    if (p.segments.length < 2) { p.remove(); setSel([]); requestRender(); return; }
    ensureUid(p); setSel([topOf(p)]); commit('Penna');
  },
  key(e) {
    if (!this.path) return false;
    if (e.key === 'Enter' || e.key === 'Escape') { this.finish(); return true; }
    if (e.key === 'Backspace' || e.key === 'Delete' || ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z')) {
      const p = this.path; if (p.segments.length > 1) { p.lastSegment.remove(); p.lastSegment.selected = true; } else { p.remove(); this.path = null; }
      requestRender(); return true;
    }
    return false;
  },
  overlay() {
    const p = this.path; if (!p || !this.hover || this.dg) return '';
    const last = p.lastSegment, a = S(last.point), c1 = S(last.point.add(last.handleOut)), b = S(this.hover);
    return `<path class="rb" d="M${a.x} ${a.y}C${c1.x} ${c1.y} ${b.x} ${b.y} ${b.x} ${b.y}"/>`;
  }
};

// ---------- Ancoraggi ----------
Tools.addAnchor = {
  label: 'Aggiungi punto di ancoraggio', sc: '+', mode: 'direct', cursor: CUR.penAdd, hint: 'Clic sul contorno di un tracciato per aggiungere un punto',
  down(e) {
    const res = P.project.hitTest(e.point, { stroke: true, tolerance: 5 / view.zoom, match: r => r.item instanceof P.Path && canEdit(r.item) });
    if (!res || !res.location) return;
    const p = res.item; delete p.data.shape;
    const sg = p.divideAt(res.location);
    P.project.deselectAll(); p.selected = true; if (sg) sg.selected = true; syncDirect(); commit('Aggiungi punto');
  }
};
Tools.delAnchor = {
  label: 'Elimina punto di ancoraggio', sc: '-', mode: 'direct', cursor: CUR.penDel, hint: 'Clic su un punto di ancoraggio per eliminarlo',
  down(e) {
    const res = P.project.hitTest(e.point, { segments: true, tolerance: 6 / view.zoom, match: r => r.item instanceof P.Path && canEdit(r.item) });
    if (!res || res.type !== 'segment') return;
    const p = res.item; delete p.data.shape;
    if (p.segments.length <= 2) { p.remove(); cleanupGroups(); } else res.segment.remove();
    P.project.deselectAll(); if (p.parent) p.selected = true; syncDirect(); commit('Elimina punto');
  }
};
Tools.convert = {
  label: 'Converti punto di ancoraggio', sc: 'Maiusc+C', mode: 'direct', cursor: CUR.conv,
  hint: 'Clic su un punto curvo: diventa d’angolo · trascina da un punto: diventa curvo · trascina una maniglia: la sposta da sola',
  down(e) {
    const hh = hitSegHandle(e.view); if (hh) { this.op = { kind: 'h', seg: hh.seg, which: hh.which }; return; }
    const res = P.project.hitTest(e.point, { segments: true, tolerance: 6 / view.zoom, match: r => r.item instanceof P.Path && canEdit(r.item) });
    if (!res || res.type !== 'segment') { this.op = null; return; }
    const s = res.segment; delete s.path.data.shape;
    P.project.deselectAll(); s.path.selected = true; s.selected = true; syncDirect();
    this.op = { kind: 'pt', seg: s, smooth: !s.handleIn.isZero() || !s.handleOut.isZero(), moved: false };
  },
  drag(e) { const op = this.op; if (!op) return; const m = globalM(op.seg.path); const pt = m.isIdentity() ? e.point : m.inverted().transform(e.point); const v = pt.subtract(op.seg.point); if (op.kind === 'h') op.seg[op.which] = v; else { op.seg.handleOut = v; op.seg.handleIn = v.negate(); } op.moved = true; },
  up() { const op = this.op; this.op = null; if (!op) return; if (op.kind === 'pt' && !op.moved) { if (!op.smooth) return; op.seg.handleIn = new P.Point(0, 0); op.seg.handleOut = new P.Point(0, 0); } commit('Converti punto'); }
};

// ---------- Matita ----------
Tools.pencil = {
  label: 'Matita', sc: 'N', mode: 'object', cursor: 'crosshair', hint: 'Trascina per disegnare a mano libera · regola la precisione qui sopra',
  busy() { return !!this.p; },
  down(e) { if (!layerWritable()) return; setSel([]); const p = new P.Path(); applyNewStyle(p, { noFill: !st.pencil.fill }); if (!p.strokeColor) p.strokeColor = '#121212'; p.add(e.point); this.p = p; this.lv = e.view; },
  drag(e) { if (!this.p) return; if (e.view.getDistance(this.lv) >= 1.5) { this.p.add(e.point); this.lv = e.view; } },
  up() {
    const p = this.p; this.p = null; if (!p) return;
    if (p.segments.length < 3) { p.remove(); return; }
    const close = st.pencil.close && S(p.firstSegment.point).getDistance(S(p.lastSegment.point)) < 14;
    p.simplify(Math.max(0.2, st.pencil.fidelity) / view.zoom);
    if (close && p.segments.length > 2) { p.closed = true; }
    ensureUid(p); setSel([p]); commit('Matita');
  },
  cancel() { if (this.p) { this.p.remove(); this.p = null; } }
};

// ---------- Forme ----------
function makeRect(r, rad) { const p = new P.Path.Rectangle(r); rad = Math.max(0, rad || 0); if (rad > 0) lcSetAll(p, rad, 0); return p; }
function shapeFromDrag(kind, a, b, e) {
  if (kind === 'rect' || kind === 'ellipse') {
    let w = b.x - a.x, h = b.y - a.y;
    if (e.shift) { const s = Math.max(Math.abs(w), Math.abs(h)); w = (w < 0 ? -1 : 1) * s; h = (h < 0 ? -1 : 1) * s; }
    const r = e.alt ? new P.Rectangle(a.subtract([w, h]), a.add([w, h])) : new P.Rectangle(a, a.add([w, h]));
    if (r.width < 1e-3 || r.height < 1e-3) return null;
    return kind === 'rect' ? makeRect(r, st.shape.radius) : new P.Path.Ellipse(r);
  }
  if (kind === 'polygon' || kind === 'star') {
    const v = b.subtract(a), rad = v.length; if (rad < 1e-3) return null;
    const p = kind === 'polygon' ? new P.Path.RegularPolygon(a, st.shape.sides, rad) : new P.Path.Star(a, st.shape.points, rad, rad * st.shape.ratio / 100);
    if (!e.shift) p.rotate(v.angle + 90, a);
    return p;
  }
  if (kind === 'line') {
    const p2 = e.shift ? a.add(constrain45(b.subtract(a))) : b; const p1 = e.alt ? a.subtract(p2.subtract(a)) : a;
    if (p1.getDistance(p2) < 1e-3) return null;
    return new P.Path.Line(p1, p2);
  }
  return null;
}
function shapeTool(kind, label, key, hint) {
  return {
    label, sc: key, mode: 'object', cursor: 'crosshair', hint, kind,
    busy() { return !!this.op; },
    down(e) { if (!layerWritable()) { this.op = null; return; } this.snap = buildSnap([]); this.op = { a: snapPt(e.point, this.snap), item: null }; setSel([]); },
    drag(e) { if (!this.op) return; this.op.e = e; this.build(); },
    build() {
      const op = this.op, e = op.e; if (op.item) { op.item.remove(); op.item = null; }
      const b = snapPt(e.point, this.snap);
      const it = shapeFromDrag(kind, op.a, b, e); op.item = it; if (!it) return;
      applyNewStyle(it, { line: kind === 'line' });
      const bb = it.bounds;
      hud(kind === 'line' ? `${fmt(it.length)} ${doc.units}   ${rnd(-it.lastSegment.point.subtract(it.firstSegment.point).angle, 1)}°` : `L ${fmt(bb.width)}   A ${fmt(bb.height)}`, e.view);
    },
    up() {
      const op = this.op; this.op = null; hud(null); st.smartLines = [];
      if (!op) return;
      if (!op.item || (op.item.bounds.width * view.zoom < 3 && op.item.bounds.height * view.zoom < 3)) { if (op.item) op.item.remove(); shapeDialog(kind, op.a); return; }
      const it = op.item; it.data.shape = kind;
      if (kind === 'rect') it.data.radius = st.shape.radius;
      if (kind === 'polygon') it.data.sides = st.shape.sides;
      if (kind === 'star') { it.data.points = st.shape.points; it.data.ratio = st.shape.ratio; }
      setSel([it]); commit(label);
    },
    cancel() { if (this.op && this.op.item) this.op.item.remove(); this.op = null; hud(null); },
    key(e) {
      if (!this.op || !this.op.e) return false;
      const up = e.key === 'ArrowUp', dn = e.key === 'ArrowDown'; if (!up && !dn) return false;
      if (kind === 'polygon') st.shape.sides = clamp(st.shape.sides + (up ? 1 : -1), 3, 64);
      else if (kind === 'star') st.shape.points = clamp(st.shape.points + (up ? 1 : -1), 3, 64);
      else return false;
      this.build(); updateCtl(); return true;
    }
  };
}
Tools.rect = shapeTool('rect', 'Rettangolo', 'M', 'Trascina per disegnare · Maiusc: quadrato · Alt: dal centro · clic singolo: dimensioni esatte');
Tools.ellipse = shapeTool('ellipse', 'Ellisse', 'L', 'Trascina per disegnare · Maiusc: cerchio · Alt: dal centro · clic singolo: dimensioni esatte');
Tools.polygon = shapeTool('polygon', 'Poligono', '', 'Trascina dal centro · frecce su/giù mentre trascini: numero di lati · Maiusc: dritto');
Tools.star = shapeTool('star', 'Stella', '', 'Trascina dal centro · frecce su/giù mentre trascini: numero di punte · Maiusc: dritta');
Tools.line = shapeTool('line', 'Linea', '\\', 'Trascina per disegnare · Maiusc: angoli di 45° · Alt: dal centro');

// ---------- Testo ----------
Tools.text = {
  label: 'Testo', sc: 'T', mode: 'object', cursor: 'text',
  hint: 'Clic: testo libero · trascina: casella di testo con a capo automatico · Esc o clic fuori: termina',
  busy() { return !!this.op; },
  down(e) {
    if (TextEd.item) TextEd.end(true);
    const res = hitAt(e.point, { match: r => r.item instanceof P.PointText });
    if (res) { this.op = null; setSel([topOf(res.item)]); TextEd.begin(res.item); return; }
    if (!layerWritable()) { this.op = null; return; }
    this.op = { a: e.point, b: e.point };
  },
  drag(e) { if (this.op) this.op.b = e.point; },
  up() {
    const op = this.op; this.op = null; if (!op) return;
    const r = new P.Rectangle(op.a, op.b);
    const area = r.width * view.zoom > 14 && r.height * view.zoom > 8;
    const it = newText(area ? r.topLeft : op.a, area ? r.width : null);
    setSel([it]); TextEd.begin(it, true);
  },
  cancel() { this.op = null; },
  overlay() { return this.op ? rectSvg(new P.Rectangle(this.op.a, this.op.b), 'mq') : ''; }
};
function newText(pt, areaW) {
  const t = st.text;
  const it = new P.PointText({ content: '', fontFamily: famCss(t.family), fontSize: t.size, fontWeight: weightCss(t.weight, t.italic), justification: t.just });
  if (t.leading) it.leading = t.leading;
  it.fillColor = colorOf(st.textFill || { t: 'solid', c: '#121212' }, it);
  ensureUid(it);
  if (areaW) {
    it.data.area = { w: areaW, raw: '' };
    const off = t.just === 'center' ? areaW / 2 : t.just === 'right' ? areaW : 0;
    it.point = pt.add([off, 0.75 * it.leading]);
  } else it.point = pt;
  loadFont(t.family);
  return it;
}
function setAreaWidth(it, w, fromLeft, op) {
  const j = it.justification, off = (jj, ww) => jj === 'center' ? ww / 2 : jj === 'right' ? ww : 0;
  const w0 = op ? op.w0 : it.data.area.w, m0 = op ? op.m0 : it.matrix.clone();
  const left0 = -off(j, w0), left = left0 + (fromLeft ? (w0 - w) : 0), shift = left + off(j, w);
  const m = m0.clone(); m.translate(shift, 0); it.matrix = m;
  it.data.area.w = w; rewrap(it);
}
const TextEd = {
  item: null, isNew: false, orig: '',
  begin(it, isNew = false) {
    if (this.item) this.end(true);
    this.item = it; this.isNew = isNew; this.orig = it.data.area ? it.data.area.raw : it.content;
    texted.value = this.orig;
    it.visible = false;
    texted.style.display = 'block';
    this.place();
    texted.focus({ preventScroll: true });
    if (!isNew) texted.select();
    loadFont(famName(it.fontFamily));
    requestRender(); if (typeof updateCtl === 'function') updateCtl();
  },
  place() {
    const it = this.item; if (!it) return;
    const fs = it.fontSize, lead = it.leading, css = textCss(it);
    const m = fontMetrics(css);
    const lines = (it.data.area ? it.content : texted.value).split('\n');
    let W = it.data.area ? it.data.area.w : Math.max(fs * 0.6, ...lines.map(l => textWidth(css, l))) + fs * 0.6;
    const H = Math.max(1, lines.length) * lead + 2;
    const half = (lead - (m.asc + m.desc)) / 2, top = -(half + m.asc);
    const j = it.justification; let left = j === 'center' ? -W / 2 : j === 'right' ? -W : 0;
    if (!it.data.area && j === 'left') left = 0;
    const M = view.matrix.clone().append(globalM(it));
    const p = paintOf(it.fillColor);
    Object.assign(texted.style, {
      font: css, lineHeight: lead + 'px', width: W + 'px', height: H + 'px', textAlign: j,
      whiteSpace: it.data.area ? 'pre-wrap' : 'pre', overflowWrap: it.data.area ? 'break-word' : 'normal',
      color: p ? (p.t === 'solid' ? p.c : p.stops[0].c) : '#121212',
      transform: `matrix(${M.a},${M.b},${M.c},${M.d},${M.tx},${M.ty}) translate(${left}px,${top}px)`
    });
  },
  input() { const it = this.item; if (!it) return; if (it.data.area) { it.data.area.raw = texted.value; rewrap(it); } else it.content = texted.value; this.place(); },
  end(save = true) {
    const it = this.item; if (!it) return;
    this.item = null; texted.style.display = 'none'; texted.blur();
    it.visible = true;
    const raw = it.data.area ? it.data.area.raw : it.content;
    if (!raw.trim()) {
      it.remove(); setSel(sel.filter(x => x !== it && x.parent));
      if (!this.isNew) commit('Elimina testo');
    } else if (save && (this.isNew || raw !== this.orig)) { setSel([topOf(it)]); commit(this.isNew ? 'Testo' : 'Modifica testo'); }
    requestRender(); if (typeof updateCtl === 'function') updateCtl();
    vp.focus({ preventScroll: true });
  }
};
texted.addEventListener('input', () => TextEd.input());

// ---------- Contagocce ----------
Tools.eyedropper = {
  label: 'Contagocce', sc: 'I', mode: 'object', cursor: CUR.drop,
  hint: 'Clic su un oggetto: ne copia l’aspetto sugli oggetti selezionati · Maiusc+clic: preleva il colore di quel punto (anche dalle immagini)',
  down(e) {
    const res = P.project.hitTest(e.point, { fill: true, stroke: true, tolerance: 3 / view.zoom, match: r => r.item.visible });
    if (e.shift || (res && res.item instanceof P.Raster)) { const c = sampleColor(e, res); if (c) applyPaint(st.focus, { t: 'solid', c }); return; }
    if (res) copyAppearance(res.item);
  }
};
function sampleColor(e, res) {
  try {
    if (res && res.item instanceof P.Raster) { const r = res.item, q = r.globalToLocal ? r.globalToLocal(e.point) : e.point; const px = r.getPixel(r.width / 2 + q.x, r.height / 2 + q.y); if (px) return px.toCSS(true); }
  } catch (err) { }
  try { const d = view.pixelRatio || 1; const px = cv.getContext('2d').getImageData(Math.round(e.view.x * d), Math.round(e.view.y * d), 1, 1).data; if (!px[3]) return '#ffffff'; return '#' + [px[0], px[1], px[2]].map(v => v.toString(16).padStart(2, '0')).join(''); } catch (err) { return null; }
}
function copyAppearance(src) {
  const look = { fill: paintOf(src.fillColor), stroke: paintOf(src.strokeColor), sw: src.strokeWidth, cap: src.strokeCap, join: src.strokeJoin, dash: (src.dashArray || []).slice(), op: src.opacity, blend: src.blendMode };
  const tx = src instanceof P.PointText ? { ff: src.fontFamily, fs: src.fontSize, fw: src.fontWeight, ld: src.style.leading } : null;
  const targets = sel.filter(i => i !== src && i !== topOf(src));
  if (!targets.length) {
    st.fill = look.fill; st.stroke = look.stroke; st.sw = look.sw || 1; st.cap = look.cap; st.join = look.join; st.dash = look.dash.length ? look.dash : null;
    toast('Aspetto prelevato: verrà usato per i nuovi oggetti'); refreshUI(false); return;
  }
  for (const t of targets) forLeaves(t, l => {
    if (l instanceof P.Raster) return;
    l.fillColor = colorOf(look.fill, l); l.strokeColor = colorOf(look.stroke, l); l.strokeWidth = look.sw; l.strokeCap = look.cap; l.strokeJoin = look.join; l.dashArray = look.dash; l.opacity = look.op; l.blendMode = look.blend;
    if (tx && l instanceof P.PointText) { l.fontFamily = tx.ff; l.fontSize = tx.fs; l.fontWeight = tx.fw; l.leading = tx.ld; rewrap(l); }
  });
  commit('Contagocce');
}

// ---------- Sfumatura ----------
function gradItem(it) { let f = null; if (it) forLeaves(it, l => { if (!f && l.fillColor && l.fillColor.gradient) f = l; }); return f; }
Tools.gradient = {
  label: 'Sfumatura', sc: 'G', mode: 'object', cursor: 'crosshair',
  hint: 'Trascina su un oggetto per impostare direzione e lunghezza della sfumatura · trascina gli estremi per regolarla · colori nel pannello Proprietà',
  busy() { return !!this.op; },
  down(e) {
    this.op = null;
    const gi = gradItem(sel[0]);
    if (gi) { const m = view.matrix.clone().append(globalM(gi)), col = gi.fillColor; if (m.transform(col.origin).getDistance(e.view) < 9) { this.op = { kind: 'o', it: gi }; return; } if (m.transform(col.destination).getDistance(e.view) < 9) { this.op = { kind: 'd', it: gi }; return; } }
    const res = hitAt(e.point);
    if (res && !sel.includes(topOf(res.item))) setSel([topOf(res.item)]);
    if (!sel.length) return;
    this.op = { kind: 'new', a: e.point, b: e.point };
  },
  drag(e) {
    const op = this.op; if (!op) return;
    if (op.kind === 'o' || op.kind === 'd') { const col = op.it.fillColor, m = globalM(op.it), p = m.isIdentity() ? e.point : m.inverted().transform(e.point); op.it.fillColor = new P.Color(col.gradient, op.kind === 'o' ? p : col.origin, op.kind === 'd' ? p : col.destination); op.moved = true; return; }
    op.b = e.shift ? op.a.add(constrain45(e.point.subtract(op.a))) : e.point;
    if (op.a.getDistance(op.b) * view.zoom < 3) return;
    for (const t of sel) forLeaves(t, l => {
      if (l instanceof P.Raster) return;
      const col = l.fillColor; const g = col && col.gradient ? col.gradient : colorOf(st.grad.t === 'radial' || st.grad.t === 'linear' ? st.grad : { t: 'linear', stops: st.grad.stops, angle: 0 }, l).gradient;
      const m = globalM(l), inv = m.isIdentity() ? null : m.inverted();
      l.fillColor = new P.Color(g, inv ? inv.transform(op.a) : op.a, inv ? inv.transform(op.b) : op.b);
    });
    op.moved = true;
  },
  up() { const op = this.op; this.op = null; if (op && op.moved) commit('Sfumatura'); },
  overlay() {
    const gi = gradItem(sel[0]); if (!gi) return '';
    const col = gi.fillColor, m = view.matrix.clone().append(globalM(gi)), o = m.transform(col.origin), d = m.transform(col.destination);
    let h = `<line class="gl" x1="${o.x}" y1="${o.y}" x2="${d.x}" y2="${d.y}"/><line class="gl2" x1="${o.x}" y1="${o.y}" x2="${d.x}" y2="${d.y}"/>`;
    for (const s of col.gradient.stops) { const t = s.offset == null ? 0 : s.offset; const p = o.add(d.subtract(o).multiply(t)); h += `<circle cx="${p.x}" cy="${p.y}" r="4" fill="${s.color.toCSS(true)}" stroke="#121212" stroke-width="1"/>`; }
    h += `<circle class="gh" cx="${o.x}" cy="${o.y}" r="6"/><rect class="gh" x="${d.x - 5}" y="${d.y - 5}" width="10" height="10"/>`;
    return h;
  }
};

// ---------- Forbici ----------
Tools.scissors = {
  label: 'Forbici', sc: 'C', mode: 'object', cursor: 'crosshair', hint: 'Clic sul contorno di un tracciato per tagliarlo in quel punto',
  down(e) {
    const res = P.project.hitTest(e.point, { stroke: true, segments: true, tolerance: 5 / view.zoom, match: r => r.item instanceof P.Path && canEdit(r.item) });
    if (!res) { toast('Fai clic esattamente sul contorno di un tracciato'); return; }
    const p = res.item, loc = res.location || (res.segment && res.segment.location); if (!loc) return;
    delete p.data.shape;
    const np = p.splitAt(loc);
    const out = [topOf(p)]; if (np && np !== p) { freshData(np); out.push(topOf(np)); }
    setSel(out); commit('Taglia tracciato');
  }
};

// ---------- Mano e zoom ----------
Tools.hand = {
  label: 'Mano', sc: 'H', mode: null, cursor: 'grab', hint: 'Trascina per spostare la vista · con qualsiasi strumento tieni premuto Spazio',
  down(e) { this.c0 = view.center.clone(); this.v0 = e.view; setCursor('grabbing'); },
  drag(e) { if (!this.c0) return; view.center = this.c0.subtract(e.view.subtract(this.v0).divide(view.zoom)); viewChanged(); },
  up() { this.c0 = null; setCursor(); }
};
Tools.zoom = {
  label: 'Zoom', sc: 'Z', mode: null, cursor: CUR.zin, hint: 'Clic: ingrandisci · Alt+clic: riduci · trascina un rettangolo per ingrandire quell’area · Ctrl+0 adatta la tavola',
  down(e) { this.op = { a: e.point, b: e.point }; },
  drag(e) { if (this.op) this.op.b = e.point; },
  up(e) { const op = this.op; this.op = null; if (!op) return; const r = new P.Rectangle(op.a, op.b); if (r.width * view.zoom > 8 && r.height * view.zoom > 8) fitRect(r, 10); else zoomStep(e.alt ? -1 : 1, e.view); },
  move(e) { setCursor(e.alt ? CUR.zout : CUR.zin); },
  overlay() { return this.op ? rectSvg(new P.Rectangle(this.op.a, this.op.b), 'zq') : ''; }
};

// ---------- Tavola da disegno ----------
Tools.artboard = {
  label: 'Tavola da disegno', sc: 'Maiusc+O', mode: null, cursor: 'crosshair',
  hint: 'Clic su una tavola per sceglierla · trascina per spostarla · maniglie per ridimensionarla · trascina nel vuoto per crearne una nuova · Canc la elimina',
  busy() { return !!this.op; },
  down(e) {
    this.op = null;
    const r = abRect(AB());
    const h = handlesOf(r).find(h => Math.abs(h.x - e.view.x) <= 7 && Math.abs(h.y - e.view.y) <= 7);
    if (h) { this.op = { kind: 'resize', ab: AB(), h, r0: r, sc: buildSnap([]) }; return; }
    let i = -1; doc.artboards.forEach((a, k) => { if (abRect(a).contains(e.point)) i = k; });
    if (i >= 0) {
      doc.active = i; const a = doc.artboards[i];
      const items = st.moveArt ? allTops().filter(it => canEdit(it) && abRect(a).contains(it.bounds)) : [];
      this.op = { kind: 'move', ab: a, start: e.point, x0: a.x, y0: a.y, items, ps: items.map(it => it.position.clone()) };
      refreshUI(true); return;
    }
    this.op = { kind: 'new', a: e.point, b: e.point };
  },
  drag(e) {
    const op = this.op; if (!op) return;
    if (op.kind === 'move') { let d = e.point.subtract(op.start); if (e.shift) d = constrain45(d); if (st.snapGrid) { const g = doc.grid; d = new P.Point(Math.round((op.x0 + d.x) / g) * g - op.x0, Math.round((op.y0 + d.y) / g) * g - op.y0); } op.ab.x = rnd(op.x0 + d.x, 3); op.ab.y = rnd(op.y0 + d.y, 3); op.items.forEach((it, k) => it.position = op.ps[k].add(d)); op.moved = true; return; }
    if (op.kind === 'resize') {
      const { h, r0 } = op; const p = snapPt(e.point, op.sc);
      let x1 = r0.left, y1 = r0.top, x2 = r0.right, y2 = r0.bottom;
      if (h.fx === 0) x1 = p.x; if (h.fx === 1) x2 = p.x; if (h.fy === 0) y1 = p.y; if (h.fy === 1) y2 = p.y;
      const r = new P.Rectangle(new P.Point(x1, y1), new P.Point(x2, y2));
      Object.assign(op.ab, { x: rnd(r.x, 3), y: rnd(r.y, 3), w: Math.max(1, rnd(r.width, 3)), h: Math.max(1, rnd(r.height, 3)) });
      op.moved = true; hud(`${fmt(op.ab.w)} × ${fmt(op.ab.h)} ${doc.units}`, e.view); return;
    }
    if (op.kind === 'new') { op.b = e.point; const r = new P.Rectangle(op.a, op.b); hud(`${fmt(r.width)} × ${fmt(r.height)} ${doc.units}`, e.view); }
  },
  up() {
    const op = this.op; this.op = null; hud(null); st.smartLines = []; if (!op) return;
    if (op.kind === 'new') { const r = new P.Rectangle(op.a, op.b); if (r.width * view.zoom > 8 && r.height * view.zoom > 8) { doc.artboards.push({ id: uid(), name: 'Tavola ' + (doc.artboards.length + 1), x: rnd(r.x, 3), y: rnd(r.y, 3), w: rnd(r.width, 3), h: rnd(r.height, 3) }); doc.active = doc.artboards.length - 1; commit('Nuova tavola'); } return; }
    if (op.moved) commit(op.kind === 'move' ? 'Sposta tavola' : 'Ridimensiona tavola');
  },
  cancel() { const op = this.op; this.op = null; hud(null); if (op && op.kind === 'move') { op.ab.x = op.x0; op.ab.y = op.y0; op.items.forEach((it, k) => it.position = op.ps[k]); } if (op && op.kind === 'resize') Object.assign(op.ab, { x: op.r0.x, y: op.r0.y, w: op.r0.width, h: op.r0.height }); },
  key(e) { if ((e.key === 'Delete' || e.key === 'Backspace') && !e.ctrlKey && !e.metaKey) { deleteArtboard(doc.active); return true; } return false; },
  move(e) { const r = abRect(AB()); const h = handlesOf(r).find(h => Math.abs(h.x - e.view.x) <= 7 && Math.abs(h.y - e.view.y) <= 7); setCursor(h ? ({ tl: 'nwse-resize', br: 'nwse-resize', tr: 'nesw-resize', bl: 'nesw-resize', tc: 'ns-resize', bc: 'ns-resize', ml: 'ew-resize', mr: 'ew-resize' })[h.n] : doc.artboards.some(a => abRect(a).contains(e.point)) ? 'move' : 'crosshair'); },
  overlay() {
    const r = abRect(AB()); let h = rectSvg(r, 'abo');
    for (const d of handlesOf(r)) h += `<rect class="abh" x="${d.x - 4}" y="${d.y - 4}" width="8" height="8"/>`;
    if (this.op && this.op.kind === 'new') h += rectSvg(new P.Rectangle(this.op.a, this.op.b), 'abo');
    return h;
  }
};

// ---------- eventi puntatore ----------
const ptrs = new Map(); let ptr = null, pinch = null, lastHover = 0, lastDrag = false, lpT = null;
function clearLP() { if (lpT) { clearTimeout(lpT); lpT = null; } }
function evAt(e) { const r = vp.getBoundingClientRect(); const v = new P.Point(e.clientX - r.left, e.clientY - r.top); return { view: v, point: view.viewToProject(v), shift: e.shiftKey, alt: e.altKey, mod: e.ctrlKey || e.metaKey, button: e.button }; }
function cancelOp() { const t = tool(); if (ptr && t.cancel) t.cancel(); ptr = null; hud(null); requestRender(); }
vp.addEventListener('pointerdown', e => {
  if (e.target === texted) return;
  if (typeof hideMenus === 'function') hideMenus();
  vp.focus({ preventScroll: true });
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptrs.size === 2) {
    clearLP(); cancelOp();
    const [a, b] = [...ptrs.values()]; const r = vp.getBoundingClientRect();
    pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: view.zoom, m: new P.Point((a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top), c: view.center.clone() };
    return;
  }
  if (ptrs.size > 2 || e.button === 2) return;
  try { vp.setPointerCapture(e.pointerId); } catch (_) { }
  if (TextEd.item) TextEd.end(true);
  const ev = evAt(e);
  if (e.button === 1 || st.space) { spacePan = { c0: view.center.clone(), v0: ev.view }; setCursor(); e.preventDefault(); return; }
  ptr = { id: e.pointerId, down: ev, dragging: false };
  st.hoverItem = null;
  tool().down && tool().down(ev);
  requestRender();
  clearLP();
  if (e.pointerType === 'touch') { const cx = e.clientX, cy = e.clientY; lpT = setTimeout(() => { lpT = null; if (ptr && !ptr.dragging && typeof showContext === 'function') { cancelOp(); if (navigator.vibrate) try { navigator.vibrate(12); } catch (e) { } showContext(cx + 14, cy + 14, true); } }, 560); }
});
vp.addEventListener('pointermove', e => {
  if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pinch) {
    if (ptrs.size === 2) {
      const [a, b] = [...ptrs.values()]; const r = vp.getBoundingClientRect();
      const d = Math.hypot(a.x - b.x, a.y - b.y) || 1, m = new P.Point((a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
      view.zoom = clamp(pinch.z * d / pinch.d, 0.02, 64);
      view.center = pinch.c; const anchor = view.viewToProject(pinch.m), now = view.viewToProject(m);
      view.center = view.center.add(anchor.subtract(now)); viewChanged();
    }
    return;
  }
  const ev = evAt(e); st.cursorView = ev.view;
  if (typeof updatePos === 'function') updatePos(ev.point);
  if (spacePan) { view.center = spacePan.c0.subtract(ev.view.subtract(spacePan.v0).divide(view.zoom)); viewChanged(); return; }
  if (ptr && ptr.id === e.pointerId) {
    if (!ptr.dragging && ev.view.getDistance(ptr.down.view) < (e.pointerType === 'touch' ? 6 : 3)) return;
    clearLP();
    ptr.dragging = true; ev.down = ptr.down.point;
    tool().drag && tool().drag(ev); requestRender(); return;
  }
  if (!ptr) { const now = performance.now(); if (now - lastHover > 30) { lastHover = now; const t = tool(); if (t.move) t.move(ev); else setCursor(); } requestRender(); }
});
function endPtr(e) {
  clearLP();
  ptrs.delete(e.pointerId);
  if (pinch) { if (ptrs.size < 1) pinch = null; return; }
  if (spacePan) { spacePan = null; setCursor(); return; }
  if (ptr && ptr.id === e.pointerId) { const ev = evAt(e); ev.down = ptr.down.point; ev.dragged = ptr.dragging; lastDrag = ptr.dragging; ptr = null; tool().up && tool().up(ev); requestRender(); }
}
vp.addEventListener('pointerup', endPtr);
vp.addEventListener('pointercancel', e => { if (ptr) cancelOp(); endPtr(e); });
vp.addEventListener('dblclick', e => { if (e.target === texted || lastDrag) return; const t = tool(); t.dblclick && t.dblclick(evAt(e)); });
vp.addEventListener('wheel', e => {
  e.preventDefault();
  const ev = evAt(e);
  if (e.ctrlKey || e.metaKey || e.altKey) { const f = Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0018)); zoomTo(view.zoom * f, ev.view); }
  else { const k = e.deltaMode ? 16 : 1; const dx = (e.shiftKey ? e.deltaY : e.deltaX) * k, dy = (e.shiftKey ? 0 : e.deltaY) * k; view.center = view.center.add(new P.Point(dx, dy).divide(view.zoom)); viewChanged(); }
}, { passive: false });
vp.addEventListener('pointerleave', () => { st.cursorView = null; st.hoverItem = null; requestRender(); });
function overRuler(axis, v) {
  if (!st.rulers || stage.classList.contains('norulers')) return false;
  const vr = vp.getBoundingClientRect(), rr = (axis === 'x' ? rv : rh).getBoundingClientRect();
  return axis === 'x' ? v.x + vr.left < rr.right : v.y + vr.top < rr.bottom;
}
function rulerDown(axis) {
  return e => {
    if (e.button !== 0) return;
    st.guides = true;
    const g = { axis, pos: 0 }; doc.guides.push(g); guideDrag = g;
    const mv = ev => { const r = vp.getBoundingClientRect(); const v = new P.Point(ev.clientX - r.left, ev.clientY - r.top), p = view.viewToProject(v); g.pos = axis === 'x' ? p.x : p.y; if (st.snapGrid) g.pos = Math.round(g.pos / doc.grid) * doc.grid; g.out = overRuler(axis, v); requestRender(); };
    const upf = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', upf); guideDrag = null; if (g.out) doc.guides = doc.guides.filter(x => x !== g); else { delete g.out; g.pos = rnd(g.pos, 3); commit('Nuova guida'); } requestRender(); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', upf); mv(e);
  };
}
rh.addEventListener('pointerdown', rulerDown('y'));
rv.addEventListener('pointerdown', rulerDown('x'));

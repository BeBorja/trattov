// ---------- angoli vivi: i cerchi dentro gli angoli si trascinano per arrotondarli (come in Illustrator) ----------
// Il tracciato tiene in data.lc la forma "a spigoli vivi" (s), il raggio (r) e il tipo (k) di ogni angolo:
// la geometria visibile si rigenera da lì, così l'arrotondamento resta modificabile finché non ritocchi i punti.
const LC = { W0: 15, HIT: 8, MAXP: 40, MAXC: 400, NAMES: ['Arrotondato', 'Arrotondato inverso', 'Smussato'] };
CUR.corner = curSvg('<path d="M4 3v14l3.8-3.6 2.7 6 2.3-1-2.7-5.9H15z" fill="#fff" stroke="#121212" stroke-width="1.2" stroke-linejoin="round"/><path d="M15.5 22v-2.6a3.9 3.9 0 0 1 3.9-3.9H22" fill="none" stroke="#121212" stroke-width="3.2" stroke-linecap="round"/><path d="M15.5 22v-2.6a3.9 3.9 0 0 1 3.9-3.9H22" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>', 4, 3, 'pointer');

// --- curve di Bézier come valori [x0,y0,x1,y1,x2,y2,x3,y3] ---
function cbPt(v, t) { const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t; return [a * v[0] + b * v[2] + c * v[4] + d * v[6], a * v[1] + b * v[3] + c * v[5] + d * v[7]]; }
function cbDer(v, t) { const u = 1 - t, a = 3 * u * u, b = 6 * u * t, c = 3 * t * t; return [a * (v[2] - v[0]) + b * (v[4] - v[2]) + c * (v[6] - v[4]), a * (v[3] - v[1]) + b * (v[5] - v[3]) + c * (v[7] - v[5])]; }
function v2n(x, y) { const l = Math.hypot(x, y); return l > 1e-12 ? [x / l, y / l] : null; }
function cbTan(v, t) {
  const d = cbDer(v, t); let r = v2n(d[0], d[1]); if (r) return r;
  return t < 0.5 ? (v2n(v[4] - v[0], v[5] - v[1]) || v2n(v[6] - v[0], v[7] - v[1])) : (v2n(v[6] - v[2], v[7] - v[3]) || v2n(v[6] - v[0], v[7] - v[1]));
}
const GLX = [-0.9602898564975363, -0.7966664774136267, -0.5255324099163290, -0.1834346424956498, 0.1834346424956498, 0.5255324099163290, 0.7966664774136267, 0.9602898564975363];
const GLW = [0.1012285362903763, 0.2223810344533745, 0.3137066458778873, 0.3626837833783620, 0.3626837833783620, 0.3137066458778873, 0.2223810344533745, 0.1012285362903763];
function cbLen(v, a = 0, b = 1) {
  if (b <= a) return 0;
  let L = 0; const n = 4, h = (b - a) / n;
  for (let k = 0; k < n; k++) { const m = a + h * (k + 0.5); for (let i = 0; i < 8; i++) { const d = cbDer(v, m + GLX[i] * h / 2); L += GLW[i] * Math.hypot(d[0], d[1]) * h / 2; } }
  return L;
}
function cbTimeAt(v, s, total) {
  if (s <= 0) return 0; if (s >= total) return 1;
  let lo = 0, hi = 1, t = s / total;
  for (let k = 0; k < 40; k++) {
    const d = cbLen(v, 0, t) - s; if (Math.abs(d) < 1e-9 * Math.max(1, total)) break;
    if (d > 0) hi = t; else lo = t;
    const dv = cbDer(v, t), sp = Math.hypot(dv[0], dv[1]);
    let nt = sp > 1e-12 ? t - d / sp : (lo + hi) / 2; if (!(nt > lo && nt < hi)) nt = (lo + hi) / 2;
    t = nt;
  }
  return t;
}
function cbSplit(v, t) {
  const l = (a, b) => a + (b - a) * t;
  const x01 = l(v[0], v[2]), y01 = l(v[1], v[3]), x12 = l(v[2], v[4]), y12 = l(v[3], v[5]), x23 = l(v[4], v[6]), y23 = l(v[5], v[7]);
  const xa = l(x01, x12), ya = l(y01, y12), xb = l(x12, x23), yb = l(y12, y23), xm = l(xa, xb), ym = l(ya, yb);
  return [[v[0], v[1], x01, y01, xa, ya, xm, ym], [xm, ym, xb, yb, x23, y23, v[6], v[7]]];
}
function cbPart(v, t0, t1) {
  if (t1 <= 1e-12) { const p = [v[0], v[1]]; return [p[0], p[1], p[0], p[1], p[0], p[1], p[0], p[1]]; }
  if (t1 < 1) v = cbSplit(v, t1)[0];
  if (t0 > 0) v = cbSplit(v, Math.min(1, t0 / t1))[1];
  return v;
}

// --- arrotondamento: dalla forma a spigoli vivi alla geometria visibile ---
// src: [[x,y, inX,inY, outX,outY], ...]  R: raggi  K: tipi (0 arrotondato, 1 inverso, 2 smussato)
function lcRound(src, closed, R, K) {
  const n = src.length, nc = closed ? n : n - 1, V = [], L = [];
  for (let j = 0; j < nc; j++) { const a = src[j], b = src[(j + 1) % n]; const v = [a[0], a[1], a[0] + a[4], a[1] + a[5], b[0] + b[2], b[1] + b[3], b[0], b[1]]; V.push(v); L.push(cbLen(v)); }
  const C = new Array(n).fill(null);
  for (let i = 0; i < n && nc > 0; i++) {
    if (!closed && (i === 0 || i === n - 1)) continue;
    const jin = (i - 1 + nc) % nc, jout = i % nc;
    if (closed && n < 2) continue;
    if (!(L[jin] > 1e-9) || !(L[jout] > 1e-9)) continue;
    const tin = cbTan(V[jin], 1), tout = cbTan(V[jout], 0); if (!tin || !tout) continue;
    const alpha = Math.acos(clamp(tin[0] * tout[0] + tin[1] * tout[1], -1, 1));
    if (alpha < 0.035 || alpha > Math.PI - 0.035) continue;
    const bis = v2n(tout[0] - tin[0], tout[1] - tin[1]); if (!bis) continue;
    const theta = Math.PI - alpha, r = Math.max(0, +R[i] || 0);
    C[i] = { i, jin, jout, theta, bis, r, k: (K && K[i]) | 0, T: r > 0 ? r / Math.tan(theta / 2) : 0, P: [src[i][0], src[i][1]], rEff: 0, max: false };
  }
  // le distanze dei due angoli sulla stessa curva non possono superarne la lunghezza
  const cap = C.map(c => c ? c.T : 0);
  for (let j = 0; j < nc; j++) {
    const a = j, b = (j + 1) % n, ta = C[a] ? C[a].T : 0, tb = C[b] ? C[b].T : 0, lim = L[j] * 0.999;
    if (ta + tb > lim && ta + tb > 0) { const f = lim / (ta + tb); if (C[a]) cap[a] = Math.min(cap[a], ta * f); if (C[b]) cap[b] = Math.min(cap[b], tb * f); }
  }
  for (const c of C) if (c) { c.T2 = cap[c.i]; c.rEff = c.T2 * Math.tan(c.theta / 2); c.max = c.r > 0 && c.T2 < c.T - 1e-6 * Math.max(1, c.T); }
  const t0 = new Array(nc).fill(0), t1 = new Array(nc).fill(1);
  for (let j = 0; j < nc; j++) {
    const a = j, b = (j + 1) % n;
    if (C[a] && C[a].T2 > 0) t0[j] = cbTimeAt(V[j], C[a].T2, L[j]);
    if (C[b] && C[b].T2 > 0) t1[j] = cbTimeAt(V[j], L[j] - C[b].T2, L[j]);
    if (t0[j] > t1[j]) t0[j] = t1[j] = (t0[j] + t1[j]) / 2;
  }
  const KP = V.map((v, j) => (t0[j] > 0 || t1[j] < 1) ? cbPart(v, t0[j], t1[j]) : v);
  const hOut = j => [KP[j][2] - KP[j][0], KP[j][3] - KP[j][1]], hIn = j => [KP[j][4] - KP[j][6], KP[j][5] - KP[j][7]];
  const segs = [], map = new Array(n);
  for (let i = 0; i < n; i++) {
    const c = C[i], jin = closed ? (i - 1 + n) % n : i - 1, jout = closed || i < n - 1 ? i : -1;
    const hin = jin >= 0 && nc > 0 ? hIn(jin) : [src[i][2], src[i][3]];
    const hout = jout >= 0 && jout < nc ? hOut(jout) : [src[i][4], src[i][5]];
    if (c && c.T2 > 0) {
      const A = [KP[c.jin][6], KP[c.jin][7]], B = [KP[c.jout][0], KP[c.jout][1]];
      const uA = cbTan(V[c.jin], t1[c.jin]) || [0, 0], uB = cbTan(V[c.jout], t0[c.jout]) || [0, 0];
      let hA = [0, 0], hB = [0, 0];
      if (c.k === 0) {
        const phi = Math.acos(clamp(uA[0] * uB[0] + uA[1] * uB[1], -1, 1)), cr = uA[0] * uB[1] - uA[1] * uB[0];
        let ok = false;
        if (Math.abs(cr) > 1e-9 && phi > 1e-6) {
          const s = ((B[0] - A[0]) * uB[1] - (B[1] - A[1]) * uB[0]) / cr, X = [A[0] + uA[0] * s, A[1] + uA[1] * s];
          const q = (X[0] - B[0]) * uB[0] + (X[1] - B[1]) * uB[1];
          if (s > 0 && q < 0) { const f = 4 / 3 * Math.tan(phi / 4) / Math.tan(phi / 2); hA = [(X[0] - A[0]) * f, (X[1] - A[1]) * f]; hB = [(X[0] - B[0]) * f, (X[1] - B[1]) * f]; ok = true; }
        }
        if (!ok) { const h = 4 / 3 * Math.tan(phi / 4) * c.rEff; hA = [uA[0] * h, uA[1] * h]; hB = [-uB[0] * h, -uB[1] * h]; }
      } else if (c.k === 1) {
        const ra = [A[0] - c.P[0], A[1] - c.P[1]], rb = [B[0] - c.P[0], B[1] - c.P[1]], la = Math.hypot(ra[0], ra[1]), lb = Math.hypot(rb[0], rb[1]);
        if (la > 1e-9 && lb > 1e-9) {
          const beta = Math.acos(clamp((ra[0] * rb[0] + ra[1] * rb[1]) / (la * lb), -1, 1)), h = 4 / 3 * Math.tan(beta / 4) * (la + lb) / 2;
          let pa = [-ra[1] / la, ra[0] / la]; if (pa[0] * (B[0] - A[0]) + pa[1] * (B[1] - A[1]) < 0) pa = [-pa[0], -pa[1]];
          let pb = [-rb[1] / lb, rb[0] / lb]; if (pb[0] * (A[0] - B[0]) + pb[1] * (A[1] - B[1]) < 0) pb = [-pb[0], -pb[1]];
          hA = [pa[0] * h, pa[1] * h]; hB = [pb[0] * h, pb[1] * h];
        }
      }
      map[i] = [segs.length, segs.length + 1];
      segs.push([A[0], A[1], hin[0], hin[1], hA[0], hA[1]], [B[0], B[1], hB[0], hB[1], hout[0], hout[1]]);
      c.fil = [A[0], A[1], A[0] + hA[0], A[1] + hA[1], B[0] + hB[0], B[1] + hB[1], B[0], B[1]];
      c.mid = c.k === 2 ? [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2] : cbPt(c.fil, 0.5);
    } else {
      map[i] = [segs.length];
      segs.push([src[i][0], src[i][1], hin[0], hin[1], hout[0], hout[1]]);
    }
  }
  return { segs, map, C, L };
}

// --- dati sul tracciato ---
function lcSrcOf(path) { return path.segments.map(s => [s.point.x, s.point.y, s.handleIn.x, s.handleIn.y, s.handleOut.x, s.handleOut.y]); }
function lcHash(path) {
  let h = 2166136261 >>> 0;
  const add = v => { let x = Math.round(v * 64) | 0; for (let k = 0; k < 4; k++) { h ^= x & 255; h = Math.imul(h, 16777619) >>> 0; x >>= 8; } };
  add(path.segments.length); add(path.closed ? 1 : 0);
  for (const s of path.segments) { add(s.point.x); add(s.point.y); add(s.handleIn.x); add(s.handleIn.y); add(s.handleOut.x); add(s.handleOut.y); }
  return h.toString(36);
}
// angoli vivi del tracciato, se la geometria non è stata ritoccata dopo l'ultimo arrotondamento
function lcGet(path) {
  const d = path._data, lc = d && d.lc;
  if (lc) { if (lc.s && lc.s.length >= 2 && lc.h === lcHash(path)) return lc; delete d.lc; }
  // rettangoli arrotondati creati con le versioni precedenti
  if (d && d.shape === 'rect' && d.radius > 0 && !d.rotation && path.closed && path.segments.length === 8) {
    const b = path.bounds, r = d.radius;
    return { v: true, s: [[b.left, b.bottom, 0, 0, 0, 0], [b.left, b.top, 0, 0, 0, 0], [b.right, b.top, 0, 0, 0, 0], [b.right, b.bottom, 0, 0, 0, 0]], r: [r, r, r, r], k: [0, 0, 0, 0] };
  }
  return null;
}
function lcEnsure(path) { return lcGet(path) || { s: lcSrcOf(path), r: path.segments.map(() => 0), k: path.segments.map(() => 0) }; }
function lcApply(path, lc) {
  const res = lcRound(lc.s, path.closed, lc.r, lc.k);
  res.C.forEach(c => { if (c && c.max) lc.r[c.i] = c.rEff; });   // oltre il massimo resta il raggio che si vede
  path.segments = res.segs.map(s => new P.Segment(new P.Point(s[0], s[1]), new P.Point(s[2], s[3]), new P.Point(s[4], s[5])));
  delete lc.v;
  if (lc.r.some(r => r > 0) || lc.k.some(k => k)) { lc.h = lcHash(path); path.data.lc = lc; } else delete path.data.lc;
  return res;
}
// raggio uguale su tutti gli angoli (forme nuove, campo del pannello, rigenerazione di poligoni e stelle)
function lcSetAll(path, r, k) {
  const lc = lcEnsure(path), rr = lcRound(lc.s, path.closed, lc.r, lc.k);
  rr.C.forEach(c => { if (c) { lc.r[c.i] = r; if (k != null) lc.k[c.i] = k; } });
  lcApply(path, lc); return path;
}
function lcUniform(path) {
  const lc = lcGet(path); if (!lc) return null;
  const rr = lcRound(lc.s, path.closed, lc.r, lc.k), cs = rr.C.filter(Boolean); if (!cs.length) return null;
  const r = cs[0].r, k = cs[0].k; return cs.every(c => Math.abs(c.r - r) < 1e-6 && c.k === k) && r > 0 ? { r, k } : null;
}
// spostare, ruotare, scalare: la forma a spigoli vivi segue il tracciato e gli angoli restano modificabili
(function () {
  const PP = P.Path.prototype, orig = PP._transformContent;
  PP._transformContent = function (matrix) {
    const d = this._data, lc = d && d.lc;
    if (!lc) return orig.apply(this, arguments);
    const live = !!this.getLayer(), ok = live && lc.h === lcHash(this);
    const res = orig.apply(this, arguments);
    if (!live) return res;
    if (!ok) { delete d.lc; return res; }
    const tp = (x, y) => matrix.transform(new P.Point(x, y));
    lc.s = lc.s.map(q => { const p = tp(q[0], q[1]), a = tp(q[0] + q[2], q[1] + q[3]), b = tp(q[0] + q[4], q[1] + q[5]); return [p.x, p.y, a.x - p.x, a.y - p.y, b.x - p.x, b.y - p.y]; });
    const sc = Math.sqrt(Math.abs(matrix.a * matrix.d - matrix.b * matrix.c));
    if (isFinite(sc) && sc > 0 && Math.abs(sc - 1) > 1e-9) lc.r = lc.r.map(r => r * sc);
    lcApply(this, lc);
    return res;
  };
})();

// --- quali angoli mostrano il cerchio ---
function lcPaths(panel) {
  if (!sel.length || TextEd.item) return [];
  if (!panel) {
    const t = st.tool; if ((t !== 'select' && t !== 'direct') || st.cornerWidgets === false) return [];
    const tl = Tools[t]; if (tl.op && tl.op.kind !== 'corner') return [];
  }
  const out = [], add = (p, all) => { if (p instanceof P.Path && p.parent && canEdit(p) && p.segments.length > 1) out.push({ p, all }); };
  if (!direct) { if (sel.length > LC.MAXP) return []; for (const it of sel) { if (it instanceof P.Path) add(it, true); else if (it instanceof P.CompoundPath) it.children.forEach(c => add(c, true)); } }
  else for (const it of sel) if (it instanceof P.Path) add(it, it.fullySelected);
  return out.length > LC.MAXP ? [] : out;
}
function lcCorners(panel) {
  const res = []; let budget = LC.MAXC;
  for (const { p, all } of lcPaths(panel)) {
    const lc = lcGet(p), src = lc ? lc.s : lcSrcOf(p), n = src.length;
    const rr = lcRound(src, p.closed, lc ? lc.r : new Array(n).fill(0), lc ? lc.k : new Array(n).fill(0));
    const g = globalM(p), segs = p.segments, vs = q => S(g.transform(new P.Point(q[0], q[1])));
    for (const c of rr.C) {
      if (!c) continue;
      if (!all) { const idx = lc && !lc.v ? rr.map[c.i] : (lc ? [] : [c.i]); if (!idx.some(k => segs[k] && segs[k].selected)) continue; }
      if (panel) { res.push({ p, lc, i: c.i, c }); continue; }
      const sp = vs(c.P), sb0 = vs([c.P[0] + c.bis[0], c.P[1] + c.bis[1]]), zb = sb0.getDistance(sp); if (!(zb > 1e-9)) continue;
      if (c.rEff <= 0 && Math.min(rr.L[c.jin], rr.L[c.jout]) * zb < LC.W0 * 2.2) continue;
      const sb = sb0.subtract(sp).divide(zb), w = (c.rEff > 0 ? vs(c.mid) : sp).add(sb.multiply(LC.W0));
      res.push({ p, lc, i: c.i, c, sp, sb, zb, w, g });
      if (--budget <= 0) return res;
    }
  }
  return res;
}
function lcHit(v) { let best = null, bd = LC.HIT; for (const w of lcCorners()) { const d = w.w.getDistance(v); if (d <= bd) { bd = d; best = w; } } return best; }
function lcOverlay() {
  const W = lcCorners(); if (!W.length) return '';
  const t = Tools[st.tool], act = t && t.op && t.op.kind === 'corner' && t.op.moved;
  let h = '';
  for (const w of W) {
    if (act && w.c.max && w.c.fil) { const f = w.c.fil, q = k => S(w.g.transform(new P.Point(f[k], f[k + 1]))); const a = q(0), b = q(2), c = q(4), d = q(6); h += `<path class="lcmax" d="M${a.x} ${a.y}C${b.x} ${b.y} ${c.x} ${c.y} ${d.x} ${d.y}"/>`; }
    const on = st.lcHover && st.lcHover.p === w.p && st.lcHover.i === w.i;
    h += `<g class="lcw${on ? ' on' : ''}${act && w.c.max ? ' max' : ''}"><circle cx="${rnd(w.w.x, 1)}" cy="${rnd(w.w.y, 1)}" r="4.6"/><circle class="lcd" cx="${rnd(w.w.x, 1)}" cy="${rnd(w.w.y, 1)}" r="1.3"/></g>`;
  }
  return h;
}

// --- trascinamento, Alt+clic, doppio clic ---
function lcBegin(w, e) {
  const targets = lcCorners().map(x => ({ p: x.p, i: x.i }));
  const paths = [...new Set(targets.map(t => t.p))];
  return { kind: 'corner', w, targets, alt: e.alt, moved: false, snap: paths.map(p => ({ p, lc: p.data.lc ? JSON.parse(JSON.stringify(p.data.lc)) : null, segs: lcSrcOf(p), full: p.fullySelected, selIdx: p.segments.filter(s => s.selected).map(s => s.index) })) };
}
function lcSetTargets(targets, fn) {
  const by = new Map(); for (const t of targets) { if (!by.has(t.p)) by.set(t.p, []); by.get(t.p).push(t.i); }
  const out = new Map();
  for (const [p, idx] of by) {
    const full = p.fullySelected, lc = lcEnsure(p);
    idx.forEach(i => fn(lc, i));
    const res = lcApply(p, lc); out.set(p, res);
    if (direct) { if (full) p.fullySelected = true; else { p.selected = true; idx.forEach(i => (res.map[i] || []).forEach(k => { if (p.segments[k]) p.segments[k].selected = true; })); } }
  }
  return out;
}
function lcRadiusFromDrag(w, v) {
  const c = w.c, th = c.theta;
  let s = v.subtract(w.sp).dot(w.sb) - LC.W0; s = Math.max(0, s) / w.zb;
  let f = c.k === 2 ? Math.cos(th / 2) ** 2 / Math.sin(th / 2) : c.k === 1 ? 1 / Math.tan(th / 2) : 1 / Math.sin(th / 2) - 1;
  return s / Math.max(0.12, f);
}
function lcDrag(op, e) {
  let r = lcRadiusFromDrag(op.w, e.view);
  r = e.shift ? fromU(Math.round(toU(r))) : fromU(rnd(toU(r), 2));
  const out = lcSetTargets(op.targets, (lc, i) => { lc.r[i] = r; });
  op.moved = true;
  const res = out.get(op.w.p), c = res && res.C[op.w.i];
  hud(`Raggio ${fmtU(c ? c.rEff : r)}${c && c.max ? ' · massimo' : ''}`, e.view);
}
function lcEnd(op) {
  hud(null);
  if (op.moved) { selChanged(); commit('Arrotonda angoli'); return; }
  if (op.alt) {
    const k = ((op.w.c.k | 0) + 1) % 3;
    lcSetTargets(op.targets, (lc, i) => { lc.k[i] = k; });
    selChanged(); commit('Tipo di angolo'); toast('Angoli: ' + LC.NAMES[k], 1400); return;
  }
  if (st.tool === 'direct') {
    const p = op.w.p, lc = lcGet(p), idx = lc && !lc.v ? lcRound(lc.s, p.closed, lc.r, lc.k).map[op.w.i] : (lc ? [] : [op.w.i]);
    if (!idx.length) return;
    P.project.deselectAll(); p.selected = true; idx.forEach(k => { if (p.segments[k]) p.segments[k].selected = true; }); syncDirect();
  }
}
function lcCancel(op) {
  hud(null);
  for (const s of op.snap) {
    s.p.segments = s.segs.map(q => new P.Segment(new P.Point(q[0], q[1]), new P.Point(q[2], q[3]), new P.Point(q[4], q[5])));
    if (s.lc) s.p.data.lc = s.lc; else delete s.p.data.lc;
    if (direct) { if (s.full) s.p.fullySelected = true; else s.selIdx.forEach(k => { if (s.p.segments[k]) s.p.segments[k].selected = true; }); }
  }
  requestRender();
}
const LC_ICONS = [
  '<path d="M4 20V12a8 8 0 0 1 8-8h8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  '<path d="M4 20v-8a8 8 0 0 0 8-8h8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  '<path d="M4 20v-8l8-8h8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'];
function lcDialog(w, tg) {
  const targets = tg || lcCorners().map(x => ({ p: x.p, i: x.i }));
  let k = w.c.k | 0;
  const seg = () => LC.NAMES.map((nm, i) => `<button data-k="${i}" class="${i === k ? 'on' : ''}" title="${nm}"><svg viewBox="0 0 24 24" width="22" height="22">${LC_ICONS[i]}</svg></button>`).join('');
  openDialog({
    title: 'Angoli',
    body: `<div class="row"><span class="lb">Tipo</span><span class="seg lcseg" id="lcK">${seg()}</span></div><div class="row"><span class="lb">Raggio</span><div class="fld"><input id="lcR" value="${fmt(w.c.r)}" inputmode="decimal"><span>${doc.units}</span></div></div><p class="note">${targets.length === 1 ? 'Vale per questo angolo.' : 'Vale per ' + targets.length + ' angoli.'} Trascina i cerchi per vedere il risultato dal vivo · Alt+clic su un cerchio cambia il tipo.</p>`,
    onOpen: d => { d.querySelector('#lcK').onclick = ev => { const b = ev.target.closest('[data-k]'); if (!b) return; k = +b.dataset.k; d.querySelector('#lcK').innerHTML = seg(); }; },
    buttons: [{ label: 'Annulla' }, { label: 'OK', pri: true, run: d => { const v = numIn(d.querySelector('#lcR').value); if (!(v >= 0)) { toast('Scrivi un raggio valido'); return false; } const r = fromU(v); lcSetTargets(targets, (lc, i) => { lc.r[i] = r; lc.k[i] = k; }); selChanged(); commit('Angoli'); } }]
  });
}
// Oggetto › Tracciato › Arrotonda angoli…: tutti gli angoli della selezione
function lcDialogSel() {
  const cs = lcCorners(true); if (!cs.length) { toast('Seleziona una forma con angoli'); return; }
  lcDialog({ p: cs[0].p, i: cs[0].i, c: cs[0].c }, cs.map(c => ({ p: c.p, i: c.i })));
}
// campo «Raggio angoli» del pannello: vale per gli angoli dell'oggetto selezionato (o per quelli scelti con la selezione diretta)
function lcPanel() {
  const cs = lcCorners(true); if (!cs.length) return { n: 0, r: null };
  const r0 = cs[0].c.r; return { n: cs.length, r: cs.every(c => Math.abs(c.c.r - r0) < 1e-6) ? r0 : null };
}
function lcPanelSet(r) {
  const cs = lcCorners(true); if (!cs.length) return;
  lcSetTargets(cs.map(c => ({ p: c.p, i: c.i })), (lc, i) => { lc.r[i] = r; });
  for (const c of cs) if (c.p.data.shape === 'rect') c.p.data.radius = r;
  if (cs.some(c => c.p.data.shape === 'rect')) st.shape.radius = r;
  selChanged(); commit('Raggio angoli');
}

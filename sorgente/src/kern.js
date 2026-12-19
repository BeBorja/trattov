// ===== kern.js — calcoli sui pixel, uguali nell'app e nel lavoratore in sottofondo =====
// Usa clamp definito altrove (nell'app: core.js; nel lavoratore: w_worker.js).
const luma = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;
const mkLut = f => { const t = new Uint8ClampedArray(256); for (let v = 0; v < 256; v++) t[v] = f(v); return t; };
function histogram(data, ch) { const h = new Uint32Array(256); for (let j = 0; j < data.length; j += 4) { if (!data[j + 3]) continue; h[ch === 'r' ? data[j] : ch === 'g' ? data[j + 1] : ch === 'b' ? data[j + 2] : Math.round(luma(data[j], data[j + 1], data[j + 2]))]++; } return h; }
function clipPoints(h, frac) { let tot = 0; for (let i = 0; i < 256; i++) tot += h[i]; const lim = tot * frac; let a = 0, s = 0; while (a < 255 && s + h[a] <= lim) s += h[a++]; let b = 255; s = 0; while (b > 0 && s + h[b] <= lim) s += h[b--]; return [a, Math.max(a + 1, b)]; }
function levelsLut(ib, g, iw, ob, ow) { return mkLut(v => { let t = clamp((v - ib) / Math.max(1, iw - ib), 0, 1); t = Math.pow(t, 1 / g); return ob + t * (ow - ob); }); }
// curva monotona (Fritsch-Carlson)
function curveLut(pts) {
  const p = pts.slice().sort((a, b) => a[0] - b[0]), n = p.length; if (n < 2) return mkLut(v => v);
  const dx = [], dy = [], m = []; for (let i = 0; i < n - 1; i++) { dx.push(p[i + 1][0] - p[i][0] || 1e-6); dy.push(p[i + 1][1] - p[i][1]); m.push(dy[i] / dx[i]); }
  const t = [m[0]]; for (let i = 1; i < n - 1; i++) t.push(m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2); t.push(m[n - 2]);
  for (let i = 0; i < n - 1; i++) { if (!m[i]) { t[i] = t[i + 1] = 0; continue; } const a = t[i] / m[i], b = t[i + 1] / m[i], s = a * a + b * b; if (s > 9) { const k = 3 / Math.sqrt(s); t[i] = k * a * m[i]; t[i + 1] = k * b * m[i]; } }
  return mkLut(v => { if (v <= p[0][0]) return p[0][1]; if (v >= p[n - 1][0]) return p[n - 1][1]; let i = 0; while (v > p[i + 1][0]) i++; const h = dx[i], u = (v - p[i][0]) / h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * p[i][1] + (u3 - 2 * u2 + u) * h * t[i] + (-2 * u3 + 3 * u2) * p[i + 1][1] + (u3 - u2) * h * t[i + 1]; });
}
const s2l = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
const l2s = v => (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(Math.max(0, v), 1 / 2.4) - 0.055) * 255;
function rgb2hsl(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0; if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; }
function hsl2rgb(h, s, l) { if (!s) return [l * 255, l * 255, l * 255]; const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q, f = t => { t = (t % 360 + 360) % 360 / 360; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 1 / 2) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; }; return [f(h + 120) * 255, f(h) * 255, f(h - 120) * 255]; }
function restoreLuma(d, s, j) { const l0 = luma(s[j], s[j + 1], s[j + 2]), l1 = luma(d[j], d[j + 1], d[j + 2]), k = l0 - l1; d[j] += k; d[j + 1] += k; d[j + 2] += k; }
function jsBlur(d, w, h, rad) { const box = Math.max(1, Math.round(rad / 1.5)), t = new Float32Array(w * h), a = new Float32Array(w * h); for (let c = 0; c < 4; c++) { for (let i = 0; i < w * h; i++) a[i] = d[i * 4 + c]; for (let pass = 0; pass < 3; pass++) { for (let y = 0; y < h; y++) { const o = y * w; let s = 0; for (let x = -box; x <= box; x++) s += a[o + clamp(x, 0, w - 1)]; for (let x = 0; x < w; x++) { t[o + x] = s / (2 * box + 1); s += a[o + Math.min(w - 1, x + box + 1)] - a[o + Math.max(0, x - box)]; } } for (let x = 0; x < w; x++) { let s = 0; for (let y = -box; y <= box; y++) s += t[clamp(y, 0, h - 1) * w + x]; for (let y = 0; y < h; y++) { a[y * w + x] = s / (2 * box + 1); s += t[Math.min(h - 1, y + box + 1) * w + x] - t[Math.max(0, y - box) * w + x]; } } } for (let i = 0; i < w * h; i++) d[i * 4 + c] = a[i]; } }

// ---------- calcoli descritti da oggetti semplici (si possono spedire al lavoratore) ----------
// sp.k: lut, lutl, vib, hsl, bw, photo, thr, gmap, desat, auto, gblur, mblur, usm, hpass, noise, mosaic, emboss, vign
// env: { k: pixel della tela per pixel del documento, ox, oy: posizione nel documento (×k) del pixel (0,0) del risultato,
//        dw, dh: misure del documento (×k), canvas: (w,h) => tela 2D, filter: la tela sa sfocare da sola }
function kernPad(sp, k) {
  switch (sp.k) {
    case 'gblur': case 'usm': case 'hpass': return Math.ceil(sp.r * k * 3) + 2;
    case 'mblur': return Math.ceil(sp.dist * k / 2) + 2;
    case 'emboss': return Math.ceil(sp.ht * k) + 1;
    default: return 0;
  }
}
const kernHeavy = sp => ['gblur', 'mblur', 'usm', 'hpass'].includes(sp.k);
// sfoca dati RGBA (già con il bordo replicato) e restituisce i dati sfocati della stessa misura
function kernBlur(src, sw, sh, rad, env) {
  if (env.filter && env.canvas) {
    try {
      const a = env.canvas(sw, sh), ax = a.getContext('2d'), b = env.canvas(sw, sh), bx = b.getContext('2d');
      ax.putImageData(new ImageData(src instanceof Uint8ClampedArray ? src : new Uint8ClampedArray(src), sw, sh), 0, 0); bx.filter = `blur(${rad}px)`; bx.drawImage(a, 0, 0); bx.filter = 'none';
      return bx.getImageData(0, 0, sw, sh).data;
    } catch (e) { /* passa al calcolo in JavaScript */ }
  }
  const d = new Uint8ClampedArray(src); jsBlur(d, sw, sh, rad); return d;
}
// esegue il calcolo; src ha il bordo `pad` su ogni lato; restituisce w×h pixel RGBA
function kernRun(sp, src, sw, sh, pad, w, h, env, sel, prog) {
  const d = new Uint8ClampedArray(w * h * 4), k = env.k || 1;
  const at = (x, y) => ((y + pad) * sw + (x + pad)) * 4; // pixel (x,y) del risultato nella sorgente
  const rows = fn => { const CH = 128; for (let y0 = 0; y0 < h; y0 += CH) { const y1 = Math.min(h, y0 + CH); fn(y0 * w * 4, y1 * w * 4); if (prog) prog(y1 / h); } };
  const perPix = f => rows((a, b) => { for (let j = a; j < b; j += 4) f(j); });
  switch (sp.k) {
    case 'lut': { const [R, G, B] = sp.luts; perPix(j => { d[j] = R[src[j]]; d[j + 1] = G[src[j + 1]]; d[j + 2] = B[src[j + 2]]; d[j + 3] = src[j + 3]; }); break; }
    case 'lutl': { const [R, G, B] = sp.luts; perPix(j => { d[j] = R[src[j]]; d[j + 1] = G[src[j + 1]]; d[j + 2] = B[src[j + 2]]; d[j + 3] = src[j + 3]; if (sp.lum) restoreLuma(d, src, j); }); break; }
    case 'vib': { const V = sp.v / 100, S = sp.s / 100; perPix(j => { const r = src[j], g = src[j + 1], b = src[j + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx ? (mx - mn) / mx : 0, f = (1 + S) * (1 + V * (1 - sat) * (V > 0 ? 1.2 : 1)), gr = luma(r, g, b); d[j] = gr + (r - gr) * f; d[j + 1] = gr + (g - gr) * f; d[j + 2] = gr + (b - gr) * f; d[j + 3] = src[j + 3]; }); break; }
    case 'hsl': {
      const H = sp.h, Sf = sp.s / 100, Lf = sp.l / 100;
      perPix(j => {
        let [hh, sa, l] = rgb2hsl(src[j], src[j + 1], src[j + 2]);
        if (sp.col) { hh = (H + 360) % 360; sa = clamp(0.25 + Sf * 0.75, 0, 1); } else { hh += H; sa = Sf >= 0 ? sa + (1 - sa) * Sf * sa : sa * (1 + Sf); }
        l = Lf >= 0 ? l + (1 - l) * Lf : l * (1 + Lf);
        const c = hsl2rgb(hh, clamp(sa, 0, 1), clamp(l, 0, 1)); d[j] = c[0]; d[j + 1] = c[1]; d[j + 2] = c[2]; d[j + 3] = src[j + 3];
      }); break;
    }
    case 'bw': {
      const W = sp.W;
      perPix(j => {
        const r = src[j], g = src[j + 1], b = src[j + 2], mn = Math.min(r, g, b), mx = Math.max(r, g, b), md = r + g + b - mn - mx;
        const prim = mx === r ? W.r : mx === g ? W.g : W.b, sec = mn === b ? W.y : mn === r ? W.c : W.m;
        const v = clamp(mn + (md - mn) * sec + (mx - md) * prim, 0, 255);
        if (sp.tint) { const c = hsl2rgb(sp.th, sp.ts / 100, v / 255); d[j] = c[0]; d[j + 1] = c[1]; d[j + 2] = c[2]; } else d[j] = d[j + 1] = d[j + 2] = v;
        d[j + 3] = src[j + 3];
      }); break;
    }
    case 'photo': { const c = sp.c, f = sp.dn / 100; perPix(j => { d[j] = src[j] + (src[j] * c.r / 255 - src[j]) * f; d[j + 1] = src[j + 1] + (src[j + 1] * c.g / 255 - src[j + 1]) * f; d[j + 2] = src[j + 2] + (src[j + 2] * c.b / 255 - src[j + 2]) * f; d[j + 3] = src[j + 3]; if (sp.lum) restoreLuma(d, src, j); }); break; }
    case 'thr': perPix(j => { const v = luma(src[j], src[j + 1], src[j + 2]) >= sp.t ? 255 : 0; d[j] = d[j + 1] = d[j + 2] = v; d[j + 3] = src[j + 3]; }); break;
    case 'gmap': { const a = sp.a, b = sp.b; perPix(j => { const t = luma(src[j], src[j + 1], src[j + 2]) / 255; d[j] = a.r + (b.r - a.r) * t; d[j + 1] = a.g + (b.g - a.g) * t; d[j + 2] = a.b + (b.b - a.b) * t; d[j + 3] = src[j + 3]; }); break; }
    case 'desat': perPix(j => { const v = luma(src[j], src[j + 1], src[j + 2]); d[j] = d[j + 1] = d[j + 2] = v; d[j + 3] = src[j + 3]; }); break;
    case 'auto': {
      let luts;
      if (sp.m === 'tone' || sp.m === 'color') {
        const fr = sp.m === 'tone' ? 0.001 : 0.005;
        luts = ['r', 'g', 'b'].map(c => { const [a, b] = clipPoints(histogram(src, c), fr); return levelsLut(a, 1, b, 0, 255); });
        if (sp.m === 'color') {
          const m = luts.map((t, i) => { let s = 0, n = 0; for (let j = 0; j < src.length; j += 16) { s += t[src[j + i]]; n++; } return s / Math.max(1, n); }), avg = (m[0] + m[1] + m[2]) / 3;
          luts = luts.map((t, i) => { const g = Math.log(avg / 255) / Math.log(Math.max(1, m[i]) / 255) || 1; return mkLut(v => 255 * Math.pow(t[v] / 255, clamp(g, 0.5, 2))); });
        }
      } else if (sp.m === 'contrast') { const [a, b] = clipPoints(histogram(src, 'l'), 0.001), t = levelsLut(a, 1, b, 0, 255); luts = [t, t, t]; }
      if (luts) { const [R, G, B] = luts; perPix(j => { d[j] = R[src[j]]; d[j + 1] = G[src[j + 1]]; d[j + 2] = B[src[j + 2]]; d[j + 3] = src[j + 3]; }); break; }
      // equalizza
      const hh = histogram(src, 'l'); let tot = 0; for (let i = 0; i < 256; i++) tot += hh[i]; let c = 0; const cdf = new Float32Array(256); for (let i = 0; i < 256; i++) { c += hh[i]; cdf[i] = c / Math.max(1, tot); }
      perPix(j => { const l = luma(src[j], src[j + 1], src[j + 2]), nl = cdf[Math.round(l)] * 255, f = l ? nl / l : 1; d[j] = src[j] * f; d[j + 1] = src[j + 1] * f; d[j + 2] = src[j + 2] * f; d[j + 3] = src[j + 3]; });
      break;
    }
    case 'gblur': case 'usm': case 'hpass': {
      const b = kernBlur(src, sw, sh, Math.max(0.1, sp.r * k), env), f = (sp.amt || 0) / 100;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const j = (y * w + x) * 4, i = at(x, y);
        if (sp.k === 'gblur') { d[j] = b[i]; d[j + 1] = b[i + 1]; d[j + 2] = b[i + 2]; d[j + 3] = b[i + 3]; continue; }
        for (let c = 0; c < 3; c++) { const df = src[i + c] - b[i + c]; d[j + c] = sp.k === 'hpass' ? 128 + df : (Math.abs(df) >= sp.th ? src[i + c] + df * f : src[i + c]); }
        d[j + 3] = src[i + 3];
      }
      if (prog) prog(1); break;
    }
    case 'mblur': {
      const dist = sp.dist * k, n = clamp(Math.round(dist / 2), 2, 48), a = sp.a * Math.PI / 180;
      const c0 = env.canvas(sw, sh); c0.getContext('2d').putImageData(new ImageData(src instanceof Uint8ClampedArray ? src : new Uint8ClampedArray(src), sw, sh), 0, 0);
      const t = env.canvas(sw, sh), x = t.getContext('2d');
      for (let i = 0; i < n; i++) { const o = (i / (n - 1) - 0.5) * dist; x.globalAlpha = 1 / (i + 1); x.drawImage(c0, Math.cos(a) * o, -Math.sin(a) * o); }
      d.set(x.getImageData(pad, pad, w, h).data); if (prog) prog(1); break;
    }
    case 'noise': {
      let seed = 1234567; const rnd0 = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
      const rn = () => sp.dist === 'u' ? (rnd0() * 2 - 1) * 1.7 : Math.sqrt(-2 * Math.log(rnd0() + 1e-9)) * Math.cos(2 * Math.PI * rnd0()), a = sp.amt * 2.55;
      perPix(j => { const m = rn() * a; for (let c = 0; c < 3; c++) d[j + c] = src[j + c] + (sp.mono ? m : rn() * a); d[j + 3] = src[j + 3]; }); break;
    }
    case 'mosaic': {
      const n = Math.max(1, sp.n * k), ox = env.ox || 0, oy = env.oy || 0;
      // celle allineate alla griglia del documento
      const gx = v => Math.floor((v + ox) / n), gy = v => Math.floor((v + oy) / n);
      for (let y = 0; y < h;) {
        const cy = gy(y); let y1 = y; while (y1 < h && gy(y1) === cy) y1++;
        for (let x = 0; x < w;) {
          const cxx = gx(x); let x1 = x; while (x1 < w && gx(x1) === cxx) x1++;
          let R = 0, G = 0, B = 0, A = 0, m = 0;
          for (let yy = y; yy < y1; yy++) for (let xx = x; xx < x1; xx++) { const j = (yy * w + xx) * 4; R += src[j]; G += src[j + 1]; B += src[j + 2]; A += src[j + 3]; m++; }
          for (let yy = y; yy < y1; yy++) for (let xx = x; xx < x1; xx++) { const j = (yy * w + xx) * 4; d[j] = R / m; d[j + 1] = G / m; d[j + 2] = B / m; d[j + 3] = A / m; }
          x = x1;
        }
        y = y1; if (prog) prog(y / h);
      }
      break;
    }
    case 'emboss': {
      const a = sp.a * Math.PI / 180, dx = Math.round(Math.cos(a) * sp.ht * k), dy = Math.round(-Math.sin(a) * sp.ht * k), f = sp.amt / 100;
      for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) { const j = (y * w + x) * 4, i = at(x, y), i1 = at(clamp(x + dx, -pad, w + pad - 1), clamp(y + dy, -pad, h + pad - 1)), i2 = at(clamp(x - dx, -pad, w + pad - 1), clamp(y - dy, -pad, h + pad - 1)), v = 128 + (luma(src[i1], src[i1 + 1], src[i1 + 2]) - luma(src[i2], src[i2 + 1], src[i2 + 2])) * f; d[j] = d[j + 1] = d[j + 2] = v; d[j + 3] = src[i + 3]; } if (prog && !(y & 127)) prog(y / h); }
      break;
    }
    case 'vign': {
      const cxp = env.dw / 2, cyp = env.dh / 2, rx = env.dw / 2, ry = env.dh / 2, m0 = 0.3 + sp.mid / 100 * 0.9, fe = 0.1 + sp.fe / 100 * 1.2, f = sp.amt / 100;
      for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) { const j = (y * w + x) * 4, X = (env.ox + x + 0.5 - cxp) / rx, Y = (env.oy + y + 0.5 - cyp) / ry, dd = Math.sqrt(X * X + Y * Y), t = clamp((dd - m0) / fe, 0, 1), g = t * t * (3 - 2 * t) * f; for (let c = 0; c < 3; c++) d[j + c] = g < 0 ? src[j + c] * (1 + g) : src[j + c] + (255 - src[j + c]) * g; d[j + 3] = src[j + 3]; } if (prog && !(y & 127)) prog(y / h); }
      break;
    }
    default: throw new Error('calcolo sconosciuto: ' + sp.k);
  }
  // selezione sfumata: miscela con l'originale
  if (sel) for (let y = 0, q = 0; y < h; y++) for (let x = 0; x < w; x++, q++) {
    const a = sel[q]; if (a === 255) continue; const j = q * 4, i = at(x, y), t = a / 255;
    for (let c = 0; c < 4; c++) d[j + c] = src[i + c] + (d[j + c] - src[i + c]) * t;
  }
  return d;
}

// ---------- controlli sui file .psd prima di decodificarli ----------
const PSD_MAX_SIDE = 30000, PSD_MAX_PX = 120e6;
function psdCheck(u8) {
  if (!u8 || u8.length < 26 || u8[0] !== 0x38 || u8[1] !== 0x42 || u8[2] !== 0x50 || u8[3] !== 0x53) throw new Error('non è un file Photoshop valido');
  const u16 = o => (u8[o] << 8) | u8[o + 1], u32 = o => ((u8[o] << 24) >>> 0) + (u8[o + 1] << 16) + (u8[o + 2] << 8) + u8[o + 3];
  const ver = u16(4), h = u32(14), w = u32(18), depth = u16(22), mode = u16(24);
  if (ver !== 1 && ver !== 2) throw new Error('versione del file non riconosciuta');
  if (!w || !h) throw new Error('il file non ha dimensioni valide');
  if (w > PSD_MAX_SIDE || h > PSD_MAX_SIDE || w * h > PSD_MAX_PX) throw new Error(`immagine troppo grande (${w} × ${h} pixel): il massimo è 120 megapixel`);
  if (![1, 8, 16, 32].includes(depth)) throw new Error('profondità colore non supportata');
  if (![0, 1, 2, 3, 4].includes(mode)) throw new Error('modalità colore non supportata: salvalo in RGB e riprova');
  return { w, h, ver, depth, mode };
}
const psdErr = e => { const m = String(e && e.message || e); return /memory limit/i.test(m) ? 'il file è troppo pesante per il browser (troppi livelli o troppo grandi)' : /Color mode not supported|Unsupported color mode/i.test(m) ? 'modalità colore non supportata: salvalo in RGB e riprova' : m; };

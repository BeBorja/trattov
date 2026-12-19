// ===== lavoratore in sottofondo di fotoV: calcoli pesanti e file .psd, senza bloccare l'app =====
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const canFilter = (() => { try { return 'filter' in new OffscreenCanvas(1, 1).getContext('2d'); } catch (e) { return false; } })();
const mkCanvas = (w, h) => new OffscreenCanvas(Math.max(1, w), Math.max(1, h));
let ag = null;
function agpsd() {
  if (!ag) { importScripts(AGPSD_URL); ag = self.agPsd; if (!ag) throw new Error('modulo PSD non disponibile'); ag.initializeCanvas((w, h) => new OffscreenCanvas(Math.max(1, w), Math.max(1, h)), (w, h) => new ImageData(w, h)); }
  return ag;
}
// ImageData → oggetto semplice; raccoglie i buffer da passare senza copiarli
function plainPixels(o, key, seen, tr) {
  const v = o && o[key]; if (!v || !v.data) return;
  o[key] = { width: v.width, height: v.height, data: v.data };
  const b = v.data.buffer; if (!seen.has(b)) { seen.add(b); tr.push(b); }
}
function collectPsd(psd) {
  const seen = new Set(), tr = [];
  const walk = list => { for (const l of list || []) { plainPixels(l, 'imageData', seen, tr); if (l.mask) plainPixels(l.mask, 'imageData', seen, tr); if (l.realMask) plainPixels(l.realMask, 'imageData', seen, tr); if (l.children) walk(l.children); delete l.canvas; } };
  walk(psd.children); plainPixels(psd, 'imageData', seen, tr); delete psd.canvas;
  if (psd.imageResources) { delete psd.imageResources.thumbnail; }
  return tr;
}
self.onmessage = e => {
  const m = e.data, id = m.id;
  try {
    if (m.op === 'kernel') {
      const env = Object.assign({}, m.env, { canvas: mkCanvas, filter: canFilter });
      let last = 0;
      const out = kernRun(m.spec, new Uint8ClampedArray(m.src), m.sw, m.sh, m.pad, m.w, m.h, env, m.sel ? new Uint8Array(m.sel) : null, f => { const t = Date.now(); if (t - last > 60 || f >= 1) { last = t; self.postMessage({ id, progress: f }); } });
      self.postMessage({ id, ok: true, out: out.buffer }, [out.buffer]);
    } else if (m.op === 'psdRead') {
      psdCheck(new Uint8Array(m.buf));
      let psd;
      try { psd = agpsd().readPsd(m.buf, { skipThumbnail: true, useImageData: true, totalMemoryLimit: 1.5e9 }); } catch (err) { throw new Error(psdErr(err)); }
      const tr = collectPsd(psd);
      self.postMessage({ id, ok: true, psd }, tr);
    } else if (m.op === 'psdWrite') {
      const buf = agpsd().writePsd(m.psd, { generateThumbnail: false, trimImageData: true });
      self.postMessage({ id, ok: true, buf }, [buf]);
    } else if (m.op === 'ping') {
      self.postMessage({ id, ok: true, filter: canFilter });
    } else throw new Error('operazione sconosciuta');
  } catch (err) { self.postMessage({ id, ok: false, error: String(err && err.message || err) }); }
};

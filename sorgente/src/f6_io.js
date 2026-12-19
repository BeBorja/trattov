// ===== fotoV — file, PSD, salvataggio automatico, ponte con trattoV, avvio =====
let agp = null;
function loadAgPsd() {
  if (window.agPsd) return Promise.resolve(window.agPsd);
  return agp || (agp = loadLib('agpsd').then(() => { if (!window.agPsd) throw new Error('modulo PSD non valido'); return window.agPsd; }).catch(e => { agp = null; throw new Error('non riesco a caricare il modulo PSD'); }));
}
const nextFrame = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
const BLEND_PSD = { normal: 'normal', multiply: 'multiply', screen: 'screen', overlay: 'overlay', darken: 'darken', lighten: 'lighten', 'color-dodge': 'color dodge', 'color-burn': 'color burn', 'hard-light': 'hard light', 'soft-light': 'soft light', difference: 'difference', exclusion: 'exclusion', hue: 'hue', saturation: 'saturation', color: 'color', luminosity: 'luminosity', 'linear-dodge': 'linear dodge' };
const BLEND_IN = Object.fromEntries(Object.entries(BLEND_PSD).map(([a, b]) => [b, a]));
function pixelToImageData(p) {
  const { width: w, height: h, data } = p; if (data instanceof Uint8ClampedArray) return new ImageData(data, w, h);
  const out = new Uint8ClampedArray(w * h * 4);
  if (data instanceof Uint16Array) for (let i = 0; i < out.length; i++) out[i] = data[i] >> 8;
  else if (data instanceof Float32Array) for (let i = 0; i < out.length; i++) out[i] = clamp(Math.round(Math.pow(clamp(data[i], 0, 1), 1 / 2.2) * 255), 0, 255);
  else out.set(data);
  return new ImageData(out, w, h);
}
// nome PostScript dei font: Inter-Bold, SpaceGrotesk-SemiBoldItalic…
const WNAMES = { 100: 'Thin', 200: 'ExtraLight', 300: 'Light', 400: 'Regular', 500: 'Medium', 600: 'SemiBold', 700: 'Bold', 800: 'ExtraBold', 900: 'Black' };
function psName(T) { const w = WNAMES[Math.round((T.weight || 400) / 100) * 100] || 'Regular'; return String(T.family).replace(/\s+/g, '') + '-' + (T.italic ? (w === 'Regular' ? 'Italic' : w + 'Italic') : w); }
function fromPsName(n) {
  const [fp, st = ''] = String(n || 'Inter').split('-'); let family = fp; for (const k of GF.keys()) if (k.replace(/\s+/g, '').toLowerCase() === fp.toLowerCase()) { family = k; break; }
  const s = st.toLowerCase(); let weight = 400; for (const [v, nm] of Object.entries(WNAMES)) if (s.startsWith(nm.toLowerCase())) weight = +v;
  if (/extralight/.test(s)) weight = 200; if (/semibold/.test(s)) weight = 600; if (/extrabold/.test(s)) weight = 800;
  return { family, weight, italic: /italic/.test(s) };
}
function psdToDoc(psd, name) {
  newDoc({ w: psd.width, h: psd.height, name, bg: 'none' });
  const warn = new Set(), own = !!(psd.imageResources && psd.imageResources.versionInfo && psd.imageResources.versionInfo.writerName === 'fotoV');
  const walk = (list, inh) => {
    for (const l of list || []) {
      if (l.children) { if (l.blendMode && !['pass through', 'normal'].includes(l.blendMode)) warn.add('metodi di fusione dei gruppi'); walk(l.children, { vis: inh.vis && !l.hidden, op: inh.op * (l.opacity == null ? 1 : l.opacity) }); continue; }
      if (l.adjustment) { warn.add('livelli di regolazione'); continue; }
      const w = (l.right || 0) - (l.left || 0), h = (l.bottom || 0) - (l.top || 0);
      let c; if (l.imageData && w > 0 && h > 0) { c = newCanvas(w, h); cx(c).putImageData(pixelToImageData(l.imageData), 0, 0); } else c = newCanvas(1, 1);
      const bl = BLEND_IN[l.blendMode] || (l.blendMode && l.blendMode !== 'normal' ? (warn.add('alcuni metodi di fusione'), 'normal') : 'normal');
      const L = mkLayer({ name: l.name || 'Livello', c, x: l.left || 0, y: l.top || 0, opacity: (l.opacity == null ? 1 : l.opacity) * inh.op, blend: bl, visible: inh.vis && !l.hidden, clip: !!l.clipping, lockAlpha: !!(l.protected && l.protected.transparency), lock: !!(l.protected && l.protected.position && l.protected.composite) });
      const mk = l.mask && l.mask.imageData ? l.mask : (l.realMask && l.realMask.imageData ? l.realMask : null);
      if (mk) { const mw = (mk.right || 0) - (mk.left || 0), mh = (mk.bottom || 0) - (mk.top || 0); if (mw > 0 && mh > 0) { const id = pixelToImageData(mk.imageData), dd = id.data; for (let j = 0; j < dd.length; j += 4) { dd[j + 3] = dd[j]; dd[j] = dd[j + 1] = dd[j + 2] = 255; } const mc = newCanvas(mw, mh); cx(mc).putImageData(id, 0, 0); L.mask = { c: mc, x: mk.left || 0, y: mk.top || 0, def: mk.defaultColor ? 255 : 0, on: !mk.disabled }; } }
      if (l.vectorMask) warn.add('maschere vettoriali');
      if (l.effects && Object.keys(l.effects).some(k => k !== 'scale' && k !== 'disabled' && l.effects[k])) warn.add('stili di livello (ombre, tracce…)');
      if (l.placedLayer) warn.add('oggetti avanzati (importati come pixel)');
      if (l.text && own) {
        try { const st = l.text.style || {}, f = fromPsName(st.font && st.font.name), col = st.fillColor || { r: 0, g: 0, b: 0 }, tr = l.text.transform || [1, 0, 0, 1, L.x, L.y], ps = (l.text.paragraphStyle || {}).justification; L.kind = 'text'; L.text = { text: l.text.text.replace(/\r/g, '\n'), family: f.family, weight: f.weight, italic: f.italic, size: st.fontSize || 48, align: ps === 'center' ? 'center' : ps === 'right' ? 'right' : 'left', color: rgb2hex(col.r, col.g, col.b), lead: st.leading && st.fontSize ? st.leading / st.fontSize : 1.2, ax: tr[4], ay: tr[5] }; loadFont(f.family); }
        catch (e) { L.kind = 'pixel'; L.text = null; }
      } else if (l.text) warn.add('testi (importati come pixel)');
      D.layers.push(L);
    }
  };
  walk(psd.children, { vis: true, op: 1 });
  if (!D.layers.length) { const c = newCanvas(D.w, D.h); if (psd.imageData) cx(c).putImageData(pixelToImageData(psd.imageData), 0, 0); D.layers.push(mkLayer({ name: 'Sfondo', c })); }
  D.active = D.layers[D.layers.length - 1].id;
  return [...warn];
}
function maskGray(M) { const w = M.c.width, h = M.c.height, c = newCanvas(w, h), id = cx(M.c).getImageData(0, 0, w, h), d = id.data; for (let j = 0; j < d.length; j += 4) { d[j] = d[j + 1] = d[j + 2] = d[j + 3]; d[j + 3] = 255; } cx(c).putImageData(id, 0, 0); return c; }
const pxOf = c => { const id = cx(c).getImageData(0, 0, c.width, c.height); return { width: id.width, height: id.height, data: id.data }; };
function docToPsd() {
  recomposite();
  const children = D.layers.map(L => {
    const o = { name: L.name, left: L.x, top: L.y, imageData: pxOf(L.c), opacity: L.opacity, blendMode: BLEND_PSD[L.blend] || 'normal', hidden: !L.visible, clipping: !!L.clip, protected: { transparency: !!L.lockAlpha, composite: !!L.lock, position: !!L.lock } };
    if (L.mask) o.mask = { left: L.mask.x, top: L.mask.y, right: L.mask.x + L.mask.c.width, bottom: L.mask.y + L.mask.c.height, imageData: pxOf(maskGray(L.mask)), defaultColor: L.mask.def ? 255 : 0, disabled: !L.mask.on };
    if (L.kind === 'text' && L.text) { const T = L.text, c = hex2rgb(T.color); o.text = { text: T.text, transform: [1, 0, 0, 1, T.ax, T.ay], antiAlias: 'smooth', style: { font: { name: psName(T) }, fontSize: T.size, fillColor: { r: c.r, g: c.g, b: c.b }, autoLeading: false, leading: T.size * (T.lead || 1.2) }, paragraphStyle: { justification: T.align } }; }
    return o;
  });
  return { width: D.w, height: D.h, children, imageData: pxOf(comp), imageResources: { versionInfo: { hasRealMergedData: true, writerName: 'fotoV', readerName: 'fotoV', fileVersion: 1 }, resolutionInfo: { horizontalResolution: D.dpi, horizontalResolutionUnit: 'PPI', widthUnit: 'Inches', verticalResolution: D.dpi, verticalResolutionUnit: 'PPI', heightUnit: 'Inches' } } };
}
// miniatura JPEG (la scrive Photoshop nell'anteprima del file)
async function thumbRaw() {
  const k = Math.min(1, 160 / Math.max(D.w, D.h)), w = Math.max(1, Math.round(D.w * k)), h = Math.max(1, Math.round(D.h * k)), c = newCanvas(w, h), x = cx(c);
  x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(comp, 0, 0, w, h);
  const b = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.85)); return { width: w, height: h, data: new Uint8Array(await b.arrayBuffer()) };
}
function psdBuffers(psd) { const seen = new Set(), add = o => { if (o && o.data && o.data.buffer) seen.add(o.data.buffer); }; for (const l of psd.children || []) { add(l.imageData); if (l.mask) add(l.mask.imageData); } add(psd.imageData); return [...seen]; }
async function psdBlob() {
  const psd = docToPsd(); try { psd.imageResources.thumbnailRaw = await thumbRaw(); } catch (e) { }
  let buf;
  if (await Work.ready()) { await loadAgPsd(); buf = (await busyJob('Salvo il file .psd', true, p => Work.call({ op: 'psdWrite', psd }, psdBuffers(psd), p))).buf; }
  else { const ag = await loadAgPsd(); await nextFrame(); buf = ag.writePsd(psd, { generateThumbnail: false, trimImageData: true }); }
  return new Blob([buf], { type: 'image/vnd.adobe.photoshop' });
}

// ---------- apri, inserisci ----------
async function fileToCanvas(f) {
  let bmp = null; try { bmp = await createImageBitmap(f, { imageOrientation: 'from-image' }); } catch (e) { try { bmp = await createImageBitmap(f); } catch (e2) { } }
  if (!bmp) { const url = URL.createObjectURL(f); try { bmp = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('immagine non leggibile')); im.src = url; }); } finally { setTimeout(() => URL.revokeObjectURL(url), 4000); } }
  const w = bmp.width || bmp.naturalWidth, h = bmp.height || bmp.naturalHeight; if (w * h > 120e6) throw new Error('immagine troppo grande per il browser');
  const c = newCanvas(w, h); cx(c).drawImage(bmp, 0, 0); if (bmp.close) bmp.close(); return c;
}
const isPsd = f => /\.(psd|psb)$/i.test(f.name) || f.type === 'image/vnd.adobe.photoshop';
const baseName = n => String(n).replace(/\.[^.]+$/, '');
async function openFiles(files, opts = {}) {
  for (const f of files) {
    try {
      if (isPsd(f)) {
        const buf = await f.arrayBuffer(); psdCheck(new Uint8Array(buf));
        let psd;
        // il modulo PSD passa prima dal controllo dell'impronta nella pagina; il lavoratore poi lo riceve dalla cache del browser
        if (await Work.ready()) { await loadAgPsd(); psd = (await busyJob('Apro ' + f.name, true, p => Work.call({ op: 'psdRead', buf }, [buf], p))).psd; }
        else { toast('Apro ' + f.name + '…', 6000); const ag = await loadAgPsd(); await nextFrame(); try { psd = ag.readPsd(buf, { skipThumbnail: true, useImageData: true, totalMemoryLimit: 1.5e9 }); } catch (err) { throw new Error(psdErr(err)); } }
        if (opts.asLayer && D) { const keep = D; psdToDoc(psd, baseName(f.name)); const c = flatten(D.layers); D = keep; placeCanvas(c, baseName(f.name)); continue; }
        const warn = psdToDoc(psd, baseName(f.name)); D.saved = { name: f.name, how: 'aperto' }; startDoc(D, 'Apertura');
        toast(warn.length ? 'Aperto. Attenzione: ' + warn.join(', ') + ' non sono supportati del tutto' : 'Aperto: ' + f.name, warn.length ? 6500 : 2600);
        continue;
      }
      if (/^image\//.test(f.type) || /\.(png|jpe?g|webp|gif|bmp|avif)$/i.test(f.name)) {
        const c = await fileToCanvas(f);
        if (opts.asLayer && D) { placeCanvas(c, baseName(f.name)); continue; }
        newDoc({ w: c.width, h: c.height, name: baseName(f.name), bg: 'none' }); D.layers.push(mkLayer({ name: 'Sfondo', c })); D.active = D.layers[0].id; startDoc(D, 'Apertura'); toast('Aperto: ' + f.name);
        continue;
      }
      toast('Formato non supportato: ' + f.name);
    } catch (e) { console.error(e); toast(e && e.message === 'annullato' ? 'Apertura annullata' : 'Non riesco ad aprire ' + f.name + ': ' + (e.message || e), 4000); }
  }
}
// inserisce come nuovo livello, ridotto se più grande del documento
function placeCanvas(c, name) {
  let src = c; const k = Math.min(1, D.w / c.width, D.h / c.height);
  if (k < 1) { src = newCanvas(Math.round(c.width * k), Math.round(c.height * k)); const x = cx(src); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, src.width, src.height); toast('Ridotto per stare nel documento: usa Modifica › Trasformazione libera per ingrandirlo'); }
  pasteF(src, name);
}
// file .psd collegato al documento: Salva lo riscrive (dove il browser lo permette)
let psdH = null, psdHPending = null;
function keepPsdH() { fdb.set('fh', psdH ? { h: psdH, name: D ? D.name : '' } : null); }
function openHandleF(f, h) { confirmCloseF(async () => { await openFiles([f], { asDoc: true }); psdH = /\.psd$/i.test(f.name) ? h : null; keepPsdH(); if (psdH && D) { D.saved = { name: h.name, how: 'file' }; updateTopBar(); updateStatusF(); } fsRemember(h, 'foto'); }); }
async function openDialogF() {
  const acc = 'image/*,.psd,.psb,.png,.jpg,.jpeg,.webp,.gif,.bmp,.avif';
  const hs = await fsPickOpen(acc, false, 'fotov-immagini', 'Immagini e documenti Photoshop');
  if (hs === 'abort') return;
  if (hs && hs.length) { let f; try { f = await hs[0].getFile(); } catch (e) { toast('Non riesco a leggere il file'); return; } openHandleF(f, hs[0]); return; }
  pickFiles(acc, false, fs => confirmCloseF(() => openFiles(fs, { asDoc: true })));
}
function placeDialogF() { pickFiles('image/*,.psd,.png,.jpg,.jpeg,.webp,.gif,.bmp,.avif', true, fs => openFiles(fs, { asLayer: true })); }
function confirmCloseF(fn) {
  if (!D || !D.dirty) { fn(); return; }
  openDialog({ title: 'Modifiche non salvate', body: `<p>L’immagine «${esc(D.name)}» ha modifiche non salvate in un file.</p>`, buttons: [{ label: 'Annulla' }, { label: 'Continua senza salvare', run: () => { closeDialog(); fn(); } }, { label: 'Salva prima (.psd)', pri: true, run: async () => { await savePSD(false); } }] });
}
function closeDocF() { confirmCloseF(() => { D = null; comp = null; PV = null; FLOAT = null; histReset(); showHome(true); refreshPanels(true); updateTopBar(); renderCtl(); scheduleSaveF(); requestDraw(); }); }

// ---------- salva, esporta ----------
async function savePSD(as) {
  if (!D) return;
  const data = async () => { toast('Preparo il file .psd…', 8000); return await psdBlob(); };
  const done = r => {
    if (!r) return false;
    if (r.handle) { psdH = r.handle; const nm = r.handle.name.replace(/\.psd$/i, ''); if (nm) D.name = nm; keepPsdH(); D.saved = { name: r.handle.name, how: 'file' }; }
    else D.saved = { name: fileSafe(D.name) + '.psd', how: 'download' };
    D.dirty = false; updateTopBar(); updateStatusF(); scheduleSaveF(); return true;
  };
  if (!as && psdH) return done(await saveFile(psdH.name, data, { handle: psdH, id: 'fotov-psd', kind: 'foto' }));
  if (FSA.can()) return done(await saveFile(fileSafe(D.name === 'Senza titolo' ? 'La mia immagine' : D.name) + '.psd', data, { id: 'fotov-psd', kind: 'foto' }));
  const go = async name => { D.name = name; updateTopBar(); return done(await saveFile(fileSafe(name) + '.psd', data)); };
  if (as || D.name === 'Senza titolo') return new Promise(res => openDialog({ title: 'Salva come .psd', body: `<div class="row"><span class="lb">Nome</span><div class="fld"><input id="svF" value="${esc(D.name === 'Senza titolo' ? 'La mia immagine' : D.name)}"></div></div><p class="note">Salva un file .psd con livelli, maschere e testi: si apre anche in Photoshop e riapre qui con File › Apri.</p>`, buttons: [{ label: 'Annulla', run: () => res(false) }, { label: 'Salva', pri: true, run: async d => { await go(d.querySelector('#svF').value.trim() || 'Senza titolo'); res(true); } }], onClose: () => res(false) }));
  return go(D.name);
}
function exportDialogF() {
  let fmt = 'png';
  openDialog({
    title: 'Esporta', body: `<div class="row"><span class="lb">Formato</span><div class="seg" id="exF"><button data-v="png" class="on">PNG</button><button data-v="jpg">JPG</button><button data-v="webp">WEBP</button><button data-v="psd">PSD</button></div></div><div class="row" id="exQr"><span class="lb">Qualità</span><input type="range" id="exQ" min="10" max="100" value="90" style="flex:1"><span id="exQv" style="width:40px;text-align:right">90</span></div><div class="row" id="exSr"><span class="lb">Dimensione</span><div class="fld"><select id="exS"><option value="1">100% · ${D.w} × ${D.h} px</option><option value="0.5">50% · ${Math.round(D.w / 2)} × ${Math.round(D.h / 2)} px</option><option value="0.25">25% · ${Math.round(D.w / 4)} × ${Math.round(D.h / 4)} px</option><option value="2">200% · ${D.w * 2} × ${D.h * 2} px</option></select></div></div><div class="row"><span class="lb">Nome file</span><div class="fld"><input id="exN" value="${esc(D.name)}"></div></div><p class="note" id="exNote">PNG mantiene la trasparenza.</p>`,
    onOpen: d => {
      const upd = () => { d.querySelector('#exQr').hidden = !(fmt === 'jpg' || fmt === 'webp'); d.querySelector('#exSr').hidden = fmt === 'psd'; d.querySelector('#exNote').textContent = ({ png: 'PNG mantiene la trasparenza.', jpg: 'JPG è il formato più leggero per le foto; la trasparenza diventa bianca.', webp: 'WEBP è leggero e mantiene la trasparenza.', psd: 'PSD conserva livelli, maschere e testi (anche per Photoshop).' })[fmt]; };
      d.querySelector('#exF').onclick = e => { const b = e.target.closest('button'); if (!b) return; fmt = b.dataset.v; d.querySelectorAll('#exF button').forEach(x => x.classList.toggle('on', x === b)); upd(); };
      d.querySelector('#exQ').oninput = e => { d.querySelector('#exQv').textContent = e.target.value; }; upd();
    },
    buttons: [{ label: 'Annulla' }, { label: 'Esporta', pri: true, run: async d => {
      const name = fileSafe(d.querySelector('#exN').value.trim() || D.name);
      try {
        if (fmt === 'psd') return await saveFile(name + '.psd', async () => { toast('Preparo il file .psd…', 8000); return await psdBlob(); }, { id: 'fotov-export', kind: 'foto' });
        const s = +d.querySelector('#exS').value, q = +d.querySelector('#exQ').value / 100;
        return await saveFile(name + '.' + fmt, async () => {
          let c = flatten(D.layers, fmt === 'jpg' ? '#ffffff' : null);
          if (s !== 1) { const n = newCanvas(Math.max(1, Math.round(D.w * s)), Math.max(1, Math.round(D.h * s))), x = cx(n); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, n.width, n.height); c = n; }
          const mime = fmt === 'jpg' ? 'image/jpeg' : fmt === 'webp' ? 'image/webp' : 'image/png';
          return await new Promise((res, rej) => c.toBlob(b => b ? res(b) : rej(new Error('conversione non riuscita')), mime, q));
        }, { id: 'fotov-export' });
      } catch (e) { console.error(e); toast('Esportazione non riuscita: ' + (e.message || e)); return false; }
    } }],
  });
}

// ---------- ponte con trattoV ----------
function fromTratto() {
  const ab = abRect(AB()), big = Math.max(ab.width, ab.height);
  const go = s => {
    const layers = P.project.layers.filter(l => l.visible && l.children.length); const w = Math.max(1, Math.round(ab.width * s)), h = Math.max(1, Math.round(ab.height * s));
    newDoc({ w, h, name: (doc && doc.name) || 'Da trattoV', bg: 'none' });
    for (const pl of layers) { const r = renderRaster(ab, s, null, [pl]), c = newCanvas(w, h); cx(c).drawImage(r, 0, 0, w, h); D.layers.push(mkLayer({ name: pl.name || 'Livello', c })); }
    if (!D.layers.length) D.layers.push(mkLayer({ name: 'Livello 1', c: newCanvas(w, h) }));
    D.active = D.layers[D.layers.length - 1].id; startDoc(D, 'Da trattoV'); toast('Tavola di trattoV aperta in fotoV: un livello per ogni livello');
  };
  confirmCloseF(() => openDialog({ title: 'Porta la tavola di trattoV', body: `<p class="note" style="margin-top:0">Ogni livello di trattoV diventa un livello di pixel in fotoV.</p><div class="row"><span class="lb">Risoluzione</span><div class="fld"><select id="ftS">${[1, 2, 3, 4].map(k => `<option value="${k}" ${k === (big < 1500 ? 2 : 1) ? 'selected' : ''}>${k}× · ${Math.round(ab.width * k)} × ${Math.round(ab.height * k)} px</option>`).join('')}</select></div></div>`, buttons: [{ label: 'Annulla' }, { label: 'Apri in fotoV', pri: true, run: d => { go(+d.querySelector('#ftS').value); } }] }));
}
function sendToTratto() { const c = flatten(D.layers), url = c.toDataURL('image/png'), name = D.name; setMode('tratto'); setTimeout(() => { placeImage(url, name, {}); toast('Immagine inserita nella tavola di trattoV'); }, 60); }

// ---------- salvataggio automatico ----------
const fdb = (() => {
  let p = null; const open = () => p || (p = new Promise(res => { try { const r = indexedDB.open('fotov', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => res(null); r.onblocked = () => res(null); } catch (e) { res(null); } }));
  const tx = async (mode, fn) => { const db = await open(); if (!db) return null; return new Promise(res => { try { const t = db.transaction('kv', mode), s = t.objectStore('kv'), q = fn(s); t.oncomplete = () => res(q && 'result' in q ? q.result : true); t.onerror = () => res(null); t.onabort = () => res(null); } catch (e) { res(null); } }); };
  return { get: k => tx('readonly', s => s.get(k)), set: (k, v) => tx('readwrite', s => s.put(v, k)), del: k => tx('readwrite', s => s.delete(k)), keys: () => tx('readonly', s => s.getAllKeys()) };
})();
const savedVer = new Map(); let saveT = null, saving = false;
scheduleSaveF = () => { clearTimeout(saveT); saveT = setTimeout(autosaveF, 2500); };
const toBlob = c => new Promise(res => c.toBlob(b => res(b), 'image/png'));
async function autosaveF() {
  saveT = null;
  if (saving) { scheduleSaveF(); return; } saving = true;
  try {
    if (!D) { await fdb.set('meta', null); return; }
    const meta = { v: 1, w: D.w, h: D.h, name: D.name, dpi: D.dpi, dirty: D.dirty, saved: D.saved || null, active: D.active, layers: [] };
    for (const L of D.layers) {
      meta.layers.push({ id: L.id, name: L.name, kind: L.kind, x: L.x, y: L.y, opacity: L.opacity, blend: L.blend, visible: L.visible, lock: L.lock, lockAlpha: L.lockAlpha, clip: L.clip, text: L.text, tgt: L.tgt, mask: L.mask ? { x: L.mask.x, y: L.mask.y, def: L.mask.def, on: L.mask.on } : null });
      const vk = L.ver + ':' + L.c.width + 'x' + L.c.height + (L.mask ? ':m' + L.mask.c.width : '');
      if (savedVer.get(L.id) !== vk) { const c = L.c, m = L.mask && L.mask.c; await fdb.set('px' + L.id, await toBlob(c)); if (m) await fdb.set('mk' + L.id, await toBlob(m)); savedVer.set(L.id, vk); }
    }
    try { meta.thumb = thumbURL(); } catch (e) { }
    await fdb.set('meta', meta);
    const ids = new Set(D.layers.map(l => l.id)), keys = await fdb.keys();
    if (keys) for (const k of keys) { const m = /^(px|mk)(\d+)$/.exec(k); if (m && !ids.has(+m[2])) await fdb.del(k); }
  } catch (e) { console.warn(e); } finally { saving = false; }
}
window.addEventListener('pagehide', () => { if (saveT) { clearTimeout(saveT); autosaveF(); } });
// anteprima e riepilogo per la schermata di benvenuto
function thumbURL() { if (!D) return null; recomposite(); const k = Math.min(1, 560 / Math.max(D.w, D.h)), w = Math.max(1, Math.round(D.w * k)), h = Math.max(1, Math.round(D.h * k)), c = newCanvas(w, h), x = cx(c); x.fillStyle = '#16171f'; x.fillRect(0, 0, w, h); x.imageSmoothingQuality = 'high'; x.drawImage(comp, 0, 0, w, h); return c.toDataURL('image/jpeg', 0.86); }
async function summary() { if (D) return { name: D.name, w: D.w, h: D.h, thumb: thumbURL() }; const m = await fdb.get('meta'); return m && m.layers && m.layers.length ? { name: m.name, w: m.w, h: m.h, thumb: m.thumb || null } : null; }
function addColors(cols) { for (const c of cols.slice().reverse()) pushRecent(c); savePrefsF(); if (live) onColors(); }
async function restoreF() {
  const meta = await fdb.get('meta'); if (!meta || !meta.layers || !meta.layers.length) return false;
  const blobCanvas = async (b, w, h) => { if (!b) return newCanvas(w || 1, h || 1); const bmp = await createImageBitmap(b); const c = newCanvas(bmp.width, bmp.height); cx(c).drawImage(bmp, 0, 0); bmp.close && bmp.close(); return c; };
  const d = newDoc({ w: meta.w, h: meta.h, name: meta.name, bg: 'none', dpi: meta.dpi });
  for (const m of meta.layers) {
    const c = await blobCanvas(await fdb.get('px' + m.id)); const L = mkLayer({ ...m, c, mask: null }); L.id = m.id; lid = Math.max(lid, m.id);
    if (m.mask) L.mask = { c: await blobCanvas(await fdb.get('mk' + m.id)), x: m.mask.x, y: m.mask.y, def: m.mask.def, on: m.mask.on };
    d.layers.push(L); savedVer.set(L.id, L.ver + ':' + L.c.width + 'x' + L.c.height + (L.mask ? ':m' + L.mask.c.width : ''));
    if (L.text) loadFont(L.text.family);
  }
  d.active = d.layers.some(l => l.id === meta.active) ? meta.active : d.layers[d.layers.length - 1].id; d.dirty = !!meta.dirty; if (meta.saved && typeof meta.saved === 'object') d.saved = { name: String(meta.saved.name || ''), how: String(meta.saved.how || '') };
  try { const fh = await fdb.get('fh'); if (fh && fh.h && fh.name === meta.name) psdHPending = fh.h; } catch (e) { }
  return true;
}

// ---------- documento attivo ----------
function startDoc(d, label) {
  D = d; srcCache = null; comp = null; PV = null; FLOAT = null; XF.on = false; histReset(label); showHome(false); psdH = psdHPending; psdHPending = null;
  if (FS.tool === 'crop') TOOLS.crop.r = docRect(); requestAnimationFrame(() => fit()); refreshPanels(true); renderCtl(); updateTopBar(); scheduleSaveF();
}
function showHome(on) { if (!el) return; el.home.hidden = !on; document.body.classList.toggle('fnodoc', !!on); }
function pasteEvent(e) {
  const dt = e.clipboardData; if (!dt) return false;
  if (clipFresh && clipF) { e.preventDefault(); if (D) pasteF(); return true; }
  const files = [...(dt.files || [])].filter(f => /^image\//.test(f.type));
  if (files.length) { e.preventDefault(); if (!D) openFiles(files, { asDoc: true }); else (async () => { try { placeCanvas(await fileToCanvas(files[0]), 'Incollato'); } catch (err) { toast('Immagine non leggibile'); } })(); return true; }
  if (clipF && D) { e.preventDefault(); pasteF(); return true; }
  return false;
}
async function pasteCmd() {
  if (clipFresh && clipF) { pasteF(); return; }
  try { const items = await navigator.clipboard.read(); for (const it of items) { const t = it.types.find(x => /^image\//.test(x)); if (t) { const b = await it.getType(t); placeCanvas(await fileToCanvas(new File([b], 'incollato.png', { type: t })), 'Incollato'); return; } } } catch (e) { }
  if (clipF) pasteF(); else toast('Gli appunti non contengono un’immagine: usa ' + MODK + '+V');
}
FCMD.paste = { run: () => pasteCmd(), en: has };

// ---------- avvio ----------
let inited = false, restoredOnce = false;
function initDom() {
  el = { vp: $('#fvp'), cv: $('#fcv'), ov: $('#fov'), text: $('#ftext'), ctl: $('#fctl'), tools: $('#ftools'), tgrid: $('#ftgrid'), panels: $('#fpanels'), status: $('#fstatus'), fg: $('#fFg'), bgc: $('#fBg'), swap: $('#fSwap'), def: $('#fDef'), home: $('#fhome') };
  el.cv.x2 = el.cv.getContext('2d', { willReadFrequently: true });
  loadPrefsF(); bindInput(); buildToolbarF(); bindToolbarF(); bindCtlF(); bindLayersF(); bindSidePanels();
  const zi = $('#fzoomIn'); zi.addEventListener('change', () => { const v = numIn(zi.value.replace('%', '')); if (v > 0) zoomAt(v / 100); else updateStatusF(); });
  zi.addEventListener('keydown', e => { if (e.key === 'Enter') zi.blur(); });
  $('#fzOut').onclick = () => zoomStepF(-1); $('#fzPlus').onclick = () => zoomStepF(1);
  el.home.addEventListener('click', e => { const b = e.target.closest('[data-home]'); if (!b) return; runF({ new: 'newDoc', open: 'open', tratto: 'fromTratto' }[b.dataset.home]); });
  el.text.addEventListener('input', () => TXT.place());
  el.text.addEventListener('keydown', e => { if (e.key === 'Escape' || ((e.ctrlKey || e.metaKey) && e.key === 'Enter')) { e.preventDefault(); e.stopPropagation(); TXT.commit(); } });
  el.text.addEventListener('blur', () => setTimeout(() => { const a = document.activeElement; if (TXT.L && a !== el.text && !(a && a.closest && (a.closest('#fctl') || a.closest('.fontpop') || a.closest('.fcpop'))) && !$('.fontpop') && !cpop) TXT.commit(); }, 150));
  new ResizeObserver(() => { if (live) { requestDraw(); if (D && !V.fitted) { V.fitted = true; fit(); } } }).observe(el.vp);
  window.addEventListener('keyup', e => { if (live) keyup(e); });
  window.addEventListener('blur', () => { spaceF = false; clipFresh = false; });
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { if (D) setTimeout(rerenderTexts, 30); });
  onColors(); updateToolbarF(); renderCtl(); setToolF(FS.tool);
}
async function activate() {
  if (!inited) { initDom(); inited = true; }
  live = true; startAnts(); updateTopBar(); onColors(); renderCtl(); updateToolbarF();
  if (!D && !restoredOnce) { restoredOnce = true; try { if (await restoreF()) { startDoc(D, 'Ripristinato'); toast('Ho riaperto la tua immagine da dove l’avevi lasciata'); } } catch (e) { console.warn('ripristino fotoV non riuscito', e); D = null; } }
  showHome(!D); refreshPanels(true); requestDraw();
  requestAnimationFrame(() => { if (D) fit(); });
}
function deactivate() { if (!inited) return; if (TXT.L) TXT.commit(); if (XF.on) XF.commit(); if (fdlgState) fdlgState.cancel(); closeColorPop(); cancelOpF(); live = false; stopAnts(); }
function renameDoc() { if (!D) return; openDialog({ title: 'Nome dell’immagine', body: `<div class="row"><span class="lb">Nome</span><div class="fld"><input id="rnD" value="${esc(D.name)}"></div></div>`, buttons: [{ label: 'Annulla' }, { label: 'Rinomina', pri: true, run: d => { const v = d.querySelector('#rnD').value.trim(); if (v) { D.name = v; markDirty(); updateTopBar(); } } }] }); }
function drop(files) { if (!files.length) return; if (!D) openFiles(files.slice(0, 1), { asDoc: true }); else openFiles(files, { asLayer: true }); }
const test = { FCMD, get D() { return D; }, set D(v) { D = v; }, frame, invalidate, Work, get ADJS() { return ADJS; }, get FLOAT() { return FLOAT; }, kernRun, psdCheck, FS, TOOLS, HIST, V, newDoc, startDoc, setToolF, runF, undo, redo, goHist, stateOp, recomposite, get comp() { return comp; }, flatten, mkLayer, newCanvas, cx, psdBlob, openFiles, docToPsd, psdToDoc, loadAgPsd, adjustDialog, quickAdjust, ADJ, FIL, setSelection, mkSel, rectMask, fillSel, layerViaCopy, addMask, mergeDown, healRegion, subjectMask, removeBackground, resizeImage, canvasSize, rotateCanvas, cropTo, XF, TXT, fit, zoomAt, d2s, s2d, autosaveF, restoreF, fdb, fromTratto, sendToTratto, selFromLayer, modifySel, strokeSel, colorRangeMask, get fdlg() { return fdlgState; }, renderText, AL };
return { activate, deactivate, summary, addColors, openHandle: openHandleF, flush: () => { clearTimeout(saveT); saveT = null; return autosaveF(); }, dirty: () => !!(D && D.dirty), pending: () => !!saveT, tools: () => Object.keys(TOOLS).map(id => ({ id, label: TOOLS[id].label, sc: TOOLS[id].sc })), setTool: id => setToolF(id), keydown: e => live ? keydown(e) : false, menus: () => FMENUS, cmd: id => FCMD[id], run: runF, undo: () => runF('undo'), redo: () => runF('redo'), exportDoc: () => runF(D ? 'export' : 'open'), rename: renameDoc, drop, paste: e => live ? pasteEvent(e) : false, copied: () => { clipFresh = true; }, layout: () => { if (D) requestDraw(); }, refit: () => { if (D) fit(); }, test, get live() { return live; } };
})();

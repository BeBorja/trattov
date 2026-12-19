// ===== trattoV — file, font, esportazione, avvio =====
const LIBS = /*LIBS_JSON*/;
const GFONTS = `/*GFONTS*/`;
const GF = new Map();
for (const line of GFONTS.split('\n')) { if (!line) continue; const [n, w, i] = line.split('|'); GF.set(n, { w, i: i === '1' }); }
const PRELOADED = new Set(['Inter', 'Space Grotesk']);
const loadedFonts = new Set(), previewed = new Set();
let localFamilies = null;
function gfFam(name) { return encodeURIComponent(name).replace(/%20/g, '+'); }
function gfUrl(name, text) {
  if (text) return `https://fonts.googleapis.com/css2?family=${gfFam(name)}&text=${encodeURIComponent(text)}`;
  const f = GF.get(name); let spec = '';
  if (f && f.w) {
    if (f.w.includes('..')) spec = f.i ? `:ital,wght@0,${f.w};1,${f.w}` : `:wght@${f.w}`;
    else { const ws = f.w.split(',').filter(Boolean); spec = f.i ? ':ital,wght@' + ws.map(w => '0,' + w).concat(ws.map(w => '1,' + w)).join(';') : ':wght@' + ws.join(';'); }
  }
  return `https://fonts.googleapis.com/css2?family=${gfFam(name)}${spec}&display=swap`;
}
function addCss(href) { return new Promise(res => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; l.onload = () => res(true); l.onerror = () => { l.remove(); res(false); }; document.head.appendChild(l); }); }
async function loadFont(name) {
  if (!name || loadedFonts.has(name)) return; loadedFonts.add(name);
  if (!GF.has(name)) return;
  let ok = await addCss(gfUrl(name));
  if (!ok) ok = await addCss(`https://fonts.googleapis.com/css2?family=${gfFam(name)}&display=swap`);
  if (ok) { try { await document.fonts.load(`400 24px "${name}"`); } catch (e) { } fontsChanged(); }
}
function loadPreview(name) { if (loadedFonts.has(name) || PRELOADED.has(name) || previewed.has(name) || !GF.has(name)) return; previewed.add(name); addCss(gfUrl(name, name)); }
let fcT = null;
function fontsChanged() { clearTimeout(fcT); fcT = setTimeout(refreshFontsIn, 80); }
function refreshFontsIn() {
  P.project.getItems({ class: P.PointText }).forEach(t => { const ff = t.fontFamily; t.fontFamily = ff + ' '; t.fontFamily = ff; if (t.data.area) rewrap(t); });
  if (TextEd.item) TextEd.place(); requestRender();
}
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', fontsChanged);
function docFontNames() { return [...new Set(P.project.getItems({ class: P.PointText }).map(t => famName(t.fontFamily)))].sort(); }
function loadDocFonts() { docFontNames().forEach(loadFont); }
function fontAvailable(name) {
  const t = 'mmmmmmmmmmlli1WQ@#ÀÉ'; const w = f => { measureCtx.font = `72px ${f}`; return measureCtx.measureText(t).width; };
  return ['monospace', 'serif', 'sans-serif'].some(b => w(`"${name.replace(/"/g, '')}", ${b}`) !== w(b));
}
async function listLocalFonts() {
  if (!window.queryLocalFonts) { toast('Questo browser non permette di elencare i font: scrivi il nome del font nella ricerca'); localFamilies = []; return; }
  try { const fonts = await window.queryLocalFonts(); localFamilies = [...new Set(fonts.map(f => f.family))].sort(); if (!localFamilies.length) toast('Nessun font restituito dal sistema'); }
  catch (e) { localFamilies = []; toast('Elenco dei font non consentito qui: scrivi il nome del font installato nella ricerca'); }
}
function b64(buf) { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }
function b64ToBuf(s) { const bin = atob(s); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; }
function fontMime(n) { n = n.toLowerCase(); return n.endsWith('.woff2') ? 'font/woff2' : n.endsWith('.woff') ? 'font/woff' : n.endsWith('.otf') ? 'font/otf' : 'font/ttf'; }
async function uploadFontFiles(files) {
  for (const f of files) {
    try {
      const buf = await f.arrayBuffer();
      const fam = f.name.replace(/\.(ttf|otf|woff2?)$/i, '').replace(/[-_ ]+(regular|bold|italic|light|medium|black|thin|semibold|extrabold|extralight|book|roman)$/i, '').replace(/[-_]+/g, ' ').trim() || 'Font caricato';
      const face = new FontFace(fam, buf); await face.load(); document.fonts.add(face);
      if (!docFonts.some(x => x.family === fam && x.size === buf.byteLength)) docFonts.push({ family: fam, data: b64(buf), mime: fontMime(f.name), size: buf.byteLength });
      loadedFonts.add(fam); toast(`Font «${fam}» pronto da usare`);
      if (textItems().length) setTextProp('family', fam); else { st.text.family = fam; refreshUI(false); }
      setDirty(true); scheduleAutosave();
    } catch (e) { console.error(e); toast('File font non valido: ' + f.name); }
  }
}
function registerDocFonts() {
  for (const f of docFonts) { try { const face = new FontFace(f.family, b64ToBuf(f.data)); face.load().then(x => { document.fonts.add(x); loadedFonts.add(f.family); fontsChanged(); }).catch(() => { }); } catch (e) { } }
}

// ---------- scelta file ----------
const fin = $('#fin');
function pickFiles(accept, multiple, cb) { fin.value = ''; fin.accept = accept; fin.multiple = multiple; fin.onchange = () => { const fs = [...fin.files]; fin.value = ''; if (fs.length) cb(fs); }; fin.click(); }
async function openFileDialog() {
  const acc = '.json,.tratto,.trattov,.svg,.pdf,.ai,image/png,image/jpeg,image/webp,image/gif';
  const hs = await fsPickOpen(acc, false, 'trattov-progetti', 'Disegni, immagini e PDF');
  if (hs === 'abort') return;
  if (hs && hs.length) { let f; try { f = await hs[0].getFile(); } catch (e) { toast('Non riesco a leggere il file'); return; } confirmDiscard(() => openWithHandle(f, hs[0])); return; }
  pickFiles(acc, false, fs => confirmDiscard(() => importFiles(fs, { asDoc: true })));
}
function placeDialog() { pickFiles('.svg,.pdf,.ai,image/png,image/jpeg,image/webp,image/gif', true, fs => importFiles(fs, {})); }
function pickFontFile() { pickFiles('.ttf,.otf,.woff,.woff2', true, uploadFontFiles); }
function confirmDiscard(fn) {
  if (!dirty) { fn(); return; }
  openDialog({ title: 'Modifiche non salvate', body: `<p>Il documento «${esc(doc.name)}» ha modifiche non salvate in un file.</p>`, buttons: [{ label: 'Annulla' }, { label: 'Continua senza salvare', run: () => { closeDialog(); fn(); } }, { label: 'Salva prima', pri: true, run: async () => { await saveProject(); } }] });
}
const readDataURL = f => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsDataURL(f); });
async function importFiles(files, opts = {}) {
  for (const f of files) {
    const n = f.name.toLowerCase(), base = f.name.replace(/\.[^.]+$/, '');
    try {
      if (n.endsWith('.json') || n.endsWith('.tratto') || n.endsWith('.trattov')) { const o = JSON.parse(await f.text()); if (o && o.format === 'tratto') { loadProject(o); if (!o.doc || !o.doc.name) doc.name = base.replace(/\.trattov?$/i, ''); if (opts.asDoc) saveInfo = { name: f.name, how: 'aperto' }; setDirty(false); updateDocName(); toast('Aperto: ' + doc.name); } else toast('Questo file JSON non è un documento di trattoV'); continue; }
      if (n.endsWith('.eps') || n.endsWith('.ps')) { toast('I file EPS non si possono leggere nel browser: salvali come PDF o SVG e riprova'); continue; }
      if (n.endsWith('.svg') || f.type === 'image/svg+xml') { placeSVGString(await f.text(), base, opts); continue; }
      if (n.endsWith('.pdf') || n.endsWith('.ai')) { await placePDF(await f.arrayBuffer(), base, Object.assign({}, opts, { ai: n.endsWith('.ai') })); continue; }
      if (/^image\//.test(f.type) || /\.(png|jpe?g|gif|webp|bmp)$/.test(n)) { await placeImage(await readDataURL(f), base, opts); continue; }
      if (/\.(ttf|otf|woff2?)$/.test(n)) { await uploadFontFiles([f]); continue; }
      toast('Formato non supportato: ' + f.name);
    } catch (e) { console.error(e); toast('Non riesco a leggere ' + f.name + (e && e.message ? ': ' + e.message : '')); }
  }
}
function placeAt(item, opts, label) {
  const ab = abRect(AB());
  if (!opts.asDoc) {
    const b = item.bounds;
    if (b.width > ab.width * 1.001 || b.height > ab.height * 1.001) { item.scale(Math.min(ab.width / b.width, ab.height / b.height)); toast('Ridotto per stare nella tavola · Oggetto › Adatta alla tavola per riempirla'); }
    item.position = opts.at && ab.contains(opts.at) ? opts.at : ab.center;
  }
  activeLayer().addChild(item);
  ensureUid(item); setSel([item]); commit(label);
}
function placeImage(url, name, opts = {}) {
  return new Promise(res => {
    const r = new P.Raster({ source: url, insert: false });
    r.onLoad = () => {
      r.onLoad = null;
      if (opts.asDoc) newDocument({ name, units: 'px', w: r.width, h: r.height });
      if (!layerWritable()) { res(null); return; }
      if (name) r.name = name;
      if (opts.scale) r.scale(opts.scale);
      if (opts.asDoc) r.position = abRect(AB()).center;
      placeAt(r, opts, 'Inserisci immagine'); res(r);
    };
    r.onError = () => { toast('Immagine non leggibile'); res(null); };
  });
}
function parseLen(v) { if (!v) return null; const m = String(v).trim().match(/^([\d.]+)\s*(px|pt|pc|mm|cm|in|%)?$/i); if (!m) return null; const u = (m[2] || 'px').toLowerCase(); if (u === '%') return null; return +m[1] * ({ px: 1, pt: 1, pc: 12, mm: 72 / 25.4, cm: 72 / 2.54, in: 72 })[u]; }
function inlineCss(root) {
  const host = document.createElement('div'); host.style.cssText = 'position:fixed;left:-99999px;top:0;width:10px;height:10px;overflow:hidden';
  const clone = document.importNode(root, true); host.appendChild(clone); document.body.appendChild(host);
  try {
    const PROPS = ['fill', 'fill-opacity', 'fill-rule', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-linecap', 'stroke-linejoin', 'stroke-miterlimit', 'stroke-dasharray', 'opacity', 'stop-color', 'stop-opacity', 'font-family', 'font-size', 'font-weight', 'font-style', 'text-anchor'];
    for (const el of clone.querySelectorAll('*')) {
      const tag = el.localName; if (tag === 'style' || tag === 'title' || tag === 'desc' || tag === 'metadata') continue;
      const cs = getComputedStyle(el);
      for (const p of PROPS) { const v = cs.getPropertyValue(p); if (v && v !== 'none' || p === 'fill' || p === 'stroke') { if (v) el.setAttribute(p, v); } }
      if (cs.getPropertyValue('display') === 'none') el.setAttribute('display', 'none');
      el.removeAttribute('class'); el.removeAttribute('style');
    }
    clone.querySelectorAll('style').forEach(s => s.remove());
    return clone;
  } catch (e) { console.warn(e); return root; } finally { host.remove(); }
}
// ---------- pulizia degli SVG (un SVG ricevuto da altri può nascondere codice) ----------
const SVG_NS = 'http://www.w3.org/2000/svg';
const SVG_DROP = new Set(['script', 'foreignobject', 'iframe', 'object', 'embed', 'audio', 'video', 'canvas', 'handler', 'listener', 'set', 'animate', 'animatemotion', 'animatetransform', 'animatecolor', 'discard', 'mpath', 'cursor', 'font-face-uri', 'feimage']);
const SVG_SAFE_IMG = /^data:image\/(png|jpe?g|gif|webp|bmp|avif);/i;
function sanitizeSVG(root) {
  let removed = 0;
  const walk = el => {
    for (const ch of [...el.children]) {
      const name = (ch.localName || '').toLowerCase(), ns = ch.namespaceURI;
      // fuori dallo spazio SVG resta solo ciò che non viene mostrato (metadati degli editor)
      const foreign = ns && ns !== SVG_NS && /xhtml|mathml/i.test(ns);
      if (SVG_DROP.has(name) || foreign) { ch.remove(); removed++; continue; }
      if (name === 'a') { const g = root.ownerDocument.createElementNS(SVG_NS, 'g'); for (const at of [...ch.attributes]) if (!/href$/i.test(at.name)) g.setAttribute(at.name, at.value); while (ch.firstChild) g.appendChild(ch.firstChild); ch.replaceWith(g); clean(g); walk(g); continue; }
      clean(ch); walk(ch);
    }
  };
  const clean = el => {
    for (const at of [...el.attributes]) {
      const n = at.name.toLowerCase(), v = at.value.trim();
      if (n.startsWith('on')) { el.removeAttribute(at.name); removed++; continue; }
      if (n === 'href' || n.endsWith(':href') || n === 'src') {
        const img = (el.localName || '').toLowerCase() === 'image';
        if (!(v.startsWith('#') || (img && SVG_SAFE_IMG.test(v)))) { el.removeAttribute(at.name); removed++; }
        continue;
      }
      if (/url\(/i.test(v)) { const c = v.replace(/url\((?!\s*['"]?\s*#)[^)]*\)/gi, 'none'); if (c !== v) { el.setAttribute(at.name, c); removed++; } }
    }
    if ((el.localName || '').toLowerCase() === 'style') { const t = el.textContent || ''; const c = t.replace(/@import[^;]*;?/gi, '').replace(/url\(\s*['"]?\s*(javascript|https?|\/\/)[^)]*\)/gi, 'none'); if (c !== t) { el.textContent = c; removed++; } }
  };
  clean(root); walk(root);
  return removed;
}
function importSVGItem(text) {
  const d = new DOMParser().parseFromString(text, 'image/svg+xml'); let root = d.documentElement;
  if (!root || d.getElementsByTagName('parsererror').length || root.localName !== 'svg') throw new Error('file SVG non valido');
  const removed = sanitizeSVG(root); if (removed) console.info('SVG ripulito: elementi o attributi rimossi', removed);
  const vb = (root.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
  const W = parseLen(root.getAttribute('width')), H = parseLen(root.getAttribute('height'));
  const hasVb = vb.length === 4 && vb[2] > 0 && vb[3] > 0;
  const k = hasVb && W ? W / vb[2] : 1;
  const w = hasVb ? vb[2] * k : (W || 0), h = hasVb ? vb[3] * (H && hasVb ? H / vb[3] : k) : (H || 0);
  if (root.querySelector('style')) root = inlineCss(root);
  root.setAttribute('overflow', 'visible'); root.removeAttribute('width'); root.removeAttribute('height');
  const item = P.project.importSVG(root, { expandShapes: true, insert: false });
  if (!item) throw new Error('il file non contiene grafica');
  if (Math.abs(k - 1) > 1e-6) item.scale(k, new P.Point(0, 0));
  (function walk(i) { if (i.data) { i.data = {}; } if (i.children) i.children.forEach(walk); })(item);
  return { item, w, h };
}
function placeSVGString(text, name, opts = {}) {
  const { item, w, h } = importSVGItem(text);
  if (opts.asDoc) newDocument({ name, units: doc.units === 'px' ? 'px' : 'mm', w: w || item.bounds.width, h: h || item.bounds.height });
  if (!layerWritable()) return null;
  if (name) item.name = name;
  placeAt(item, opts, 'Inserisci ' + (opts.fromPdf ? 'PDF' : 'SVG'));
  return item;
}
// librerie: dal CDN a versione fissa, ognuna con la sua impronta (SRI): se il file fosse alterato il browser lo rifiuta
function loadScript(src, integrity) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; if (integrity) { s.integrity = integrity; s.crossOrigin = 'anonymous'; } s.onload = () => res(); s.onerror = () => { s.remove(); rej(new Error('impossibile caricare ' + src)); }; document.head.appendChild(s); }); }
const libP = {};
function loadLib(k) { const L = LIBS[k]; return libP[k] || (libP[k] = loadScript(L.src, L.sri).catch(e => { libP[k] = null; throw e; })); }
function askPage(n) {
  return new Promise(res => openDialog({
    title: 'Quale pagina?', body: `<p class="note">Il file ha ${n} pagine o tavole.</p><div class="row"><span class="lb">Pagina</span><div class="fld"><input id="pgN" value="1" inputmode="numeric"></div></div>`,
    buttons: [{ label: 'Annulla', run: () => res(0) }, { label: 'Inserisci', pri: true, run: d => res(clamp(Math.round(numIn(d.querySelector('#pgN').value)) || 1, 1, n)) }], onClose: () => res(0)
  }));
}
async function placePDF(buf, name, opts = {}) {
  toast('Lettura del file in corso…', 15000);
  let pdf;
  const isAI = !!opts.ai, head = new TextDecoder('latin1').decode(new Uint8Array(buf, 0, Math.min(8, buf.byteLength)));
  if (isAI && head.startsWith('%!PS')) throw new Error('è un file .ai di una versione vecchia di Illustrator: aprilo in Illustrator e salvalo come .ai con «Crea file compatibile con PDF», oppure come PDF o SVG');
  try { pdf = await pdfOpenDoc(buf); }
  catch (e) { throw new Error(/caricare/.test(e && e.message || '') ? e.message : isAI ? 'questo file .ai non contiene la parte PDF: in Illustrator salvalo con «Crea file compatibile con PDF», oppure come PDF o SVG' : 'PDF non leggibile'); }
  // .ai salvato senza la parte PDF: dentro c'è solo l'avviso in inglese di Illustrator
  if (isAI) {
    let t = ''; try { const pg1 = await pdf.getPage(1), tc = await pg1.getTextContent(); t = tc.items.map(i => i.str).join(' '); } catch (e) { }
    if (/without PDF Content|PDF Compatible File/i.test(t)) { try { pdf.loadingTask.destroy(); } catch (e) { } throw new Error('questo file .ai è stato salvato senza «Crea file compatibile con PDF»: in Illustrator salvalo di nuovo con quell’opzione attiva, oppure come PDF o SVG'); }
  }
  try {
    let pageNo = 1; if (pdf.numPages > 1) { pageNo = await askPage(pdf.numPages); if (!pageNo) { toast('Inserimento annullato', 1200); return; } }
    const page = await pdf.getPage(pageNo);
    try {
      const svg = await pdfPageToSvg(page);
      placeSVGString(svg, name, Object.assign({}, opts, { fromPdf: true }));
      toast(`Inserito «${name}» come grafica vettoriale`, 2200);
    } catch (e) {
      console.warn('Vettoriale non riuscito, uso immagine', e);
      const scale = 300 / 72, v2 = page.getViewport({ scale }); const c = document.createElement('canvas'); c.width = Math.round(v2.width); c.height = Math.round(v2.height);
      await page.render({ canvasContext: c.getContext('2d'), viewport: v2, annotationMode: 0 }).promise;
      await placeImage(c.toDataURL('image/png'), name, Object.assign({}, opts, { scale: 1 / scale }));
      toast('Inserito come immagine ad alta risoluzione (la grafica vettoriale non era leggibile)', 3500);
    }
  } finally { try { (pdf.loadingTask || pdf).destroy(); } catch (e) { } }
}

// ---------- documento ----------
const SAMPLE_V = 2;
function projectData() { return { format: 'tratto', app: 'trattoV', version: 1, sampleV: SAMPLE_V, doc, fonts: docFonts, layers: layersJSON(), active: P.project.layers.indexOf(activeLayer()) }; }
function fileSafe(s) { return String(s).replace(/[^\p{L}\p{N} ._-]+/gu, ' ').replace(/\s+/g, ' ').trim() || 'disegno'; }
function newDocument(o) {
  if (TextEd.item) TextEd.end(false);
  doc = makeDoc(o); docFonts = []; P.project.clear(); layerCount = 0; newLayer('Livello 1');
  sel = []; direct = false; st.lastTx = null; resetHistory(); fitBoard(); refreshUI(true); scheduleAutosave();
  FSA.proj = null; keepProjHandle(); saveInfo = { name: '', how: '' }; updateDocName(); setDirty(false);
}
function loadProject(o) {
  if (TextEd.item) TextEd.end(false);
  doc = Object.assign(makeDoc(), o.doc || {});
  if (!Array.isArray(doc.artboards) || !doc.artboards.length) doc.artboards = makeDoc().artboards;
  if (!Array.isArray(doc.guides)) doc.guides = []; if (!Array.isArray(doc.swatches)) doc.swatches = DEFAULT_SWATCHES.slice();
  if (!UNITS[doc.units]) doc.units = 'px'; doc.active = clamp(doc.active | 0, 0, doc.artboards.length - 1);
  docFonts = Array.isArray(o.fonts) ? o.fonts : []; registerDocFonts();
  P.project.clear(); layerCount = 0;
  if (o.layers) P.project.importJSON(o.layers);
  fixLayers();
  const al = P.project.layers[clamp(o.active | 0, 0, P.project.layers.length - 1)]; al && al.activate();
  P.project.deselectAll(); sel = []; direct = false; st.lastTx = null;
  loadDocFonts(); resetHistory(); fitBoard(); refreshUI(true);
  FSA.proj = null; projSeq++; saveInfo = { name: '', how: '' };
}
async function saveProject(as) {
  if (TextEd.item) TextEd.end(true);
  const data = () => new Blob([JSON.stringify(projectData())], { type: 'application/json' });
  const done = (r, fname) => {
    if (!r) return false;
    if (r.handle) { FSA.proj = r.handle; const nm = r.handle.name.replace(/(\.trattov)?\.json$|\.trattov?$/i, ''); if (nm) doc.name = nm; keepProjHandle(); saveInfo = { name: r.handle.name, how: 'file' }; }
    else saveInfo = { name: fname || fileSafe(doc.name) + '.trattov.json', how: 'download' };
    setDirty(false); updateDocName(); scheduleAutosave(); return true;
  };
  // già legato a un file: Salva lo riscrive senza chiedere niente
  if (!as && FSA.proj) return done(await saveFile(FSA.proj.name, data, { handle: FSA.proj, id: 'trattov-progetti', kind: 'tratto' }));
  // finestra del sistema: nome e cartella li scegli lì
  if (FSA.can()) { const base = doc.name === 'Esempio' || doc.name === 'Senza titolo' ? 'Il mio disegno' : doc.name, fn = fileSafe(base) + '.trattov.json'; return done(await saveFile(fn, data, { id: 'trattov-progetti', kind: 'tratto' }), fn); }
  const go = async name => { doc.name = name; const fn = fileSafe(name) + '.trattov.json'; return done(await saveFile(fn, data()), fn); };
  if (as || doc.name === 'Senza titolo' || doc.name === 'Esempio') {
    return new Promise(res => openDialog({
      title: 'Salva con nome', body: `<div class="row"><span class="lb">Nome</span><div class="fld"><input id="svN" value="${esc(doc.name === 'Esempio' ? 'Il mio disegno' : doc.name)}"></div></div><p class="note">Scarica un file .trattov.json: lo riapri con File › Apri e conserva livelli, tavole e font caricati.</p>`,
      buttons: [{ label: 'Annulla', run: () => res(false) }, { label: 'Salva', pri: true, run: async d => { await go(d.querySelector('#svN').value.trim() || 'Senza titolo'); res(true); } }], onClose: () => res(false)
    }));
  }
  return go(doc.name);
}
// ---------- file sul computer: finestra «Salva con nome» del sistema dove il browser la permette ----------
// Chrome ed Edge (anche come app installata) aprono la finestra del sistema: scegli nome e cartella, poi
// Salva riscrive lo stesso file. Dove non c'è (Safari, Firefox, dentro Claude) il file va nei Download.
const FSA = {
  off: false, proj: null, hinted: false,
  top() { try { return window.self === window.top; } catch (e) { return false; } },
  can() { return !this.off && typeof window.showSaveFilePicker === 'function' && window.isSecureContext && this.top(); },
  canOpen() { return !this.off && typeof window.showOpenFilePicker === 'function' && window.isSecureContext && this.top(); }
};
const FS_MIME = { json: 'application/json', trattov: 'application/json', tratto: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', avif: 'image/avif', bmp: 'image/bmp', pdf: 'application/pdf', ai: 'application/pdf', zip: 'application/zip', psd: 'image/vnd.adobe.photoshop', psb: 'image/vnd.adobe.photoshop', ttf: 'font/ttf', otf: 'font/otf', woff: 'font/woff', woff2: 'font/woff2' };
const FS_DESC = { json: 'Progetto trattoV', svg: 'Immagine SVG', png: 'Immagine PNG', jpg: 'Immagine JPEG', jpeg: 'Immagine JPEG', webp: 'Immagine WebP', pdf: 'Documento PDF', zip: 'Archivio ZIP', psd: 'Documento Photoshop' };
function fsTypes(name) { const m = /\.([a-z0-9]+)$/i.exec(name || ''), e = m && m[1].toLowerCase(); return e && FS_MIME[e] ? [{ description: FS_DESC[e] || e.toUpperCase(), accept: { [FS_MIME[e]]: ['.' + e] } }] : undefined; }
function fsAccept(accept, desc) {
  const acc = {}, put = (mm, e) => { (acc[mm] = acc[mm] || []); if (!acc[mm].includes(e)) acc[mm].push(e); };
  for (const a of String(accept).split(',').map(x => x.trim().toLowerCase()).filter(Boolean)) {
    if (a.startsWith('.')) put(FS_MIME[a.slice(1)] || 'application/octet-stream', a);
    else if (a === 'image/*') ['png', 'jpg', 'jpeg', 'webp', 'gif', 'avif', 'bmp'].forEach(e => put(FS_MIME[e], '.' + e));
    else Object.keys(FS_MIME).filter(e => FS_MIME[e] === a).forEach(e => put(a, '.' + e));
  }
  return [{ description: desc || 'File supportati', accept: acc }];
}
async function fsPickSave(name, id) {
  if (!FSA.can()) return null;
  try { return await window.showSaveFilePicker({ suggestedName: name, id, types: fsTypes(name) }); }
  catch (e) { if (e && e.name === 'AbortError') return 'abort'; console.warn('Finestra di salvataggio non disponibile:', e); FSA.off = true; return null; }
}
async function fsPickOpen(accept, multiple, id, desc) {
  if (!FSA.canOpen()) return null;
  try { return await window.showOpenFilePicker({ id, multiple: !!multiple, types: fsAccept(accept, desc) }); }
  catch (e) { if (e && e.name === 'AbortError') return 'abort'; console.warn('Finestra di apertura non disponibile:', e); FSA.off = true; return null; }
}
async function fsPerm(h, mode = 'readwrite') {
  try { if (!h.queryPermission) return true; if ((await h.queryPermission({ mode })) === 'granted') return true; return (await h.requestPermission({ mode })) === 'granted'; } catch (e) { return false; }
}
async function fsWrite(h, blob) { const w = await h.createWritable(); try { await w.write(blob); await w.close(); } catch (e) { try { await w.abort(); } catch (_) { } throw e; } }
// file aperti o salvati di recente, per riaprirli dalla schermata di benvenuto
const Recent = (() => {
  let dbp = null;
  const open = () => dbp || (dbp = new Promise(res => { try { const r = indexedDB.open('trattov-files', 1); r.onupgradeneeded = () => r.result.createObjectStore('r', { keyPath: 'k' }); r.onsuccess = () => res(r.result); r.onerror = () => res(null); r.onblocked = () => res(null); } catch (e) { res(null); } }));
  const tx = async (mode, fn) => { const db = await open(); if (!db) return null; return new Promise(res => { try { const t = db.transaction('r', mode), q = fn(t.objectStore('r')); t.oncomplete = () => res(q && 'result' in q ? q.result : true); t.onerror = () => res(null); t.onabort = () => res(null); } catch (e) { res(null); } }); };
  return {
    async list(kind) { const all = await tx('readonly', s => s.getAll()); return (Array.isArray(all) ? all : []).filter(e => !kind || e.kind === kind).sort((a, b) => b.t - a.t); },
    async add(h, kind) { await tx('readwrite', s => s.put({ k: kind + ':' + h.name, kind, name: h.name, t: Date.now(), h })); const l = await this.list(kind); for (const e of l.slice(6)) await this.del(e.k); if (typeof Home !== 'undefined' && Home.recentChanged) Home.recentChanged(); },
    del(k) { return tx('readwrite', s => s.delete(k)); },
    get(k) { return tx('readonly', s => s.get(k)); }
  };
})();
function fsRemember(h, kind) { if (h && kind && FSA.canOpen()) Recent.add(h, kind).catch(() => { }); }
async function openRecent(k) {
  const e = await Recent.get(k); if (!e || !e.h) { toast('File non disponibile'); return; }
  const rw = e.kind === 'tratto' ? /\.json$|\.trattov?$/i.test(e.name) : /\.psd$/i.test(e.name);
  if (!(await fsPerm(e.h, rw ? 'readwrite' : 'read'))) { toast('Serve il permesso per aprire «' + e.name + '»'); return; }
  let f; try { f = await e.h.getFile(); } catch (err) { toast('Non trovo più «' + e.name + '»: forse è stato spostato o rinominato'); Recent.del(k); if (Home.recentChanged) Home.recentChanged(); return; }
  if (e.kind === 'foto') { setMode('foto'); Foto.openHandle(f, e.h); }
  else { setMode('tratto'); confirmDiscard(() => openWithHandle(f, e.h)); }
}
let projSeq = 0;
async function openWithHandle(f, h) {
  const s0 = projSeq; await importFiles([f], { asDoc: true });
  if (projSeq !== s0 && /\.json$|\.trattov?$/i.test(f.name)) { FSA.proj = h; keepProjHandle(); saveInfo = { name: h.name, how: 'file' }; setDirty(false); updateDocName(); }
  fsRemember(h, 'tratto');
}
function keepProjHandle() { idb.set('projHandle', FSA.proj ? { h: FSA.proj, name: doc.name } : null).catch(() => { }); }
let dlApi = null;
// data può essere il file o una funzione che lo prepara: così la finestra del sistema si apre subito, prima del lavoro
async function saveFile(name, data, opts = {}) {
  let h = opts.handle || null;
  if (h && !(await fsPerm(h))) h = null;
  if (!h) { const r = await fsPickSave(name, opts.id || 'trattov-file'); if (r === 'abort') { toast('Salvataggio annullato'); return false; } h = r; }
  let blob;
  try { blob = typeof data === 'function' ? await data() : data; } catch (e) { if (e && /annullat/i.test(e.message || '')) { toast('Salvataggio annullato'); return false; } console.error(e); toast('Non riesco a preparare il file: ' + (e && e.message || e)); return false; }
  if (blob == null) return false;
  if (!(blob instanceof Blob)) blob = new Blob([blob]);
  if (h) {
    try { await fsWrite(h, blob); toast('Salvato: ' + h.name, 2600); fsRemember(h, opts.kind); return { handle: h, name: h.name }; }
    catch (e) { console.error(e); toast('Non riesco a scrivere «' + h.name + '»: ' + (e && e.message || e)); return false; }
  }
  if (dlApi) {
    try { const r = await dlApi.save({ filename: name, data: blob }); if (!r || r.status !== 'delivered') toast('Salvato: ' + name); return true; }
    catch (e) {
      const c = e && e.code;
      if (c === 'declined') { toast('Salvataggio annullato'); return false; }
      if (c === 'rate_limited') { toast('Un altro salvataggio è in attesa: riprova tra un attimo'); return false; }
      if (c === 'rejected_extension' || c === 'extension_not_enabled') { toast('Questo formato non si può scaricare qui'); return false; }
      if (c === 'host_unavailable') { toast('Questa app non può salvare file: apri trattoV da un browser o dal computer'); return false; }
      if (c === 'too_large') { toast('File troppo grande per il salvataggio: prova una risoluzione più bassa'); return false; }
    }
  }
  try {
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 8000);
    if (!FSA.hinted && FSA.top() && typeof window.showSaveFilePicker !== 'function') { FSA.hinted = true; toast('Scaricato: ' + name + ' · Per scegliere ogni volta la cartella usa trattoV con Chrome o Edge, oppure attiva «Chiedi dove salvare» nelle impostazioni del browser', 7000); }
    else toast('Download avviato: ' + name);
    return true;
  } catch (e) { toast('Non riesco a salvare il file'); return false; }
}

// ---------- esportazione ----------
function strokeBoundsOf(items) { let b = null; for (const it of items) { const r = it.strokeBounds; b = b ? b.unite(r) : r.clone(); } return b; }
function renderRaster(rect, scale, bg, items) {
  let s = scale, W = Math.max(1, Math.round(rect.width * s)), H = Math.max(1, Math.round(rect.height * s));
  const MAX = 16000, AREA = 120e6;
  if (W > MAX || H > MAX || W * H > AREA) { const f = Math.min(MAX / W, MAX / H, Math.sqrt(AREA / (W * H))); s *= f; W = Math.max(1, Math.round(rect.width * s)); H = Math.max(1, Math.round(rect.height * s)); toast('Risoluzione ridotta per i limiti del browser'); }
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H); }
  const m = new P.Matrix().scale(s).translate(-rect.x, -rect.y);
  const ed = TextEd.item; if (ed) ed.visible = true;
  try {
    ctx.save(); m.applyToContext(ctx);
    const param = new P.Base({ offset: new P.Point(0, 0), pixelRatio: 1, viewMatrix: m, matrices: [new P.Matrix()], updateMatrix: false });
    for (const it of (items || P.project.layers)) if (it.visible) it.draw(ctx, param);
    ctx.restore();
  } finally { if (ed) ed.visible = false; }
  return c;
}
function textAsImage(item) {
  if (!item.visible || !item.content.trim()) return null;
  const op = item.opacity, bm = item.blendMode; item.opacity = 1; item.blendMode = 'normal';
  try {
    const b = item.bounds, pad = Math.max(b.height * 0.5, item.fontSize * 0.6);
    const r = new P.Rectangle(b.x - pad, b.y - pad, b.width + pad * 2, b.height + pad * 2);
    const c = renderRaster(r, 300 / 72, null, [item]);
    const img = document.createElementNS(SVGNS, 'image');
    img.setAttribute('x', rnd(r.x, 3)); img.setAttribute('y', rnd(r.y, 3)); img.setAttribute('width', rnd(r.width, 3)); img.setAttribute('height', rnd(r.height, 3));
    img.setAttribute('preserveAspectRatio', 'none');
    const url = c.toDataURL('image/png'); img.setAttribute('href', url); img.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', url);
    return img;
  } finally { item.opacity = op; item.blendMode = bm; }
}
function stdFont(fam) { const f = fam.toLowerCase(); if (/mono|code|courier|consol/.test(f)) return 'courier'; if (/sans/.test(f)) return 'helvetica'; if (/serif|times|georgia|garamond|baskerville|bodoni|playfair|merriweather|lora|caslon|crimson|cormorant|didot|prata|abril|spectral|vollkorn|cardo|domine|frank ruhl|zilla|slab|libre|pt serif|alegreya|bitter/.test(f)) return 'times'; return 'helvetica'; }
function exportSVGString(rect, items, opts = {}) {
  const allow = items ? new Set(items) : null;
  const ed = TextEd.item; if (ed) ed.visible = true;
  let node;
  try {
    node = P.project.exportSVG({
      asString: false, bounds: rect, precision: 3, embedImages: true, matchShapes: false,
      onExport: (item, n) => {
        if (allow && item.parent instanceof P.Layer && !allow.has(item)) { const g = document.createElementNS(SVGNS, 'g'); g.setAttribute('data-drop', '1'); return g; }
        if (item instanceof P.PointText) {
          if (opts.pdf === 'img' && item.visible) { const img = textAsImage(item); if (img) return img; }
          const lines = item.content.split(/\r?\n/);
          if (lines.length > 1) { n.textContent = ''; lines.forEach((ln, i) => { const ts = document.createElementNS(SVGNS, 'tspan'); ts.setAttribute('x', '0'); if (i) ts.setAttribute('dy', String(rnd(item.leading, 3))); ts.textContent = ln || ' '; n.appendChild(ts); }); }
          n.setAttributeNS('http://www.w3.org/XML/1998/namespace', 'xml:space', 'preserve');
        }
        return n;
      }
    });
  } finally { if (ed) ed.visible = false; }
  node.querySelectorAll('[visibility="hidden"],[data-drop]').forEach(n => n.remove());
  node.querySelectorAll('[data-paper-data]').forEach(n => n.removeAttribute('data-paper-data'));
  // pulizia: valori "misti" dei gruppi e id non validi
  const BAD = ['stroke-width', 'font-family', 'font-weight', 'font-size', 'text-anchor', 'stroke-miterlimit', 'stroke-dashoffset', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin', 'fill-rule'];
  const ids = new Set(), refd = new Set();
  node.querySelectorAll('*').forEach(el => {
    for (const a of BAD) { const v = el.getAttribute(a); if (v != null && (v === 'none' && a !== 'stroke-dasharray' || v === '' || v === 'NaN' || v === 'undefined')) el.removeAttribute(a); }
    for (const a of ['fill', 'stroke', 'clip-path', 'mask']) { const v = el.getAttribute(a); const m = v && v.match(/url\(["']?#([^"')]+)/); if (m) refd.add(m[1]); }
  });
  node.querySelectorAll('[id]').forEach(el => {
    const id = el.id; if (refd.has(id)) { ids.add(id); return; }
    let nid = id.replace(/[^A-Za-z0-9_.-]+/g, '_').replace(/^([^A-Za-z_])/, '_$1'); let k = 2, base = nid;
    while (ids.has(nid)) nid = base + '_' + (k++);
    ids.add(nid); el.id = nid;
  });
  // sfumature su oggetti con una matrice propria (es. testo ruotato): le coordinate vanno espresse nello spazio dell'elemento
  let gk = 0;
  node.querySelectorAll('[transform]').forEach(el => {
    for (const a of ['fill', 'stroke']) {
      const v = el.getAttribute(a), m = v && v.match(/url\(["']?#([^"')]+)/); if (!m) continue;
      const g = [...node.querySelectorAll('linearGradient,radialGradient')].find(x => x.id === m[1]);
      if (!g || g.getAttribute('gradientUnits') !== 'userSpaceOnUse' || g.hasAttribute('gradientTransform')) continue;
      let M; try { const tl = el.transform.baseVal; if (!tl.numberOfItems) continue; const t = tl.consolidate().matrix; M = new DOMMatrix([t.a, t.b, t.c, t.d, t.e, t.f]); } catch (e) { continue; }
      if (M.isIdentity) continue;
      const inv = M.inverse(), c = g.cloneNode(true); c.id = m[1] + '-t' + (++gk);
      c.setAttribute('gradientTransform', `matrix(${[inv.a, inv.b, inv.c, inv.d, inv.e, inv.f].map(x => rnd(x, 6)).join(' ')})`);
      g.parentNode.insertBefore(c, g.nextSibling); el.setAttribute(a, `url(#${c.id})`);
    }
  });
  const fams = new Set();
  node.querySelectorAll('text').forEach(t => {
    const fw = t.getAttribute('font-weight');
    if (fw && /italic/.test(fw)) { t.setAttribute('font-style', 'italic'); t.setAttribute('font-weight', fw.replace('italic', '').trim() || 'normal'); }
    const ff = t.getAttribute('font-family');
    if (ff) { if (opts.pdf === 'vec') { t.setAttribute('font-family', stdFont(famName(ff))); const w = parseInt(t.getAttribute('font-weight') || '400', 10); t.setAttribute('font-weight', (w >= 600 || t.getAttribute('font-weight') === 'bold') ? 'bold' : 'normal'); } else fams.add(famName(ff)); }
  });
  if (fams.size && !opts.pdf) {
    let imports = '', faces = '';
    for (const f of fams) { const up = docFonts.find(x => x.family === f); if (up) faces += `@font-face{font-family:"${f}";src:url(data:${up.mime};base64,${up.data})}`; else if (GF.has(f)) imports += `@import url("${gfUrl(f)}");`; }
    if (imports || faces) { let defs = node.querySelector('defs'); if (!defs) { defs = document.createElementNS(SVGNS, 'defs'); node.insertBefore(defs, node.firstChild); } const s = document.createElementNS(SVGNS, 'style'); s.textContent = imports + faces; defs.insertBefore(s, defs.firstChild); }
  }
  if (opts.units && doc.units !== 'px' && doc.units !== 'pt') { node.setAttribute('width', rnd(toU(rect.width), 4) + doc.units); node.setAttribute('height', rnd(toU(rect.height), 4) + doc.units); }
  else if (opts.units && doc.units === 'pt') { node.setAttribute('width', rnd(rect.width, 3) + 'pt'); node.setAttribute('height', rnd(rect.height, 3) + 'pt'); }
  return '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(node);
}
function itemsToSVG(items) { return exportSVGString(strokeBoundsOf(items), items, {}); }
let jspdfP = null;
function loadPdfLibs() { return jspdfP || (jspdfP = loadLib('jspdf').then(() => loadLib('svg2pdf')).catch(e => { jspdfP = null; throw e; })); }
async function makePDF(rects, o, items) {
  await loadPdfLibs();
  const { jsPDF } = window.jspdf; let pdf = null;
  for (const r of rects) {
    const w = r.width, h = r.height, ori = w > h ? 'l' : 'p';
    if (!pdf) pdf = new jsPDF({ unit: 'pt', format: [w, h], orientation: ori, compress: true }); else pdf.addPage([w, h], ori);
    if (o.pdf === 'raster') { const c = renderRaster(r, 300 / 72, '#ffffff', items); pdf.addImage(c.toDataURL('image/jpeg', 0.93), 'JPEG', 0, 0, w, h); continue; }
    const svgStr = exportSVGString(r, items, { pdf: o.pdf });
    const el = new DOMParser().parseFromString(svgStr, 'image/svg+xml').documentElement;
    const holder = document.createElement('div'); holder.style.cssText = 'position:fixed;left:-99999px;top:0;width:10px;height:10px;overflow:hidden';
    const live = document.importNode(el, true); holder.appendChild(live); document.body.appendChild(holder);
    try { if (pdf.svg) await pdf.svg(live, { x: 0, y: 0, width: w, height: h }); else await window.svg2pdf.svg2pdf(live, pdf, { x: 0, y: 0, width: w, height: h }); }
    finally { holder.remove(); }
  }
  return pdf.output('blob');
}
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(u) { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function makeZip(files) {
  const enc = new TextEncoder(), parts = [], cd = []; let off = 0;
  const d = new Date(), time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  for (const f of files) {
    const name = enc.encode(f.name), data = f.data, crc = crc32(data);
    const lh = new DataView(new ArrayBuffer(30 + name.length));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true); lh.setUint16(10, time, true); lh.setUint16(12, date, true); lh.setUint32(14, crc, true); lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, name.length, true); lh.setUint16(28, 0, true);
    new Uint8Array(lh.buffer).set(name, 30); parts.push(lh.buffer, data);
    const ch = new DataView(new ArrayBuffer(46 + name.length));
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true); ch.setUint16(12, time, true); ch.setUint16(14, date, true); ch.setUint32(16, crc, true); ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, name.length, true); ch.setUint16(30, 0, true); ch.setUint16(32, 0, true); ch.setUint16(34, 0, true); ch.setUint16(36, 0, true); ch.setUint32(38, 0, true); ch.setUint32(42, off, true);
    new Uint8Array(ch.buffer).set(name, 46); cd.push(ch.buffer);
    off += 30 + name.length + data.length;
  }
  const cdSize = cd.reduce((n, b) => n + b.byteLength, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, cdSize, true); end.setUint32(16, off, true);
  return new Blob([...parts, ...cd, end.buffer], { type: 'application/zip' });
}
let lastEx = { fmt: 'png', scale: '2', transparent: false, quality: 92, pdf: 'img', units: true };
function exportDialog(pre) {
  if (TextEd.item) TextEd.end(true);
  const multi = doc.artboards.length > 1, hasSel = tops().length > 0;
  const body = `
  <div class="row"><span class="lb">Formato</span><span class="seg" id="exF" style="flex:1;display:flex">${['png', 'jpg', 'webp', 'svg', 'pdf'].map(f => `<button data-v="${f}" style="flex:1" class="${f === lastEx.fmt ? 'on' : ''}">${f.toUpperCase()}</button>`).join('')}</span></div>
  <div class="row"><span class="lb">Cosa</span><div class="fld"><select id="exR"><option value="ab">Tavola attiva · ${esc(AB().name)}</option>${multi ? `<option value="all">Tutte le tavole (${doc.artboards.length})</option>` : ''}${hasSel ? '<option value="sel">Solo gli oggetti selezionati</option>' : ''}</select></div></div>
  <div class="row" data-f="png jpg webp"><span class="lb">Risoluzione</span><div class="fld"><select id="exS"><option value="1">72 ppi · 1×</option><option value="2">144 ppi · 2×</option><option value="3">216 ppi · 3×</option><option value="4.16667">300 ppi · stampa</option><option value="4">288 ppi · 4×</option></select></div></div>
  <div class="row" data-f="png webp"><label class="chk"><input type="checkbox" id="exT"> Sfondo trasparente</label></div>
  <div class="row" data-f="jpg webp"><span class="lb">Qualità</span><input type="range" id="exQ" min="40" max="100" style="flex:1"><span id="exQv" style="width:40px;text-align:right"></span></div>
  <div class="row" data-f="pdf"><span class="lb">Testi</span><div class="fld"><select id="exP"><option value="img">Identici (come immagine a 300 ppi)</option><option value="vec">Selezionabili (con font standard)</option><option value="raster">Pagina intera come immagine</option></select></div></div>
  <div class="row" data-f="svg"><label class="chk"><input type="checkbox" id="exU"> Dimensioni in ${esc(doc.units)} (per la stampa)</label></div>
  <div class="row"><span class="lb">Nome file</span><div class="fld"><input id="exN" value="${esc(fileSafe(doc.name))}"></div></div>
  <p class="note" id="exInfo"></p>`;
  openDialog({
    title: 'Esporta', body, buttons: [{ label: 'Annulla' }, { label: 'Copia codice SVG', id: 'exCopy', run: d => { copySVG(d); return false; } }, { label: 'Esporta', pri: true, run: d => runExport(d) }],
    onOpen: d => {
      d.querySelector('#exS').value = lastEx.scale; d.querySelector('#exT').checked = lastEx.transparent; d.querySelector('#exQ').value = lastEx.quality; d.querySelector('#exP').value = lastEx.pdf; d.querySelector('#exU').checked = lastEx.units;
      if (pre && pre.range && hasSel) d.querySelector('#exR').value = pre.range;
      const upd = () => {
        const o = readEx(d); d.querySelectorAll('[data-f]').forEach(r => r.hidden = !r.dataset.f.split(' ').includes(o.fmt)); d.querySelector('#exQv').textContent = o.quality;
        const cp = d.querySelector('#exCopy'); if (cp) cp.hidden = o.fmt !== 'svg';
        const r = o.range === 'sel' ? strokeBoundsOf(tops()) : abRect(AB()); const n = o.range === 'all' ? doc.artboards.length : 1;
        let info = '';
        if (['png', 'jpg', 'webp'].includes(o.fmt)) info = `${Math.round(r.width * o.scale)} × ${Math.round(r.height * o.scale)} pixel`;
        else if (o.fmt === 'pdf') info = `Pagina ${rnd(r.width * 25.4 / 72, 1)} × ${rnd(r.height * 25.4 / 72, 1)} mm` + (n > 1 ? `, ${n} pagine` : '');
        else info = `${fmt(r.width)} × ${fmt(r.height)} ${doc.units}, testi modificabili`;
        if (n > 1 && o.fmt !== 'pdf') info += ` · ${n} file raccolti in un archivio .zip`;
        d.querySelector('#exInfo').textContent = info;
      };
      d.querySelector('#exF').onclick = e => { const b = e.target.closest('button'); if (!b) return; d.querySelectorAll('#exF button').forEach(x => x.classList.toggle('on', x === b)); upd(); };
      d.addEventListener('input', upd); d.addEventListener('change', upd); upd();
    }
  });
}
function readEx(d) { return { fmt: d.querySelector('#exF .on').dataset.v, range: d.querySelector('#exR').value, scale: +d.querySelector('#exS').value, transparent: d.querySelector('#exT').checked, quality: +d.querySelector('#exQ').value, pdf: d.querySelector('#exP').value, units: d.querySelector('#exU').checked, name: fileSafe(d.querySelector('#exN').value || doc.name) }; }
function copySVG(d) {
  const o = readEx(d); const items = o.range === 'sel' ? tops() : null; const r = o.range === 'sel' ? strokeBoundsOf(items) : abRect(AB());
  const s = exportSVGString(r, items, { units: o.units });
  try { navigator.clipboard.writeText(s).then(() => toast('Codice SVG copiato'), () => toast('Il browser non ha permesso la copia')); } catch (e) { toast('Il browser non ha permesso la copia'); }
}
async function runExport(d) {
  const o = readEx(d); lastEx = Object.assign({}, o, { scale: String(o.scale) });
  const items = o.range === 'sel' ? tops() : null;
  const boards = o.range === 'all' ? doc.artboards : [AB()];
  const rects = o.range === 'sel' ? [strokeBoundsOf(items)] : boards.map(abRect);
  const names = o.range === 'all' ? boards.map((a, i) => `${o.name}-${i + 1}-${fileSafe(a.name)}`) : [o.name];
  const busy = async () => { toast('Esportazione in corso…', 20000); await new Promise(r => setTimeout(r, 40)); };
  const opts = { id: 'trattov-export' };
  try {
    if (o.fmt === 'pdf') return await saveFile(o.name + '.pdf', async () => { await busy(); return await makePDF(rects, o, items); }, opts);
    const ext = o.fmt;
    if (rects.length === 1) return await saveFile(names[0] + '.' + ext, async () => { await busy(); return await renderFile(rects[0], o, items); }, opts);
    return await saveFile(o.name + '.zip', async () => { await busy(); const files = []; for (let i = 0; i < rects.length; i++) files.push({ name: names[i] + '.' + ext, data: new Uint8Array(await (await renderFile(rects[i], o, items)).arrayBuffer()) }); return makeZip(files); }, opts);
  } catch (e) { console.error(e); toast('Esportazione non riuscita: ' + (e && e.message || e)); }
}
async function renderFile(rect, o, items) {
  if (o.fmt === 'svg') return new Blob([exportSVGString(rect, items, { units: o.units })], { type: 'image/svg+xml' });
  const bg = o.fmt === 'jpg' || !o.transparent ? '#ffffff' : null;
  const c = renderRaster(rect, o.scale, bg, items);
  const mime = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' }[o.fmt];
  return await new Promise((res, rej) => c.toBlob(b => b ? res(b) : rej(new Error('conversione immagine non riuscita')), mime, o.quality / 100));
}

// ---------- salvataggio automatico ----------
const idb = (() => {
  let dbp = null;
  const open = () => dbp || (dbp = new Promise(res => { try { const r = indexedDB.open('tratto', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => res(null); r.onblocked = () => res(null); } catch (e) { res(null); } }));
  return {
    async ok() { return !!(await open()); },
    async get(k) { const db = await open(); if (!db) return null; return new Promise(res => { try { const q = db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); } catch (e) { res(null); } }); },
    async set(k, v) { const db = await open(); if (!db) return false; return new Promise(res => { try { const tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').put(v, k); tx.oncomplete = () => res(true); tx.onerror = () => res(false); tx.onabort = () => res(false); } catch (e) { res(false); } }); }
  };
})();
let autoT = null;
function scheduleAutosave() { clearTimeout(autoT); autoT = setTimeout(autosaveNow, 1500); }
async function autosaveNow() {
  autoT = null;
  try {
    const o = projectData(); o.dirty = dirty; o.saved = saveInfo; const s = JSON.stringify(o);
    let ok = await idb.set('autosave', s);
    if (!ok) { try { localStorage.setItem('tratto.autosave', s); ok = true; } catch (e) { } }
    if (ok !== Store.autoOk) { Store.autoOk = !!ok; updateDocName(); setDirty(dirty); if (!ok) storageWarn(); }
  } catch (e) { console.warn(e); }
}
window.addEventListener('pagehide', () => { if (autoT) { clearTimeout(autoT); autosaveNow(); } });

// ---------- dove è salvato il lavoro: stato chiaro, avviso se il salvataggio automatico non c'è ----------
const SITE_URL = 'https://beborja.github.io/trattov/';
let saveInfo = { name: '', how: '' };   // how: 'file' (cartella scelta), 'download', 'aperto'
const Store = { idb: null, ls: null, autoOk: null, warned: false };
async function storageCheck() {
  try { localStorage.setItem('trattov.prova', '1'); localStorage.removeItem('trattov.prova'); Store.ls = true; } catch (e) { Store.ls = false; }
  try { Store.idb = await idb.ok(); } catch (e) { Store.idb = false; }
  if (Store.autoOk === null) Store.autoOk = Store.idb || Store.ls;
  if (!Store.idb) storageWarn();
}
function saveLabel(isDirty, info) {
  if (isDirty) return { pill: 'modificato', bar: 'Modifiche non salvate', cls: 'dirty' };
  if (info && info.name) return { pill: 'salvato', bar: (info.how === 'file' ? 'Salvato in ' : info.how === 'aperto' ? 'Aperto da ' : 'Scaricato come ') + info.name, cls: '' };
  return { pill: 'non salvato', bar: 'Non ancora salvato in un file', cls: 'new' };
}
function autoNote() { return Store.idb === false || Store.autoOk === false ? ' · salvataggio automatico spento' : ''; }
function storageWarn() {
  if (Store.warned || document.getElementById('swarn')) return; Store.warned = true;
  const ua = navigator.userAgent, safari = /Safari\//.test(ua) && !/Chrome|Chromium|Edg|OPR|Firefox/.test(ua), file = location.protocol === 'file:';
  const why = file && safari ? 'Safari non lo permette quando apri trattoV come file dal computer.' : file ? 'Questo browser non lo permette quando apri trattoV come file dal computer.' : 'Questo browser non permette di conservare il lavoro (forse una finestra privata o lo spazio è pieno).';
  const site = !location.href.startsWith(SITE_URL);
  const b = document.createElement('div'); b.id = 'swarn'; b.setAttribute('role', 'alert');
  b.innerHTML = `<i></i><div><b>Salvataggio automatico spento</b><span>${why} Salva spesso con ${MODK}+S${site ? ', oppure usa trattoV dal sito o installato: lì si salva da solo' : ''}. Se chiudi con modifiche non salvate te lo chiedo prima.</span></div>${site ? `<a class="btn pri" href="${SITE_URL}" target="_blank" rel="noopener">Apri il sito</a>` : ''}<button class="btn ic" aria-label="Chiudi" title="Chiudi">×</button>`;
  document.body.appendChild(b); requestAnimationFrame(() => b.classList.add('on'));
  b.querySelector('.btn.ic').onclick = () => b.remove();
  updateDocName(); setDirty(dirty);
}
window.addEventListener('beforeunload', e => {
  const pendT = !!autoT, pendF = Foto.pending();
  if (pendT) { clearTimeout(autoT); autosaveNow(); }
  if (pendF) Foto.flush();
  const autoOff = Store.idb === false || Store.autoOk === false;
  if (pendT || pendF || (autoOff && (dirty || Foto.dirty()))) { e.preventDefault(); e.returnValue = ''; }
});

// ---------- trascina, incolla ----------
window.addEventListener('dragover', e => { if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; } });
window.addEventListener('drop', e => {
  const files = [...(e.dataTransfer && e.dataTransfer.files || [])]; if (!files.length) return; e.preventDefault();
  if (HOME) { Home.drop(files); return; }
  if (MODE === 'foto') { Foto.drop(files); return; }
  const r = vp.getBoundingClientRect(); const at = view.viewToProject(new P.Point(e.clientX - r.left, e.clientY - r.top));
  importFiles(files, { at });
});
document.addEventListener('paste', e => {
  const a = document.activeElement; if (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.isContentEditable)) return;
  if (HOME) return;
  if (MODE === 'foto') { Foto.paste(e); return; }
  const dt = e.clipboardData; if (!dt) return;
  if (st.clip && st.clipFresh) { e.preventDefault(); pasteInternal('center'); return; }
  const files = [...(dt.files || [])];
  if (files.length) { e.preventDefault(); importFiles(files, {}); return; }
  const txt = dt.getData('text/plain') || '';
  if (st.clip && (!txt || txt === st.clipText)) { e.preventDefault(); pasteInternal('center'); return; }
  if (/^\s*(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*(<!DOCTYPE[^>]*>\s*)?<svg[\s>]/i.test(txt)) { e.preventDefault(); try { placeSVGString(txt, 'Incollato', {}); } catch (err) { toast('SVG non valido'); } return; }
  if (st.clip) { e.preventDefault(); pasteInternal('center'); }
});

// ---------- per la schermata di benvenuto ----------
function trattoSummary() {
  try {
    const r = abRect(AB()), k = Math.min(2, 560 / Math.max(r.width, r.height)), n = doc.artboards.length;
    return { name: doc.name, url: renderRaster(r, k, '#ffffff', null).toDataURL('image/png'), info: n > 1 ? n + ' tavole' : Math.round(r.width) + ' × ' + Math.round(r.height) + ' ' + doc.units };
  } catch (e) { return { name: doc.name, url: null }; }
}
function useFontOfDay(f) {
  if (!f) return; loadFont(f);
  if (textItems().length) setTextProp('family', f); else { st.text.family = f; setTool('text'); refreshUI(false); }
  toast(`Font del giorno «${f}» pronto: clicca sulla tavola per scrivere`, 3200);
}
function addPalette(cols) {
  const add = cols.filter(c => !doc.swatches.includes(c)); if (add.length) { doc.swatches.push(...add); commit('Palette del giorno'); refreshUI(false); }
  try { Foto.addColors(cols); } catch (e) { }
  toast('Palette aggiunta ai campioni di trattoV e ai colori recenti di fotoV', 2800);
}

// ---------- app sul computer ----------
let deskApi = null, deskState = 'unavailable';
function drawAppIcon(kind) {
  // griglia delle icone macOS: tessera arrotondata con margine e ombra morbida
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d');
  const m = 50, k = (S - 2 * m) / 64;
  const tile = () => { x.beginPath(); if (x.roundRect) x.roundRect(0, 0, 64, 64, 14.5); else x.rect(0, 0, 64, 64); };
  x.save(); x.translate(m, m); x.scale(k, k);
  const bg = x.createLinearGradient(0, 0, 0, 64); bg.addColorStop(0, '#22143f'); bg.addColorStop(1, '#0a0b14');
  x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 26; x.shadowOffsetY = 12; x.fillStyle = bg; tile(); x.fill();
  x.shadowColor = 'transparent'; x.lineWidth = 0.35; x.strokeStyle = 'rgba(255,255,255,.16)'; tile(); x.stroke();
  const glow = x.createRadialGradient(46, 6, 0, 46, 6, 46); glow.addColorStop(0, 'rgba(180,77,255,.28)'); glow.addColorStop(1, 'rgba(180,77,255,0)');
  x.save(); tile(); x.clip(); x.fillStyle = glow; x.fillRect(0, 0, 64, 64); x.restore();
  const foto = kind === 'foto', v = new Path2D(foto ? 'M15 17L32 47.5L49 17' : 'M15 17C20 32 25.5 41 32 47.5L49 17');
  const sg = x.createLinearGradient(15, 0, 49, 0); if (foto) { sg.addColorStop(0, '#3de0ff'); sg.addColorStop(.5, '#8b7bff'); sg.addColorStop(1, '#ff4fd8'); } else { sg.addColorStop(0, '#8b7bff'); sg.addColorStop(.55, '#ff4fd8'); sg.addColorStop(1, '#3de0ff'); }
  x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = 6; x.strokeStyle = sg;
  x.shadowColor = 'rgba(255,79,216,.85)'; x.shadowBlur = 30; x.stroke(v); x.shadowBlur = 0; x.shadowColor = 'transparent'; x.stroke(v);
  const rr = (a, b, w, r) => { x.beginPath(); if (x.roundRect) x.roundRect(a, b, w, w, r); else x.rect(a, b, w, w); };
  if (foto) { x.fillStyle = '#fff'; rr(27.6, 43.1, 8.8, 1.4); x.fill(); x.globalAlpha = .78; rr(39.2, 48.6, 5.2, 1); x.fill(); x.globalAlpha = .5; rr(46.6, 52.2, 3.4, .8); x.fill(); x.globalAlpha = 1; }
  else {
    x.strokeStyle = 'rgba(238,240,248,.9)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(32, 47.5); x.lineTo(46.5, 52); x.stroke();
    x.fillStyle = '#eef0f8'; x.beginPath(); x.arc(47, 52.2, 2.6, 0, Math.PI * 2); x.fill();
    rr(28.3, 43.8, 7.4, 1.1); x.fillStyle = '#0f0c1d'; x.fill(); x.lineWidth = 1.8; x.strokeStyle = '#fff'; x.stroke();
  }
  x.restore();
  return c.toDataURL('image/png');
}
async function setupDesktop(d) {
  deskApi = d; if (!d) return;
  try { if (d.app && d.app.dock && d.app.dock.setIcon) d.app.dock.setIcon(drawAppIcon(MODE)).catch(() => { }); } catch (e) { }
  try { deskState = d.install ? await d.install.state() : 'unavailable'; } catch (e) { deskState = 'unavailable'; }
}
// ---------- installazione come app ----------
let bip = null;
const INSTALL_PAGE = SITE_URL + 'installa.html';
const instFlag = v => { try { if (v === undefined) return localStorage.getItem('trattov.installed') === '1'; if (v) localStorage.setItem('trattov.installed', '1'); else localStorage.removeItem('trattov.installed'); } catch (e) { } return false; };
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); bip = e; instFlag(false); if (Home.installable) Home.installable(installOffer()); });
window.addEventListener('appinstalled', () => { bip = null; instFlag(true); if (Home.installable) Home.installable(false); toast('trattoV è installato: lo trovi tra le tue app', 3200); });
const isStandalone = () => { try { return matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: window-controls-overlay)').matches || navigator.standalone === true; } catch (e) { return false; } };
const onSite = () => { try { return location.protocol === 'https:' && location.href.startsWith(SITE_URL.replace(/\/$/, '')); } catch (e) { return false; } };
// il pulsante «Installa l'app» della home: solo dove serve davvero
function installOffer() {
  if (deskApi && deskApi.install) return deskState === 'available';
  if (isStandalone()) return false;
  if (bip) return true;
  return FSA.top() && !instFlag();
}
// la voce del menu File: sempre, tranne dentro l'app già installata
function installMenuShown() {
  if (deskApi && deskApi.install) return deskState === 'available' || (deskState === 'installed' && !!deskApi.install.open && !deskApi.window);
  return !isStandalone() && (!!bip || FSA.top());
}
async function installApp() {
  if (deskApi && deskApi.install) {
    try {
      if (deskState === 'installed' && deskApi.install.open) { await deskApi.install.open(); return; }
      const r = await deskApi.install.request();
      if (r === 'installed') { deskState = 'installed'; toast('trattoV è installato: lo trovi tra le tue app'); } else if (r === 'failed' || r === 'unavailable') toast('Installazione non disponibile qui');
    } catch (e) { toast('Installazione non disponibile qui'); }
    return;
  }
  if (bip) { const e = bip; bip = null; if (Home.installable) Home.installable(false); try { e.prompt(); const r = await e.userChoice; if (r && r.outcome !== 'accepted') { bip = e; } } catch (err) { } return; }
  if (isStandalone()) { toast('Stai già usando trattoV come app'); return; }
  const ua = navigator.userAgent, edge = /Edg\//.test(ua), chrome = /Chrome\//.test(ua) && !edge && !/OPR\//.test(ua), firefox = /Firefox\//.test(ua);
  const ios = /iPhone|iPad|iPod|Android/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), mac = /Macintosh|Mac OS X/.test(ua) && !ios, win = /Windows/.test(ua);
  const safari = /Safari\//.test(ua) && !/Chrome|Chromium|Edg|OPR|Firefox/.test(ua), file = location.protocol === 'file:';
  const link = `<a href="${INSTALL_PAGE}" target="_blank" rel="noopener">${INSTALL_PAGE.replace('https://', '')}</a>`;
  let how;
  if (!FSA.top()) how = '<p>Da qui dentro non si installa. Apri trattoV dal suo sito con Chrome o Edge: ' + link + '</p>';
  else if (ios) how = '<p>trattoV è pensato per il computer: apri ' + link + ' dal tuo PC o dal tuo Mac.</p>';
  else if (file) how = '<p>Questo è il file scaricato: si usa così com’è, ma non si installa. Per avere trattoV come app, sempre aggiornata e con «Apri con» sui file, apri il sito con ' + (win ? 'Edge o Chrome' : 'Chrome') + ':</p><p>' + link + '</p>';
  else if (safari) how = '<p>In Safari: menu <b>File › Aggiungi al Dock</b>.</p><p class="note">Meglio però installarlo con Chrome: così, quando salvi, scegli tu cartella e nome (con Safari i file vanno in Download).</p>';
  else if (firefox) how = '<p>Firefox non installa le app web: apri questo indirizzo con ' + (mac ? 'Chrome' : 'Edge o Chrome') + '.</p>';
  else if (chrome || edge) how = `<ol class="isteps"><li>Clicca l’icona di installazione a destra nella barra degli indirizzi${edge ? ' (si chiama «App disponibile»), oppure menu <b>…</b> › <b>App</b> › <b>Installa trattoV</b>.' : ', oppure menu <b>⋮</b> › <b>Trasmetti, salva e condividi</b> › <b>Installa…</b>'}</li><li>Conferma con <b>Installa</b>.</li></ol><p class="note">Se l’icona non c’è, trattoV è forse già installato: cercalo tra le tue app${mac ? ' (Launchpad o Spotlight)' : ' (menu Start)'}.</p>`;
  else how = '<p>Apri questo indirizzo con Chrome o Edge e usa «Installa» dal menu del browser.</p>';
  const btns = [{ label: 'Chiudi' }];
  if (FSA.top() && !ios) btns.unshift({ label: onSite() ? 'Guida completa' : 'Apri la pagina Installa', pri: true, run: () => { try { window.open(onSite() ? './installa.html' : INSTALL_PAGE, '_blank', 'noopener'); } catch (e) { } } });
  openDialog({ title: 'Installa trattoV', body: how + '<p class="note">Installato, trattoV si apre in una finestra sua, funziona anche senza internet e si aggiorna da solo quando esce una nuova versione.</p>', buttons: btns });
}
// ---------- nuove versioni: avviso e aggiornamento (app installata dal sito) ----------
function showUpdate(go) {
  if (document.getElementById('upd')) return;
  const b = document.createElement('div'); b.id = 'upd'; b.setAttribute('role', 'status');
  b.innerHTML = '<i></i><span>È pronta una nuova versione di trattoV</span><button class="btn pri" id="updGo">Aggiorna</button><button class="btn ic" id="updX" title="Più tardi" aria-label="Più tardi">×</button>';
  document.body.appendChild(b); requestAnimationFrame(() => b.classList.add('on'));
  b.querySelector('#updGo').onclick = async () => {
    b.querySelector('#updGo').disabled = true; b.querySelector('span').textContent = 'Salvo il lavoro e aggiorno…';
    try { if (TextEd.item) TextEd.end(true); clearTimeout(autoT); await autosaveNow(); await Foto.flush(); } catch (e) { }
    window.__trattoUpdating = true; go();
    setTimeout(() => location.reload(), 4000);
  };
  b.querySelector('#updX').onclick = () => b.remove();
}
window.trattoUpdate = showUpdate;
function versionCheck() {
  let prev = null; try { prev = localStorage.getItem('trattov.version'); localStorage.setItem('trattov.version', APP_VERSION); } catch (e) { }
  if (prev && prev !== APP_VERSION) setTimeout(() => {
    toast(`trattoV è aggiornato alla versione ${APP_VERSION}`, 6000);
    const t = $('#toast'); if (t && !t.querySelector('.tbtn')) { const bt = document.createElement('button'); bt.className = 'btn tbtn'; bt.textContent = 'Novità'; bt.onclick = novitaDialog; t.appendChild(bt); t.style.pointerEvents = 'auto'; setTimeout(() => { bt.remove(); t.style.pointerEvents = ''; }, 6000); }
  }, 900);
}

// ---------- documento di esempio ----------
function gstop(c, o) { return new P.GradientStop(new P.Color(c), o); }
function polyline(pts) { return new P.Path(pts.map(q => new P.Point(q[0], q[1]))); }
function buildSample() {
  doc = makeDoc({ name: 'Esempio', units: 'px', w: 960, h: 640 }); docFonts = [];
  P.project.clear(); layerCount = 0;
  const W = 960, H = 640, HZ = 440, CX = 480;
  newLayer('Sfondo');
  const sky = new P.Path.Rectangle(new P.Rectangle(0, 0, W, H)); sky.name = 'Cielo';
  sky.fillColor = new P.Color(new P.Gradient([gstop('#0b0420', 0), gstop('#2a0b52', 0.42), gstop('#7a1a6e', 0.74), gstop('#ff6a5c', 1)]), new P.Point(CX, 0), new P.Point(CX, HZ));
  sky.data.shape = 'rect'; sky.data.radius = 0;
  const starPts = [[62, 44, 1.6], [128, 98, 1.1], [196, 30, 1.3], [250, 152, 1], [318, 70, 1.7], [402, 26, 1.1], [598, 34, 1.2], [668, 92, 1.6], [744, 40, 1.1], [806, 140, 1.3], [880, 64, 1.8], [922, 186, 1], [36, 210, 1.2], [148, 262, 1], [834, 250, 1.1], [712, 196, 0.9], [266, 236, 0.9], [560, 118, 0.8], [372, 160, 0.8]];
  const stars = starPts.map(([x, y, r], i) => { const c = new P.Path.Circle(new P.Point(x, y), r); c.fillColor = i % 3 === 1 ? '#bdf6ff' : '#ffffff'; c.opacity = 0.55 + (i % 4) * 0.15; return c; });
  const sg = new P.Group(stars); sg.name = 'Stelle';
  const halo = [[232, 0.06], [206, 0.08], [184, 0.11]].map(([r, o]) => { const c = new P.Path.Circle(new P.Point(CX, 372), r); c.fillColor = '#ff4fd8'; c.opacity = o; return c; });
  const hg = new P.Group(halo); hg.name = 'Alone';
  const sun = new P.Path.Circle(new P.Point(CX, 372), 160);
  sun.fillColor = new P.Color(new P.Gradient([gstop('#ffe58a', 0), gstop('#ff9a5c', 0.5), gstop('#ff4fd8', 1)]), new P.Point(CX, 212), new P.Point(CX, HZ));
  const cuts = new P.CompoundPath({ children: [[356, 3], [374, 5], [393, 7], [413, 9], [434, 11]].map(([y, h]) => new P.Path.Rectangle(new P.Rectangle(CX - 200, y, 400, h))) });
  const sunCut = sun.subtract(cuts); sun.remove(); cuts.remove(); sunCut.name = 'Sole';
  newLayer('Paesaggio');
  const ridge2 = (pts, fill, rim, rw, name) => {
    const f = polyline(pts.concat([[W, HZ + 2], [0, HZ + 2]])); f.closed = true; f.fillColor = fill;
    const r = polyline(pts); r.strokeColor = rim; r.strokeWidth = rw; r.strokeJoin = 'round'; r.strokeCap = 'round';
    const g = new P.Group([f, r]); g.name = name; return g;
  };
  ridge2([[0, 392], [56, 352], [104, 384], [178, 318], [246, 376], [304, 352], [372, 414], [430, HZ], [530, HZ], [592, 410], [652, 352], [714, 388], [786, 316], [852, 380], [906, 348], [960, 386]], '#2a0c4e', '#ff4fd8', 2, 'Montagne lontane');
  ridge2([[0, 404], [44, 420], [96, 398], [158, HZ], [802, HZ], [864, 402], [914, 422], [960, 400]], '#14062a', '#3de0ff', 1.6, 'Colline');
  const floor = new P.Path.Rectangle(new P.Rectangle(0, HZ, W, H - HZ)); floor.name = 'Pavimento'; floor.data.shape = 'rect'; floor.data.radius = 0;
  floor.fillColor = new P.Color(new P.Gradient([gstop('#2b0a4a', 0), gstop('#0a0316', 1)]), new P.Point(CX, HZ), new P.Point(CX, H));
  const lines = [];
  for (let k = -14; k <= 14; k++) { const l = polyline([[CX + k * 15, HZ], [CX + k * 150, H + 40]]); lines.push(l); }
  for (let i = 2; i < 12; i++) { const y = HZ + 6 * (Math.pow(1.42, i) - 1); if (y > H + 4) break; lines.push(polyline([[-10, y], [W + 10, y]])); }
  lines.forEach(l => { l.strokeColor = '#ff4fd8'; l.strokeWidth = 1.4; });
  const gl = new P.Group(lines); gl.opacity = 0.7;
  const mask = new P.Path.Rectangle(new P.Rectangle(0, HZ, W, H - HZ));
  const grid = new P.Group([mask, gl]); grid.clipped = true; grid.name = 'Griglia';
  const hz1 = polyline([[0, HZ], [W, HZ]]); hz1.strokeColor = '#ff4fd8'; hz1.strokeWidth = 9; hz1.opacity = 0.28;
  const hz2 = polyline([[0, HZ], [W, HZ]]); hz2.strokeColor = '#ffb3f0'; hz2.strokeWidth = 2;
  const hz = new P.Group([hz1, hz2]); hz.name = 'Orizzonte';
  newLayer('Testi');
  const t1 = new P.PointText({ point: [CX, 124], content: 'trattoV', justification: 'center', fontFamily: famCss('Space Grotesk'), fontSize: 92, fontWeight: '700' });
  t1.fillColor = new P.Color(new P.Gradient([gstop('#ffffff', 0), gstop('#ffd9f6', 0.5), gstop('#ff7ce3', 1)]), new P.Point(CX, 58), new P.Point(CX, 126));
  const t2 = new P.PointText({ point: [CX, 166], content: 'File di esempio · creato con trattoV', justification: 'center', fontFamily: famCss('Inter'), fontSize: 19, fontWeight: '500', fillColor: '#eadcff' }); t2.opacity = 0.9;
  eachTop(it => ensureUid(it));
  loadFont('Space Grotesk'); loadFont('Inter');
}

// ---------- avvio ----------
async function init() {
  loadPrefs();
  doc = makeDoc();
  buildUI();
  const sizeView = () => { const r = vp.getBoundingClientRect(); if (r.width > 0 && r.height > 0) { view.viewSize = new P.Size(r.width, r.height); layoutChanged(); } };
  new ResizeObserver(sizeView).observe(vp); sizeView();
  let ok = false, wasDirty = false;
  try {
    let s = await idb.get('autosave');
    if (!s) { try { s = localStorage.getItem('tratto.autosave'); } catch (e) { } }
    if (s) { const o = JSON.parse(s); const oldSample = o && o.doc && o.doc.name === 'Esempio' && !o.dirty && o.sampleV !== SAMPLE_V; if (o && o.format === 'tratto' && !oldSample) { loadProject(o); ok = true; wasDirty = !!o.dirty; if (o.saved && typeof o.saved === 'object') saveInfo = { name: String(o.saved.name || ''), how: String(o.saved.how || '') }; } }
  } catch (e) { console.warn('Ripristino non riuscito', e); ok = false; }
  if (!ok) { buildSample(); resetHistory(); }
  if (ok) { try { const ph = await idb.get('projHandle'); if (ph && ph.h && ph.name === doc.name) FSA.proj = ph.h; } catch (e) { } }
  storageCheck().then(() => { updateDocName(); setDirty(dirty); });
  fitBoard();
  const ld = $('#loading'); if (ld) ld.remove();
  setTool('select'); setDirty(wasDirty); refreshUI(true); requestRender();
  let startMode = 'tratto'; try { startMode = localStorage.getItem('trattov.mode') || 'tratto'; } catch (e) { }
  LAST_APP = startMode === 'foto' ? 'foto' : 'tratto';
  versionCheck(); if (isStandalone()) instFlag(true);
  if (window.launchQueue && window.launchQueue.setConsumer) window.launchQueue.setConsumer(async params => {
    const h = params && params.files && params.files[0]; if (!h) return;
    let f; try { f = await h.getFile(); } catch (e) { toast('Non riesco ad aprire il file'); return; }
    if (/\.(psd|psb|png|jpe?g|webp|gif|bmp|avif)$/i.test(f.name)) { setMode('foto'); Foto.openHandle(f, h); }
    else { setMode('tratto'); confirmDiscard(() => openWithHandle(f, h)); }
  });
  if (Home.startup()) goHome(); else if (startMode === 'foto') setMode('foto');
  else if (ok) toast('Ho riaperto il lavoro da dove l’avevi lasciato'); else toast('Questo è un file di esempio: File › Nuovo per iniziare da zero', 4200);
  if (/[?&]test\b/.test(location.search)) window.__t = { P, S, vp, CMD, Tools, syncDirect, ensureUid, lc: { corners: lcCorners, get: lcGet, uniform: lcUniform, round: lcRound }, drawAppIcon, Foto, setMode, pdfOpenDoc, pdfPageToSvg, get mode() { return MODE; }, get doc() { return doc; }, get sel() { return sel; }, get direct() { return direct; }, hist, st, setTool, runCmd, exportSVGString, renderRaster, makePDF, abRect, AB, importFiles, placeSVGString, placePDF, commit, setSel, tops, TextEd, fitBoard, zoomTo, boolOp, alignSel, undo, redo, projectData, loadProject, newDocument, setTextProp, applyPaint, fitToBoard, view };
  try { if (window.claude && typeof window.claude.use === 'function') { window.claude.use('downloads').then(d => { dlApi = d; }).catch(() => { }); window.claude.use('desktop').then(setupDesktop).catch(() => { }); } } catch (e) { }
}
init().catch(e => { console.error(e); const lm = $('#loadMsg'); if (lm) lm.textContent = 'Errore di avvio: ' + (e && e.message || e); });

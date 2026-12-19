// ===== trattoV — interfaccia =====
const IC = {
  select: '<path d="M6 3l12 8.2-5.3 1.1 3 6.2-2.4 1.1-3-6.2L6 17.6z" fill="currentColor"/>',
  direct: '<path d="M6 3l12 8.2-5.3 1.1 3 6.2-2.4 1.1-3-6.2L6 17.6z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>',
  pen: '<path d="M12 3l5.5 8-2.8 6.5H9.3L6.5 11z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 3v7.3" stroke="currentColor" stroke-width="1.4"/><circle cx="12" cy="11.5" r="1.3" fill="currentColor"/><path d="M9 20.5h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  addAnchor: '<g transform="translate(-3 2) scale(.85)"><path d="M12 3l5.5 8-2.8 6.5H9.3L6.5 11z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="12" cy="11.5" r="1.4" fill="currentColor"/></g><path d="M18 3v6M15 6h6" stroke="currentColor" stroke-width="1.7"/>',
  delAnchor: '<g transform="translate(-3 2) scale(.85)"><path d="M12 3l5.5 8-2.8 6.5H9.3L6.5 11z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="12" cy="11.5" r="1.4" fill="currentColor"/></g><path d="M15 6h6" stroke="currentColor" stroke-width="1.7"/>',
  convert: '<path d="M4 19L12 6l8 13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><rect x="10.2" y="4.2" width="3.6" height="3.6" fill="currentColor"/>',
  pencil: '<path d="M4 20l1.2-4.6L15.6 5a2 2 0 012.8 0l.6.6a2 2 0 010 2.8L8.6 18.8z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M13.6 7l3.4 3.4" stroke="currentColor" stroke-width="1.5"/>',
  text: '<path d="M5 7V4.5h14V7M12 4.5v15M9 19.5h6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  line: '<path d="M5 19L19 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  rect: '<rect x="4" y="6" width="16" height="12" rx="1" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  ellipse: '<ellipse cx="12" cy="12" rx="8.5" ry="6.5" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  polygon: '<path d="M12 3.5l7.4 4.25v8.5L12 20.5l-7.4-4.25v-8.5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>',
  scissors: '<circle cx="6.5" cy="17" r="2.6" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="17.5" cy="17" r="2.6" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8.4 15.2L17 4M15.6 15.2L7 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  gradient: '<defs><linearGradient id="icg" x1="0" x2="1"><stop offset="0" stop-color="currentColor" stop-opacity="0"/><stop offset="1" stop-color="currentColor"/></linearGradient></defs><rect x="4" y="5" width="16" height="14" rx="1.5" fill="url(#icg)" stroke="currentColor" stroke-width="1.5"/>',
  eyedropper: '<path d="M5 19.5l1-3.6 8.2-8.2 2.6 2.6L8.6 18.5z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M13.5 6.4l2.6-2.6a1.9 1.9 0 012.7 2.7l-2.6 2.6M12.6 5.5l5.9 5.9" stroke="currentColor" stroke-width="1.5" fill="none"/>',
  artboard: '<path d="M7 3v18M17 3v18M3 7h18M3 17h18" stroke="currentColor" stroke-width="1.4"/><rect x="7" y="7" width="10" height="10" fill="currentColor" opacity=".25"/>',
  hand: '<path d="M8 13V6.5a1.5 1.5 0 013 0V11M11 10.5V5a1.5 1.5 0 013 0v5.5M14 10.5V6.5a1.5 1.5 0 013 0V14c0 3.6-2.3 6.5-5.8 6.5-2.7 0-4.2-1.4-5.4-3.4l-1.7-3a1.4 1.4 0 012.4-1.4L8 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  zoom: '<circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M15 15l5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  al_l: '<path d="M4 3v18" stroke="currentColor" stroke-width="1.6"/><rect x="6" y="6" width="13" height="4" fill="currentColor"/><rect x="6" y="14" width="8" height="4" fill="currentColor"/>',
  al_ch: '<path d="M12 3v18" stroke="currentColor" stroke-width="1.6"/><rect x="5" y="6" width="14" height="4" fill="currentColor" opacity=".85"/><rect x="8" y="14" width="8" height="4" fill="currentColor" opacity=".85"/>',
  al_r: '<path d="M20 3v18" stroke="currentColor" stroke-width="1.6"/><rect x="5" y="6" width="13" height="4" fill="currentColor"/><rect x="10" y="14" width="8" height="4" fill="currentColor"/>',
  al_t: '<path d="M3 4h18" stroke="currentColor" stroke-width="1.6"/><rect x="6" y="6" width="4" height="13" fill="currentColor"/><rect x="14" y="6" width="4" height="8" fill="currentColor"/>',
  al_cv: '<path d="M3 12h18" stroke="currentColor" stroke-width="1.6"/><rect x="6" y="5" width="4" height="14" fill="currentColor" opacity=".85"/><rect x="14" y="8" width="4" height="8" fill="currentColor" opacity=".85"/>',
  al_b: '<path d="M3 20h18" stroke="currentColor" stroke-width="1.6"/><rect x="6" y="5" width="4" height="13" fill="currentColor"/><rect x="14" y="10" width="4" height="8" fill="currentColor"/>',
  di_h: '<path d="M4 4v16M12 4v16M20 4v16" stroke="currentColor" stroke-width="1.2" opacity=".55"/><rect x="2.5" y="8" width="3" height="8" fill="currentColor"/><rect x="10.5" y="6" width="3" height="12" fill="currentColor"/><rect x="18.5" y="9" width="3" height="6" fill="currentColor"/>',
  di_v: '<path d="M4 4h16M4 12h16M4 20h16" stroke="currentColor" stroke-width="1.2" opacity=".55"/><rect x="8" y="2.5" width="8" height="3" fill="currentColor"/><rect x="6" y="10.5" width="12" height="3" fill="currentColor"/><rect x="9" y="18.5" width="6" height="3" fill="currentColor"/>',
  ds_h: '<rect x="3" y="7" width="4" height="10" fill="currentColor"/><rect x="10" y="7" width="4" height="10" fill="currentColor"/><rect x="17" y="7" width="4" height="10" fill="currentColor"/><path d="M7.5 20h2M14.5 20h2" stroke="currentColor" stroke-width="1.6"/>',
  ds_v: '<rect x="7" y="3" width="10" height="4" fill="currentColor"/><rect x="7" y="10" width="10" height="4" fill="currentColor"/><rect x="7" y="17" width="10" height="4" fill="currentColor"/><path d="M20 7.5v2M20 14.5v2" stroke="currentColor" stroke-width="1.6"/>',
  pf_unite: '<path d="M4 4h10v6h6v10H10v-6H4z" fill="currentColor"/>',
  pf_minus: '<path d="M4 4h10v6h-4v4H4z" fill="currentColor"/><path d="M10.5 10.5h9v9h-9z" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="2 1.5"/>',
  pf_intersect: '<path d="M4.5 4.5h9v9h-9zM10.5 10.5h9v9h-9z" fill="none" stroke="currentColor" stroke-width="1" opacity=".6"/><path d="M10 10h4v4h-4z" fill="currentColor"/>',
  pf_exclude: '<path d="M4 4h10v6h-4v4H4zM14 10h6v10H10v-6h4z" fill="currentColor"/>',
  pf_divide: '<path d="M4 4h10v10H4z" fill="currentColor" opacity=".55"/><path d="M10 10h10v10H10z" fill="currentColor" opacity=".85"/><path d="M4 4h10v10H4zM10 10h10v10H10z" fill="none" stroke="currentColor" stroke-width="1"/>',
  flipH: '<path d="M12 3v18" stroke="currentColor" stroke-width="1.2" stroke-dasharray="2 2"/><path d="M10 6L4 18h6z" fill="currentColor"/><path d="M14 6l6 12h-6z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>',
  flipV: '<path d="M3 12h18" stroke="currentColor" stroke-width="1.2" stroke-dasharray="2 2"/><path d="M6 10L18 4v6z" fill="currentColor"/><path d="M6 14l12 6v-6z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>',
  rot90: '<path d="M5 12a7 7 0 1 0 2.1-5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M4 3.5V8h4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
  link: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  unlink: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" opacity=".35"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="3" fill="currentColor"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="1.5" fill="currentColor"/><path d="M8 11V8a4 4 0 018 0v3" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  plus: '<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  trash: '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
  dup: '<rect x="8" y="8" width="12" height="12" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M16 5.5V4H4v12h1.5" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  into: '<path d="M4 6h10M4 11h7M4 16h5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M15 10l4 4-4 4M19 14h-7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
  capButt: '<path d="M4 12h12" stroke="currentColor" stroke-width="6"/><path d="M16 6v12" stroke="currentColor" stroke-width="1" opacity=".6"/>',
  capRound: '<path d="M4 12h12" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="M16 6v12" stroke="currentColor" stroke-width="1" opacity=".6"/>',
  capSquare: '<path d="M4 12h12" stroke="currentColor" stroke-width="6" stroke-linecap="square"/><path d="M16 6v12" stroke="currentColor" stroke-width="1" opacity=".6"/>',
  joinMiter: '<path d="M5 19V6h13" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="miter"/>',
  joinRound: '<path d="M5 19V6h13" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/>',
  joinBevel: '<path d="M5 19V6h13" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="bevel"/>',
  jl: '<path d="M4 6h16M4 10h10M4 14h16M4 18h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  jc: '<path d="M4 6h16M7 10h10M4 14h16M7 18h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  jr: '<path d="M4 6h16M10 10h10M4 14h16M10 18h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  portrait: '<rect x="7" y="4" width="10" height="16" rx="1" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  landscape: '<rect x="4" y="7" width="16" height="10" rx="1" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  chevron: '<path d="M7 10l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
};
const I = (n, cls = '') => `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true">${IC[n] || ''}</svg>`;
function numIn(s) { if (s == null) return NaN; s = String(s).trim().replace(/,/g, '.'); const m = s.match(/^(-?[\d.]+)\s*([+\-*/])\s*(-?[\d.]+)$/); if (m) { const a = +m[1], b = +m[3]; return m[2] === '+' ? a + b : m[2] === '-' ? a - b : m[2] === '*' ? a * b : b ? a / b : NaN; } return parseFloat(s); }
function setVal(id, v) { const el = document.getElementById(id); if (el && document.activeElement !== el) { if (el.type === 'checkbox') el.checked = !!v; else el.value = v; } }
function show(id, v) { const el = document.getElementById(id); if (el) el.hidden = !v; }

// ---------- barra strumenti ----------
const TOOL_ORDER = ['select', 'direct', '|', 'pen', 'addAnchor', 'delAnchor', 'convert', 'pencil', 'text', '|', 'rect', 'ellipse', 'polygon', 'star', 'line', 'scissors', '|', 'gradient', 'eyedropper', 'artboard', '|', 'hand', 'zoom'];
function buildToolbar() {
  $('#tgrid').innerHTML = TOOL_ORDER.map(n => n === '|' ? '<div class="tsep"></div>' : `<button class="tool" data-tool="${n}" data-tip="${esc(Tools[n].label)}" data-k="${esc(Tools[n].sc || '')}" aria-label="${esc(Tools[n].label)}">${I(n)}</button>`).join('');
  $('#tgrid').addEventListener('click', e => { const b = e.target.closest('[data-tool]'); if (b) setTool(b.dataset.tool); });
}
function updateToolUI() { $$('#tgrid .tool').forEach(b => b.classList.toggle('on', b.dataset.tool === st.tool)); const h = $('#stHint'); if (h) h.textContent = ''; }

// ---------- riempimento / traccia ----------
function updateFS() {
  const f = curPaint('fill'), s = curPaint('stroke');
  const fe = $('#fsFill'), se = $('#fsStroke');
  fe.style.background = f ? paintCss(f) : ''; fe.classList.toggle('none', !f);
  se.style.background = s ? paintCss(s) : ''; se.classList.toggle('none', !s);
  $('#fs').classList.toggle('sfront', st.focus === 'stroke');
  fe.classList.toggle('on', st.focus === 'fill'); se.classList.toggle('on', st.focus === 'stroke');
}
let pickerTarget = 'fill';
function openPicker(target) {
  pickerTarget = target; const p = curPaint(target); const pk = $('#fsPicker');
  pk.value = p ? (p.t === 'solid' ? p.c : p.stops[0].c) : '#121212';
  try { pk.showPicker ? pk.showPicker() : pk.click(); } catch (e) { pk.click(); }
}
function bindFS() {
  $('#fsFill').onclick = () => { if (st.focus === 'fill') openPicker('fill'); else { st.focus = 'fill'; updateFS(); } };
  $('#fsStroke').onclick = () => { if (st.focus === 'stroke') openPicker('stroke'); else { st.focus = 'stroke'; updateFS(); } };
  $('#fsPicker').addEventListener('input', e => applyPaint(pickerTarget, { t: 'solid', c: e.target.value }, true));
  $('#fsPicker').addEventListener('change', e => applyPaint(pickerTarget, { t: 'solid', c: e.target.value }));
  $('#fsSwap').onclick = swapFS; $('#fsDefault').onclick = defaultFS;
  $('#fsSolid').onclick = () => { const p = curPaint(st.focus); applyPaint(st.focus, { t: 'solid', c: p ? (p.t === 'solid' ? p.c : p.stops[0].c) : '#121212' }); };
  $('#fsGrad').onclick = () => applyPaint(st.focus, JSON.parse(JSON.stringify(st.grad)));
  $('#fsNone').onclick = () => applyPaint(st.focus, null);
}
function swapFS() {
  const f = st.fill; st.fill = st.stroke; st.stroke = f;
  if (sel.length) { for (const it of sel) forLeaves(it, l => { if (l instanceof P.Raster) return; const a = l.fillColor, b = l.strokeColor; l.fillColor = b; l.strokeColor = a; }); commit('Scambia colori'); } else refreshUI(false);
}
function defaultFS() {
  st.fill = { t: 'solid', c: '#ffffff' }; st.stroke = { t: 'solid', c: '#121212' }; st.sw = 1;
  if (sel.length) { for (const it of sel) forLeaves(it, l => { if (l instanceof P.Raster || l instanceof P.PointText) return; l.fillColor = '#ffffff'; l.strokeColor = '#121212'; l.strokeWidth = 1; }); commit('Colori predefiniti'); } else refreshUI(false);
}

// ---------- barra di controllo ----------
function cfld(label, id, val, unit, w) { return `<label>${esc(label)} <span class="fld" style="width:${w || 104}px"><input id="${id}" value="${esc(val)}" inputmode="decimal">${unit ? `<span>${esc(unit)}</span>` : ''}</span></label>`; }
function updateCtl() {
  const t = tool(); let h = `<span class="tchip"><span>${I(st.tool)}</span>${esc(t.label)}</span>`;
  const id = st.tool;
  if (id === 'rect') h += cfld('Raggio angoli', 'cRad', fmt(st.shape.radius), doc.units);
  if (id === 'polygon') h += cfld('Lati', 'cSides', st.shape.sides);
  if (id === 'star') h += cfld('Punte', 'cPoints', st.shape.points) + cfld('Raggio interno', 'cRatio', st.shape.ratio, '%');
  if (id === 'pencil') h += `<label>Precisione <input type="range" id="cFid" min="0.5" max="12" step="0.5" value="${st.pencil.fidelity}"></label><label class="chk"><input type="checkbox" id="cPFill" ${st.pencil.fill ? 'checked' : ''}> Riempi i nuovi tratti</label><label class="chk"><input type="checkbox" id="cPClose" ${st.pencil.close ? 'checked' : ''}> Chiudi se gli estremi sono vicini</label>`;
  if (id === 'text' || (textItems().length && (id === 'select' || id === 'direct'))) {
    const t0 = textItems()[0]; const fam = t0 ? famName(t0.fontFamily) : st.text.family; const fs = t0 ? rnd(t0.fontSize, 2) : st.text.size;
    h += `<button class="btn" id="cFont" style="min-width:170px;justify-content:space-between"><span style="font-family:${esc(famCss(fam))}">${esc(fam)}</span>${I('chevron')}</button>` + cfld('Corpo', 'cFS', fs, 'pt', 90);
    h += `<span class="seg" id="cJust">${['left', 'center', 'right'].map((j, i) => `<button data-v="${j}" class="${(t0 ? t0.justification : st.text.just) === j ? 'on' : ''}" title="${['Allinea a sinistra', 'Centra', 'Allinea a destra'][i]}">${I(['jl', 'jc', 'jr'][i])}</button>`).join('')}</span>`;
  }
  if ((id === 'select' || id === 'direct') && tops().length) h += `<span class="seg" id="cAlign">${[['l', 'al_l', 'Allinea a sinistra'], ['ch', 'al_ch', 'Centra orizzontalmente'], ['r', 'al_r', 'Allinea a destra'], ['t', 'al_t', 'Allinea in alto'], ['cv', 'al_cv', 'Centra verticalmente'], ['b', 'al_b', 'Allinea in basso']].map(a => `<button data-v="${a[0]}" title="${a[2]}">${I(a[1])}</button>`).join('')}</span>`;
  if (id === 'artboard') h += `<label>Formato <span class="fld" style="width:200px"><select id="cAbPreset">${presetOptions()}</select></span></label>` + cfld('L', 'cAbW', fmt(AB().w), doc.units) + cfld('A', 'cAbH', fmt(AB().h), doc.units) + `<button class="btn" id="cAbNew">${I('plus')} Nuova tavola</button><label class="chk"><input type="checkbox" id="cMoveArt" ${st.moveArt ? 'checked' : ''}> Sposta la grafica con la tavola</label>`;
  if (id === 'zoom' || id === 'hand') h += `<button class="btn" data-cmd="fitBoard">Adatta tavola</button><button class="btn" data-cmd="actual">100%</button><button class="btn" data-cmd="fitAll">Mostra tutto</button>`;
  if (id === 'gradient') h += `<span class="seg" id="cGT"><button data-v="linear" class="${st.grad.t !== 'radial' ? 'on' : ''}">Lineare</button><button data-v="radial" class="${st.grad.t === 'radial' ? 'on' : ''}">Radiale</button></span>`;
  h += `<span class="hint" data-tip="${esc(t.hint || '')}">${esc(t.hint || '')}</span>`;
  $('#ctl').innerHTML = h;
}
function presetOptions(sel0) { const ab = AB(); const cur = AB_PRESETS.findIndex(p => (Math.abs(p[1] - ab.w) < .05 && Math.abs(p[2] - ab.h) < .05) || (Math.abs(p[2] - ab.w) < .05 && Math.abs(p[1] - ab.h) < .05)); return `<option value="">Personalizzato</option>` + AB_PRESETS.map((p, i) => `<option value="${i}" ${i === cur ? 'selected' : ''}>${esc(p[0])}</option>`).join(''); }
function bindCtl() {
  const c = $('#ctl');
  c.addEventListener('change', e => {
    const t = e.target, v = numIn(t.value);
    if (t.id === 'cRad' && v >= 0) { st.shape.radius = fromU(v); if (sel.some(i => i.data.shape === 'rect')) setShapeParam('radius', fromU(v)); savePrefs(); }
    if (t.id === 'cSides' && v >= 3) { st.shape.sides = clamp(Math.round(v), 3, 64); savePrefs(); }
    if (t.id === 'cPoints' && v >= 3) { st.shape.points = clamp(Math.round(v), 3, 64); savePrefs(); }
    if (t.id === 'cRatio' && v > 0) { st.shape.ratio = clamp(v, 1, 99); savePrefs(); }
    if (t.id === 'cFid') { st.pencil.fidelity = +t.value; savePrefs(); }
    if (t.id === 'cPFill') { st.pencil.fill = t.checked; savePrefs(); }
    if (t.id === 'cPClose') { st.pencil.close = t.checked; savePrefs(); }
    if (t.id === 'cFS' && v > 0) setTextProp('size', v);
    if (t.id === 'cAbPreset' && t.value !== '') { const p = AB_PRESETS[+t.value]; const land = AB().w > AB().h && p[1] < p[2]; setArtboard({ w: land ? p[2] : p[1], h: land ? p[1] : p[2] }, 'Formato tavola'); }
    if (t.id === 'cAbW' && v > 0) setArtboard({ w: fromU(v) }, 'Larghezza tavola');
    if (t.id === 'cAbH' && v > 0) setArtboard({ h: fromU(v) }, 'Altezza tavola');
    if (t.id === 'cMoveArt') { st.moveArt = t.checked; savePrefs(); }
  });
  c.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'cFont') openFontPicker(b, textItems()[0] ? famName(textItems()[0].fontFamily) : st.text.family, n => setTextProp('family', n));
    if (b.id === 'cAbNew') addArtboard();
    if (b.dataset.cmd) runCmd(b.dataset.cmd);
    const seg = b.parentElement;
    if (seg.id === 'cJust') setTextProp('just', b.dataset.v);
    if (seg.id === 'cAlign') alignSel(b.dataset.v);
    if (seg.id === 'cGT') { st.grad.t = b.dataset.v; const p = curPaint('fill'); if (sel.length && p && p.t !== 'solid') applyPaint('fill', Object.assign({}, p, { t: b.dataset.v })); updateCtl(); }
  });
}

// ---------- pannello proprietà ----------
const BLENDS = [['normal', 'Normale'], ['multiply', 'Moltiplica'], ['screen', 'Scolora'], ['overlay', 'Sovrapponi'], ['darken', 'Scurisci'], ['lighten', 'Schiarisci'], ['color-dodge', 'Colore scherma'], ['color-burn', 'Colore brucia'], ['hard-light', 'Luce intensa'], ['soft-light', 'Luce soffusa'], ['difference', 'Differenza'], ['exclusion', 'Esclusione'], ['hue', 'Tonalità'], ['saturation', 'Saturazione'], ['color', 'Colore'], ['luminosity', 'Luminosità']];
const WEIGHTS = [['100', 'Thin 100'], ['200', 'Extra Light 200'], ['300', 'Light 300'], ['400', 'Regular 400'], ['500', 'Medium 500'], ['600', 'Semibold 600'], ['700', 'Bold 700'], ['800', 'Extra Bold 800'], ['900', 'Black 900']];
function buildProps() {
  const refs = ['tl', 'tc', 'tr', 'cl', 'cc', 'cr', 'bl', 'bc', 'br'];
  $('#tab-props').innerHTML = `
<section class="sec" id="sDoc"><h3>Documento <small id="pDocInfo"></small></h3>
 <div class="row"><span class="lb">Tavola</span><div class="fld"><input id="pAbName" aria-label="Nome della tavola"></div></div>
 <div class="row"><span class="lb">Formato</span><div class="fld"><select id="pAbPreset"></select></div></div>
 <div class="g2"><div class="fld"><span>L</span><input id="pAbW" inputmode="decimal"></div><div class="fld"><span>A</span><input id="pAbH" inputmode="decimal"></div></div>
 <div class="row"><span class="seg" id="pAbOr"><button data-v="p" title="Verticale">${I('portrait')}</button><button data-v="l" title="Orizzontale">${I('landscape')}</button></span><button class="btn" data-act="abFit" style="flex:1">Adatta alla grafica</button></div>
 <div class="row"><span class="lb">Unità</span><div class="fld"><select id="pUnits"><option value="px">Pixel (px)</option><option value="pt">Punti (pt)</option><option value="mm">Millimetri (mm)</option><option value="cm">Centimetri (cm)</option><option value="in">Pollici (in)</option></select></div></div>
 <div class="row"><span class="lb">Griglia</span><div class="fld"><input id="pGrid" inputmode="decimal"><span class="u"></span></div></div>
</section>
<section class="sec" id="sTr"><h3>Trasforma <small id="pSelInfo"></small></h3>
 <div class="row" style="align-items:flex-start"><div class="ref" id="pRef" title="Punto di riferimento">${refs.map(r => `<button data-v="${r}"></button>`).join('')}</div>
  <div style="flex:1;display:grid;gap:6px"><div class="g2" style="margin:0"><div class="fld"><span>X</span><input id="pX" inputmode="decimal"></div><div class="fld"><span>Y</span><input id="pY" inputmode="decimal"></div></div>
  <div class="g2" style="margin:0"><div class="fld"><span>L</span><input id="pW" inputmode="decimal"></div><div class="fld"><span>A</span><input id="pH" inputmode="decimal"></div></div></div>
  <button class="btn ic" id="pLink" title="Mantieni le proporzioni" style="margin-top:36px"></button></div>
 <div class="row"><div class="fld" style="flex:0 0 104px"><span>∠</span><input id="pRot" inputmode="decimal"><span>°</span></div><button class="btn ic" data-act="rot90" title="Ruota di 90°">${I('rot90')}</button><button class="btn ic" data-act="flipH" title="Rifletti orizzontalmente">${I('flipH')}</button><button class="btn ic" data-act="flipV" title="Rifletti verticalmente">${I('flipV')}</button></div>
 <div class="row"><label class="chk"><input type="checkbox" id="pScaleStroke"> Ridimensiona anche lo spessore delle tracce</label></div>
</section>
<section class="sec" id="sAp"><h3 id="pApTitle">Aspetto</h3>
 <div class="row"><span class="lb">Riempimento</span><input type="color" class="csw" id="pFillC" title="Colore di riempimento"><div class="fld"><select id="pFillT"><option value="none">Nessuno</option><option value="solid">Colore</option><option value="linear">Sfumatura lineare</option><option value="radial">Sfumatura radiale</option></select></div></div>
 <div class="row" id="rFillHex"><span class="lb"></span><div class="fld"><span>#</span><input id="pFillHex" maxlength="7" spellcheck="false"></div></div>
 <div class="row"><span class="lb">Traccia</span><input type="color" class="csw" id="pStrokeC" title="Colore della traccia"><div class="fld"><select id="pStrokeT"><option value="none">Nessuna</option><option value="solid">Colore</option></select></div></div>
 <div class="row" id="rStrokeHex"><span class="lb"></span><div class="fld"><span>#</span><input id="pStrokeHex" maxlength="7" spellcheck="false"></div><div class="fld" style="flex:0 0 92px"><input id="pSW" inputmode="decimal" title="Spessore"><span>pt</span></div></div>
 <div class="row"><span class="lb">Estremità</span><span class="seg" id="pCap"><button data-v="butt" title="Piatta">${I('capButt')}</button><button data-v="round" title="Arrotondata">${I('capRound')}</button><button data-v="square" title="Sporgente">${I('capSquare')}</button></span></div>
 <div class="row"><span class="lb">Angoli</span><span class="seg" id="pJoin"><button data-v="miter" title="Angolo vivo">${I('joinMiter')}</button><button data-v="round" title="Angolo arrotondato">${I('joinRound')}</button><button data-v="bevel" title="Angolo smussato">${I('joinBevel')}</button></span></div>
 <div class="row"><label class="chk" style="width:86px;flex:none"><input type="checkbox" id="pDash"> Tratteggio</label><div class="fld"><span>tratto</span><input id="pDashA" inputmode="decimal"></div><div class="fld"><span>spazio</span><input id="pDashB" inputmode="decimal"></div></div>
 <div class="row"><span class="lb">Opacità</span><input type="range" id="pOpR" min="0" max="100" style="flex:1"><div class="fld" style="flex:0 0 70px"><input id="pOp" inputmode="decimal"><span>%</span></div></div>
 <div class="row"><span class="lb">Fusione</span><div class="fld"><select id="pBlend">${BLENDS.map(b => `<option value="${b[0]}">${b[1]}</option>`).join('')}</select></div></div>
</section>
<section class="sec" id="sGr"><h3>Sfumatura</h3>
 <div class="gstops" id="pGStops"></div>
 <div class="gbar" id="pGBar" title="Clic per aggiungere un colore"><div class="gfill" id="pGFill"></div></div>
 <div class="row"><input type="color" class="csw" id="pGStopC" title="Colore del punto"><div class="fld"><span>Posizione</span><input id="pGStopO" inputmode="decimal"><span>%</span></div><button class="btn ic" id="pGStopDel" title="Elimina il punto colore">${I('trash')}</button></div>
 <div class="row"><div class="fld"><span>Angolo</span><input id="pGAng" inputmode="decimal"><span>°</span></div><button class="btn" id="pGRev">Inverti</button></div>
 <p class="note">Clic sulla barra per aggiungere un colore. Con lo strumento Sfumatura (G) trascini direzione e lunghezza.</p>
</section>
<section class="sec" id="sSh"><h3>Forma</h3>
 <div class="row" id="rRad"><span class="lb">Raggio angoli</span><div class="fld"><input id="pRad" inputmode="decimal"><span class="u"></span></div></div>
 <div class="row" id="rSides"><span class="lb">Lati</span><div class="fld"><input id="pSides" inputmode="numeric"></div></div>
 <div class="row" id="rPoints"><span class="lb">Punte</span><div class="fld"><input id="pPoints" inputmode="numeric"></div></div>
 <div class="row" id="rRatio"><span class="lb">Raggio interno</span><div class="fld"><input id="pRatio" inputmode="decimal"><span>%</span></div></div>
</section>
<section class="sec" id="sTx"><h3>Testo</h3>
 <button class="btn" id="pFont" style="width:100%;justify-content:space-between"></button>
 <div class="g2"><div class="fld"><select id="pWeight">${WEIGHTS.map(w => `<option value="${w[0]}">${w[1]}</option>`).join('')}</select></div><div class="fld"><span>Corpo</span><input id="pFS" inputmode="decimal"><span>pt</span></div></div>
 <div class="row"><div class="fld"><span>Interlinea</span><input id="pLead" inputmode="decimal" placeholder="auto"><span>pt</span></div><button class="btn ic" id="pItalic" title="Corsivo"><i style="font:italic 700 15px Georgia,serif">I</i></button></div>
 <div class="row"><span class="seg" id="pJust"><button data-v="left" title="Allinea a sinistra">${I('jl')}</button><button data-v="center" title="Centra">${I('jc')}</button><button data-v="right" title="Allinea a destra">${I('jr')}</button></span><button class="btn" data-act="uploadFont" style="flex:1">Carica un font…</button></div>
 <p class="note" id="pTxNote"></p>
</section>
<section class="sec" id="sAl"><h3>Allinea <small><select id="pAlignTo" style="border:1px solid var(--line);border-radius:5px;background:var(--field);padding:2px 4px"><option value="sel">alla selezione</option><option value="ab">alla tavola</option></select></small></h3>
 <div class="bgrid">${[['l', 'al_l', 'A sinistra'], ['ch', 'al_ch', 'Al centro orizzontale'], ['r', 'al_r', 'A destra'], ['t', 'al_t', 'In alto'], ['cv', 'al_cv', 'Al centro verticale'], ['b', 'al_b', 'In basso']].map(a => `<button class="btn" data-align="${a[0]}" title="Allinea ${a[2]}">${I(a[1])}</button>`).join('')}</div>
 <div class="bgrid">${[['h', 'di_h', 'Distribuisci i centri in orizzontale'], ['v', 'di_v', 'Distribuisci i centri in verticale'], ['sh', 'ds_h', 'Spazio uguale in orizzontale'], ['sv', 'ds_v', 'Spazio uguale in verticale']].map(a => `<button class="btn" data-dist="${a[0]}" title="${a[2]}">${I(a[1])}</button>`).join('')}</div>
 <p class="note">Con un solo oggetto selezionato si allinea sempre alla tavola.</p>
</section>
<section class="sec" id="sPf"><h3>Forme e tracciati</h3>
 <div class="bgrid">${[['unite', 'pf_unite', 'Unisci'], ['minus', 'pf_minus', 'Sottrai quello davanti'], ['intersect', 'pf_intersect', 'Interseca'], ['exclude', 'pf_exclude', 'Escludi sovrapposizione'], ['divide', 'pf_divide', 'Dividi']].map(a => `<button class="btn" data-cmd="${a[0]}" title="${a[2]}">${I(a[1])}</button>`).join('')}</div>
 <div class="g2"><button class="btn" data-cmd="group">Raggruppa</button><button class="btn" data-cmd="ungroup">Separa</button><button class="btn" data-cmd="clip">Maschera di ritaglio</button><button class="btn" data-cmd="compound">Tracciato composto</button><button class="btn" data-cmd="cover">Adatta alla tavola</button><button class="btn" data-cmd="back">Porta in fondo</button></div>
</section>
<section class="sec" id="sSw"><h3>Campioni</h3><div class="swatches" id="pSw"></div><p class="note">Clic: applica al riempimento o alla traccia (quella attiva nella barra a sinistra) · Maiusc+clic: all’altra · clic destro: elimina</p></section>`;
  bindProps();
}
let gStop = 0;
function bindProps() {
  const root = $('#tab-props');
  root.addEventListener('change', e => {
    const t = e.target, id = t.id, v = numIn(t.value);
    switch (id) {
      case 'pAbName': setArtboard({ name: t.value.trim() || AB().name }, 'Nome tavola'); break;
      case 'pAbPreset': if (t.value !== '') { const p = AB_PRESETS[+t.value]; const land = AB().w > AB().h; setArtboard({ w: land ? Math.max(p[1], p[2]) : Math.min(p[1], p[2]), h: land ? Math.min(p[1], p[2]) : Math.max(p[1], p[2]) }, 'Formato tavola'); } break;
      case 'pAbW': if (v > 0) setArtboard({ w: fromU(v) }, 'Larghezza tavola'); break;
      case 'pAbH': if (v > 0) setArtboard({ h: fromU(v) }, 'Altezza tavola'); break;
      case 'pUnits': { const was = doc.units; doc.units = t.value; if (Math.abs(doc.grid - (GRID_DEF[was] || 20)) < 1e-6 || Math.abs(doc.grid - 20) < 1e-6) doc.grid = GRID_DEF[doc.units] || doc.grid; commit('Unità'); break; }
      case 'pGrid': if (v > 0) { doc.grid = fromU(v); commit('Griglia'); } break;
      case 'pX': setGeom('x', v); break; case 'pY': setGeom('y', v); break; case 'pW': setGeom('w', v); break; case 'pH': setGeom('h', v); break;
      case 'pRot': setGeom('rot', v); break;
      case 'pScaleStroke': st.scaleStrokes = t.checked; savePrefs(); break;
      case 'pFillC': applyPaint('fill', { t: 'solid', c: t.value }); break;
      case 'pStrokeC': applyPaint('stroke', { t: 'solid', c: t.value }); break;
      case 'pFillHex': { const c = normHex(t.value); if (c) applyPaint('fill', { t: 'solid', c }); else updateProps(); break; }
      case 'pStrokeHex': { const c = normHex(t.value); if (c) applyPaint('stroke', { t: 'solid', c }); else updateProps(); break; }
      case 'pFillT': { const cur = curPaint('fill'); const base = cur ? (cur.t === 'solid' ? cur.c : cur.stops[0].c) : '#2e6f8e'; if (t.value === 'none') applyPaint('fill', null); else if (t.value === 'solid') applyPaint('fill', { t: 'solid', c: base }); else { const g = cur && cur.t !== 'solid' ? cur : (st.grad.stops ? st.grad : { stops: [{ c: base, o: 0 }, { c: '#ffffff', o: 1 }] }); applyPaint('fill', { t: t.value, stops: JSON.parse(JSON.stringify(g.stops)), angle: g.angle || 0 }); } break; }
      case 'pStrokeT': { if (t.value === 'none') applyPaint('stroke', null); else { const c = curPaint('stroke'); applyPaint('stroke', { t: 'solid', c: c && c.t === 'solid' ? c.c : '#121212' }); } break; }
      case 'pSW': if (v >= 0) setStyleProp('sw', v); break;
      case 'pDash': case 'pDashA': case 'pDashB': { const on = $('#pDash').checked; const a = numIn($('#pDashA').value) || 6, b = numIn($('#pDashB').value) || 4; setStyleProp('dash', on ? [a, b] : null); break; }
      case 'pOp': if (v >= 0) setItemProp('opacity', clamp(v, 0, 100) / 100); break;
      case 'pOpR': setItemProp('opacity', +t.value / 100); break;
      case 'pBlend': setItemProp('blend', t.value); break;
      case 'pGStopC': gradEdit(p => { p.stops[gStop].c = t.value; }); break;
      case 'pGStopO': if (v >= 0) gradEdit(p => { p.stops[gStop].o = clamp(v, 0, 100) / 100; }); break;
      case 'pGAng': if (isFinite(v)) gradEdit(p => { p.angle = v; }, false); break;
      case 'pRad': if (v >= 0) lcPanelSet(fromU(v)); break;
      case 'pSides': if (v >= 3) setShapeParam('sides', clamp(Math.round(v), 3, 64)); break;
      case 'pPoints': if (v >= 3) setShapeParam('points', clamp(Math.round(v), 3, 64)); break;
      case 'pRatio': if (v > 0) setShapeParam('ratio', clamp(v, 1, 99)); break;
      case 'pWeight': setTextProp('weight', t.value); break;
      case 'pFS': if (v > 0) setTextProp('size', v); break;
      case 'pLead': setTextProp('leading', v > 0 ? v : null); break;
      case 'pAlignTo': st.alignTo = t.value; savePrefs(); break;
    }
  });
  root.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'pFillC') applyPaint('fill', { t: 'solid', c: t.value }, true);
    if (t.id === 'pStrokeC') applyPaint('stroke', { t: 'solid', c: t.value }, true);
    if (t.id === 'pOpR') { setItemProp('opacity', +t.value / 100, true); setVal('pOp', t.value); }
    if (t.id === 'pGStopC') gradEdit(p => { p.stops[gStop].c = t.value; }, true, true);
  });
  root.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const seg = b.parentElement;
    if (seg.id === 'pRef') { st.ref = b.dataset.v; updateProps(); return; }
    if (seg.id === 'pAbOr') { const a = AB(); const land = b.dataset.v === 'l'; if ((a.w > a.h) !== land) setArtboard({ w: a.h, h: a.w }, 'Orientamento tavola'); return; }
    if (seg.id === 'pCap') { setStyleProp('cap', b.dataset.v); return; }
    if (seg.id === 'pJoin') { setStyleProp('join', b.dataset.v); return; }
    if (seg.id === 'pJust') { setTextProp('just', b.dataset.v); return; }
    if (b.id === 'pLink') { st.linkWH = !st.linkWH; updateProps(); return; }
    if (b.id === 'pItalic') { const t0 = textItems()[0]; const cur = t0 ? parseWeight(t0.fontWeight).italic : st.text.italic; setTextProp('italic', !cur); return; }
    if (b.id === 'pFont') { const t0 = textItems()[0]; openFontPicker(b, t0 ? famName(t0.fontFamily) : st.text.family, n => setTextProp('family', n)); return; }
    if (b.id === 'pGStopDel') { gradEdit(p => { if (p.stops.length > 2) { p.stops.splice(gStop, 1); gStop = 0; } }); return; }
    if (b.id === 'pGRev') { gradEdit(p => { p.stops.forEach(s => s.o = 1 - s.o); p.stops.reverse(); }); return; }
    if (b.dataset.align) { alignSel(b.dataset.align); return; }
    if (b.dataset.dist) { distribute(b.dataset.dist); return; }
    if (b.dataset.cmd) { runCmd(b.dataset.cmd); return; }
    if (b.dataset.act) {
      const a = b.dataset.act;
      if (a === 'rot90') rotateBy(90); if (a === 'flipH') flip('h'); if (a === 'flipV') flip('v');
      if (a === 'abFit') fitArtboardToArt(); if (a === 'uploadFont') pickFontFile();
    }
    if (b.dataset.sw != null) { const c = doc.swatches[+b.dataset.sw]; const tgt = e.shiftKey ? (st.focus === 'fill' ? 'stroke' : 'fill') : st.focus; applyPaint(tgt, { t: 'solid', c }); }
    if (b.classList.contains('add')) { const p = curPaint(st.focus) || curPaint('fill'); const c = p ? (p.t === 'solid' ? p.c : p.stops[0].c) : null; if (c && !doc.swatches.includes(c)) { doc.swatches.push(c); commit('Nuovo campione'); } }
  });
  root.addEventListener('contextmenu', e => { const b = e.target.closest('[data-sw]'); if (!b) return; e.preventDefault(); doc.swatches.splice(+b.dataset.sw, 1); commit('Elimina campione'); });
  // barra della sfumatura
  $('#pGBar').addEventListener('click', e => {
    const r = e.currentTarget.getBoundingClientRect(); const o = clamp((e.clientX - r.left) / r.width, 0, 1);
    gradEdit(p => { const s = p.stops.slice().sort((a, b) => a.o - b.o); let c = s[0].c; for (let i = 0; i < s.length - 1; i++) if (o >= s[i].o && o <= s[i + 1].o) { const t = (o - s[i].o) / Math.max(1e-6, s[i + 1].o - s[i].o); c = mixHex(s[i].c, s[i + 1].c, t); } p.stops.push({ c, o }); gStop = p.stops.length - 1; });
  });
  $('#pGStops').addEventListener('pointerdown', e => {
    const k = e.target.closest('.gstop'); if (!k) return; e.preventDefault();
    gStop = +k.dataset.i; updateProps();
    const bar = $('#pGBar').getBoundingClientRect(); let moved = false;
    const mv = ev => { moved = true; const o = clamp((ev.clientX - bar.left) / bar.width, 0, 1); gradEdit(p => { p.stops[gStop].o = o; }, true, true); };
    const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); if (moved) gradEdit(() => { }); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  });
}
function normHex(s) { s = String(s).trim().replace(/^#/, ''); if (/^[0-9a-f]{3}$/i.test(s)) s = s.split('').map(c => c + c).join(''); return /^[0-9a-f]{6}$/i.test(s) ? '#' + s.toLowerCase() : null; }
function mixHex(a, b, t) { const pa = new P.Color(a), pb = new P.Color(b); return new P.Color(pa.red + (pb.red - pa.red) * t, pa.green + (pb.green - pa.green) * t, pa.blue + (pb.blue - pa.blue) * t).toCSS(true); }
function gradEdit(fn, keepGeo = true, live = false) {
  const cur = curPaint('fill'); const p = JSON.parse(JSON.stringify(cur && cur.t !== 'solid' ? cur : st.grad));
  if (!p.stops) return; if (!p.t || p.t === 'solid') p.t = 'linear';
  fn(p); gStop = clamp(gStop, 0, p.stops.length - 1);
  st.grad = JSON.parse(JSON.stringify(p));
  if (sel.length) applyPaint('fill', p, live, keepGeo); else { st.fill = p; refreshUI(false); }
  if (live) updateGradUI(p);
}
function updateGradUI(p) {
  $('#pGFill').style.background = paintCss(Object.assign({}, p, { t: 'linear', angle: 0 }));
  $('#pGStops').innerHTML = p.stops.map((s, i) => `<button class="gstop${i === gStop ? ' on' : ''}" data-i="${i}" style="left:${s.o * 100}%;background:${s.c}" title="${rnd(s.o * 100, 1)}%"></button>`).join('');
  const s = p.stops[gStop] || p.stops[0];
  setVal('pGStopC', s.c); setVal('pGStopO', rnd(s.o * 100, 1)); setVal('pGAng', rnd(p.angle || 0, 2));
  $('#pGStopDel').disabled = p.stops.length <= 2;
}
function updateProps() {
  if (!$('#sDoc')) return;
  const items = tops(), has = items.length > 0 || (direct && sel.length > 0);
  const u = doc.units;
  $$('#tab-props .u').forEach(e => e.textContent = u);
  show('sDoc', !has);
  if (!has) {
    const a = AB(); setVal('pAbName', a.name); $('#pAbPreset').innerHTML = presetOptions(); setVal('pAbW', fmt(a.w)); setVal('pAbH', fmt(a.h)); setVal('pUnits', u); setVal('pGrid', fmt(doc.grid));
    $$('#pAbOr button').forEach(b => b.classList.toggle('on', (b.dataset.v === 'l') === (a.w > a.h)));
    $('#pDocInfo').textContent = `${doc.artboards.length} ${doc.artboards.length > 1 ? 'tavole' : 'tavola'}`;
  }
  show('sTr', has && !direct);
  if (has && !direct) {
    const b = selBounds(items), ab = AB(), rp = refPoint(b, st.ref);
    setVal('pX', fmt(rp.x - ab.x)); setVal('pY', fmt(rp.y - ab.y)); setVal('pW', fmt(b.width)); setVal('pH', fmt(b.height));
    setVal('pRot', items.length === 1 ? rnd(items[0].data.rotation || 0, 2) : 0);
    $$('#pRef button').forEach(x => x.classList.toggle('on', x.dataset.v === st.ref));
    $('#pLink').innerHTML = I(st.linkWH ? 'link' : 'unlink'); $('#pLink').classList.toggle('pri', st.linkWH);
    setVal('pScaleStroke', st.scaleStrokes);
    $('#pSelInfo').textContent = items.length === 1 ? itemLabel(items[0]) : items.length + ' oggetti';
  }
  // aspetto
  $('#pApTitle').innerHTML = has ? 'Aspetto' : 'Aspetto <small>per i nuovi oggetti</small>';
  const onlyImg = has && sel.every(it => leaves(it).every(l => l instanceof P.Raster));
  $$('#sAp .row').forEach((r, i) => { if (i < 7) r.hidden = onlyImg; });
  const f = curPaint('fill'), s = curPaint('stroke'), l0 = firstLeaf(sel[0]);
  setVal('pFillT', f ? f.t : 'none'); setVal('pStrokeT', s ? 'solid' : 'none');
  setVal('pFillC', f ? (f.t === 'solid' ? f.c : f.stops[0].c) : '#ffffff'); setVal('pStrokeC', s ? (s.t === 'solid' ? s.c : s.stops[0].c) : '#121212');
  setVal('pFillHex', f && f.t === 'solid' ? f.c.slice(1) : ''); setVal('pStrokeHex', s && s.t === 'solid' ? s.c.slice(1) : '');
  if (!onlyImg) { show('rFillHex', !!f && f.t === 'solid'); show('rStrokeHex', true); }
  const sw = l0 && !(l0 instanceof P.Raster) ? l0.strokeWidth : st.sw; setVal('pSW', rnd(sw, 3));
  const cap = l0 && l0.strokeCap ? l0.strokeCap : st.cap, join = l0 && l0.strokeJoin ? l0.strokeJoin : st.join;
  $$('#pCap button').forEach(b => b.classList.toggle('on', b.dataset.v === cap)); $$('#pJoin button').forEach(b => b.classList.toggle('on', b.dataset.v === join));
  const dash = l0 && !(l0 instanceof P.Raster) ? l0.dashArray : st.dash; const hasDash = dash && dash.length > 0;
  setVal('pDash', hasDash); setVal('pDashA', hasDash ? rnd(dash[0], 2) : ''); setVal('pDashB', hasDash ? rnd(dash[1] != null ? dash[1] : dash[0], 2) : '');
  const op = items.length ? items[0].opacity : 1; setVal('pOp', rnd(op * 100, 1)); setVal('pOpR', Math.round(op * 100));
  setVal('pBlend', items.length ? items[0].blendMode : 'normal');
  $('#pOp').disabled = $('#pOpR').disabled = $('#pBlend').disabled = !has;
  // sfumatura
  const g = f && f.t !== 'solid' ? f : null;
  show('sGr', !!g && !onlyImg); if (g && !onlyImg) { gStop = clamp(gStop, 0, g.stops.length - 1); updateGradUI(g); }
  // forma dinamica
  const sh = !direct && items.length === 1 && items[0].data.shape && !items[0].data.rotation && ['rect', 'polygon', 'star'].includes(items[0].data.shape) ? items[0] : null;
  const cr = lcPanel();
  show('sSh', !!sh || cr.n > 0);
  { const k = sh ? sh.data.shape : ''; show('rRad', cr.n > 0); show('rSides', k === 'polygon'); show('rPoints', k === 'star'); show('rRatio', k === 'star');
    const pr = $('#pRad'); if (pr) pr.placeholder = cr.n && cr.r == null ? 'diversi' : '';
    setVal('pRad', cr.n ? (cr.r == null ? '' : fmt(cr.r)) : '');
    if (sh) { setVal('pSides', sh.data.sides || 6); setVal('pPoints', sh.data.points || 5); setVal('pRatio', sh.data.ratio || 50); } }
  // testo
  const ts = textItems(), t0 = ts[0];
  show('sTx', ts.length > 0 || st.tool === 'text');
  if (ts.length || st.tool === 'text') {
    const fam = t0 ? famName(t0.fontFamily) : st.text.family, w = t0 ? parseWeight(t0.fontWeight) : { weight: st.text.weight, italic: st.text.italic };
    $('#pFont').innerHTML = `<span style="font-family:${esc(famCss(fam))};font-size:15px">${esc(fam)}</span>${I('chevron')}`;
    setVal('pWeight', String(w.weight).replace('normal', '400').replace('bold', '700')); setVal('pFS', rnd(t0 ? t0.fontSize : st.text.size, 2));
    setVal('pLead', t0 ? (t0.style.leading != null ? rnd(t0.style.leading, 2) : '') : (st.text.leading || ''));
    $('#pItalic').classList.toggle('pri', !!w.italic);
    const j = t0 ? t0.justification : st.text.just; $$('#pJust button').forEach(b => b.classList.toggle('on', b.dataset.v === j));
    $('#pTxNote').textContent = t0 && t0.data.area ? 'Casella di testo: le maniglie laterali cambiano la larghezza e il testo va a capo da solo.' : t0 ? 'Doppio clic sul testo per modificarlo.' : 'Clic sulla tavola per scrivere, oppure trascina per creare una casella di testo.';
  }
  show('sAl', has);
  show('sPf', has && !direct);
  $$('#sPf [data-cmd]').forEach(b => { const c = CMD[b.dataset.cmd]; b.disabled = c && c.en ? !c.en() : false; });
  $('#pSw').innerHTML = doc.swatches.map((c, i) => `<button data-sw="${i}" style="background:${c}" title="${c}"></button>`).join('') + '<button class="add" title="Aggiungi il colore attuale ai campioni">+</button>';
  setVal('pAlignTo', st.alignTo);
}

// ---------- livelli ----------
const expanded = new Set(), seenLayers = new Set(); let rowMap = new Map(); let renameId = null;
function renderLayers() {
  const el = $('#tab-layers'); if (!el.classList.contains('on')) return;
  rowMap = new Map();
  const selTops = new Set(tops()), selAll = new Set(sel);
  let h = `<div class="ltools"><button class="btn" data-l="add">${I('plus')} Livello</button><button class="btn ic" data-l="dup" title="Duplica il livello attivo">${I('dup')}</button><button class="btn ic" data-l="tosel" title="Sposta la selezione nel livello attivo">${I('into')}</button><button class="btn ic" data-l="del" title="Elimina il livello attivo">${I('trash')}</button></div>`;
  const row = (it, depth, isLayer) => {
    const id = 'r' + it.id; rowMap.set(id, it);
    const kids = !isLayer && (it instanceof P.Group || it instanceof P.CompoundPath) ? it.children.length : 0;
    const exp = isLayer || kids ? `<button class="lt" data-t="exp" title="Espandi">${expanded.has(it.data.uid || id) ? '▾' : '▸'}</button>` : '<span style="width:24px;flex:none"></span>';
    const name = isLayer ? (it.name || 'Livello') : itemLabel(it);
    const nm = renameId === id ? `<input id="lrename" value="${esc(it.name || name)}">` : esc(name);
    const isSel = isLayer ? it.children.some(c => selTops.has(c)) : (selTops.has(it) || selAll.has(it));
    return `<div class="lrow${isLayer ? ' layer' : ''}${isLayer && it === activeLayer() ? ' act' : ''}${isSel ? ' sel' : ''}" draggable="true" data-id="${id}" style="padding-left:${6 + depth * 14}px">${isLayer ? `<span class="lchip" style="background:${it.data.color}"></span>` : ''}${exp}<button class="lt${it.visible ? '' : ' off'}" data-t="vis" title="Mostra/nascondi">${I('eye')}</button><button class="lt${it.locked ? '' : ' off'}" data-t="lock" title="Blocca/sblocca">${I('lock')}</button><span class="lname">${nm}</span><span class="dot" title="Seleziona"></span></div>`;
  };
  const kidsOf = (p, depth) => { let s = ''; const ch = p.children.slice().reverse(); const lim = Math.min(ch.length, 400); for (let i = 0; i < lim; i++) { const c = ch[i]; if (c === TextEd.item && !c.visible) { } s += row(c, depth, false); if ((c instanceof P.Group || c instanceof P.CompoundPath) && expanded.has(c.data.uid || ('r' + c.id))) s += kidsOf(c, depth + 1); } if (ch.length > lim) s += `<div class="lrow" style="padding-left:${6 + depth * 14}px;color:var(--muted)">… altri ${ch.length - lim} oggetti</div>`; return s; };
  for (const l of P.project.layers.slice().reverse()) { if (!seenLayers.has(l.data.uid)) { seenLayers.add(l.data.uid); expanded.add(l.data.uid); } h += row(l, 0, true); if (expanded.has(l.data.uid)) h += kidsOf(l, 1); }
  h += `<p class="note" style="padding:8px 12px">Trascina le righe per cambiare l’ordine o spostare oggetti tra livelli. Doppio clic sul nome per rinominare.</p>`;
  el.innerHTML = h;
  const ri = $('#lrename'); if (ri) { ri.focus(); ri.select(); }
}
function bindLayers() {
  const el = $('#tab-layers');
  el.addEventListener('click', e => {
    const lb = e.target.closest('[data-l]');
    if (lb) { const a = lb.dataset.l; if (a === 'add') addLayer(); if (a === 'dup') duplicateLayer(activeLayer()); if (a === 'del') deleteLayer(activeLayer()); if (a === 'tosel') moveSelToLayer(activeLayer()); return; }
    const r = e.target.closest('.lrow'); if (!r || !r.dataset.id) return; const it = rowMap.get(r.dataset.id); if (!it) return;
    const t = e.target.closest('[data-t]');
    if (t) {
      if (t.dataset.t === 'exp') { const k = it.data.uid || r.dataset.id; expanded.has(k) ? expanded.delete(k) : expanded.add(k); renderLayers(); return; }
      if (t.dataset.t === 'vis') { it.visible = !it.visible; if (!it.visible) setSel(sel.filter(s => s.parent && canEdit(s))); commit(it.visible ? 'Mostra' : 'Nascondi'); return; }
      if (t.dataset.t === 'lock') { it.locked = !it.locked; if (it.locked) setSel(sel.filter(s => s.parent && canEdit(s))); commit(it.locked ? 'Blocca' : 'Sblocca'); return; }
    }
    if (e.target.closest('input')) return;
    if (it instanceof P.Layer) { it.activate(); if (e.target.classList.contains('dot')) setSel(it.children.filter(canEdit)); renderLayers(); updateStatus(); return; }
    if (!canEdit(it)) { toast('Oggetto bloccato o nascosto'); return; }
    it.layer && it.layer.activate();
    if (it.parent instanceof P.Layer) { if (st.tool !== 'select' && Tools[st.tool].mode !== 'object') setTool('select'); if (direct) setTool('select'); setSel(e.shiftKey ? xorSel(tops(), [it]) : [it]); }
    else { setTool('direct'); P.project.deselectAll(); leaves(it).forEach(l => { if (l instanceof P.Path) l.fullySelected = true; else l.selected = true; }); syncDirect(); }
  });
  el.addEventListener('dblclick', e => { const n = e.target.closest('.lname'); if (!n) return; const r = n.closest('.lrow'); renameId = r.dataset.id; renderLayers(); });
  el.addEventListener('keydown', e => { if (e.target.id === 'lrename') { if (e.key === 'Enter') e.target.blur(); if (e.key === 'Escape') { renameId = null; renderLayers(); } } });
  el.addEventListener('focusout', e => { if (e.target.id === 'lrename') { const it = rowMap.get(renameId); renameId = null; const v = e.target.value.trim(); if (it && v && v !== it.name) { it.name = v; commit('Rinomina'); } else renderLayers(); } });
  let dragId = null;
  el.addEventListener('dragstart', e => { const r = e.target.closest('.lrow'); if (!r || !r.dataset.id) return; dragId = r.dataset.id; e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', dragId); } catch (_) { } });
  const zone = (r, e) => { const b = r.getBoundingClientRect(), y = (e.clientY - b.top) / b.height; const it = rowMap.get(r.dataset.id); const container = it instanceof P.Layer || it instanceof P.Group; return container && y > .3 && y < .7 ? 'in' : y < .5 ? 'before' : 'after'; };
  el.addEventListener('dragover', e => { const r = e.target.closest('.lrow'); if (!r || !dragId || !r.dataset.id) return; e.preventDefault(); $$('.lrow', el).forEach(x => x.classList.remove('dropt', 'dropb', 'dropin')); const z = zone(r, e); r.classList.add(z === 'in' ? 'dropin' : z === 'before' ? 'dropt' : 'dropb'); });
  el.addEventListener('dragleave', e => { const r = e.target.closest('.lrow'); if (r) r.classList.remove('dropt', 'dropb', 'dropin'); });
  el.addEventListener('drop', e => {
    e.preventDefault(); const r = e.target.closest('.lrow'); const src = rowMap.get(dragId); dragId = null; if (!r || !src) return;
    const dst = rowMap.get(r.dataset.id); const z = zone(r, e); if (!dst || dst === src) { renderLayers(); return; }
    if (src instanceof P.Layer) { if (!(dst instanceof P.Layer)) { renderLayers(); return; } z === 'after' ? src.insertBelow(dst) : src.insertAbove(dst); commit('Riordina livelli'); return; }
    if (dst.isDescendant && dst.isDescendant(src)) { renderLayers(); return; }
    if (z === 'in' && (dst instanceof P.Layer || dst instanceof P.Group)) dst.addChild(src);
    else if (dst instanceof P.Layer) { z === 'after' ? dst.insertChild(0, src) : dst.addChild(src); }
    else z === 'before' ? src.insertAbove(dst) : src.insertBelow(dst);
    selChanged(); commit('Riordina');
  });
}

// ---------- tavole ----------
function renderBoards() {
  const el = $('#tab-boards'); if (!el.classList.contains('on')) return;
  const a = AB();
  let h = `<div class="ltools"><button class="btn" data-b="add">${I('plus')} Tavola</button><button class="btn ic" data-b="dup" title="Duplica la tavola con la sua grafica">${I('dup')}</button><button class="btn ic" data-b="del" title="Elimina la tavola">${I('trash')}</button></div>`;
  doc.artboards.forEach((b, i) => { const s = 26 / Math.max(b.w, b.h); h += `<div class="abrow${i === doc.active ? ' on' : ''}" data-i="${i}"><span class="abthumb"><i style="width:${Math.max(3, b.w * s)}px;height:${Math.max(3, b.h * s)}px"></i></span><span class="abn">${i + 1}. ${esc(b.name)}</span><span class="abs2">${fmt(b.w)} × ${fmt(b.h)} ${doc.units}</span></div>`; });
  h += `<section class="sec"><h3>Tavola attiva</h3>
   <div class="row"><span class="lb">Nome</span><div class="fld"><input id="bName" value="${esc(a.name)}"></div></div>
   <div class="row"><span class="lb">Formato</span><div class="fld"><select id="bPreset">${presetOptions()}</select></div></div>
   <div class="g2"><div class="fld"><span>L</span><input id="bW" value="${fmt(a.w)}" inputmode="decimal"><span>${doc.units}</span></div><div class="fld"><span>A</span><input id="bH" value="${fmt(a.h)}" inputmode="decimal"><span>${doc.units}</span></div></div>
   <div class="g2"><div class="fld"><span>X</span><input id="bX" value="${fmt(a.x)}" inputmode="decimal"></div><div class="fld"><span>Y</span><input id="bY" value="${fmt(a.y)}" inputmode="decimal"></div></div>
   <div class="row"><span class="seg" id="bOr"><button data-v="p" class="${a.w <= a.h ? 'on' : ''}" title="Verticale">${I('portrait')}</button><button data-v="l" class="${a.w > a.h ? 'on' : ''}" title="Orizzontale">${I('landscape')}</button></span><button class="btn" data-b="fit" style="flex:1">Adatta alla grafica</button></div>
   <div class="row"><label class="chk"><input type="checkbox" id="bMoveArt" ${st.moveArt ? 'checked' : ''}> Spostando la tavola sposta anche la grafica</label></div>
   <p class="note">Con lo strumento Tavola (Maiusc+O) puoi trascinare i bordi direttamente sull’area di lavoro.</p></section>`;
  el.innerHTML = h;
}
function bindBoards() {
  const el = $('#tab-boards');
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-b]');
    if (b) { const a = b.dataset.b; if (a === 'add') addArtboard(); if (a === 'dup') duplicateArtboard(doc.active); if (a === 'del') deleteArtboard(doc.active); if (a === 'fit') fitArtboardToArt(); return; }
    const o = e.target.closest('#bOr button'); if (o) { const a = AB(); if ((a.w > a.h) !== (o.dataset.v === 'l')) setArtboard({ w: a.h, h: a.w }, 'Orientamento tavola'); return; }
    const r = e.target.closest('.abrow'); if (r) gotoArtboard(+r.dataset.i);
  });
  el.addEventListener('change', e => {
    const t = e.target, v = numIn(t.value);
    if (t.id === 'bName') setArtboard({ name: t.value.trim() || AB().name }, 'Nome tavola');
    if (t.id === 'bW' && v > 0) setArtboard({ w: fromU(v) }, 'Larghezza tavola');
    if (t.id === 'bH' && v > 0) setArtboard({ h: fromU(v) }, 'Altezza tavola');
    if (t.id === 'bX' && isFinite(v)) setArtboard({ x: fromU(v) }, 'Posizione tavola');
    if (t.id === 'bY' && isFinite(v)) setArtboard({ y: fromU(v) }, 'Posizione tavola');
    if (t.id === 'bPreset' && t.value !== '') { const p = AB_PRESETS[+t.value]; const land = AB().w > AB().h; setArtboard({ w: land ? Math.max(p[1], p[2]) : Math.min(p[1], p[2]), h: land ? Math.min(p[1], p[2]) : Math.max(p[1], p[2]) }, 'Formato tavola'); }
    if (t.id === 'bMoveArt') { st.moveArt = t.checked; savePrefs(); }
  });
}

// ---------- comandi e menu ----------
const has = () => tops().length > 0;
const CMD = {
  newDoc: { run: () => newDocDialog() }, open: { run: () => openFileDialog() }, save: { run: () => saveProject() }, saveAs: { run: () => saveProject(true) },
  place: { run: () => placeDialog() }, export: { run: () => exportDialog() }, install: { run: () => installApp() }, toFoto: { run: () => { setMode('foto'); setTimeout(() => Foto.run('fromTratto'), 30); } },
  undo: { run: undo, en: () => hist.i > 0 || !!TextEd.item }, redo: { run: redo, en: () => hist.i < hist.stack.length - 1 },
  cut: { run: () => copySel(true), en: has }, copy: { run: () => copySel(false), en: has },
  paste: { run: () => pasteInternal('center'), en: () => !!st.clip }, pasteFront: { run: () => pasteInternal('front'), en: () => !!st.clip }, pasteBack: { run: () => pasteInternal('back'), en: () => !!st.clip }, pasteInPlace: { run: () => pasteInternal('inplace'), en: () => !!st.clip },
  duplicate: { run: duplicateSel, en: has }, del: { run: deleteSel, en: () => sel.length > 0 },
  selectAll: { run: selectAll }, deselect: { run: deselect, en: () => sel.length > 0 }, invertSel: { run: invertSel },
  moveDlg: { run: () => txDialog('move'), en: has }, rotateDlg: { run: () => txDialog('rotate'), en: has }, scaleDlg: { run: () => txDialog('scale'), en: has }, reflectDlg: { run: () => txDialog('reflect'), en: has },
  again: { run: transformAgain, en: () => has() && !!st.lastTx }, flipH: { run: () => flip('h'), en: has }, flipV: { run: () => flip('v'), en: has }, rot90: { run: () => rotateBy(90), en: has },
  front: { run: () => arrange('front'), en: has }, forward: { run: () => arrange('forward'), en: has }, backward: { run: () => arrange('backward'), en: has }, back: { run: () => arrange('back'), en: has },
  group: { run: groupSel, en: has }, ungroup: { run: ungroupSel, en: () => tops().some(i => i instanceof P.Group) },
  lock: { run: lockSel, en: has }, unlockAll: { run: unlockAll }, hide: { run: hideSel, en: has }, showAll: { run: showAll },
  join: { run: joinSel, en: () => sel.length > 0 }, simplify: { run: simplifySel, en: () => sel.length > 0 }, smooth: { run: smoothSel, en: () => sel.length > 0 }, palette: { run: () => Palette.open() }, exportSel: { run: () => exportDialog({ range: 'sel' }), en: () => tops().length > 0 }, roundCorners: { run: () => lcDialogSel(), en: () => lcPanel().n > 0 }, reverse: { run: reverseSel, en: () => sel.length > 0 },
  compound: { run: makeCompound, en: () => tops().length > 1 }, releaseCompound: { run: releaseCompound, en: () => tops().some(i => i instanceof P.CompoundPath) },
  clip: { run: makeClip, en: () => tops().length > 1 }, releaseClip: { run: releaseClip, en: () => tops().some(i => i instanceof P.Group && i.clipped) },
  unite: { run: () => boolOp('unite'), en: () => tops().length > 1 }, minus: { run: () => boolOp('minus'), en: () => tops().length > 1 }, intersect: { run: () => boolOp('intersect'), en: () => tops().length > 1 }, exclude: { run: () => boolOp('exclude'), en: () => tops().length > 1 }, divide: { run: () => boolOp('divide'), en: () => tops().length > 1 },
  cover: { run: () => fitToBoard('cover'), en: has }, contain: { run: () => fitToBoard('contain'), en: has }, stretch: { run: () => fitToBoard('stretch'), en: has }, rasterize: { run: rasterizeSel, en: has },
  fontPicker: { run: () => openFontPicker($('#pFont') || $('#ctl'), textItems()[0] ? famName(textItems()[0].fontFamily) : st.text.family, n => setTextProp('family', n)) },
  uploadFont: { run: () => pickFontFile() }, justL: { run: () => setTextProp('just', 'left') }, justC: { run: () => setTextProp('just', 'center') }, justR: { run: () => setTextProp('just', 'right') },
  sameFill: { run: () => selectSame('fill'), en: () => sel.length > 0 }, sameStroke: { run: () => selectSame('stroke'), en: () => sel.length > 0 }, sameSW: { run: () => selectSame('sw'), en: () => sel.length > 0 }, layerObjs: { run: selectLayerObjects },
  zoomIn: { run: () => zoomStep(1) }, zoomOut: { run: () => zoomStep(-1) }, fitBoard: { run: fitBoard }, fitAll: { run: fitAll }, actual: { run: () => zoomTo(1) },
  rulers: { run: () => togglePref('rulers'), ck: () => st.rulers }, grid: { run: () => togglePref('grid'), ck: () => st.grid }, snapGrid: { run: () => togglePref('snapGrid'), ck: () => st.snapGrid },
  guides: { run: () => togglePref('guides'), ck: () => st.guides }, lockGuides: { run: () => togglePref('lockGuides'), ck: () => st.lockGuides }, clearGuides: { run: () => { doc.guides = []; commit('Cancella guide'); }, en: () => doc.guides.length > 0 },
  smart: { run: () => togglePref('smart'), ck: () => st.smart }, corners: { run: () => togglePref('cornerWidgets'), ck: () => st.cornerWidgets !== false }, outline: { run: () => togglePref('outline'), ck: () => st.outline },
  prevAb: { run: () => gotoArtboard(doc.active - 1), en: () => doc.active > 0 }, nextAb: { run: () => gotoArtboard(doc.active + 1), en: () => doc.active < doc.artboards.length - 1 },
  newAb: { run: () => addArtboard() }, fitAb: { run: fitArtboardToArt },
  shortcuts: { run: () => shortcutsDialog() }, about: { run: () => aboutDialog() },
};
function runCmd(id) { const c = CMD[id]; if (!c) return; if (c.en && !c.en()) return; hideMenus(); try { c.run(); } catch (e) { console.error(e); toast('Operazione non riuscita: ' + (e && e.message || e)); } }
function togglePref(k) {
  st[k] = !st[k]; savePrefs();
  if (k === 'rulers') { stage.classList.toggle('norulers', !st.rulers); layoutChanged(); }
  if (k === 'outline') stage.classList.toggle('outline', st.outline);
  toast({ rulers: 'Righelli', grid: 'Griglia', snapGrid: 'Aggancia alla griglia', guides: 'Guide', lockGuides: 'Blocca guide', smart: 'Guide sensibili', outline: 'Vista contorni' }[k] + (st[k] ? ': attivo' : ': disattivato'), 1300);
  requestRender();
}
const M = (label, cmd, key) => [label, cmd, key];
const MENUS = [
  ['File', [M('Nuovo…', 'newDoc', MODK + '+Alt+N'), M('Apri…', 'open', MODK + '+O'), '-', M('Salva', 'save', MODK + '+S'), M('Salva con nome…', 'saveAs', MODK + '+Maiusc+S'), '-', M('Inserisci immagine, SVG, PDF o AI…', 'place', MODK + '+Maiusc+P'), M('Esporta…', 'export', MODK + '+E'), '-', M('Apri la tavola in fotoV', 'toFoto'), '-', M('Installa trattoV sul computer…', 'install')]],
  ['Modifica', [M('Annulla', 'undo', MODK + '+Z'), M('Ripeti', 'redo', MODK + '+Maiusc+Z'), '-', M('Taglia', 'cut', MODK + '+X'), M('Copia', 'copy', MODK + '+C'), M('Incolla', 'paste', MODK + '+V'), M('Incolla davanti', 'pasteFront', MODK + '+F'), M('Incolla dietro', 'pasteBack', MODK + '+B'), M('Incolla sul posto', 'pasteInPlace', MODK + '+Maiusc+V'), M('Duplica', 'duplicate'), M('Elimina', 'del', 'Canc'), '-', M('Seleziona tutto', 'selectAll', MODK + '+A'), M('Deseleziona', 'deselect', MODK + '+Maiusc+A')]],
  ['Oggetto', [['Trasforma', [M('Sposta…', 'moveDlg', 'Invio'), M('Ruota…', 'rotateDlg'), M('Scala…', 'scaleDlg'), M('Rifletti…', 'reflectDlg'), '-', M('Trasforma di nuovo', 'again', MODK + '+D'), '-', M('Rifletti orizzontalmente', 'flipH'), M('Rifletti verticalmente', 'flipV'), M('Ruota di 90°', 'rot90')]], ['Disponi', [M('Porta in primo piano', 'front', MODK + '+Maiusc+]'), M('Porta avanti', 'forward', MODK + '+]'), M('Porta indietro', 'backward', MODK + '+['), M('Porta in fondo', 'back', MODK + '+Maiusc+[')]], '-', M('Raggruppa', 'group', MODK + '+G'), M('Separa', 'ungroup', MODK + '+Maiusc+G'), '-', M('Blocca', 'lock', MODK + '+2'), M('Sblocca tutto', 'unlockAll', MODK + '+Alt+2'), M('Nascondi', 'hide', MODK + '+3'), M('Mostra tutto', 'showAll', MODK + '+Alt+3'), '-', ['Tracciato', [M('Unisci punti', 'join', MODK + '+J'), M('Semplifica', 'simplify'), M('Arrotonda angoli…', 'roundCorners'), M('Ammorbidisci curve', 'smooth'), M('Inverti direzione', 'reverse')]], ['Tracciato composto', [M('Crea', 'compound', MODK + '+8'), M('Rilascia', 'releaseCompound', MODK + '+Alt+Maiusc+8')]], ['Maschera di ritaglio', [M('Crea', 'clip', MODK + '+7'), M('Rilascia', 'releaseClip', MODK + '+Alt+7')]], ['Elaborazione tracciati', [M('Unisci', 'unite'), M('Sottrai quello davanti', 'minus'), M('Interseca', 'intersect'), M('Escludi sovrapposizione', 'exclude'), M('Dividi', 'divide')]], '-', ['Adatta alla tavola', [M('Copri tutta la tavola', 'cover'), M('Contieni nella tavola', 'contain'), M('Deforma per riempire', 'stretch')]], M('Rasterizza', 'rasterize')]],
  ['Testo', [M('Scegli il font…', 'fontPicker'), M('Carica un file font…', 'uploadFont'), '-', M('Allinea a sinistra', 'justL'), M('Centra', 'justC'), M('Allinea a destra', 'justR')]],
  ['Seleziona', [M('Tutto', 'selectAll', MODK + '+A'), M('Deseleziona', 'deselect', MODK + '+Maiusc+A'), M('Inverti selezione', 'invertSel'), '-', ['Stesso', [M('Riempimento', 'sameFill'), M('Colore traccia', 'sameStroke'), M('Spessore traccia', 'sameSW')]], M('Oggetti del livello attivo', 'layerObjs')]],
  ['Visualizza', [M('Ingrandisci', 'zoomIn', MODK + '++'), M('Riduci', 'zoomOut', MODK + '+-'), M('Adatta tavola alla finestra', 'fitBoard', MODK + '+0'), M('Mostra tutte le tavole', 'fitAll', MODK + '+Alt+0'), M('Dimensioni reali (100%)', 'actual', MODK + '+1'), '-', M('Contorni', 'outline', MODK + '+Y'), M('Righelli', 'rulers', MODK + '+R'), M('Griglia', 'grid', MODK + "+'"), M('Aggancia alla griglia', 'snapGrid', MODK + "+Maiusc+'"), M('Guide sensibili', 'smart', MODK + '+U'), M('Cerchi degli angoli', 'corners'), M('Guide', 'guides', MODK + '+;'), M('Blocca guide', 'lockGuides', MODK + '+Alt+;'), M('Cancella guide', 'clearGuides'), '-', M('Tavola precedente', 'prevAb'), M('Tavola successiva', 'nextAb'), M('Nuova tavola', 'newAb')]],
  ['Aiuto', [M('Cerca comando…', 'palette', MODK + '+K'), M('Scorciatoie da tastiera', 'shortcuts'), M('Informazioni e limiti', 'about')]],
];
let menuOpen = null, ddArmed = true, MODE = 'tratto', CTX_ITEMS = null, ROOT_ITEMS = null, HOME = false, LAST_APP = 'tratto';
const curMenus = () => MODE === 'foto' ? Foto.menus() : MENUS;
const cmdOf = id => MODE === 'foto' ? Foto.cmd(id) : CMD[id];
const runAny = id => MODE === 'foto' ? Foto.run(id) : runCmd(id);
function buildMenus() {
  $('#menus').innerHTML = curMenus().map((m, i) => `<button class="mbtn" data-m="${i}">${esc(m[0])}</button>`).join('');
}
function menuItemsHtml(items, path) {
  return items.map((it, i) => {
    if (it === '-') return '<div class="msep"></div>';
    const [label, a, key] = it;
    if (Array.isArray(a)) return `<button class="mi" data-subp="${path}.${i}"><span class="ck"></span>${esc(label)}<span class="arr">›</span></button>`;
    const c = cmdOf(a); if (!c) return '';
    if (a === 'install' && !installMenuShown()) return '';
    const lab = a === 'install' && deskState === 'installed' ? 'Apri l’app installata' : label;
    const en = !c.en || c.en(); const ck = c.ck ? (c.ck() ? '✓' : '') : '';
    return `<button class="mi" data-cmd="${a}" ${en ? '' : 'disabled'}><span class="ck">${ck}</span>${esc(lab)}${key ? `<kbd>${esc(key)}</kbd>` : ''}</button>`;
  }).join('');
}
function itemsAt(path) {
  const parts = String(path).split('.');
  let items = parts[0] === 'ctx' ? CTX_ITEMS : parts[0] === 'root' ? ROOT_ITEMS : curMenus()[+parts[0]][1];
  for (const p of parts.slice(1)) items = items[+p][1];
  return items;
}
function openMenu(i, btn) {
  hideMenus(); menuOpen = i; btn.classList.add('open');
  const dd = $('#dd'); dd.innerHTML = menuItemsHtml(curMenus()[i][1], i); dd.classList.add('on');
  const r = btn.getBoundingClientRect(); dd.style.left = Math.min(r.left, innerWidth - dd.offsetWidth - 8) + 'px'; dd.style.top = ($('#bar').getBoundingClientRect().bottom + 6) + 'px';
}
function subLabel(path) { const parts = String(path).split('.'); const it = itemsAt(parts.slice(0, -1).join('.'))[+parts[parts.length - 1]]; return it ? it[0] : ''; }
const narrowMenus = () => innerWidth < 640;
function openSub(btn) {
  const path = btn.dataset.subp, dd = $('#dd'), dd2 = $('#dd2');
  let html = menuItemsHtml(itemsAt(path), path);
  if (narrowMenus()) {
    // schermo stretto: il sottomenu prende il posto del menu, con un pulsante per tornare indietro
    const parts = path.split('.'), back = parts.length > 2 ? `data-subp="${parts.slice(0, -1).join('.')}"` : 'data-back="1"';
    dd2.innerHTML = `<button class="mi mback" ${back}><span class="ck">‹</span>${esc(subLabel(path))}</button><div class="msep"></div>` + html; dd2.classList.add('on');
    const r = dd.getBoundingClientRect(); dd2.style.minWidth = r.width + 'px'; dd2.style.left = r.left + 'px'; dd2.style.top = Math.max(6, Math.min(r.top, innerHeight - dd2.offsetHeight - 8)) + 'px';
    return;
  }
  dd2.style.minWidth = ''; dd2.innerHTML = html; dd2.classList.add('on');
  $$('#dd .mi.hl').forEach(x => x.classList.remove('hl')); btn.classList.add('hl');
  const r = btn.getBoundingClientRect(); let x = r.right + 2; if (x + dd2.offsetWidth > innerWidth - 4) x = r.left - dd2.offsetWidth - 2;
  dd2.style.left = Math.max(4, x) + 'px'; dd2.style.top = Math.max(4, Math.min(r.top - 5, innerHeight - dd2.offsetHeight - 8)) + 'px';
}
function hideMenus() { menuOpen = null; ddArmed = true; $$('.mbtn.open').forEach(b => b.classList.remove('open')); $('#dd').classList.remove('on'); $('#dd2').classList.remove('on'); }
function showContext(x, y, touch, custom) {
  const items = custom || [M('Annulla', 'undo', MODK + '+Z'), M('Ripeti', 'redo', MODK + '+Maiusc+Z'), '-', M('Taglia', 'cut'), M('Copia', 'copy'), M('Incolla', 'paste'), M('Duplica', 'duplicate'), '-', M('Raggruppa', 'group'), M('Separa', 'ungroup'), ['Disponi', [M('Porta in primo piano', 'front'), M('Porta avanti', 'forward'), M('Porta indietro', 'backward'), M('Porta in fondo', 'back')]], ['Trasforma', [M('Sposta…', 'moveDlg'), M('Ruota…', 'rotateDlg'), M('Scala…', 'scaleDlg'), M('Rifletti…', 'reflectDlg'), M('Ruota di 90°', 'rot90'), M('Rifletti orizzontalmente', 'flipH'), M('Rifletti verticalmente', 'flipV')]], ['Adatta alla tavola', [M('Copri tutta la tavola', 'cover'), M('Contieni nella tavola', 'contain')]], M('Maschera di ritaglio', 'clip'), M('Arrotonda angoli…', 'roundCorners'), '-', M('Esporta selezione…', 'exportSel'), '-', M('Blocca', 'lock'), M('Nascondi', 'hide'), M('Elimina', 'del')];
  CTX_ITEMS = items;
  hideMenus(); const dd = $('#dd'); dd.innerHTML = menuItemsHtml(items, 'ctx'); dd.classList.add('on'); ddArmed = !touch;
  dd.style.left = Math.max(6, Math.min(x, innerWidth - dd.offsetWidth - 6)) + 'px'; dd.style.top = Math.max(6, Math.min(y, innerHeight - dd.offsetHeight - 6)) + 'px';
}
function bindMenus() {
  $('#menus').addEventListener('click', e => { const b = e.target.closest('.mbtn'); if (!b) return; if (menuOpen === +b.dataset.m) hideMenus(); else openMenu(+b.dataset.m, b); });
  $('#menus').addEventListener('pointerover', e => { const b = e.target.closest('.mbtn'); if (b && menuOpen != null && menuOpen !== +b.dataset.m) openMenu(+b.dataset.m, b); });
  const arm = () => { ddArmed = true; }; $('#dd').addEventListener('pointerdown', arm); $('#dd2').addEventListener('pointerdown', arm);
  const onDD = e => { if (!ddArmed) return; const b = e.target.closest('.mi'); if (!b) return; if (b.dataset.back) { $('#dd2').classList.remove('on'); return; } if (b.dataset.subp) { openSub(b); return; } if (b.dataset.cmd) runAny(b.dataset.cmd); };
  $('#dd').addEventListener('click', onDD); $('#dd2').addEventListener('click', onDD);
  $('#dd').addEventListener('pointerover', e => { if (e.pointerType !== 'mouse' || narrowMenus()) return; const b = e.target.closest('.mi'); if (b && b.dataset.subp) openSub(b); else if (b) { $('#dd2').classList.remove('on'); $$('#dd .mi.hl').forEach(x => x.classList.remove('hl')); } });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('.dd') && !e.target.closest('.mbtn') && !e.target.closest('#mbMenu')) hideMenus(); if (fontPop && !e.target.closest('.fontpop') && !e.target.closest('#pFont') && !e.target.closest('#cFont')) closeFontPicker(); }, true);
  vp.addEventListener('contextmenu', e => {
    e.preventDefault();
    if (e.pointerType === 'touch' || (e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents)) return;
    if (TextEd.item) TextEd.end(true);
    const ev = evAt(e); const res = hitAt(ev.point);
    if (res && !direct) { const t = topOf(res.item); if (!sel.includes(t)) setSel([t]); }
    showContext(e.clientX, e.clientY);
  });
}

// ---------- finestre di dialogo ----------
let dlgPrimary = null, dlgOnClose = null, dlgSeq = 0;
function openDialog({ title, body, buttons = [], wide, onOpen, onClose }) {
  hideMenus(); closeFontPicker();
  if (dlgOnClose) { const f = dlgOnClose; dlgOnClose = null; f(); }
  dlgOnClose = onClose || null;
  const d = $('#dlg'); d.className = 'dlg' + (wide ? ' wide' : '');
  d.innerHTML = `<h2>${esc(title)}</h2><div class="db">${body}</div><div class="df">${buttons.map((b, i) => `<button class="btn${b.pri ? ' pri' : ''}" data-bi="${i}" ${b.id ? `id="${b.id}"` : ''}>${esc(b.label)}</button>`).join('')}</div>`;
  $('#modal').classList.add('on');
  const seq = ++dlgSeq;
  d.querySelectorAll('[data-bi]').forEach(btn => btn.onclick = async () => {
    if (btn.disabled) return; const b = buttons[+btn.dataset.bi]; let r;
    if (b.run) { d.querySelectorAll('.df .btn').forEach(x => x.disabled = true); }
    try { r = b.run ? await b.run(d) : undefined; } catch (e) { console.error(e); toast('Errore: ' + (e && e.message || e)); r = false; }
    if (seq !== dlgSeq) return;
    d.querySelectorAll('.df .btn').forEach(x => x.disabled = false);
    if (r !== false) closeDialog();
  });
  dlgPrimary = d.querySelector('.btn.pri');
  if (onOpen) onOpen(d);
  const f = d.querySelector('input:not([type=checkbox]):not([type=range]),select'); if (f) { f.focus(); if (f.select) f.select(); }
}
function closeDialog() { dlgSeq++; $('#modal').classList.remove('on'); $('#dlg').innerHTML = ''; dlgPrimary = null; if (dlgOnClose) { const f = dlgOnClose; dlgOnClose = null; f(); } vp.focus({ preventScroll: true }); }
$('#modal').addEventListener('pointerdown', e => { if (e.target.id === 'modal') closeDialog(); });
function dv(d, id) { return numIn(d.querySelector('#' + id).value); }
function txDialog(kind) {
  const u = doc.units;
  const bodies = {
    move: `<div class="row"><span class="lb">Orizzontale</span><div class="fld"><input id="dA" value="0" inputmode="decimal"><span>${u}</span></div></div><div class="row"><span class="lb">Verticale</span><div class="fld"><input id="dB" value="0" inputmode="decimal"><span>${u}</span></div></div>`,
    rotate: `<div class="row"><span class="lb">Angolo</span><div class="fld"><input id="dA" value="45" inputmode="decimal"><span>°</span></div></div><p class="note">Positivo in senso orario, attorno al centro della selezione.</p>`,
    scale: `<div class="row"><span class="lb">Orizzontale</span><div class="fld"><input id="dA" value="100" inputmode="decimal"><span>%</span></div></div><div class="row"><span class="lb">Verticale</span><div class="fld"><input id="dB" value="100" inputmode="decimal"><span>%</span></div></div><div class="row"><label class="chk"><input type="checkbox" id="dU" checked> Proporzionale (usa solo il primo valore)</label></div>`,
    reflect: `<div class="row"><span class="lb">Asse</span><div class="fld"><select id="dS"><option value="0">Orizzontale (capovolge)</option><option value="90">Verticale (specchia)</option><option value="c">Angolo personalizzato</option></select></div></div><div class="row"><span class="lb">Angolo</span><div class="fld"><input id="dA" value="0" inputmode="decimal"><span>°</span></div></div>`
  };
  const titles = { move: 'Sposta', rotate: 'Ruota', scale: 'Scala', reflect: 'Rifletti' };
  const run = copy => d => {
    if (kind === 'move') moveBy(fromU(dv(d, 'dA') || 0), fromU(dv(d, 'dB') || 0), copy);
    if (kind === 'rotate') rotateBy(dv(d, 'dA') || 0, copy);
    if (kind === 'scale') { const a = (dv(d, 'dA') || 100) / 100, b = d.querySelector('#dU').checked ? a : (dv(d, 'dB') || 100) / 100; scaleBy(a, b, copy); }
    if (kind === 'reflect') { const s = d.querySelector('#dS').value; reflectBy(s === 'c' ? (dv(d, 'dA') || 0) : s === '90' ? 90 : 0, copy); }
  };
  openDialog({ title: titles[kind], body: bodies[kind], buttons: [{ label: 'Annulla' }, { label: 'Copia', run: run(true) }, { label: 'OK', pri: true, run: run(false) }] });
}
function shapeDialog(kind, at) {
  const u = doc.units; let body = '';
  if (kind === 'rect' || kind === 'ellipse') body = `<div class="row"><span class="lb">Larghezza</span><div class="fld"><input id="dA" value="${fmt(100)}" inputmode="decimal"><span>${u}</span></div></div><div class="row"><span class="lb">Altezza</span><div class="fld"><input id="dB" value="${fmt(100)}" inputmode="decimal"><span>${u}</span></div></div>` + (kind === 'rect' ? `<div class="row"><span class="lb">Raggio angoli</span><div class="fld"><input id="dC" value="${fmt(st.shape.radius)}" inputmode="decimal"><span>${u}</span></div></div>` : '');
  if (kind === 'polygon') body = `<div class="row"><span class="lb">Raggio</span><div class="fld"><input id="dA" value="${fmt(50)}" inputmode="decimal"><span>${u}</span></div></div><div class="row"><span class="lb">Lati</span><div class="fld"><input id="dB" value="${st.shape.sides}" inputmode="numeric"></div></div>`;
  if (kind === 'star') body = `<div class="row"><span class="lb">Raggio esterno</span><div class="fld"><input id="dA" value="${fmt(50)}" inputmode="decimal"><span>${u}</span></div></div><div class="row"><span class="lb">Raggio interno</span><div class="fld"><input id="dB" value="${st.shape.ratio}" inputmode="decimal"><span>%</span></div></div><div class="row"><span class="lb">Punte</span><div class="fld"><input id="dC" value="${st.shape.points}" inputmode="numeric"></div></div>`;
  if (kind === 'line') body = `<div class="row"><span class="lb">Lunghezza</span><div class="fld"><input id="dA" value="${fmt(100)}" inputmode="decimal"><span>${u}</span></div></div><div class="row"><span class="lb">Angolo</span><div class="fld"><input id="dB" value="0" inputmode="decimal"><span>°</span></div></div>`;
  const label = Tools[kind].label;
  openDialog({
    title: label, body, buttons: [{ label: 'Annulla' }, {
      label: 'Crea', pri: true, run: d => {
        if (!layerWritable()) return;
        const A = dv(d, 'dA'), B = dv(d, 'dB'), C = d.querySelector('#dC') ? dv(d, 'dC') : null; let it;
        if (kind === 'rect' || kind === 'ellipse') { const r = new P.Rectangle(at.x, at.y, Math.max(0.01, fromU(A)), Math.max(0.01, fromU(B))); if (kind === 'rect' && C != null && C >= 0) st.shape.radius = fromU(C); it = kind === 'rect' ? makeRect(r, st.shape.radius) : new P.Path.Ellipse(r); }
        if (kind === 'polygon') { st.shape.sides = clamp(Math.round(B) || 6, 3, 64); it = new P.Path.RegularPolygon(at, st.shape.sides, Math.max(0.01, fromU(A))); }
        if (kind === 'star') { st.shape.ratio = clamp(B || 50, 1, 99); st.shape.points = clamp(Math.round(C) || 5, 3, 64); it = new P.Path.Star(at, st.shape.points, Math.max(0.01, fromU(A)), Math.max(0.01, fromU(A)) * st.shape.ratio / 100); }
        if (kind === 'line') { const v = new P.Point({ angle: -(B || 0), length: Math.max(0.01, fromU(A)) }); it = new P.Path.Line(at, at.add(v)); }
        applyNewStyle(it, { line: kind === 'line' }); it.data.shape = kind;
        if (kind === 'rect') it.data.radius = st.shape.radius; if (kind === 'polygon') it.data.sides = st.shape.sides; if (kind === 'star') { it.data.points = st.shape.points; it.data.ratio = st.shape.ratio; }
        setSel([it]); commit(label);
      }
    }]
  });
}
function newDocDialog() {
  const body = `<div class="row"><span class="lb">Nome</span><div class="fld"><input id="nName" value="Senza titolo"></div></div>
  <div class="row"><span class="lb">Formato</span><div class="fld"><select id="nPreset">${AB_PRESETS.map((p, i) => `<option value="${i}" ${i === 0 ? 'selected' : ''}>${esc(p[0])}</option>`).join('')}<option value="c">Personalizzato</option></select></div></div>
  <div class="row"><span class="lb">Unità</span><div class="fld"><select id="nUnits"><option value="mm" selected>Millimetri</option><option value="px">Pixel</option><option value="pt">Punti</option><option value="cm">Centimetri</option><option value="in">Pollici</option></select></div></div>
  <div class="g2"><div class="fld"><span>L</span><input id="nW" inputmode="decimal"></div><div class="fld"><span>A</span><input id="nH" inputmode="decimal"></div></div>
  <div class="row"><span class="seg" id="nOr"><button data-v="p" class="on" title="Verticale">${I('portrait')}</button><button data-v="l" title="Orizzontale">${I('landscape')}</button></span></div>
  ${dirty ? '<p class="note">Il documento aperto ha modifiche non salvate: salvalo prima se ti serve.</p>' : ''}`;
  openDialog({
    title: 'Nuovo documento', body, buttons: [{ label: 'Annulla' }, {
      label: 'Crea', pri: true, run: d => {
        const units = d.querySelector('#nUnits').value, f = UNITS[units].f;
        const w = numIn(d.querySelector('#nW').value) * f, h = numIn(d.querySelector('#nH').value) * f;
        if (!(w > 0 && h > 0)) { toast('Inserisci larghezza e altezza'); return false; }
        newDocument({ name: d.querySelector('#nName').value.trim() || 'Senza titolo', units, w, h });
      }
    }],
    onOpen: d => {
      const upd = () => { const v = d.querySelector('#nPreset').value; if (v === 'c') return; const p = AB_PRESETS[+v]; const land = d.querySelector('#nOr .on').dataset.v === 'l'; const u = d.querySelector('#nUnits').value, f = UNITS[u].f; const w = land ? Math.max(p[1], p[2]) : Math.min(p[1], p[2]), h = land ? Math.min(p[1], p[2]) : Math.max(p[1], p[2]); d.querySelector('#nW').value = rnd(w / f, UNITS[u].d); d.querySelector('#nH').value = rnd(h / f, UNITS[u].d); };
      d.querySelector('#nPreset').onchange = e => { const p = AB_PRESETS[+e.target.value]; if (p && /^(Quadrato|Storia|Post|HD|Presentazione|Banner)/.test(p[0])) d.querySelector('#nUnits').value = 'px'; else if (p) d.querySelector('#nUnits').value = 'mm'; upd(); };
      d.querySelector('#nUnits').onchange = upd;
      d.querySelector('#nOr').onclick = e => { const b = e.target.closest('button'); if (!b) return; d.querySelectorAll('#nOr button').forEach(x => x.classList.toggle('on', x === b)); upd(); };
      ['nW', 'nH'].forEach(id => d.querySelector('#' + id).oninput = () => { d.querySelector('#nPreset').value = 'c'; });
      upd();
    }
  });
}
function shortcutsDialog() {
  const groups = [
    ['Strumenti', Object.values(Tools).filter(t => t.sc).map(t => [t.label, t.sc]).concat([['Mano temporanea', 'Spazio (tieni premuto)']])],
    ['Vista', [['Ingrandisci / riduci', MODK + ' + / −'], ['Zoom con la rotella', MODK + ' o Alt + rotella'], ['Adatta tavola', MODK + '+0'], ['100%', MODK + '+1'], ['Righelli', MODK + '+R'], ['Griglia', MODK + "+'"], ['Guide sensibili', MODK + '+U'], ['Contorni', MODK + '+Y']]],
    ['Oggetti', [['Annulla / Ripeti', MODK + '+Z / ' + MODK + '+Maiusc+Z'], ['Copia, taglia, incolla', MODK + '+C / X / V'], ['Incolla davanti / dietro', MODK + '+F / ' + MODK + '+B'], ['Duplica trascinando', 'Alt + trascina'], ['Trasforma di nuovo', MODK + '+D'], ['Raggruppa / Separa', MODK + '+G / ' + MODK + '+Maiusc+G'], ['Porta avanti / indietro', MODK + '+] / ' + MODK + '+['], ['Blocca / Nascondi', MODK + '+2 / ' + MODK + '+3'], ['Maschera di ritaglio', MODK + '+7'], ['Tracciato composto', MODK + '+8'], ['Unisci punti', MODK + '+J'], ['Sposta di 1 / 10', 'Frecce / Maiusc+frecce'], ['Elimina', 'Canc']]],
    ['Colori', [['Scambia focus riempimento/traccia', 'X'], ['Scambia i colori', 'Maiusc+X'], ['Colori predefiniti', 'D'], ['Nessun colore', '/'], ['Colore / Sfumatura', ', / .']]],
    ['File', [['Nuovo', MODK + '+Alt+N'], ['Apri', MODK + '+O'], ['Salva', MODK + '+S'], ['Inserisci file', MODK + '+Maiusc+P'], ['Esporta', MODK + '+E']]],
  ];
  openDialog({ title: 'Scorciatoie da tastiera', wide: true, body: `<div class="kcols">${groups.map(g => `<div><h4>${g[0]}</h4><table class="kbtable">${g[1].map(r => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('')}</table></div>`).join('')}</div>`, buttons: [{ label: 'Chiudi', pri: true }] });
}
function aboutDialog() {
  openDialog({
    title: 'trattoV ' + APP_VERSION, wide: true, body: `<p>Il tuo editor vettoriale personale: penna Bézier, forme con angoli arrotondabili, testo, livelli, tavole da disegno, sfumature, maschere, operazioni sui tracciati, esportazione in PNG, JPG, WebP, SVG e PDF.</p>
  <h4>Buono a sapersi</h4><ul style="padding-left:18px;margin:6px 0 10px">
  <li>Il lavoro si salva da solo in questo browser; per conservarlo davvero usa <b>File › Salva</b>. In Chrome ed Edge scegli tu cartella e nome, e poi Ctrl+S riscrive lo stesso file; negli altri browser il file .trattov.json va nei Download.</li>
  <li>Puoi inserire SVG, PDF, AI (salvati con «Crea file compatibile con PDF», l’impostazione predefinita di Illustrator), PNG, JPG e WebP. I file EPS non si leggono nel browser: salvali come PDF o SVG.</li>
  <li>I colori sono RGB: per la stampa esporta in PDF ad alta qualità; la conversione CMYK la fa la tipografia.</li>
  <li>Nei PDF i testi vengono inclusi come immagine a 300 ppi per mantenere il font esatto; puoi scegliere testi modificabili con font standard.</li>
  <li>Font: tutto il catalogo Google Fonts, i font installati sul computer (scrivi il nome nella ricerca) e i file .ttf/.otf/.woff che carichi.</li></ul>
  ${novitaHtml(1)}`, buttons: [{ label: 'Tutte le novità', run: () => { setTimeout(novitaDialog, 10); } }, { label: 'Chiudi', pri: true }]
  });
}

// ---------- scelta del font ----------
let fontPop = null, fontObs = null;
function closeFontPicker() { if (fontPop) { fontPop.remove(); fontPop = null; } if (fontObs) { fontObs.disconnect(); fontObs = null; } }
function openFontPicker(anchor, cur, onPick) {
  closeFontPicker(); hideMenus();
  const pop = document.createElement('div'); pop.className = 'fontpop dd on';
  pop.innerHTML = `<div class="fld" style="margin:2px 2px 6px"><input id="fpQ" placeholder="Cerca un font o scrivi il nome di uno installato" spellcheck="false" autocomplete="off"></div>
  <div class="seg" id="fpTabs" style="margin:0 2px 6px;display:flex"><button data-s="all" class="on" style="flex:1">Tutti</button><button data-s="doc" style="flex:1">Nel documento</button><button data-s="local" style="flex:1">Computer</button></div>
  <div id="fpL" style="max-height:min(52vh,420px);overflow-y:auto"></div>
  <div style="display:flex;gap:6px;margin:6px 2px 2px"><button class="btn" id="fpUp" style="flex:1">Carica un file font…</button></div>`;
  document.body.appendChild(pop); fontPop = pop;
  const r = anchor.getBoundingClientRect(); pop.style.width = Math.min(340, innerWidth - 16) + 'px';
  pop.style.left = clamp(r.left, 8, innerWidth - pop.offsetWidth - 8) + 'px';
  const top = r.bottom + 4; pop.style.top = (top + pop.offsetHeight > innerHeight - 8 ? Math.max(8, r.top - pop.offsetHeight - 4) : top) + 'px';
  let src = 'all';
  const q = pop.querySelector('#fpQ'), list = pop.querySelector('#fpL');
  fontObs = new IntersectionObserver(ents => ents.forEach(en => { if (en.isIntersecting) { const n = en.target.dataset.f; if (n) loadPreview(n); fontObs && fontObs.unobserve(en.target); } }), { root: list });
  const render = () => {
    const s = q.value.trim().toLowerCase(); let names = [];
    if (src === 'doc') names = docFontNames(); else if (src === 'local') names = localFamilies || [];
    else names = [...new Set([...docFonts.map(f => f.family), ...docFontNames(), ...GF.keys()])];
    if (s) { names = names.filter(n => n.toLowerCase().includes(s)); names.sort((a, b) => (a.toLowerCase().startsWith(s) ? 0 : 1) - (b.toLowerCase().startsWith(s) ? 0 : 1)); }
    const total = names.length; names = names.slice(0, 250);
    let h = '';
    if (s && src !== 'local' && !names.some(n => n.toLowerCase() === s)) { const typed = q.value.trim(); const ok = fontAvailable(typed); h += `<button class="mi" data-f="${esc(typed)}" data-raw="1"><span class="ck"></span><span style="font-family:${esc(famCss(typed))}">Usa «${esc(typed)}»</span><kbd>${ok ? 'trovato sul computer' : 'non trovato'}</kbd></button>`; }
    h += names.map(n => `<button class="mi" data-f="${esc(n)}"><span class="ck">${n === cur ? '✓' : ''}</span><span style="font-family:${esc(famCss(n))};font-size:15px">${esc(n)}</span><kbd>${docFonts.some(f => f.family === n) ? 'caricato' : GF.has(n) ? '' : 'computer'}</kbd></button>`).join('');
    if (!names.length && src === 'local') h += `<p class="note" style="padding:6px 8px">${localFamilies ? 'Nessun font trovato.' : 'Premi per elencare i font installati sul computer (il browser chiederà il permesso). Se non è consentito, scrivi il nome del font nella ricerca.'}</p>${localFamilies ? '' : '<button class="btn" id="fpLocal" style="margin:4px 8px">Elenca i font del computer</button>'}`;
    if (total > names.length) h += `<p class="note" style="padding:6px 8px">Altri ${total - names.length} font: affina la ricerca.</p>`;
    list.innerHTML = h;
    list.querySelectorAll('[data-f]').forEach(b => { if (!b.dataset.raw) fontObs.observe(b); });
  };
  q.addEventListener('input', render);
  q.addEventListener('keydown', e => { if (e.key === 'Enter') { const b = list.querySelector('[data-f]'); if (b) b.click(); } if (e.key === 'Escape') closeFontPicker(); });
  pop.querySelector('#fpTabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; src = b.dataset.s; pop.querySelectorAll('#fpTabs button').forEach(x => x.classList.toggle('on', x === b)); render(); };
  pop.addEventListener('click', async e => {
    const b = e.target.closest('[data-f]'); if (b) { const n = b.dataset.f; closeFontPicker(); onPick(n); return; }
    if (e.target.closest('#fpUp')) { closeFontPicker(); pickFontFile(); return; }
    if (e.target.closest('#fpLocal')) { await listLocalFonts(); render(); }
  });
  render(); q.focus();
}

// ---------- stato e scorciatoie ----------
function updateZoomField() { const z = $('#zoomIn'); if (z && document.activeElement !== z) z.value = rnd(view.zoom * 100, view.zoom < 0.1 ? 1 : 0) + '%'; }
function updatePos(p) { const ab = AB(); $('#stPos').textContent = `X ${fmt(p.x - ab.x)}  Y ${fmt(p.y - ab.y)} ${doc.units}`; }
function updateStatus() {
  const n = tops().length; $('#stInfo').innerHTML = n ? `<b>${n === 1 ? esc(itemLabel(tops()[0])) : n + ' oggetti'}</b>` : `Livello: <b>${esc(activeLayer() ? activeLayer().name : '')}</b>`;
  $('#abName').textContent = `${doc.active + 1}/${doc.artboards.length} · ${AB().name}`;
  updateZoomField();
}
function updateDocName() { if (MODE === 'foto') return; const l = saveLabel(dirty, saveInfo); $('#docname').innerHTML = `<i class="${l.cls}"></i><b>${esc(doc.name)}</b><small>${l.pill}</small>`; $('#docname').title = l.bar + autoNote(); document.title = `${dirty ? '• ' : ''}${doc.name} — trattoV`; }
function renameDocDialog() {
  openDialog({ title: 'Nome del documento', body: `<div class="row"><span class="lb">Nome</span><div class="fld"><input id="rnN" value="${esc(doc.name)}"></div></div>`, buttons: [{ label: 'Annulla' }, { label: 'Rinomina', pri: true, run: d => { const v = d.querySelector('#rnN').value.trim(); if (v && v !== doc.name) { doc.name = v; commit('Rinomina documento'); } } }] });
}
// suggerimenti al passaggio del mouse
const tipEl = $('#tip'); let tipT = null;
function showTip(el) {
  const r = el.getBoundingClientRect(); if (!r.width) return;
  tipEl.innerHTML = esc(el.dataset.tip) + (el.dataset.k ? `<kbd>${esc(el.dataset.k)}</kbd>` : ''); tipEl.style.display = 'block';
  const tw = tipEl.offsetWidth, th = tipEl.offsetHeight; let x, y;
  if (el.closest('#tools,#ftools') && !matchMedia('(max-width: 760px)').matches) { x = r.right + 12; y = r.top + r.height / 2 - th / 2; }
  else { x = r.left + r.width / 2 - tw / 2; y = r.bottom + 8; if (y + th > innerHeight - 6) y = r.top - th - 8; }
  tipEl.style.left = clamp(x, 6, innerWidth - tw - 6) + 'px'; tipEl.style.top = clamp(y, 6, innerHeight - th - 6) + 'px';
}
function hideTip() { clearTimeout(tipT); tipEl.style.display = 'none'; }
document.addEventListener('pointerover', e => { if (e.pointerType && e.pointerType !== 'mouse') return; const el = e.target.closest && e.target.closest('[data-tip]'); clearTimeout(tipT); if (!el) { tipEl.style.display = 'none'; return; } tipT = setTimeout(() => showTip(el), 320); });
document.addEventListener('pointerdown', hideTip, true);
function updateUndo() { if (MODE === 'foto') return; $('#bUndo').disabled = !(hist.i > 0); $('#bRedo').disabled = !(hist.i < hist.stack.length - 1); }
function refreshUI(full) {
  try { updateProps(); } catch (e) { console.error(e); }
  updateFS(); updateStatus(); updateDocName(); updateUndo();
  if (!$('#ctl').contains(document.activeElement)) updateCtl();
  renderLayers(); if (full) renderBoards();
  renderHistT();
}
function keyName(e) {
  const c = e.code, k = e.key;
  if (c === 'BracketLeft') return '[';
  if (c === 'BracketRight') return k === '+' ? '+' : ']';
  if (c === 'Quote' || (c === 'Minus' && (k === "'" || k === '?'))) return "'";
  if (/^Digit\d$/.test(c)) return c.slice(5);
  if (/^Numpad\d$/.test(c)) return c.slice(6);
  if (c === 'NumpadAdd' || k === '+' || k === '=') return '+';
  if (c === 'NumpadSubtract' || k === '-' || k === '_') return '-';
  if (k && k.length === 1 && /[a-z]/i.test(k)) return k.toLowerCase();
  if (/^Key[A-Z]$/.test(c)) return c.slice(3).toLowerCase();
  return k;
}
const KEYMAP = {
  'mod+z': 'undo', 'mod+shift+z': 'redo', 'mod+x': 'cut', 'mod+c': 'copy', 'mod+f': 'pasteFront', 'mod+b': 'pasteBack', 'mod+shift+v': 'pasteInPlace',
  'mod+d': 'again', 'mod+a': 'selectAll', 'mod+shift+a': 'deselect', 'mod+g': 'group', 'mod+shift+g': 'ungroup',
  'mod+]': 'forward', 'mod+shift+]': 'front', 'mod+[': 'backward', 'mod+shift+[': 'back',
  'mod+2': 'lock', 'mod+alt+2': 'unlockAll', 'mod+3': 'hide', 'mod+alt+3': 'showAll', 'mod+7': 'clip', 'mod+alt+7': 'releaseClip', 'mod+8': 'compound', 'mod+alt+shift+8': 'releaseCompound', 'mod+j': 'join',
  'mod+s': 'save', 'mod+shift+s': 'saveAs', 'mod+o': 'open', 'mod+alt+n': 'newDoc', 'mod+shift+p': 'place', 'mod+e': 'export',
  'mod++': 'zoomIn', 'mod+-': 'zoomOut', 'mod+0': 'fitBoard', 'mod+alt+0': 'fitAll', 'mod+1': 'actual',
  'mod+r': 'rulers', "mod+'": 'grid', "mod+shift+'": 'snapGrid', 'mod+;': 'guides', 'mod+alt+;': 'lockGuides', 'mod+u': 'smart', 'mod+y': 'outline',
};
const TOOLKEYS = { v: 'select', a: 'direct', p: 'pen', '+': 'addAnchor', '-': 'delAnchor', 'shift+c': 'convert', n: 'pencil', t: 'text', '\\': 'line', m: 'rect', l: 'ellipse', c: 'scissors', g: 'gradient', i: 'eyedropper', 'shift+o': 'artboard', h: 'hand', z: 'zoom' };
let nudgeT = null;
function nudge(dx, dy) {
  if (direct) { let any = false; for (const it of sel) { if (it instanceof P.Path) { let a = false; for (const s of it.segments) if (s.point.selected) { s.point = s.point.add([dx, dy]); a = true; } if (a) { delete it.data.shape; any = true; } } else if (it.selected) { it.translate([dx, dy]); any = true; } } if (!any) return; }
  else { const items = tops(); if (!items.length) return; items.forEach(i => i.translate([dx, dy])); }
  selChanged(); clearTimeout(nudgeT); nudgeT = setTimeout(() => commit('Sposta'), 350);
}
function runShortcut(e) {
  const mod = e.ctrlKey || e.metaKey, k = keyName(e);
  const noShift = [';', '/', '+'].includes(k);
  const combo = (mod ? 'mod+' : '') + (e.altKey ? 'alt+' : '') + (e.shiftKey && !noShift ? 'shift+' : '') + k;
  if (mod || e.altKey) { const id = KEYMAP[combo]; if (id) { runCmd(id); return true; } if (mod && k === 'v') return false; return false; }
  const tk = TOOLKEYS[combo]; if (tk) { setTool(tk); return true; }
  switch (combo) {
    case 'x': st.focus = st.focus === 'fill' ? 'stroke' : 'fill'; updateFS(); return true;
    case 'shift+x': swapFS(); return true;
    case 'd': defaultFS(); return true;
    case '/': applyPaint(st.focus, null); return true;
    case ',': $('#fsSolid').click(); return true;
    case '.': $('#fsGrad').click(); return true;
    case 'Delete': case 'Backspace': deleteSel(); return true;
    case 'Escape': if (ptr) { cancelOp(); return true; } if (st.tool === 'text') setTool('select'); else deselect(); return true;
    case 'Enter': if (st.tool === 'select' && tops().length) { txDialog('move'); return true; } return false;
  }
  const step = e.shiftKey ? 10 : 1, arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (arrows) { nudge(arrows[0] * step, arrows[1] * step); return true; }
  return false;
}
window.addEventListener('keydown', e => {
  const t = e.target;
  if (t === texted) { if (e.key === 'Escape' || ((e.ctrlKey || e.metaKey) && e.key === 'Enter')) { e.preventDefault(); TextEd.end(true); } return; }
  if ($('#modal').classList.contains('on')) {
    if (e.key === 'Escape') { e.preventDefault(); closeDialog(); }
    else if (e.key === 'Enter' && t.tagName !== 'TEXTAREA' && t.tagName !== 'BUTTON' && dlgPrimary) { e.preventDefault(); if (t.blur) t.blur(); dlgPrimary.click(); }
    return;
  }
  if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && (e.key === 'k' || e.key === 'K') && !HOME) { e.preventDefault(); if (Palette.on) Palette.close(); else Palette.open(); return; }
  if (fontPop && fontPop.contains(t)) return;
  const typing = t && (t.tagName === 'INPUT' && !['checkbox', 'radio', 'range', 'color', 'button'].includes(t.type) || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
  if (HOME) { if (!typing && Home.keydown(e)) e.preventDefault(); return; }
  if (typing) { if (e.key === 'Escape') t.blur(); if (e.key === 'Enter' && t.tagName === 'INPUT') { t.blur(); } return; }
  if (menuOpen != null || $('#dd').classList.contains('on')) { if (e.key === 'Escape') { hideMenus(); e.preventDefault(); return; } }
  if (MODE === 'foto') { if (Foto.keydown(e)) e.preventDefault(); return; }
  if (e.code === 'Space') { if (!st.space) { st.space = true; setCursor(); } e.preventDefault(); return; }
  const tl = tool(); if (typeof tl.key === 'function' && tl.key(e)) { e.preventDefault(); return; }
  if (runShortcut(e)) { e.preventDefault(); }
});
window.addEventListener('keyup', e => { if (e.code === 'Space') { st.space = false; setCursor(); } if (e.key === 'Alt' && st.tool === 'zoom') setCursor(CUR.zin); });
window.addEventListener('blur', () => { st.space = false; st.clipFresh = false; setCursor(); });

// schermata di benvenuto: copre le app; MODE resta l'ultima app usata
function goHome() {
  if (HOME) return; hideMenus(); closeFontPicker(); hideTip();
  if (MODE === 'tratto' && TextEd.item) TextEd.end(true);
  if (MODE === 'foto') Foto.deactivate();
  HOME = true; document.body.classList.add('mode-home'); document.body.classList.remove('popen'); $('#toast').classList.remove('on');
  Home.show(); document.title = 'trattoV';
  try { if (deskApi && deskApi.app && deskApi.app.dock && deskApi.app.dock.setIcon) deskApi.app.dock.setIcon(drawAppIcon('tratto')).catch(() => { }); } catch (e) { }
}
function leaveHome() { setMode(LAST_APP, true); }
function setMode(m, quiet) {
  if (m !== 'foto') m = 'tratto';
  if (HOME) { HOME = false; document.body.classList.remove('mode-home'); Home.hide(); quiet = true; }
  if (m === MODE && !quiet) return;
  LAST_APP = m;
  hideMenus(); closeFontPicker(); hideTip();
  if (MODE === 'tratto' && TextEd.item) TextEd.end(true);
  if (MODE === 'foto' && m !== 'foto') Foto.deactivate();
  MODE = m; document.body.classList.toggle('mode-foto', m === 'foto'); document.body.classList.remove('popen'); $('#toast').classList.remove('on');
  $$('#modeSw [data-mode]').forEach(b => b.classList.toggle('on', b.dataset.mode === m));
  buildMenus();
  if (m === 'foto') Foto.activate();
  else { document.body.classList.remove('fnodoc'); refreshUI(true); updateDocName(); updateUndo(); setTimeout(layoutChanged, 0); }
  try { localStorage.setItem('trattov.mode', m); } catch (e) { }
  try { if (deskApi && deskApi.app && deskApi.app.dock && deskApi.app.dock.setIcon) deskApi.app.dock.setIcon(drawAppIcon(m)).catch(() => { }); } catch (e) { }
}
function buildUI() {
  buildToolbar(); bindFS(); buildMenus(); bindMenus(); buildProps(); bindLayers(); bindBoards(); bindCtl(); bindAiuti();
  $$('#panels .tab').forEach(b => b.onclick = () => { $$('#panels .tab').forEach(x => x.classList.toggle('on', x === b)); $$('#panels .pbody').forEach(p => p.classList.toggle('on', p.id === 'tab-' + b.dataset.tab)); refreshUI(true); });
  $$('.brand .blogo').forEach(b => { b.dataset.tip = 'Home'; b.onclick = goHome; });
  $('#bUndo').onclick = () => MODE === 'foto' ? Foto.undo() : runCmd('undo'); $('#bRedo').onclick = () => MODE === 'foto' ? Foto.redo() : runCmd('redo'); $('#bExport').onclick = () => MODE === 'foto' ? Foto.exportDoc() : runCmd('export');
  $('#modeSw').onclick = e => { const b = e.target.closest('[data-mode]'); if (b) setMode(b.dataset.mode); };
  $('#ptoggle').onclick = () => { if (matchMedia('(max-width: 760px)').matches) document.body.classList.toggle('popen'); else { document.body.classList.toggle('pclosed'); setTimeout(() => MODE === 'foto' ? Foto.layout() : layoutChanged(), 260); } };
  $('#mbMenu').onclick = () => { const was = $('#dd').classList.contains('on') && menuOpen === -1; hideMenus(); if (was) return; ROOT_ITEMS = curMenus().map(m => [m[0], m[1]]); const dd = $('#dd'); dd.innerHTML = menuItemsHtml(ROOT_ITEMS, 'root'); dd.classList.add('on'); const r = $('#mbMenu').getBoundingClientRect(); dd.style.left = Math.max(6, Math.min(r.left, innerWidth - dd.offsetWidth - 6)) + 'px'; dd.style.top = (r.bottom + 8) + 'px'; menuOpen = -1; };
  $('#docname').onclick = () => MODE === 'foto' ? Foto.rename() : renameDocDialog();
  $('#zOut').onclick = () => zoomStep(-1); $('#zPlus').onclick = () => zoomStep(1);
  [vp, $('#fvp')].forEach(v => v.addEventListener('pointerdown', () => { if (document.body.classList.contains('popen')) document.body.classList.remove('popen'); }, true));
  $('#abPrev').onclick = () => runCmd('prevAb'); $('#abNext').onclick = () => runCmd('nextAb');
  const zi = $('#zoomIn');
  zi.addEventListener('change', () => { const v = numIn(zi.value.replace('%', '')); if (v > 0) zoomTo(v / 100); else updateZoomField(); vp.focus(); });
  zi.addEventListener('keydown', e => { if (e.key === 'Enter') zi.blur(); });
  stage.classList.toggle('norulers', !st.rulers);
}

// ===== fotoV — interfaccia =====
const S_ = 'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
Object.assign(IC, {
  f_move: `<path ${S_} d="M12 3v18M3 12h18M12 3l-2.6 2.6M12 3l2.6 2.6M12 21l-2.6-2.6M12 21l2.6-2.6M3 12l2.6-2.6M3 12l2.6 2.6M21 12l-2.6-2.6M21 12l-2.6 2.6"/>`,
  f_marquee: `<rect x="4" y="5" width="16" height="14" rx="1" ${S_} stroke-dasharray="3 2.6"/>`,
  f_ellipse: `<ellipse cx="12" cy="12" rx="8.5" ry="6.5" ${S_} stroke-dasharray="3 2.6"/>`,
  f_lasso: `<path ${S_} stroke-dasharray="3 2.6" d="M12 4.5c4.4 0 8 2.3 8 5.2s-3.6 5.2-8 5.2-8-2.3-8-5.2 3.6-5.2 8-5.2z"/><path ${S_} d="M8.2 14.2c-1.4 1.6-1 4 1.1 4.8 1.2.5 1.6 1.3 1.2 2.3"/>`,
  f_poly: `<path ${S_} stroke-dasharray="3 2.6" d="M5 18.5l2.2-12 8.6-2.3 3.7 8.2-6.6 6.8z"/>`,
  f_wand: `<path ${S_} d="M4.5 19.5l10-10M13 8l3 3"/><path ${S_} d="M17 3.5v3M20.5 7h-3M19.6 4.4l-1.6 1.6M13.5 4.6l.9.9M19.4 10.6l.9.9"/>`,
  f_quick: `<circle cx="10" cy="10" r="6" ${S_} stroke-dasharray="3 2.6"/><path ${S_} d="M14.4 14.4l5.6 5.6"/><circle cx="10" cy="10" r="1.6" fill="currentColor"/>`,
  f_crop: `<path ${S_} d="M7 2.5V17h14.5M2.5 7H17v14.5"/>`,
  f_eyed: `<path ${S_} d="M14.6 5.4l4 4M15.8 3.6a2.1 2.1 0 013 3l-1.9 1.9-3-3zM14 7.6l-8.4 8.4-.8 3.2 3.2-.8 8.4-8.4"/>`,
  f_spot: `<rect x="2.8" y="8.6" width="18.4" height="6.8" rx="3.4" transform="rotate(-45 12 12)" ${S_}/><path ${S_} d="M10.5 10.5h.01M13.5 13.5h.01M13.5 10.5h.01M10.5 13.5h.01"/>`,
  f_heal: `<rect x="2.8" y="8.6" width="18.4" height="6.8" rx="3.4" transform="rotate(-45 12 12)" ${S_}/><path ${S_} d="M12 10v4M10 12h4"/>`,
  f_clone: `<path ${S_} d="M9.5 3.5h5v4.2l3.4 3.3H6.1l3.4-3.3zM5 14.5h14v3H5zM7.5 20.5h9"/>`,
  f_brush: `<path ${S_} d="M9.4 14.6l7.9-9.4a1.9 1.9 0 012.7 2.6l-9.3 8"/><path ${S_} d="M8.6 14c-2.1.1-3.5 1.6-3.7 3.5-.1 1.2-.7 2-2.1 2.5 3.1 1.3 6.8.5 7.9-1.9.6-1.3.2-3.2-2.1-4.1z"/>`,
  f_pencil: `<path ${S_} d="M4 20l1.2-4.6L15.6 5a2 2 0 012.8 0l.6.6a2 2 0 010 2.8L8.6 18.8zM13.6 7l3.4 3.4"/>`,
  f_eraser: `<path ${S_} d="M8.5 20.5H20M4.6 14.6l9.8-9.8a2 2 0 012.8 0l2.4 2.4a2 2 0 010 2.8l-8.8 8.8a3 3 0 01-2.1.9H7.4a2 2 0 01-1.4-.6l-1.4-1.4a2 2 0 010-2.8zM9 10.2l5.1 5.1"/>`,
  f_grad: `<rect x="4" y="4" width="16" height="16" rx="2.5" ${S_}/><rect x="6" y="6" width="4" height="12" fill="currentColor" opacity=".9"/><rect x="10" y="6" width="4" height="12" fill="currentColor" opacity=".5"/><rect x="14" y="6" width="4" height="12" fill="currentColor" opacity=".18"/>`,
  f_bucket: `<path ${S_} d="M5.3 10.5l6-6 7.2 7.2-6 6a2 2 0 01-2.8 0l-4.4-4.4a2 2 0 010-2.8zM4.6 11.2h13.2M9.6 2.8l2 2"/><path d="M20 14.5c.9 1.4 1.6 2.4 1.6 3.3a1.6 1.6 0 01-3.2 0c0-.9.7-1.9 1.6-3.3z" fill="currentColor"/>`,
  f_blur: `<path ${S_} d="M12 3c3 4.2 6 7.4 6 10.7A6 6 0 016 13.7C6 10.4 9 7.2 12 3z"/>`,
  f_sharpen: `<path ${S_} d="M12 3.5l7.5 16h-15z"/>`,
  f_smudge: `<path ${S_} d="M9 21v-7.5L6.6 11a1.5 1.5 0 012.1-2.1L10 10V4.5a1.5 1.5 0 013 0V9m0-1.5a1.5 1.5 0 013 0V10m0-1a1.5 1.5 0 013 0v5.5c0 3.6-2.4 6.5-6 6.5H9z"/>`,
  f_dodge: `<circle cx="9.5" cy="9.5" r="5.5" ${S_}/><path ${S_} d="M13.4 13.4l6.6 6.6"/>`,
  f_burn: `<path ${S_} d="M8.5 21v-5.4L5.3 12.4a1.6 1.6 0 012.3-2.3l1.4 1.4V5a1.5 1.5 0 013 0v5V4a1.5 1.5 0 013 0v6V5.5a1.5 1.5 0 013 0V15c0 3.3-2.7 6-6 6z"/>`,
  f_sponge: `<rect x="4" y="7" width="16" height="11" rx="3" ${S_}/><circle cx="9" cy="11" r="1" fill="currentColor"/><circle cx="14" cy="13.5" r="1" fill="currentColor"/><circle cx="15.5" cy="10" r=".8" fill="currentColor"/><circle cx="8.5" cy="14.8" r=".8" fill="currentColor"/>`,
  f_text: `<path ${S_} stroke-width="1.8" d="M5 7V4.5h14V7M12 4.5v15M9 19.5h6"/>`,
  f_shape: `<rect x="3.5" y="9" width="11" height="11" rx="1.5" ${S_}/><circle cx="15" cy="8.5" r="5.5" ${S_}/>`,
  f_hand: `<path ${S_} d="M8 12.5V6a1.5 1.5 0 013 0v5V4.5a1.5 1.5 0 013 0V11V5.5a1.5 1.5 0 013 0v6.5V8a1.5 1.5 0 013 0v6.5c0 4-2.9 7-6.6 7-2.6 0-4.4-1.3-5.8-3.4L5.1 15a1.6 1.6 0 012.6-1.8z"/>`,
  f_zoom: `<circle cx="10.5" cy="10.5" r="6" ${S_}/><path ${S_} d="M15 15l5.5 5.5M8 10.5h5M10.5 8v5"/>`,
  f_new: `<path ${S_} d="M12 5v14M5 12h14"/>`, f_mask: `<rect x="4" y="4" width="16" height="16" rx="3" ${S_}/><circle cx="12" cy="12" r="4.2" fill="currentColor"/>`,
  f_merge: `<path ${S_} d="M7 4v5a5 5 0 005 5 5 5 0 005-5V4M12 14v6M9 17l3 3 3-3"/>`, f_clipm: `<path ${S_} d="M7 5v9a3 3 0 003 3h8M15 14l3 3-3 3"/>`,
  f_lockA: `<rect x="5" y="5" width="14" height="14" rx="2" ${S_} stroke-dasharray="2.4 2.2"/><rect x="9" y="11" width="6" height="5" rx="1" fill="currentColor"/><path ${S_} d="M10 11V9.5a2 2 0 014 0V11"/>`,
  f_ok: `<path ${S_} stroke-width="2" d="M5 12.5l4.5 4.5L19 7.5"/>`, f_x: `<path ${S_} stroke-width="2" d="M6 6l12 12M18 6L6 18"/>`,
  f_new_sel: `<rect x="5" y="5" width="14" height="14" rx="1" ${S_} stroke-dasharray="2.6 2.2"/>`, f_add_sel: `<rect x="3" y="3" width="11" height="11" rx="1" ${S_} stroke-dasharray="2.6 2.2"/><rect x="10" y="10" width="11" height="11" rx="1" ${S_} stroke-dasharray="2.6 2.2"/><path ${S_} d="M15.5 6v4M13.5 8h4"/>`,
  f_sub_sel: `<rect x="3" y="3" width="11" height="11" rx="1" ${S_} stroke-dasharray="2.6 2.2"/><rect x="10" y="10" width="11" height="11" rx="1" fill="currentColor" opacity=".35"/><path ${S_} d="M13.5 6h4"/>`,
  f_int_sel: `<rect x="3" y="3" width="11" height="11" rx="1" ${S_} stroke-dasharray="2.6 2.2"/><rect x="10" y="10" width="11" height="11" rx="1" ${S_} stroke-dasharray="2.6 2.2"/><rect x="10" y="10" width="4" height="4" fill="currentColor"/>`,
});
const GROUPS = [['move'], ['marquee', 'ellipse'], ['lasso', 'polylasso'], ['wand', 'quick'], ['crop'], ['eyedropper'], ['spot', 'heal'], ['clone'], ['brush', 'pencil'], ['eraser'], ['gradient', 'bucket'], ['blur', 'sharpen', 'smudge'], ['dodge', 'burn', 'sponge'], ['text'], ['shape'], ['hand'], ['zoom']];
const groupCur = {}; GROUPS.forEach(g => groupCur[g[0]] = g[0]);
const groupOf = id => GROUPS.find(g => g.includes(id));
const KEYTOOL = { v: 'move', m: 'marquee', l: 'lasso', w: 'wand', c: 'crop', i: 'eyedropper', j: 'spot', s: 'clone', b: 'brush', e: 'eraser', g: 'gradient', o: 'dodge', t: 'text', u: 'shape', h: 'hand', z: 'zoom' };

// ---------- barra strumenti ----------
function buildToolbarF() {
  el.tgrid.innerHTML = GROUPS.map(g => { const id = groupCur[g[0]], t = TOOLS[id]; return `<button class="tool${g.length > 1 ? ' grp' : ''}" data-g="${g[0]}" data-tip="${esc(t.label)}" data-k="${esc(t.sc || '')}" aria-label="${esc(t.label)}">${I(t.icon)}</button>`; }).join('');
}
function updateToolbarF() {
  const g = groupOf(FS.tool); if (g) groupCur[g[0]] = FS.tool;
  $$('.tool', el.tgrid).forEach(b => { const grp = GROUPS.find(x => x[0] === b.dataset.g), id = groupCur[grp[0]], t = TOOLS[id]; b.innerHTML = I(t.icon); b.dataset.tip = t.label; b.dataset.k = t.sc || ''; b.classList.toggle('on', grp.includes(FS.tool)); });
}
function openFlyout(btn) {
  const grp = GROUPS.find(x => x[0] === btn.dataset.g); if (!grp || grp.length < 2) return;
  hideMenus(); const dd = $('#dd'); dd.innerHTML = grp.map(id => `<button class="mi" data-ftool="${id}"><span class="ck">${id === FS.tool ? '✓' : ''}</span><span class="fic">${I(TOOLS[id].icon)}</span>${esc(TOOLS[id].label)}${TOOLS[id].sc ? `<kbd>${TOOLS[id].sc}</kbd>` : ''}</button>`).join('');
  dd.classList.add('on'); const r = btn.getBoundingClientRect(); const mob = matchMedia('(max-width: 760px)').matches;
  dd.style.left = clamp(mob ? r.left : r.right + 8, 6, innerWidth - dd.offsetWidth - 6) + 'px'; dd.style.top = clamp(mob ? r.top - dd.offsetHeight - 8 : r.top, 6, innerHeight - dd.offsetHeight - 6) + 'px';
}
function bindToolbarF() {
  let lp = null, lpFired = false;
  el.tgrid.addEventListener('pointerdown', e => { const b = e.target.closest('.tool'); if (!b) return; lpFired = false; clearTimeout(lp); lp = setTimeout(() => { lpFired = true; openFlyout(b); }, 450); });
  el.tgrid.addEventListener('pointerup', () => clearTimeout(lp)); el.tgrid.addEventListener('pointerleave', () => clearTimeout(lp));
  el.tgrid.addEventListener('click', e => { const b = e.target.closest('.tool'); if (!b || lpFired) return; const grp = GROUPS.find(x => x[0] === b.dataset.g); if (grp.length > 1 && grp.includes(FS.tool)) { openFlyout(b); return; } setToolF(groupCur[grp[0]]); });
  el.tgrid.addEventListener('contextmenu', e => { const b = e.target.closest('.tool'); if (!b) return; e.preventDefault(); openFlyout(b); });
  $('#dd').addEventListener('click', e => { const b = e.target.closest('[data-ftool]'); if (!b) return; e.stopPropagation(); hideMenus(); setToolF(b.dataset.ftool); }, true);
  // colori
  el.fg.onclick = () => colorPopover(el.fg, FS.fg, c => setFg(c));
  el.bgc.onclick = () => colorPopover(el.bgc, FS.bg, c => setBg(c));
  el.swap.onclick = () => { const a = FS.fg; FS.fg = FS.bg; FS.bg = a; savePrefsF(); onColors(); };
  el.def.onclick = () => { FS.fg = '#000000'; FS.bg = '#ffffff'; savePrefsF(); onColors(); };
}
onColors = () => { if (!el) return; el.fg.style.background = FS.fg; el.bgc.style.background = FS.bg; if (activeTab() === 'color') renderColorPanel(); const s = $('#fcFg', el.ctl); if (s) s.style.background = FS.fg; };

// ---------- barra opzioni ----------
const pct = (label, path, w) => numF(label, path, 0, 100, 1, '%', w, 100);
function numF(label, path, min, max, step, unit, w, scale = 1) { const v = getP(path) * scale; return `<label class="fopt">${label}<input type="range" data-o="${path}" data-s="${scale}" min="${min}" max="${max}" step="${step}" value="${v}"><span class="fld fnum" style="width:${w || 66}px"><input data-on="${path}" data-s="${scale}" data-min="${min}" data-max="${max}" value="${rnd(v, 2)}" inputmode="decimal">${unit ? `<span>${unit}</span>` : ''}</span></label>`; }
const chkF = (label, path) => `<label class="chk"><input type="checkbox" data-o="${path}" ${getP(path) ? 'checked' : ''}> ${label}</label>`;
const selF = (label, path, opts) => `<label class="fopt">${label}<span class="fld" style="width:auto"><select data-o="${path}">${opts.map(o => typeof o === 'string' ? o : `<option value="${o[0]}" ${String(getP(path)) === String(o[0]) ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></span></label>`;
const segF = (path, opts) => `<span class="seg" data-seg="${path}">${opts.map(o => `<button data-v="${o[0]}" class="${String(getP(path)) === String(o[0]) ? 'on' : ''}" data-tip="${esc(o[2] || o[1])}">${o[1]}</button>`).join('')}</span>`;
function getP(path) { const [a, b] = path.split('.'); return FS[a][b]; }
function setP(path, v) { const [a, b] = path.split('.'); FS[a][b] = v; savePrefsF(); }
const brushOpts = (id, hard, flow) => numF('Dimensione', id + '.size', 1, 1000, 1, 'px', 70) + (hard ? pct('Durezza', id + '.hard') : '') + (FS[id].opacity != null ? pct('Opacità', id + '.opacity') : '') + (flow && FS[id].flow != null ? pct('Flusso', id + '.flow') : '');
function selOpts(feather) { return segF('sel.mode', [['new', I('f_new_sel'), 'Nuova selezione'], ['add', I('f_add_sel'), 'Aggiungi (Maiusc)'], ['sub', I('f_sub_sel'), 'Sottrai (Alt)'], ['int', I('f_int_sel'), 'Interseca']]) + (feather ? numF('Sfuma', 'sel.feather', 0, 250, 0.5, 'px', 64) : ''); }
function renderCtl() {
  if (!el) return; const id = FS.tool, t = TOOLS[id]; let h = `<span class="tchip"><span>${I(t.icon)}</span>${esc(t.label)}</span>`;
  if (XF.on) {
    h = `<span class="tchip"><span>${I('f_move')}</span>Trasformazione libera</span><label class="fopt">L<span class="fld fnum" style="width:84px"><input id="xfW" value="${rnd(XF.p.sx * 100, 1)}" inputmode="decimal"><span>%</span></span></label><label class="fopt">A<span class="fld fnum" style="width:84px"><input id="xfH" value="${rnd(XF.p.sy * 100, 1)}" inputmode="decimal"><span>%</span></span></label><label class="fopt">Angolo<span class="fld fnum" style="width:80px"><input id="xfR" value="${rnd(XF.p.rot, 1)}" inputmode="decimal"><span>°</span></span></label><button class="btn" data-a="xfCancel">${I('f_x')} Annulla</button><button class="btn pri" data-a="xfOk">${I('f_ok')} Applica</button><span class="hint">Trascina le maniglie · fuori dagli angoli per ruotare · Maiusc: libera le proporzioni · Invio per applicare</span>`;
    el.ctl.innerHTML = h; return;
  }
  if (id === 'move') h += chkF('Selezione automatica', 'move.auto') + `<span class="seg">${[['l', 'al_l', 'Allinea a sinistra'], ['ch', 'al_ch', 'Centra orizzontalmente'], ['r', 'al_r', 'Allinea a destra'], ['t', 'al_t', 'Allinea in alto'], ['cv', 'al_cv', 'Centra verticalmente'], ['b', 'al_b', 'Allinea in basso']].map(a => `<button data-al="${a[0]}" data-tip="${a[2]} (rispetto ${D && D.sel ? 'alla selezione' : 'al documento'})">${I(a[1])}</button>`).join('')}</span><button class="btn" data-a="xf">Trasforma</button>`;
  if (id === 'marquee' || id === 'ellipse' || id === 'lasso' || id === 'polylasso') h += selOpts(true);
  if (id === 'wand') h += selOpts(false) + numF('Tolleranza', 'wand.tol', 0, 255, 1, '', 56) + chkF('Contigui', 'wand.contig') + chkF('Tutti i livelli', 'wand.all') + chkF('Anti-alias', 'wand.aa') + `<button class="btn" data-a="subject">Seleziona soggetto</button>`;
  if (id === 'quick') h += numF('Dimensione', 'quick.size', 2, 400, 1, 'px', 66) + chkF('Tutti i livelli', 'quick.all') + `<button class="btn" data-a="subject">Seleziona soggetto</button>`;
  if (id === 'crop') h += selF('Proporzioni', 'crop.ratio', [['free', 'Libere'], ['orig', 'Originali'], ['1:1', '1:1 (quadrato)'], ['4:5', '4:5 (verticale)'], ['5:4', '5:4'], ['3:2', '3:2'], ['2:3', '2:3'], ['16:9', '16:9'], ['9:16', '9:16']]) + chkF('Elimina pixel ritagliati', 'crop.del') + `<button class="btn" data-a="cropReset">${I('f_x')} Annulla</button><button class="btn pri" data-a="cropOk">${I('f_ok')} Ritaglia</button>`;
  if (id === 'eyedropper') h += selF('Campione', 'eyed.size', [[1, 'Punto'], [3, 'Media 3 × 3'], [5, 'Media 5 × 5'], [11, 'Media 11 × 11']]) + chkF('Tutti i livelli', 'eyed.all');
  if (id === 'brush') h += brushOpts('brush', true, true) + selF('Metodo', 'brush.mode', [blendOptions(FS.brush.mode)]);
  if (id === 'pencil') h += numF('Dimensione', 'pencil.size', 1, 200, 1, 'px', 62) + pct('Opacità', 'pencil.opacity');
  if (id === 'eraser') h += brushOpts('eraser', true, true);
  if (id === 'clone') h += brushOpts('clone', true, true) + chkF('Allineato', 'clone.aligned') + chkF('Tutti i livelli', 'clone.all');
  if (id === 'heal') h += numF('Dimensione', 'heal.size', 1, 500, 1, 'px', 66) + pct('Durezza', 'heal.hard') + chkF('Allineato', 'heal.aligned');
  if (id === 'spot') h += numF('Dimensione', 'spot.size', 1, 500, 1, 'px', 66) + pct('Durezza', 'spot.hard');
  if (id === 'blur' || id === 'sharpen' || id === 'smudge') h += numF('Dimensione', id + '.size', 1, 500, 1, 'px', 66) + pct('Intensità', id + '.strength');
  if (id === 'dodge' || id === 'burn') h += numF('Dimensione', id + '.size', 1, 1000, 1, 'px', 66) + selF('Intervallo', id + '.range', [['shadows', 'Ombre'], ['mid', 'Mezzitoni'], ['highlights', 'Luci']]) + pct('Esposizione', id + '.exposure');
  if (id === 'sponge') h += numF('Dimensione', 'sponge.size', 1, 1000, 1, 'px', 66) + selF('Metodo', 'sponge.mode', [['desat', 'Desatura'], ['sat', 'Satura']]) + pct('Flusso', 'sponge.flow');
  if (id === 'gradient') h += segF('grad.type', [['linear', 'Lineare'], ['radial', 'Radiale']]) + selF('Colori', 'grad.preset', [['fgbg', 'Primo piano → sfondo'], ['fgtr', 'Primo piano → trasparente'], ['bw', 'Nero → bianco'], ['neon', 'Neon'], ['rainbow', 'Arcobaleno']]) + chkF('Inverti', 'grad.reverse') + pct('Opacità', 'grad.opacity') + selF('Metodo', 'grad.mode', [blendOptions(FS.grad.mode)]);
  if (id === 'bucket') h += numF('Tolleranza', 'bucket.tol', 0, 255, 1, '', 56) + chkF('Contigui', 'bucket.contig') + chkF('Tutti i livelli', 'bucket.all') + pct('Opacità', 'bucket.opacity');
  if (id === 'text') {
    const T = TXT.L ? TXT.cur : FS.text, fam = T.family, ws = (GF.get(fam) || { w: '400,700' }).w, list = ws.includes('..') ? (([a, b]) => [100, 200, 300, 400, 500, 600, 700, 800, 900].filter(v => v >= +a && v <= +b))(ws.split('..')) : ws.split(',').map(Number);
    h += `<button class="btn" id="fcFont" style="min-width:160px;justify-content:space-between"><span style="font-family:${esc(famCss(fam))}">${esc(fam)}</span>${I('chevron')}</button>`;
    h += `<label class="fopt">Stile<span class="fld" style="width:auto"><select id="fcW">${list.map(v => `<option value="${v}" ${+T.weight === v ? 'selected' : ''}>${({ 100: 'Thin', 200: 'Extra light', 300: 'Light', 400: 'Regular', 500: 'Medium', 600: 'Semibold', 700: 'Bold', 800: 'Extra bold', 900: 'Black' })[v] || v}</option>`).join('')}</select></span></label>`;
    h += `<span class="seg"><button id="fcI" class="${T.italic ? 'on' : ''}" data-tip="Corsivo"><i style="font-family:serif;font-weight:700">I</i></button></span>`;
    h += `<label class="fopt">Corpo<span class="fld fnum" style="width:74px"><input id="fcS" value="${rnd(T.size, 1)}" inputmode="decimal"><span>px</span></span></label>`;
    h += `<span class="seg" id="fcA">${['left', 'center', 'right'].map((a, i) => `<button data-v="${a}" class="${T.align === a ? 'on' : ''}" data-tip="${['Allinea a sinistra', 'Centra', 'Allinea a destra'][i]}">${I(['jl', 'jc', 'jr'][i])}</button>`).join('')}</span>`;
    h += `<button class="csw" id="fcFg" data-tip="Colore del testo" style="background:${esc(TXT.L ? TXT.cur.color : FS.fg)}"></button>`;
    if (TXT.L) h += `<button class="btn" data-a="txtCancel">${I('f_x')}</button><button class="btn pri" data-a="txtOk">${I('f_ok')} Fatto</button>`;
  }
  if (id === 'shape') h += segF('shape.kind', [['rect', 'Rettangolo'], ['round', 'Arrotondato'], ['ellipse', 'Ellisse'], ['line', 'Linea']]) + (FS.shape.kind === 'round' ? numF('Raggio', 'shape.radius', 0, 500, 1, 'px', 60) : '') + (FS.shape.kind === 'line' ? numF('Spessore', 'shape.line', 1, 200, 1, 'px', 60) : '') + `<span class="note" style="margin:0">Colore: primo piano · crea un nuovo livello</span>`;
  if (id === 'hand' || id === 'zoom') h += `<button class="btn" data-a="fit">Adatta allo schermo</button><button class="btn" data-a="z100">100%</button>`;
  const hint = { move: 'Trascina per spostare il livello (o i pixel selezionati) · Alt: duplica · frecce: 1 px', marquee: 'Maiusc: quadrato · Alt: dal centro · trascina dentro la selezione per spostarla', ellipse: 'Maiusc: cerchio · Alt: dal centro', lasso: 'Disegna a mano libera il contorno', polylasso: 'Clic per i vertici · doppio clic o clic sul primo punto per chiudere', wand: 'Clic su un colore · Maiusc aggiunge, Alt sottrae', quick: 'Dipingi sopra l’oggetto · Alt per togliere', crop: 'Trascina le maniglie · Invio per ritagliare', eyedropper: 'Clic: colore di primo piano · Alt: sfondo', spot: 'Dipingi sopra l’imperfezione', heal: 'Alt+clic sull’origine, poi dipingi', clone: 'Alt+clic sull’origine, poi dipingi', brush: 'Alt+clic: preleva colore · Maiusc+clic: linea retta · [ ]: dimensione', pencil: 'Bordi netti, pixel per pixel', eraser: 'Cancella fino alla trasparenza', gradient: 'Trascina per tracciare la sfumatura · Maiusc: 45°', bucket: 'Clic per riempire i pixel simili', text: 'Clic per scrivere · clic su un testo per modificarlo', shape: 'Trascina per disegnare', hand: 'Trascina per spostare la vista', zoom: 'Clic per ingrandire · Alt+clic per ridurre · trascina un riquadro', blur: 'Dipingi per sfocare', sharpen: 'Dipingi per aumentare la nitidezza', smudge: 'Trascina per spalmare i colori', dodge: 'Dipingi per schiarire', burn: 'Dipingi per scurire', sponge: 'Dipingi per cambiare la saturazione' }[id];
  if (hint) h += `<span class="hint">${esc(hint)}</span>`;
  el.ctl.innerHTML = h;
}
function bindCtlF() {
  const c = el.ctl;
  const syncPair = (path, v, src) => { c.querySelectorAll(`[data-o="${path}"],[data-on="${path}"]`).forEach(i => { if (i !== src && i.type !== 'checkbox') i.value = rnd(v, 2); }); };
  c.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.o && t.type === 'range') { const s = +t.dataset.s || 1, v = +t.value / s; setP(t.dataset.o, v); syncPair(t.dataset.o, +t.value, t); dabCache.clear(); requestOverlay(); }
  });
  c.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.on) { const s = +t.dataset.s || 1, v = clamp(numIn(t.value), +t.dataset.min, +t.dataset.max); if (isNaN(v)) { renderCtl(); return; } setP(t.dataset.on, v / s); syncPair(t.dataset.on, v, t); t.value = rnd(v, 2); }
    else if (t.dataset.o && t.type === 'checkbox') setP(t.dataset.o, t.checked);
    else if (t.dataset.o && t.tagName === 'SELECT') { const v = t.value; setP(t.dataset.o, /^\d+(\.\d+)?$/.test(v) ? +v : v); }
    if (t.id === 'fcW') applyText({ weight: +t.value });
    if (t.id === 'fcS') { const v = numIn(t.value); if (v > 0) applyText({ size: clamp(v, 1, 3000) }); }
    if (t.id === 'xfW' || t.id === 'xfH' || t.id === 'xfR') { const v = numIn(t.value); if (!isNaN(v)) { if (t.id === 'xfW') XF.p.sx = v / 100; if (t.id === 'xfH') XF.p.sy = v / 100; if (t.id === 'xfR') XF.p.rot = v; XF.update(); } }
  });
  c.addEventListener('click', e => {
    const sg = e.target.closest('[data-seg] button'); if (sg) { setP(sg.parentElement.dataset.seg, sg.dataset.v); renderCtl(); return; }
    const al = e.target.closest('[data-al]'); if (al) { alignLayer(al.dataset.al); return; }
    const a = e.target.closest('[data-a]'); if (a) { runF({ xf: 'transform', xfOk: 'xfOk', xfCancel: 'xfCancel', subject: 'selSubject', cropOk: 'cropOk', cropReset: 'cropReset', fit: 'fit', z100: 'actual', txtOk: 'txtOk', txtCancel: 'txtCancel' }[a.dataset.a]); return; }
    if (e.target.closest('#fcFont')) { const T = TXT.L ? TXT.cur : FS.text; openFontPicker(e.target.closest('#fcFont'), T.family, n => { applyText({ family: n }); }); return; }
    if (e.target.closest('#fcI')) { const T = TXT.L ? TXT.cur : FS.text; applyText({ italic: !T.italic }); return; }
    const ta = e.target.closest('#fcA button'); if (ta) { applyText({ align: ta.dataset.v }); return; }
    if (e.target.closest('#fcFg')) { const T = TXT.L ? TXT.cur : null; colorPopover(e.target.closest('#fcFg'), T ? T.color : FS.fg, col => { if (TXT.L) applyText({ color: col }); else applyText({ color: col }); setFg(col); }); return; }
  });
}
// testo: le opzioni valgono per il testo in modifica, per il livello di testo attivo o per i prossimi testi
function applyText(patch) {
  if (patch.family) loadFont(patch.family);
  if (TXT.L) { TXT.set(patch); renderCtl(); return; }
  Object.assign(FS.text, Object.fromEntries(Object.entries(patch).filter(([k]) => k !== 'color'))); savePrefsF();
  const L = AL(); if (L && L.kind === 'text' && FS.tool === 'text') stateOp('Stile del testo', () => { L.text = { ...L.text, ...patch }; renderText(L); }, { merge: 'txtstyle' + L.id });
  renderCtl();
}
function alignLayer(how) {
  const L = AL(); if (!L || L.lock) return; const b = contentBounds(L); if (!b) return; const ref = D.sel ? D.sel.b : docRect();
  const dx = how === 'l' ? ref.x - b.x : how === 'r' ? ref.x + ref.w - (b.x + b.w) : how === 'ch' ? ref.x + ref.w / 2 - (b.x + b.w / 2) : 0;
  const dy = how === 't' ? ref.y - b.y : how === 'b' ? ref.y + ref.h - (b.y + b.h) : how === 'cv' ? ref.y + ref.h / 2 - (b.y + b.h / 2) : 0;
  if (Math.round(dx) || Math.round(dy)) moveLayerBy(L, Math.round(dx), Math.round(dy));
}

// ---------- pannelli ----------
const activeTab = () => { const t = $('.tab.on', el.panels); return t ? t.dataset.ftab : 'layers'; };
let panT = null;
function refreshPanels(now) { clearTimeout(panT); const go = () => { if (!el || !live) return; const t = activeTab(); if (t === 'layers') renderLayersF(); else if (t === 'history') renderHistory(); else if (t === 'color') renderColorPanel(); else if (t === 'adjust') renderAdjPanel(); updateStatusF(); updateTopBar(); }; if (now) go(); else panT = setTimeout(go, 60); }
function drawThumb(cv, L, mask) {
  const W = cv.width, H = cv.height, x = cv.getContext('2d'), k = Math.min(W / D.w, H / D.h), w = D.w * k, h = D.h * k, ox = (W - w) / 2, oy = (H - h) / 2;
  x.clearRect(0, 0, W, H);
  if (mask) { const M = L.mask; x.fillStyle = M.def ? '#fff' : '#000'; x.fillRect(ox, oy, w, h); x.fillStyle = '#000'; x.fillRect(ox + (M.x) * k, oy + (M.y) * k, M.c.width * k, M.c.height * k); const t = tmp('thm', M.c.width, M.c.height); cx(t).drawImage(M.c, 0, 0); x.save(); x.beginPath(); x.rect(ox, oy, w, h); x.clip(); x.drawImage(t, 0, 0, M.c.width, M.c.height, ox + M.x * k, oy + M.y * k, M.c.width * k, M.c.height * k); x.restore(); return; }
  x.fillStyle = checkerPattern(x); x.fillRect(ox, oy, w, h);
  x.save(); x.beginPath(); x.rect(ox, oy, w, h); x.clip(); x.imageSmoothingQuality = 'medium'; x.drawImage(L.c, ox + L.x * k, oy + L.y * k, L.c.width * k, L.c.height * k); x.restore();
}
function renderLayersF() {
  const box = $('#ftab-layers'); if (!D) { box.innerHTML = '<p class="note" style="padding:14px">Nessun documento aperto.</p>'; return; }
  const L = AL();
  let h = `<div class="flhead"><div class="row" style="margin:0"><div class="fld" style="flex:1.4"><select id="flBlend" ${L ? '' : 'disabled'}>${blendOptions(L ? L.blend : 'normal')}</select></div><div class="fld fnum" style="width:92px;flex:none"><span>Op.</span><input id="flOp" value="${L ? Math.round(L.opacity * 100) : 100}" inputmode="decimal"><span>%</span></div></div>
  <div class="row" style="margin:6px 0 0"><span class="lb" style="width:auto;margin-right:2px">Blocca</span><span class="seg"><button id="flLockA" class="${L && L.lockAlpha ? 'on' : ''}" data-tip="Blocca trasparenza">${I('f_lockA')}</button><button id="flLock" class="${L && L.lock ? 'on' : ''}" data-tip="Blocca tutto">${I('lock')}</button></span><span class="seg" style="margin-left:auto"><button id="flClip" class="${L && L.clip ? 'on' : ''}" data-tip="Maschera di ritaglio (sul livello sotto)">${I('f_clipm')}</button></span></div></div><div class="fllist">`;
  for (let i = D.layers.length - 1; i >= 0; i--) {
    const l = D.layers[i], act = l.id === D.active;
    h += `<div class="flrow${act ? ' act' : ''}${l.clip ? ' clip' : ''}" data-id="${l.id}"><button class="lt${l.visible ? '' : ' off'}" data-t="vis" data-tip="Mostra/nascondi">${I('eye')}</button>${l.clip ? '<span class="clipar">↳</span>' : ''}<div class="lthumb${act && l.tgt !== 'mask' ? ' tg' : ''}" data-t="px"><canvas width="44" height="44"></canvas>${l.kind === 'text' ? '<b class="tbadge">T</b>' : ''}</div>${l.mask ? `<div class="lthumb mth${act && l.tgt === 'mask' ? ' tg' : ''}${l.mask.on ? '' : ' moff'}" data-t="mask" data-tip="Maschera · Maiusc+clic per disattivarla"><canvas width="44" height="44"></canvas></div>` : ''}<span class="lname">${esc(l.name)}</span>${l.lock ? `<span class="lk">${I('lock')}</span>` : l.lockAlpha ? `<span class="lk">${I('f_lockA')}</span>` : ''}</div>`;
  }
  h += `</div><div class="flfoot"><button class="btn ic" data-fl="new" data-tip="Nuovo livello" data-k="Maiusc+${MODK}+N">${I('f_new')}</button><button class="btn ic" data-fl="dup" data-tip="Duplica livello" data-k="${MODK}+J">${I('dup')}</button><button class="btn ic" data-fl="mask" data-tip="Aggiungi maschera (dalla selezione, se c’è)">${I('f_mask')}</button><button class="btn ic" data-fl="merge" data-tip="Unisci sotto" data-k="${MODK}+E">${I('f_merge')}</button><button class="btn ic" data-fl="del" data-tip="Elimina livello">${I('trash')}</button></div>`;
  box.innerHTML = h;
  $$('.flrow', box).forEach(r => { const l = D.layers.find(x => x.id === +r.dataset.id); if (!l) return; const cs = r.querySelectorAll('canvas'); drawThumb(cs[0], l, false); if (l.mask && cs[1]) drawThumb(cs[1], l, true); });
}
function bindLayersF() {
  const box = $('#ftab-layers'); let drag = null;
  box.addEventListener('click', e => {
    const f = e.target.closest('[data-fl]'); if (f) { runF({ new: 'newLayer', dup: 'dupLayer', mask: 'maskAuto', merge: 'mergeDown', del: 'delLayer' }[f.dataset.fl]); return; }
    if (e.target.closest('#flLock')) { const L = AL(); if (L) layerProp(L, 'lock', !L.lock, L.lock ? 'Sblocca livello' : 'Blocca livello'); return; }
    if (e.target.closest('#flLockA')) { const L = AL(); if (L) layerProp(L, 'lockAlpha', !L.lockAlpha, 'Blocca trasparenza'); return; }
    if (e.target.closest('#flClip')) { runF('clipMask'); return; }
    const r = e.target.closest('.flrow'); if (!r || drag && drag.moved) return; const L = D.layers.find(x => x.id === +r.dataset.id); if (!L) return;
    const t = e.target.closest('[data-t]');
    if (t && t.dataset.t === 'vis') { layerProp(L, 'visible', !L.visible, L.visible ? 'Nascondi livello' : 'Mostra livello'); return; }
    if (t && t.dataset.t === 'mask') { if (e.shiftKey) { D.active = L.id; toggleMask(); return; } if (e.altKey || e.metaKey || e.ctrlKey) { selFromLayer(L); return; } D.active = L.id; L.tgt = 'mask'; afterHistHook(); return; }
    if (t && t.dataset.t === 'px' && (e.metaKey || e.ctrlKey)) { selFromLayer(L); return; }
    if (TXT.L) TXT.commit();
    D.active = L.id; if (!t || t.dataset.t === 'px') L.tgt = 'px'; afterHistHook();
  });
  box.addEventListener('dblclick', e => { const n = e.target.closest('.lname'); if (!n) return; const r = n.closest('.flrow'), L = D.layers.find(x => x.id === +r.dataset.id); if (!L) return; renameLayerDlg(L); });
  box.addEventListener('change', e => { const L = AL(); if (!L) return; if (e.target.id === 'flBlend') layerProp(L, 'blend', e.target.value, 'Metodo di fusione'); if (e.target.id === 'flOp') { const v = numIn(e.target.value); if (!isNaN(v)) layerProp(L, 'opacity', clamp(v, 0, 100) / 100, 'Opacità'); } });
  box.addEventListener('pointerdown', e => {
    const r = e.target.closest('.flrow'); if (!r || e.target.closest('[data-t="vis"]') || e.button !== 0) return; drag = { id: +r.dataset.id, y: e.clientY, moved: false };
    const mv = ev => { if (!drag) return; if (Math.abs(ev.clientY - drag.y) > 6) drag.moved = true; if (!drag.moved) return; $$('.flrow', box).forEach(x => x.classList.remove('dropt', 'dropb')); const o = document.elementFromPoint(ev.clientX, ev.clientY), rr = o && o.closest('.flrow'); if (rr && +rr.dataset.id !== drag.id) { const b = rr.getBoundingClientRect(); rr.classList.add(ev.clientY < b.top + b.height / 2 ? 'dropt' : 'dropb'); drag.to = +rr.dataset.id; drag.above = ev.clientY < b.top + b.height / 2; } else drag.to = null; };
    const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); $$('.flrow', box).forEach(x => x.classList.remove('dropt', 'dropb')); const d = drag; setTimeout(() => { drag = null; }, 0); if (!d || !d.moved || d.to == null) return; const L = D.layers.find(x => x.id === d.id), T = D.layers.find(x => x.id === d.to); if (!L || !T) return; stateOp('Disponi', () => { D.layers.splice(layerIndex(L), 1); const j = layerIndex(T); D.layers.splice(d.above ? j + 1 : j, 0, L); }); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  });
}
function renameLayerDlg(L) { openDialog({ title: 'Rinomina livello', body: `<div class="row"><span class="lb">Nome</span><div class="fld"><input id="rnL" value="${esc(L.name)}"></div></div>`, buttons: [{ label: 'Annulla' }, { label: 'Rinomina', pri: true, run: d => { const v = d.querySelector('#rnL').value.trim(); if (v && v !== L.name) stateOp('Rinomina livello', () => { L.name = v; }); } }] }); }
function renderHistory() {
  const box = $('#ftab-history'); if (!D) { box.innerHTML = ''; return; }
  box.innerHTML = `<div class="fhlist">${HIST.list.map((e, i) => `<button class="fhrow${i === HIST.i ? ' on' : ''}${i > HIST.i ? ' fut' : ''}" data-h="${i}"><span class="hd"></span>${esc(e.label)}</button>`).join('')}</div><p class="note" style="padding:6px 14px 14px">Clic su un passo per tornare a quel punto. ${MODK}+Z annulla, ${MODK}+Maiusc+Z ripete.</p>`;
  const on = $('.fhrow.on', box); if (on) on.scrollIntoView({ block: 'nearest' });
}
const ADJ_LIST = [['bc', 'Luminosità/Contrasto', '☀'], ['levels', 'Livelli', '▥'], ['curves', 'Curve', '∿'], ['exposure', 'Esposizione', '±'], ['vibrance', 'Vividezza', '◈'], ['hsl', 'Tonalità/Saturazione', '◐'], ['balance', 'Bilanciamento colore', '⚖'], ['bw', 'Bianco e nero', '◑'], ['photo', 'Filtro fotografico', '◎'], ['gradmap', 'Mappa sfumatura', '▤'], ['posterize', 'Posterizza', '▦'], ['threshold', 'Soglia', '◧']];
function renderAdjPanel() {
  const box = $('#ftab-adjust');
  box.innerHTML = `<div class="sec"><h3>Regolazioni</h3><div class="fadj">${ADJ_LIST.map(a => `<button class="fadjb" data-adj="${a[0]}"><span>${a[2]}</span>${a[1].replace('/', '/<wbr>')}</button>`).join('')}</div></div><div class="sec"><h3>Rapide</h3><div class="fadj">${[['autotone', 'Tono automatico'], ['autocontrast', 'Contrasto automatico'], ['autocolor', 'Colore automatico'], ['invert', 'Inverti'], ['desat', 'Bianco e nero rapido'], ['equalize', 'Equalizza']].map(a => `<button class="fadjb" data-q="${a[0]}">${a[1]}</button>`).join('')}</div></div><div class="sec"><h3>Ritocco</h3><div class="fadj"><button class="fadjb" data-run="removeBg">Rimuovi sfondo</button><button class="fadjb" data-run="selSubject">Seleziona soggetto</button><button class="fadjb" data-fil="usm">Maschera di contrasto</button><button class="fadjb" data-fil="gblur">Sfocatura gaussiana</button><button class="fadjb" data-fil="vignette">Vignettatura</button><button class="fadjb" data-fil="noise">Grana / disturbo</button></div><p class="note">Le regolazioni agiscono sul livello attivo, dentro la selezione se c’è.</p></div>`;
}
function bindSidePanels() {
  $('#ftab-history').addEventListener('click', e => { const b = e.target.closest('[data-h]'); if (b) goHist(+b.dataset.h); });
  $('#ftab-adjust').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !D) return; if (b.dataset.adj) adjustDialog(b.dataset.adj); else if (b.dataset.q) quickAdjust(b.dataset.q); else if (b.dataset.fil) adjustDialog(b.dataset.fil); else if (b.dataset.run) runF(b.dataset.run); });
  $$('.tab', el.panels).forEach(b => b.onclick = () => { $$('.tab', el.panels).forEach(x => x.classList.toggle('on', x === b)); $$('.pbody', el.panels).forEach(p => p.classList.toggle('on', p.id === 'ftab-' + b.dataset.ftab)); refreshPanels(true); });
}

// ---------- colore ----------
const SWATCHES_F = ['#000000', '#ffffff', '#808080', '#c0c0c0', '#ff3b30', '#ff9500', '#ffcc00', '#34c759', '#00c7be', '#007aff', '#5856d6', '#af52de', '#ff2d55', '#a2845e', '#7c5cff', '#ff4fd8', '#3de0ff', '#12062b'];
function colorPicker(root, hex, onChange) {
  let { h, s, v } = rgb2hsv(...Object.values(hex2rgb(hex)));
  root.innerHTML = `<div class="cpk"><canvas class="cpsv" width="480" height="300"></canvas><canvas class="cphue" width="480" height="28"></canvas><div class="row"><div class="cpnow"></div><div class="fld" style="flex:1"><span>#</span><input class="cphex" maxlength="7" spellcheck="false"></div>${window.EyeDropper ? `<button class="btn ic cpdrop" data-tip="Preleva un colore dallo schermo">${I('f_eyed')}</button>` : ''}</div><div class="g2 cprgb"><div class="fld"><span>R</span><input data-c="r" inputmode="numeric"></div><div class="fld"><span>G</span><input data-c="g" inputmode="numeric"></div></div><div class="g2 cprgb"><div class="fld"><span>B</span><input data-c="b" inputmode="numeric"></div><div class="fld"><span>H</span><input data-c="h" inputmode="numeric"></div></div><div class="swatches cpsw">${[...new Set([...FS.recent, ...SWATCHES_F])].slice(0, 24).map(c => `<button style="background:${c}" data-c="${c}" data-tip="${c}"></button>`).join('')}</div></div>`;
  const sv = root.querySelector('.cpsv'), hu = root.querySelector('.cphue'), hx = root.querySelector('.cphex'), now = root.querySelector('.cpnow');
  const draw = () => {
    let x = sv.getContext('2d'); const c = hsv2rgb(h, 1, 1); x.fillStyle = rgb2hex(c.r, c.g, c.b); x.fillRect(0, 0, 480, 300);
    let g = x.createLinearGradient(0, 0, 480, 0); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 480, 300);
    g = x.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 480, 300);
    x.lineWidth = 3; x.strokeStyle = v > 0.5 ? '#000' : '#fff'; x.beginPath(); x.arc(s * 480, (1 - v) * 300, 10, 0, Math.PI * 2); x.stroke();
    x = hu.getContext('2d'); g = x.createLinearGradient(0, 0, 480, 0); for (let k = 0; k <= 6; k++) { const q = hsv2rgb(k * 60 % 360, 1, 1); g.addColorStop(k / 6, rgb2hex(q.r, q.g, q.b)); } x.fillStyle = g; x.fillRect(0, 0, 480, 28); x.lineWidth = 4; x.strokeStyle = '#fff'; x.strokeRect(h / 360 * 480 - 4, 2, 8, 24);
    const q = hsv2rgb(h, s, v), hexv = rgb2hex(q.r, q.g, q.b); now.style.background = hexv; if (document.activeElement !== hx) hx.value = hexv.slice(1);
    root.querySelectorAll('.cprgb input').forEach(i => { if (document.activeElement !== i) i.value = i.dataset.c === 'h' ? Math.round(h) : Math.round(q[i.dataset.c]); });
    return hexv;
  };
  const emit = () => onChange(draw());
  const drag = (cv, fn) => cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); const mv = ev => { const r = cv.getBoundingClientRect(); fn(clamp((ev.clientX - r.left) / r.width, 0, 1), clamp((ev.clientY - r.top) / r.height, 0, 1)); emit(); }; mv(e); const up = () => { cv.removeEventListener('pointermove', mv); cv.removeEventListener('pointerup', up); }; cv.addEventListener('pointermove', mv); cv.addEventListener('pointerup', up); });
  drag(sv, (a, b) => { s = a; v = 1 - b; }); drag(hu, a => { h = a * 359.9; });
  hx.addEventListener('change', () => { const m = hx.value.trim().replace('#', ''); if (/^[0-9a-f]{3}([0-9a-f]{3})?$/i.test(m)) { ({ h, s, v } = rgb2hsv(...Object.values(hex2rgb(m)))); emit(); } else draw(); });
  root.querySelectorAll('.cprgb input').forEach(i => i.addEventListener('change', () => { const q = hsv2rgb(h, s, v); const c = { r: q.r, g: q.g, b: q.b }; const n = clamp(numIn(i.value) || 0, 0, i.dataset.c === 'h' ? 359 : 255); if (i.dataset.c === 'h') h = n; else { c[i.dataset.c] = n; ({ h, s, v } = rgb2hsv(c.r, c.g, c.b)); } emit(); }));
  root.querySelector('.cpsw').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; ({ h, s, v } = rgb2hsv(...Object.values(hex2rgb(b.dataset.c)))); emit(); });
  const dr = root.querySelector('.cpdrop'); if (dr) dr.onclick = async () => { try { const r = await new window.EyeDropper().open(); ({ h, s, v } = rgb2hsv(...Object.values(hex2rgb(r.sRGBHex)))); emit(); } catch (e) { } };
  draw();
}
let cpop = null;
function colorPopover(anchor, hex, onChange) {
  closeColorPop(); hideMenus(); const p = document.createElement('div'); p.className = 'dd on fcpop'; document.body.appendChild(p); cpop = p;
  colorPicker(p, hex, onChange);
  const r = anchor.getBoundingClientRect(), mob = matchMedia('(max-width: 760px)').matches; p.style.width = '262px';
  p.style.left = clamp(mob ? r.left : (r.right + 10 > innerWidth - 270 ? r.left - 272 : r.right + 10), 6, innerWidth - 268) + 'px'; p.style.top = clamp(mob ? r.top - p.offsetHeight - 8 : r.top - 40, 6, innerHeight - p.offsetHeight - 6) + 'px';
  setTimeout(() => document.addEventListener('pointerdown', outside, true), 0);
  function outside(e) { if (cpop && !cpop.contains(e.target) && e.target !== anchor) { closeColorPop(); document.removeEventListener('pointerdown', outside, true); } }
}
function closeColorPop() { if (cpop) { cpop.remove(); cpop = null; pushRecent(FS.fg); savePrefsF(); } }
function renderColorPanel() {
  const box = $('#ftab-color');
  box.innerHTML = `<div class="sec"><div class="row" style="margin:0 0 8px"><div class="fgbig"><button class="sw fsw" id="pcFg" data-tip="Primo piano" style="background:${FS.fg}"></button><button class="sw ssw" id="pcBg" data-tip="Sfondo" style="background:${FS.bg}"></button></div><span class="note" style="margin:0">Modifichi il colore di <b id="pcWhich">${box.dataset.which === 'bg' ? 'sfondo' : 'primo piano'}</b>. X scambia i colori.</span></div><div id="pcPick"></div></div>`;
  const which = box.dataset.which === 'bg' ? 'bg' : 'fg';
  colorPicker($('#pcPick', box), FS[which], c => { if (which === 'bg') { FS.bg = c; } else FS.fg = c; savePrefsF(); el.fg.style.background = FS.fg; el.bgc.style.background = FS.bg; $('#pcFg', box).style.background = FS.fg; $('#pcBg', box).style.background = FS.bg; });
  $('#pcFg', box).onclick = () => { box.dataset.which = 'fg'; renderColorPanel(); }; $('#pcBg', box).onclick = () => { box.dataset.which = 'bg'; renderColorPanel(); };
}

// ---------- stato e barra superiore ----------
function updateStatusF() {
  if (!el) return; const z = $('#fzoomIn'); if (z && document.activeElement !== z) z.value = D ? rnd(V.z * 100, V.z < 0.1 ? 1 : 0) + '%' : '—';
  $('#fstInfo').innerHTML = D ? `<b>${D.w} × ${D.h}</b> px` : ''; const L = AL(); $('#fstLayer').innerHTML = L ? `Livello: <b>${esc(L.name)}</b>${L.tgt === 'mask' && L.mask ? ' · maschera' : ''}` : '';
  { const e = $('#fstSave'), l = D ? saveLabel(D.dirty, D.saved) : null; e.textContent = l ? l.bar + autoNote() : ''; e.className = l ? l.cls + (autoNote() ? ' off' : '') : ''; }
}
onCursor = (e, extra) => { const p = $('#fstPos'); if (!p) return; p.textContent = e && D ? (extra || `${Math.floor(e.x)}, ${Math.floor(e.y)} px`) : ''; };
onView = () => updateStatusF();
function updateTopBar() {
  if (!live) return;
  const dn = $('#docname'); if (D) { const l = saveLabel(D.dirty, D.saved); dn.innerHTML = `<i class="${l.cls}"></i><b>${esc(D.name)}</b><small>${l.pill}</small>`; dn.title = l.bar + autoNote(); } else dn.innerHTML = `<i></i><b>fotoV</b><small>nessun documento</small>`;
  document.title = (D ? (D.dirty ? '• ' : '') + D.name + ' — ' : '') + 'fotoV';
  $('#bUndo').disabled = !(D && HIST.i > 0); $('#bRedo').disabled = !(D && HIST.i < HIST.list.length - 1);
}
function markDirty() { if (!D) return; D.dirty = true; scheduleSaveF(); }
let scheduleSaveF = () => { };
onHistory = () => { refreshPanels(); };
afterHistHook = () => { refreshPanels(); renderCtl(); };
onToolChange = soft => { if (!el) return; updateToolbarF(); if (!soft || !XF.on) renderCtl(); else { const w = $('#xfW'), h = $('#xfH'), r = $('#xfR'); if (w && document.activeElement !== w) w.value = rnd(XF.p.sx * 100, 1); if (h && document.activeElement !== h) h.value = rnd(XF.p.sy * 100, 1); if (r && document.activeElement !== r) r.value = rnd(XF.p.rot, 1); } setCursorF(); };
docResized = () => { comp = null; srcCache = null; releasePool(); fit(); refreshPanels(); };

// ---------- finestra non modale per regolazioni e filtri ----------
let fdlgState = null;
function fDialog({ title, body, wide, onOpen, onInput, onOK, onCancel, onPreview }) {
  closeFDialog(); hideMenus(); const shield = document.createElement('div'); shield.className = 'fshield';
  const d = document.createElement('div'); d.className = 'fdlg' + (wide ? ' wide' : '');
  d.innerHTML = `<div class="fdh"><h2>${esc(title)}</h2></div><div class="db">${body}</div><div class="df"><label class="chk" style="margin-right:auto"><input type="checkbox" id="fdPrev" checked> Anteprima</label><button class="btn" data-b="c">Annulla</button><button class="btn pri" data-b="ok">OK</button></div>`;
  document.body.append(shield, d);
  const a = workAreaF(), vr = el.vp.getBoundingClientRect(); d.style.left = clamp(vr.left + a.r - d.offsetWidth - 14, 8, innerWidth - d.offsetWidth - 8) + 'px'; d.style.top = clamp(vr.top + a.t + 8, 8, innerHeight - d.offsetHeight - 8) + 'px';
  const params = () => { const p = {}; d.querySelectorAll('[data-k]').forEach(i => { p[i.dataset.k] = i.type === 'checkbox' ? i.checked : i.tagName === 'SELECT' ? i.value : +i.value; }); return p; };
  let q = false, prevOn = true;
  const update = () => { if (q) return; q = true; raf(() => { q = false; if (!prevOn) return; try { onInput(params()); } catch (e) { console.error(e); } }); };
  const api = { set(k, v) { const i = d.querySelector(`[data-k="${k}"]`); if (!i) return; if (i.type === 'checkbox') i.checked = !!v; else i.value = v; const n = d.querySelector(`[data-v="${k}"]`); if (n) n.value = v; }, update };
  d.addEventListener('input', e => { const t = e.target; if (t.dataset.k) { const n = d.querySelector(`[data-v="${t.dataset.k}"]`); if (n) n.value = t.value; update(); } });
  d.addEventListener('change', e => { const t = e.target; if (t.dataset.v) { const i = d.querySelector(`[data-k="${t.dataset.v}"]`), v = clamp(numIn(t.value), +i.min, +i.max); if (!isNaN(v)) { i.value = v; t.value = v; update(); } } else if (t.dataset.k) update(); if (t.id === 'fdPrev') { prevOn = t.checked; if (onPreview) { onPreview(prevOn); if (prevOn) update(); } else if (prevOn) update(); else { const was = PV; PV = null; invalidate(null); requestDraw(); fdlgState.hidden = was; } } });
  const ok = () => { if (!prevOn && fdlgState.hidden) { PV = fdlgState.hidden; } try { onInput(params()); } catch (e) { } closeFDialog(); onOK(); };
  const cancel = () => { if (fdlgState && fdlgState.hidden) PV = fdlgState.hidden; closeFDialog(); onCancel(); };
  d.querySelector('[data-b="ok"]').onclick = ok; d.querySelector('[data-b="c"]').onclick = cancel;
  d.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') { e.preventDefault(); e.stopPropagation(); if (e.target.blur) e.target.blur(); setTimeout(ok, 0); } if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cancel(); } });
  // trascina dalla testata
  d.querySelector('.fdh').addEventListener('pointerdown', e => { const r = d.getBoundingClientRect(), ox = e.clientX - r.left, oy = e.clientY - r.top; const mv = ev => { d.style.left = clamp(ev.clientX - ox, 0, innerWidth - 60) + 'px'; d.style.top = clamp(ev.clientY - oy, 0, innerHeight - 40) + 'px'; }; const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); }; window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); });
  fdlgState = { d, shield, ok, cancel, hidden: null };
  if (onOpen) onOpen(d, api); update();
  const f = d.querySelector('input[data-v]'); if (f) setTimeout(() => f.focus(), 0);
}
function closeFDialog() { if (!fdlgState) return; fdlgState.d.remove(); fdlgState.shield.remove(); fdlgState = null; }

// ---------- lavoro in sottofondo ----------
const WORKER_SRC = /*WORKER_SRC*/;
const Work = (() => {
  let w = null, seq = 0, readyP = null; const jobs = new Map();
  const failAll = err => { for (const j of jobs.values()) j.rej(err); jobs.clear(); };
  function get() {
    if (w) return w;
    const code = 'const AGPSD_URL = ' + JSON.stringify(new URL(LIBS.agpsd.src, document.baseURI).href) + ';\n' + WORKER_SRC;
    w = new Worker(URL.createObjectURL(new Blob([code], { type: 'text/javascript' })));
    w.onmessage = e => { const m = e.data, j = jobs.get(m.id); if (!j) return; if ('progress' in m) { if (j.prog) j.prog(m.progress); return; } jobs.delete(m.id); if (m.ok) j.res(m); else j.rej(new Error(m.error || 'errore')); };
    w.onerror = e => { if (e && e.preventDefault) e.preventDefault(); const was = w; w = null; try { was.terminate(); } catch (x) { } failAll(new Error('il lavoro in sottofondo si è interrotto')); };
    return w;
  }
  function call(msg, transfer, prog) { let wk; try { wk = get(); } catch (e) { return Promise.reject(e); } const id = ++seq; return new Promise((res, rej) => { jobs.set(id, { res, rej, prog }); wk.postMessage(Object.assign({ id }, msg), transfer || []); }); }
  // la prima volta controlla che il lavoratore parta davvero (file presente, permessi del browser)
  function ready() { return readyP || (readyP = typeof Worker === 'undefined' ? Promise.resolve(false) : new Promise(res => { const t = setTimeout(() => res(false), 5000); call({ op: 'ping' }).then(() => { clearTimeout(t); res(true); }, () => { clearTimeout(t); res(false); }); })); }
  function cancel() { if (w) { try { w.terminate(); } catch (e) { } w = null; } failAll(new Error('annullato')); }
  return { call, ready, cancel };
})();
// barra di avanzamento: blocca le modifiche ma l'app resta viva; compare solo se il lavoro dura
function busyJob(label, indet, fn) {
  const sh = document.createElement('div'); sh.className = 'fbusy'; document.body.appendChild(sh);
  let shown = false;
  const t = setTimeout(() => { shown = true; sh.classList.add('on'); sh.innerHTML = `<div class="fbk"><b>${esc(label)}</b><div class="fbar${indet ? ' ind' : ''}"><i></i></div><div class="fbr"><span>${indet ? 'In corso…' : '0%'}</span><button class="btn">Annulla</button></div></div>`; sh.querySelector('button').onclick = () => Work.cancel(); }, 180);
  const prog = f => { if (!shown || indet) return; const i = sh.querySelector('.fbar i'), s = sh.querySelector('.fbr span'); if (i) i.style.width = Math.round(clamp(f, 0, 1) * 100) + '%'; if (s) s.textContent = Math.round(clamp(f, 0, 1) * 100) + '%'; };
  return fn(prog).finally(() => { clearTimeout(t); sh.remove(); });
}

// ---------- menu contestuale ----------
function openCtx(x, y, touch) {
  if (!D) return; const L = AL();
  const items = D.sel ? [M('Deseleziona', 'deselect', MODK + '+D'), M('Inverti selezione', 'invertSel', 'Maiusc+' + MODK + '+I'), M('Sfuma…', 'feather'), '-', M('Livello tramite copia', 'viaCopy', MODK + '+J'), M('Livello tramite taglio', 'viaCut'), '-', M('Riempi…', 'fillDlg'), M('Traccia…', 'strokeDlg'), M('Cancella', 'clear'), '-', M('Trasformazione libera', 'transform', MODK + '+T'), '-', M('Maschera dalla selezione', 'maskSel')]
    : [M('Annulla', 'undo', MODK + '+Z'), M('Ripeti', 'redo', 'Maiusc+' + MODK + '+Z'), '-', M('Incolla', 'paste', MODK + '+V'), M('Duplica livello', 'dupLayer', MODK + '+J'), M('Nuovo livello', 'newLayer'), '-', M('Trasformazione libera', 'transform', MODK + '+T'), M('Seleziona tutto', 'selectAll', MODK + '+A'), M('Seleziona soggetto', 'selSubject'), '-', ...(L && L.mask ? [M(L.mask.on ? 'Disattiva maschera' : 'Attiva maschera', 'toggleMask'), M('Applica maschera', 'applyMask')] : [M('Aggiungi maschera', 'maskReveal')]), ...(L && L.kind === 'text' ? [M('Rasterizza testo', 'rasterize')] : []), M('Unisci sotto', 'mergeDown', MODK + '+E')];
  showContext(x, y, touch, items);
}

// ---------- comandi e menu ----------
const has = () => !!D, hasSel = () => !!(D && D.sel), hasL = () => !!(D && AL()), hasMask = () => !!(D && AL() && AL().mask);
const FCMD = {
  newDoc: { run: () => newDocDialogF() }, palette: { run: () => Palette.open() }, open: { run: () => openDialogF() }, place: { run: () => placeDialogF(), en: has }, save: { run: () => savePSD(false), en: has }, saveAs: { run: () => savePSD(true), en: has }, export: { run: () => exportDialogF(), en: has }, toTratto: { run: () => sendToTratto(), en: has }, fromTratto: { run: () => fromTratto() }, install: { run: () => installApp() }, close: { run: () => closeDocF(), en: has },
  undo: { run: () => { if (TXT.L) { TXT.cancel(); return; } if (XF.on) { XF.cancel(); return; } undo(); }, en: () => has() && HIST.i > 0 }, redo: { run: () => redo(), en: () => has() && HIST.i < HIST.list.length - 1 },
  cut: { run: () => copySel(false, true), en: hasL }, copy: { run: () => copySel(false), en: hasL }, copyMerged: { run: () => copySel(true), en: has }, paste: { run: () => pasteF(), en: () => has() && !!clipF },
  fillDlg: { run: () => fillDialogF(), en: hasL }, strokeDlg: { run: () => strokeDialogF(), en: hasSel }, clear: { run: () => clearSel(), en: hasL },
  transform: { run: () => { if (TXT.L) TXT.commit(); XF.start(); }, en: hasL }, xfOk: { run: () => XF.commit() }, xfCancel: { run: () => XF.cancel() },
  lRotCw: { run: () => transformLayer('cw'), en: hasL }, lRotCcw: { run: () => transformLayer('ccw'), en: hasL }, lRot180: { run: () => transformLayer('180'), en: hasL }, lFlipH: { run: () => transformLayer('fh'), en: hasL }, lFlipV: { run: () => transformLayer('fv'), en: hasL },
  imgSize: { run: () => imageSizeDialogF(), en: has }, canvasSize: { run: () => canvasSizeDialogF(), en: has }, cRotCw: { run: () => rotateCanvas('cw'), en: has }, cRotCcw: { run: () => rotateCanvas('ccw'), en: has }, cRot180: { run: () => rotateCanvas('180'), en: has }, cFlipH: { run: () => rotateCanvas('fh'), en: has }, cFlipV: { run: () => rotateCanvas('fv'), en: has },
  cropSel: { run: () => { cropTo(rRound(D.sel.b), true, 'Ritaglia'); fit(); }, en: hasSel }, trim: { run: () => trimImage(), en: has }, cropOk: { run: () => TOOLS.crop.apply() }, cropReset: { run: () => { TOOLS.crop.r = docRect(); requestOverlay(); } },
  newLayer: { run: () => stateOp('Nuovo livello', () => { addLayer(); }), en: has }, dupLayer: { run: () => layerViaCopy(false), en: hasL }, viaCopy: { run: () => layerViaCopy(false), en: hasL }, viaCut: { run: () => layerViaCopy(true), en: hasSel }, delLayer: { run: () => stateOp('Elimina livello', () => delLayer(AL())), en: hasL }, renameLayer: { run: () => renameLayerDlg(AL()), en: hasL },
  maskReveal: { run: () => addMask('reveal'), en: hasL }, maskHide: { run: () => addMask('hide'), en: hasL }, maskSel: { run: () => addMask('sel'), en: hasSel }, maskSelInv: { run: () => addMask('selinv'), en: hasSel }, maskAuto: { run: () => addMask(D.sel ? 'sel' : 'reveal'), en: hasL },
  applyMask: { run: () => applyMask(), en: hasMask }, deleteMask: { run: () => deleteMask(), en: hasMask }, toggleMask: { run: () => toggleMask(), en: hasMask },
  clipMask: { run: () => { const L = AL(); if (layerIndex(L) === 0) { toast('Serve un livello sotto'); return; } layerProp(L, 'clip', !L.clip, L.clip ? 'Rilascia maschera di ritaglio' : 'Crea maschera di ritaglio'); }, en: hasL, ck: () => !!(AL() && AL().clip) },
  front: { run: () => arrange('front'), en: hasL }, forward: { run: () => arrange('forward'), en: hasL }, backward: { run: () => arrange('backward'), en: hasL }, back: { run: () => arrange('back'), en: hasL },
  mergeDown: { run: () => mergeDown(), en: hasL }, mergeVisible: { run: () => mergeVisible(), en: has }, flatten: { run: () => flattenImage(), en: has }, rasterize: { run: () => rasterizeText(AL()), en: () => hasL() && AL().kind === 'text' }, removeBg: { run: () => removeBackground(), en: hasL }, layerPixels: { run: () => selFromLayer(AL()), en: hasL },
  selectAll: { run: () => setSelection(mkSel(rectMask(docRect()).m), 'Seleziona tutto'), en: has }, deselect: { run: () => setSelection(null, 'Deseleziona'), en: hasSel }, reselect: { run: () => { if (D.lastSel && D.lastSel.w === D.w && D.lastSel.h === D.h) setSelection(D.lastSel, 'Riseleziona'); }, en: () => has() && !!D.lastSel }, invertSel: { run: () => setSelection(D.sel ? mkSel(invertMask(D.sel.m)) : null, 'Inverti selezione'), en: hasSel },
  selSubject: { run: () => selectSubject(), en: has }, colorRange: { run: () => colorRangeDialog(), en: has },
  feather: { run: () => selNumDialog('feather', 'Sfuma selezione', 'Raggio di sfumatura', 5), en: hasSel }, expand: { run: () => selNumDialog('expand', 'Espandi selezione', 'Espandi di', 5), en: hasSel }, contract: { run: () => selNumDialog('contract', 'Contrai selezione', 'Contrai di', 5), en: hasSel }, smooth: { run: () => selNumDialog('smooth', 'Arrotonda selezione', 'Raggio', 4), en: hasSel }, border: { run: () => selNumDialog('border', 'Bordo della selezione', 'Larghezza', 10), en: hasSel },
  zoomIn: { run: () => zoomStepF(1), en: has }, zoomOut: { run: () => zoomStepF(-1), en: has }, fit: { run: () => fit(), en: has }, actual: { run: () => actualPixels(), en: has },
  txtOk: { run: () => TXT.commit() }, txtCancel: { run: () => TXT.cancel() },
  shortcuts: { run: () => shortcutsF() }, about: { run: () => aboutF() },
};
Object.keys(ADJ).forEach(k => FCMD['adj_' + k] = { run: () => adjustDialog(k), en: hasL });
Object.keys(FIL).forEach(k => FCMD['fil_' + k] = { run: () => adjustDialog(k), en: hasL });
Object.keys(QUICK).forEach(k => FCMD['q_' + k] = { run: () => quickAdjust(k), en: hasL });
function runF(id) { const c = FCMD[id]; if (!c) return; if (c.en && !c.en()) return; hideMenus(); try { c.run(); } catch (e) { console.error(e); toast('Operazione non riuscita: ' + (e && e.message || e)); } }
const SH = 'Maiusc+', AL_ = 'Alt+';
const FMENUS = [
  ['File', [M('Nuovo…', 'newDoc', MODK + '+N'), M('Apri…', 'open', MODK + '+O'), M('Inserisci immagine come livello…', 'place', SH + MODK + '+P'), '-', M('Salva (.psd)', 'save', MODK + '+S'), M('Salva con nome…', 'saveAs', SH + MODK + '+S'), M('Esporta…', 'export', AL_ + SH + MODK + '+W'), '-', M('Porta la tavola di trattoV', 'fromTratto'), M('Invia l’immagine a trattoV', 'toTratto'), '-', M('Chiudi documento', 'close'), M('Installa trattoV sul computer…', 'install')]],
  ['Modifica', [M('Annulla', 'undo', MODK + '+Z'), M('Ripeti', 'redo', SH + MODK + '+Z'), '-', M('Taglia', 'cut', MODK + '+X'), M('Copia', 'copy', MODK + '+C'), M('Copia unito', 'copyMerged', SH + MODK + '+C'), M('Incolla', 'paste', MODK + '+V'), '-', M('Riempi…', 'fillDlg', SH + 'F5'), M('Traccia…', 'strokeDlg'), M('Cancella', 'clear', 'Canc'), '-', M('Trasformazione libera', 'transform', MODK + '+T'), ['Trasforma livello', [M('Ruota di 180°', 'lRot180'), M('Ruota di 90° in senso orario', 'lRotCw'), M('Ruota di 90° in senso antiorario', 'lRotCcw'), '-', M('Rifletti orizzontalmente', 'lFlipH'), M('Rifletti verticalmente', 'lFlipV')]]]],
  ['Immagine', [['Regolazioni', [M('Luminosità/Contrasto…', 'adj_bc'), M('Livelli…', 'adj_levels', MODK + '+L'), M('Curve…', 'adj_curves', MODK + '+M'), M('Esposizione…', 'adj_exposure'), '-', M('Vividezza…', 'adj_vibrance'), M('Tonalità/Saturazione…', 'adj_hsl', MODK + '+U'), M('Bilanciamento colore…', 'adj_balance', MODK + '+B'), M('Bianco e nero…', 'adj_bw', AL_ + SH + MODK + '+B'), M('Filtro fotografico…', 'adj_photo'), '-', M('Inverti', 'q_invert', MODK + '+I'), M('Posterizza…', 'adj_posterize'), M('Soglia…', 'adj_threshold'), M('Mappa sfumatura…', 'adj_gradmap'), '-', M('Togli saturazione', 'q_desat', SH + MODK + '+U'), M('Equalizza', 'q_equalize')]], M('Tono automatico', 'q_autotone', SH + MODK + '+L'), M('Contrasto automatico', 'q_autocontrast', AL_ + SH + MODK + '+L'), M('Colore automatico', 'q_autocolor', SH + MODK + '+B'), '-', M('Dimensione immagine…', 'imgSize', AL_ + MODK + '+I'), M('Dimensione quadro…', 'canvasSize', AL_ + MODK + '+C'), ['Rotazione immagine', [M('180°', 'cRot180'), M('90° in senso orario', 'cRotCw'), M('90° in senso antiorario', 'cRotCcw'), '-', M('Rifletti quadro orizzontalmente', 'cFlipH'), M('Rifletti quadro verticalmente', 'cFlipV')]], M('Ritaglia alla selezione', 'cropSel'), M('Rifila i bordi trasparenti', 'trim')]],
  ['Livello', [M('Nuovo livello', 'newLayer', SH + MODK + '+N'), M('Duplica livello', 'dupLayer', MODK + '+J'), M('Livello tramite taglio', 'viaCut', SH + MODK + '+J'), M('Elimina livello', 'delLayer'), M('Rinomina livello…', 'renameLayer'), '-', ['Maschera di livello', [M('Mostra tutto', 'maskReveal'), M('Nascondi tutto', 'maskHide'), M('Mostra selezione', 'maskSel'), M('Nascondi selezione', 'maskSelInv'), '-', M('Attiva/disattiva', 'toggleMask'), M('Applica', 'applyMask'), M('Elimina', 'deleteMask')]], M('Crea/rilascia maschera di ritaglio', 'clipMask', AL_ + MODK + '+G'), M('Rimuovi sfondo', 'removeBg'), '-', ['Disponi', [M('Porta in primo piano', 'front', SH + MODK + '+]'), M('Porta avanti', 'forward', MODK + '+]'), M('Porta indietro', 'backward', MODK + '+['), M('Porta in fondo', 'back', SH + MODK + '+[')]], M('Rasterizza testo', 'rasterize'), M('Seleziona i pixel del livello', 'layerPixels'), '-', M('Unisci sotto', 'mergeDown', MODK + '+E'), M('Unisci visibili', 'mergeVisible', SH + MODK + '+E'), M('Unico livello', 'flatten')]],
  ['Selezione', [M('Tutto', 'selectAll', MODK + '+A'), M('Deseleziona', 'deselect', MODK + '+D'), M('Riseleziona', 'reselect', SH + MODK + '+D'), M('Inversa', 'invertSel', SH + MODK + '+I'), '-', M('Soggetto', 'selSubject'), M('Intervallo colori…', 'colorRange'), '-', ['Modifica', [M('Sfuma…', 'feather', SH + 'F6'), M('Espandi…', 'expand'), M('Contrai…', 'contract'), M('Arrotonda…', 'smooth'), M('Bordo…', 'border')]]]],
  ['Filtro', [['Sfocatura', [M('Sfocatura gaussiana…', 'fil_gblur'), M('Sfocatura movimento…', 'fil_mblur')]], ['Nitidezza', [M('Maschera di contrasto…', 'fil_usm'), M('Accentua passaggio…', 'fil_highpass')]], ['Disturbo', [M('Aggiungi disturbo…', 'fil_noise')]], ['Effetti', [M('Mosaico…', 'fil_mosaic'), M('Rilievo…', 'fil_emboss'), M('Vignettatura…', 'fil_vignette')]]]],
  ['Visualizza', [M('Ingrandisci', 'zoomIn', MODK + '++'), M('Riduci', 'zoomOut', MODK + '+-'), M('Adatta allo schermo', 'fit', MODK + '+0'), M('100%', 'actual', MODK + '+1')]],
  ['Aiuto', [M('Cerca comando…', 'palette', MODK + '+K'), M('Scorciatoie da tastiera', 'shortcuts'), M('Informazioni e limiti', 'about')]],
];
const FKEYS = {
  'mod+z': 'undo', 'mod+shift+z': 'redo', 'mod+y': 'redo', 'mod+x': 'cut', 'mod+c': 'copy', 'mod+shift+c': 'copyMerged',
  'mod+n': 'newDoc', 'mod+o': 'open', 'mod+shift+p': 'place', 'mod+s': 'save', 'mod+shift+s': 'saveAs', 'mod+t': 'transform', 'mod+j': 'dupLayer', 'mod+shift+j': 'viaCut', 'mod+shift+n': 'newLayer',
  'mod+e': 'mergeDown', 'mod+shift+e': 'mergeVisible', 'mod+a': 'selectAll', 'mod+d': 'deselect', 'mod+shift+d': 'reselect', 'mod+shift+i': 'invertSel', 'mod+i': 'q_invert',
  'mod+l': 'adj_levels', 'mod+m': 'adj_curves', 'mod+u': 'adj_hsl', 'mod+b': 'adj_balance', 'mod+alt+shift+b': 'adj_bw', 'mod+shift+u': 'q_desat', 'mod+shift+l': 'q_autotone', 'mod+alt+shift+l': 'q_autocontrast', 'mod+shift+b': 'q_autocolor',
  'mod+alt+i': 'imgSize', 'mod+alt+c': 'canvasSize', 'mod+alt+g': 'clipMask', 'mod+]': 'forward', 'mod+shift+]': 'front', 'mod+[': 'backward', 'mod+shift+[': 'back',
  'mod++': 'zoomIn', 'mod+-': 'zoomOut', 'mod+0': 'fit', 'mod+1': 'actual', 'shift+F5': 'fillDlg', 'shift+F6': 'feather', 'mod+alt+shift+w': 'export',
};
function keydown(e) {
  if (fdlgState) { if (e.key === 'Escape') { fdlgState.cancel(); return true; } if (e.key === 'Enter') { fdlgState.ok(); return true; } return false; }
  if (e.code === 'Space') { if (!spaceF) { spaceF = true; setCursorF(); } return true; }
  const mod = e.ctrlKey || e.metaKey, k = keyName(e);
  if (XF.on) { if (e.key === 'Enter') { XF.commit(); return true; } if (e.key === 'Escape') { XF.cancel(); return true; } }
  const t = tool(); if (t && t.key && t.key(e)) return true;
  const noShift = [';', '/', '+'].includes(k);
  const combo = (mod ? 'mod+' : '') + (e.altKey ? 'alt+' : '') + (e.shiftKey && !noShift ? 'shift+' : '') + k;
  if (FKEYS[combo]) { runF(FKEYS[combo]); return true; }
  if (mod) return false;
  if (!D && !['n', 'o'].includes(k)) return false;
  if (!e.altKey) {
    const tk = KEYTOOL[k]; if (tk) { if (e.shiftKey) { const g = groupOf(groupCur[groupOf(tk)[0]]) || groupOf(tk), cur = g.includes(FS.tool) ? FS.tool : groupCur[g[0]], i = g.indexOf(cur); setToolF(g[(i + 1) % g.length]); } else setToolF(groupCur[groupOf(tk)[0]]); return true; }
  }
  switch (k) {
    case 'x': { const a = FS.fg; FS.fg = FS.bg; FS.bg = a; savePrefsF(); onColors(); return true; }
    case 'd': FS.fg = '#000000'; FS.bg = '#ffffff'; savePrefsF(); onColors(); return true;
    case '[': case ']': { const o = FS[FS.tool]; if (o && o.size != null) { if (e.shiftKey && o.hard != null) o.hard = clamp(o.hard + (k === ']' ? 0.25 : -0.25), 0, 1); else o.size = clamp(Math.round(o.size * (k === ']' ? 1.15 : 1 / 1.15) + (k === ']' ? 1 : -1)), 1, 1000); savePrefsF(); dabCache.clear(); renderCtl(); requestOverlay(); } return true; }
    case 'Delete': case 'Backspace': if (e.altKey) { fillSel(FS.fg, 1); return true; } if (e.shiftKey) { fillDialogF(); return true; } runF('clear'); return true;
    case 'Escape': if (ptr) { cancelOpF(); return true; } if (TXT.L) { TXT.commit(); return true; } return false;
    case 'Enter': if (FS.tool === 'crop') { TOOLS.crop.apply(); return true; } return false;
  }
  if (/^[0-9]$/.test(k) && !e.altKey) { const o = FS[FS.tool]; const key = o && o.opacity != null ? 'opacity' : o && o.strength != null ? 'strength' : o && o.exposure != null ? 'exposure' : null; if (key) { o[key] = k === '0' ? 1 : +k / 10; savePrefsF(); renderCtl(); toast(`${({ opacity: 'Opacità', strength: 'Intensità', exposure: 'Esposizione' })[key]}: ${Math.round(o[key] * 100)}%`, 900); } else { const L = AL(); if (L && FS.tool === 'move') layerProp(L, 'opacity', k === '0' ? 1 : +k / 10, 'Opacità'); } return true; }
  const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (arrows && D) { const s = e.shiftKey ? 10 : 1, L = AL(); if (FS.tool === 'move' && L && !L.lock) moveLayerBy(L, arrows[0] * s, arrows[1] * s, true); else if (D.sel && TOOLS[FS.tool].selTool) setSelection(moveSelMask(D.sel, arrows[0] * s, arrows[1] * s), 'Sposta selezione'); return true; }
  return false;
}
function keyup(e) { if (e.code === 'Space') { spaceF = false; setCursorF(); } }

// ---------- finestre ----------
const PRESETS_F = [['Personalizzato', 0, 0], ['Full HD 1920 × 1080', 1920, 1080], ['4K 3840 × 2160', 3840, 2160], ['Instagram quadrato 1080 × 1080', 1080, 1080], ['Instagram verticale 1080 × 1350', 1080, 1350], ['Storia 1080 × 1920', 1080, 1920], ['A4 300 ppi 2480 × 3508', 2480, 3508], ['A3 300 ppi 3508 × 4961', 3508, 4961], ['Foto 10 × 15 cm 300 ppi', 1772, 1181], ['Web 1280 × 720', 1280, 720]];
function newDocDialogF() {
  openDialog({
    title: 'Nuovo documento', body: `<div class="row"><span class="lb">Formato</span><div class="fld"><select id="ndP">${PRESETS_F.map((p, i) => `<option value="${i}" ${i === 1 ? 'selected' : ''}>${p[0]}</option>`).join('')}</select></div></div><div class="g2"><div class="fld"><span>L</span><input id="ndW" value="1920" inputmode="numeric"><span>px</span></div><div class="fld"><span>A</span><input id="ndH" value="1080" inputmode="numeric"><span>px</span></div></div><div class="row"><span class="lb">Sfondo</span><div class="fld"><select id="ndB"><option value="#ffffff">Bianco</option><option value="#000000">Nero</option><option value="fg">Colore di primo piano</option><option value="transparent">Trasparente</option></select></div></div><div class="row"><span class="lb">Nome</span><div class="fld"><input id="ndN" value="Senza titolo"></div></div>`,
    onOpen: d => { d.querySelector('#ndP').onchange = e => { const p = PRESETS_F[+e.target.value]; if (p[1]) { d.querySelector('#ndW').value = p[1]; d.querySelector('#ndH').value = p[2]; } }; },
    buttons: [{ label: 'Annulla' }, { label: 'Crea', pri: true, run: d => { const w = clamp(Math.round(numIn(d.querySelector('#ndW').value)), 1, 20000), h = clamp(Math.round(numIn(d.querySelector('#ndH').value)), 1, 20000); if (!w || !h) return false; if (w * h > 120e6) { toast('Documento troppo grande per il browser'); return false; } const b = d.querySelector('#ndB').value; startDoc(newDoc({ w, h, name: d.querySelector('#ndN').value.trim() || 'Senza titolo', bg: b === 'fg' ? FS.fg : b }), 'Nuovo documento'); } }],
  });
}
function imageSizeDialogF() {
  const w0 = D.w, h0 = D.h;
  openDialog({
    title: 'Dimensione immagine', body: `<div class="g2"><div class="fld"><span>L</span><input id="isW" value="${w0}" inputmode="decimal"><span>px</span></div><div class="fld"><span>A</span><input id="isH" value="${h0}" inputmode="decimal"><span>px</span></div></div><div class="row"><label class="chk"><input type="checkbox" id="isK" checked> Mantieni proporzioni</label></div><div class="row"><span class="lb">Ricampiona</span><div class="fld"><select id="isR"><option value="1">Bicubica (più morbida)</option><option value="0">Pixel più vicino (bordi netti)</option></select></div></div><p class="note">Puoi scrivere anche percentuali, per esempio 50%.</p>`,
    onOpen: d => { const W = d.querySelector('#isW'), H = d.querySelector('#isH'), K = d.querySelector('#isK'), val = (i, ref) => { const s = i.value.trim(); return /%$/.test(s) ? ref * numIn(s.replace('%', '')) / 100 : numIn(s); }; W.oninput = () => { if (K.checked) { const v = val(W, w0); if (v > 0) H.value = Math.round(v * h0 / w0); } }; H.oninput = () => { if (K.checked) { const v = val(H, h0); if (v > 0) W.value = Math.round(v * w0 / h0); } }; d._val = val; },
    buttons: [{ label: 'Annulla' }, { label: 'OK', pri: true, run: d => { const w = Math.round(d._val(d.querySelector('#isW'), w0)), h = Math.round(d._val(d.querySelector('#isH'), h0)); if (!(w > 0 && h > 0) || w > 20000 || h > 20000) { toast('Dimensioni non valide'); return false; } if (w === w0 && h === h0) return; resizeImage(w, h, d.querySelector('#isR').value === '1'); } }],
  });
}
function canvasSizeDialogF() {
  openDialog({
    title: 'Dimensione quadro', body: `<div class="g2"><div class="fld"><span>L</span><input id="csW" value="${D.w}" inputmode="numeric"><span>px</span></div><div class="fld"><span>A</span><input id="csH" value="${D.h}" inputmode="numeric"><span>px</span></div></div><div class="row"><span class="lb">Ancoraggio</span><div class="ref fanchor" id="csA">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<button data-i="${i}" class="${i === 4 ? 'on' : ''}"></button>`).join('')}</div></div><div class="row"><span class="lb">Estensione</span><div class="fld"><select id="csF"><option value="#ffffff">Bianco</option><option value="#000000">Nero</option><option value="bg">Colore di sfondo</option><option value="transparent">Trasparente</option></select></div></div>`,
    onOpen: d => { d.querySelector('#csA').onclick = e => { const b = e.target.closest('button'); if (!b) return; d.querySelectorAll('#csA button').forEach(x => x.classList.toggle('on', x === b)); }; },
    buttons: [{ label: 'Annulla' }, { label: 'OK', pri: true, run: d => { const w = Math.round(numIn(d.querySelector('#csW').value)), h = Math.round(numIn(d.querySelector('#csH').value)); if (!(w > 0 && h > 0) || w > 20000 || h > 20000) return false; const i = +d.querySelector('#csA .on').dataset.i, f = d.querySelector('#csF').value; canvasSize(w, h, (i % 3) / 2, Math.floor(i / 3) / 2, f === 'bg' ? FS.bg : f); } }],
  });
}
function fillDialogF() {
  openDialog({ title: 'Riempi', body: `<div class="row"><span class="lb">Contenuto</span><div class="fld"><select id="flC"><option value="fg">Colore di primo piano</option><option value="bg">Colore di sfondo</option><option value="#000000">Nero</option><option value="#808080">Grigio 50%</option><option value="#ffffff">Bianco</option></select></div></div><div class="row"><span class="lb">Metodo</span><div class="fld"><select id="flM">${blendOptions('normal')}</select></div></div><div class="row"><span class="lb">Opacità</span><div class="fld"><input id="flO" value="100" inputmode="decimal"><span>%</span></div></div>`, buttons: [{ label: 'Annulla' }, { label: 'OK', pri: true, run: d => { const c = d.querySelector('#flC').value; fillSel(c === 'fg' ? FS.fg : c === 'bg' ? FS.bg : c, clamp(numIn(d.querySelector('#flO').value) || 100, 0, 100) / 100, d.querySelector('#flM').value); } }] });
}
function strokeDialogF() {
  openDialog({ title: 'Traccia', body: `<div class="row"><span class="lb">Larghezza</span><div class="fld"><input id="stW" value="4" inputmode="decimal"><span>px</span></div></div><div class="row"><span class="lb">Posizione</span><div class="fld"><select id="stP"><option value="inside">Interna</option><option value="center" selected>Centro</option><option value="outside">Esterna</option></select></div></div><div class="row"><span class="lb">Opacità</span><div class="fld"><input id="stO" value="100" inputmode="decimal"><span>%</span></div></div><p class="note">Usa il colore di primo piano.</p>`, buttons: [{ label: 'Annulla' }, { label: 'OK', pri: true, run: d => { const w = clamp(numIn(d.querySelector('#stW').value) || 1, 1, 250); strokeSel(w, FS.fg, d.querySelector('#stP').value, clamp(numIn(d.querySelector('#stO').value) || 100, 0, 100) / 100); } }] });
}
function selNumDialog(kind, title, label, def) { openDialog({ title, body: `<div class="row"><span class="lb" style="width:140px">${label}</span><div class="fld"><input id="snV" value="${def}" inputmode="decimal"><span>px</span></div></div>`, buttons: [{ label: 'Annulla' }, { label: 'OK', pri: true, run: d => { const v = clamp(numIn(d.querySelector('#snV').value), 0.1, 500); if (isNaN(v)) return false; modifySel(kind, v); } }] }); }
function colorRangeDialog() {
  const sel0 = D.sel; let hex = FS.fg;
  fDialog({
    title: 'Intervallo colori', body: `<div class="row"><span class="lb">Colore</span><button class="csw" id="crC" style="background:${hex}"></button>${window.EyeDropper ? `<button class="btn" id="crD">${I('f_eyed')} Preleva dall’immagine</button>` : ''}</div>` + sl('f', 'Tolleranza', 1, 200, 40),
    onOpen(d, api) { d.querySelector('#crC').onclick = e => colorPopover(e.target, hex, c => { hex = c; d.querySelector('#crC').style.background = c; api.update(); }); const dr = d.querySelector('#crD'); if (dr) dr.onclick = async () => { try { const r = await new window.EyeDropper().open(); hex = r.sRGBHex; d.querySelector('#crC').style.background = hex; api.update(); } catch (e) { } }; },
    onInput(p) { D.sel = mkSel(colorRangeMask(hex, p.f)); startAnts(); requestOverlay(); },
    onOK() { const S = D.sel; D.sel = sel0; setSelection(S, 'Intervallo colori'); }, onCancel() { D.sel = sel0; requestOverlay(); },
  });
}
function shortcutsF() {
  const rows = [['Strumenti', [['V', 'Sposta'], ['M', 'Selezione rettangolare / ellittica (Maiusc+M)'], ['L', 'Lazo / poligonale'], ['W', 'Bacchetta magica / selezione rapida'], ['C', 'Taglierina'], ['I', 'Contagocce'], ['J', 'Pennelli correttivi'], ['S', 'Timbro clone'], ['B', 'Pennello / matita'], ['E', 'Gomma'], ['G', 'Sfumatura / secchiello'], ['O', 'Scherma / brucia / spugna'], ['T', 'Testo'], ['U', 'Forme'], ['H / Spazio', 'Mano'], ['Z', 'Zoom']]], ['Pennelli e colori', [['[ ]', 'Dimensione pennello'], ['Maiusc+[ ]', 'Durezza'], ['1…0', 'Opacità 10…100%'], ['X', 'Scambia colori'], ['D', 'Colori predefiniti'], ['Alt+clic', 'Preleva colore / origine clone']]], ['Documento', [[MODK + '+Z', 'Annulla (più volte)'], [MODK + '+T', 'Trasformazione libera'], [MODK + '+J', 'Duplica livello'], [MODK + '+E', 'Unisci sotto'], [MODK + '+D', 'Deseleziona'], [MODK + '+L / M / U', 'Livelli / Curve / Tonalità'], [MODK + '+0 / 1', 'Adatta / 100%'], ['Canc', 'Cancella selezione'], ['Alt+Canc', 'Riempi con primo piano']]]];
  openDialog({ title: 'Scorciatoie di fotoV', wide: true, body: `<div class="kcols">${rows.map(([t, r]) => `<div><h4>${t}</h4><table class="kbtable">${r.map(x => `<tr><td>${esc(x[1])}</td><td>${esc(x[0])}</td></tr>`).join('')}</table></div>`).join('')}</div>`, buttons: [{ label: 'Chiudi', pri: true }] });
}
function aboutF() {
  openDialog({ title: 'fotoV', wide: true, body: `<p>Il tuo editor di immagini: livelli con maschere e metodi di fusione, selezioni (bacchetta, lazo, selezione rapida, soggetto), pennelli, timbro clone e pennelli correttivi, regolazioni (livelli, curve, tonalità…), filtri, testo, ritaglio e trasformazioni. Apre e salva i file .psd di Photoshop.</p><ul class="note"><li>Il lavoro si salva da solo in questo browser; per conservarlo usa <b>File › Salva</b> (.psd) o <b>Esporta</b>.</li><li>Dai .psd vengono letti livelli, maschere, opacità, metodi di fusione e testi; livelli di regolazione, stili di livello (ombre, tracce…) e oggetti avanzati vengono importati come pixel o ignorati, con un avviso.</li><li>La selezione del soggetto e la rimozione dello sfondo funzionano bene con sfondi uniformi; non usano intelligenza artificiale.</li><li>Lavora in RGB a 8 bit: niente CMYK per la stampa professionale.</li><li>Le anteprime di regolazioni e filtri si calcolano su una copia ridotta; il risultato pieno si calcola in sottofondo, con la barra di avanzamento e il pulsante Annulla.</li><li>I file .psd più grandi di 120 megapixel, o troppo pesanti per il browser, non si aprono: compare un messaggio che spiega perché.</li></ul>`, buttons: [{ label: 'Chiudi', pri: true }] });
}

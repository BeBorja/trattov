// ---------- aiuti: Cerca comando (Cmd+K), suggerimenti sulla tavola vuota, Storia di trattoV, pulsante Home ----------

// --- Cerca comando: scrivi cosa vuoi fare e lo lanci, con la scorciatoia accanto per impararla ---
const Palette = (() => {
  let el = null, items = [], list = [], idx = 0;
  const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const EXTRA = {
    export: 'png jpg jpeg svg pdf webp immagine scarica', place: 'importa aggiungi immagine ai illustrator pdf svg foto', open: 'carica file progetto apri',
    save: 'salvataggio disco', saveAs: 'copia nome cartella', newDoc: 'crea documento nuovo foglio', group: 'gruppo unisci oggetti', ungroup: 'separa gruppo sciogli',
    roundCorners: 'raggio angoli smussa arrotondati smusso', smooth: 'morbide curve ammorbidisci', clip: 'maschera ritaglio', compound: 'tracciato composto buco',
    unite: 'pathfinder unisci forme somma', minus: 'pathfinder sottrai', intersect: 'pathfinder interseca', exclude: 'pathfinder escludi', divide: 'pathfinder dividi',
    toFoto: 'fotov foto pixel', toTratto: 'trattov vettoriale', install: 'app computer installa', selectAll: 'tutto seleziona', rasterize: 'immagine pixel',
    fontPick: 'carattere font testo', fontUpload: 'carattere font file ttf otf', exportSel: 'png svg selezione oggetti', removeBg: 'scontorna sfondo soggetto',
    shortcuts: 'tasti scorciatoie aiuto', about: 'informazioni versione novita', home: 'home schermata iniziale inizio'
  };
  function collect() {
    const out = [], walk = (arr, path) => {
      for (const it of arr) {
        if (!Array.isArray(it)) continue;
        const [label, a, key] = it;
        if (Array.isArray(a)) { walk(a, path.concat(label)); continue; }
        const c = cmdOf(a); if (!c) continue;
        if (a === 'install' && !installMenuShown()) continue;
        out.push({ kind: 'cmd', id: a, label, path: path.join(' › '), key: key || '', en: () => !c.en || !!c.en() });
      }
    };
    for (const m of curMenus()) walk(m[1], [m[0]]);
    const tools = MODE === 'foto' ? Foto.tools() : TOOL_ORDER.filter(n => n !== '|' && Tools[n]).map(n => ({ id: n, label: Tools[n].label, sc: Tools[n].sc }));
    for (const t of tools) out.push({ kind: 'tool', id: t.id, label: t.label, path: 'Strumento', key: t.sc || '', en: () => true });
    // i comandi dei livelli stanno nel pannello: in trattoV si trovano anche da qui
    if (MODE !== 'foto') [
      ['layerAdd', 'Nuovo livello', () => addLayer(), () => true],
      ['layerDup', 'Duplica il livello attivo', () => duplicateLayer(activeLayer()), () => !!activeLayer()],
      ['layerDel', 'Elimina il livello attivo', () => deleteLayer(activeLayer()), () => P.project.layers.length > 1],
      ['layerToSel', 'Sposta la selezione nel livello attivo', () => moveSelToLayer(activeLayer()), () => tops().length > 0],
      ['layerPanel', 'Mostra il pannello Livelli', () => { const t = document.querySelector('#panels .tab[data-tab="layers"]'); if (t) t.click(); }, () => true],
    ].forEach(([id, label, fn, en]) => out.push({ kind: 'fn', id, label, path: 'Livelli', key: '', en, fn }));
    out.push({ kind: 'home', id: 'home', label: 'Schermata iniziale', path: 'Vai', key: '', en: () => true });
    const seen = new Set();
    return out.filter(o => { const k = o.kind + ':' + o.id; if (seen.has(k)) return false; seen.add(k); o.hay = norm(o.label + ' ' + o.path + ' ' + (EXTRA[o.id] || '') + (o.kind === 'tool' ? ' strumento' : '')); o.nl = norm(o.label); return true; });
  }
  const recent = () => { try { return JSON.parse(localStorage.getItem('trattov.cmdk.' + MODE) || '[]'); } catch (e) { return []; } };
  const remember = k => { try { const r = [k, ...recent().filter(x => x !== k)].slice(0, 6); localStorage.setItem('trattov.cmdk.' + MODE, JSON.stringify(r)); } catch (e) { } };
  function filter(q) {
    const nq = norm(q.trim()), words = nq.split(/\s+/).filter(Boolean);
    if (!words.length) {
      const r = recent().map(k => items.find(o => o.kind + ':' + o.id === k)).filter(Boolean);
      return r.concat(items.filter(o => o.kind === 'cmd' && !r.includes(o)));
    }
    const sc = o => {
      let s = 0;
      for (const w of words) { if (!o.hay.includes(w)) return -1; s += o.nl.includes(w) ? 12 : 4; }
      if (o.nl.startsWith(nq)) s += 100; else if (o.nl.includes(' ' + nq) || o.nl.includes(nq)) s += 50;
      if (o.kind === 'tool') s -= 3; if (!o.en()) s -= 40;
      return s;
    };
    return items.map(o => [o, sc(o)]).filter(x => x[1] >= 0).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  }
  function render() {
    const L = el.querySelector('#ckL');
    if (!list.length) { L.innerHTML = '<p class="ckn">Nessun comando trovato. Prova con un’altra parola (per esempio «esporta», «livello», «raggio»).</p>'; return; }
    L.innerHTML = list.slice(0, 80).map((o, i) => `<button class="ckr${i === idx ? ' on' : ''}${o.en() ? '' : ' off'}" data-i="${i}" role="option" aria-selected="${i === idx}"><span class="ckl"><b>${esc(o.label)}</b><small>${esc(o.path)}${o.en() ? '' : ' · non disponibile adesso'}</small></span>${o.key ? `<kbd>${esc(o.key)}</kbd>` : ''}</button>`).join('');
    const on = L.querySelector('.ckr.on'); if (on) on.scrollIntoView({ block: 'nearest' });
  }
  function run(o) {
    if (!o) return;
    if ((o.kind === 'cmd' || o.kind === 'fn') && !o.en()) { toast('«' + o.label.replace(/…$/, '') + '» non è disponibile adesso' + (MODE === 'foto' ? '' : ': forse serve selezionare qualcosa prima'), 2600); return; }
    close(); remember(o.kind + ':' + o.id);
    setTimeout(() => {
      if (o.kind === 'home') { goHome(); return; }
      if (o.kind === 'tool') { if (MODE === 'foto') Foto.setTool(o.id); else setTool(o.id); return; }
      if (o.kind === 'fn') { o.fn(); return; }
      runAny(o.id);
    }, 10);
  }
  function build() {
    el = document.createElement('div'); el.id = 'cmdk'; el.hidden = true;
    el.innerHTML = `<div class="ckbox" role="dialog" aria-modal="true" aria-label="Cerca comando"><div class="ckin"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input id="ckQ" placeholder="Cerca un comando o uno strumento…" autocomplete="off" spellcheck="false" aria-label="Cerca un comando"><kbd>Esc</kbd></div><div class="ckl" id="ckL" role="listbox"></div><div class="ckf"><span><kbd>↑</kbd><kbd>↓</kbd> scegli</span><span><kbd>Invio</kbd> esegui</span><span><kbd>${esc(MODK)}+K</kbd> apri e chiudi</span></div></div>`;
    document.body.appendChild(el);
    const q = el.querySelector('#ckQ');
    q.addEventListener('input', () => { list = filter(q.value); idx = 0; render(); });
    q.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!list.length) return; idx = (idx + (e.key === 'ArrowDown' ? 1 : -1) + Math.min(list.length, 80)) % Math.min(list.length, 80); render(); }
      else if (e.key === 'Enter') { e.preventDefault(); run(list[idx]); }
      else if (e.key === 'Escape' || ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K'))) { e.preventDefault(); close(); }
      e.stopPropagation();
    });
    el.addEventListener('pointerdown', e => { if (e.target === el) close(); });
    el.querySelector('#ckL').addEventListener('click', e => { const b = e.target.closest('.ckr'); if (b) run(list[+b.dataset.i]); });
    el.querySelector('#ckL').addEventListener('pointermove', e => { const b = e.target.closest('.ckr'); if (b && +b.dataset.i !== idx) { idx = +b.dataset.i; el.querySelectorAll('.ckr').forEach(x => x.classList.toggle('on', +x.dataset.i === idx)); } });
  }
  function open() {
    if (HOME || $('#modal').classList.contains('on')) return;
    if (!el) build();
    if (MODE !== 'foto' && TextEd.item) TextEd.end(true);
    hideMenus(); items = collect(); el.hidden = false; const q = el.querySelector('#ckQ'); q.value = ''; list = filter(''); idx = 0; render();
    q.focus({ preventScroll: true }); requestAnimationFrame(() => el.classList.add('on'));
  }
  function close() { if (!el || el.hidden) return; el.classList.remove('on'); el.hidden = true; const v = $('#vp'); if (MODE !== 'foto' && v) v.focus({ preventScroll: true }); }
  return { open, close, get on() { return !!el && !el.hidden; } };
})();

// --- tavola vuota: due righe per partire ---
function emptyHintUpdate() {
  let e = document.getElementById('emptyHint');
  const empty = MODE !== 'foto' && !HOME && !TextEd.item && P.project.layers.every(l => !l.children.length);
  if (!e) {
    if (!empty) return;
    e = document.createElement('div'); e.id = 'emptyHint'; e.setAttribute('aria-hidden', 'true');
    e.innerHTML = `<b>Tavola vuota: da dove parti?</b><p><span><kbd>${esc(Tools.pen.sc)}</kbd> Penna</span><span><kbd>${esc(Tools.rect.sc)}</kbd> Rettangolo</span><span><kbd>${esc(Tools.ellipse.sc)}</kbd> Ellisse</span><span><kbd>${esc(Tools.text.sc)}</kbd> Testo</span></p><p>Trascina qui un’immagine, un PDF o un file .ai</p><p><kbd>${esc(MODK)}+K</kbd> per cercare qualsiasi comando</p>`;
    $('#vp').appendChild(e);
  }
  e.classList.toggle('on', empty);
  if (empty) { const a = AB(), p = S(new P.Point(a.x + a.w / 2, a.y + a.h / 2)); e.style.left = Math.round(p.x) + 'px'; e.style.top = Math.round(p.y) + 'px'; }
}

// --- Storia di trattoV: ogni passaggio, e torni indietro con un clic ---
function renderHistT() {
  const box = $('#tab-hist'); if (!box || !box.classList.contains('on')) return;
  const n = hist.stack.length;
  box.innerHTML = `<div class="hlistt">${hist.stack.map((h, i) => `<button class="hrowt${i === hist.i ? ' on' : ''}${i > hist.i ? ' fut' : ''}" data-h="${i}"><span class="hn">${i + 1}</span><span class="hl">${esc(h.label)}</span></button>`).join('')}</div><p class="note">${n > 1 ? 'Clic su un passaggio per tornare a quel punto. I passaggi dopo restano chiari finché non fai una nuova modifica.' : 'Qui compariranno le modifiche che fai.'}</p>`;
  const on = box.querySelector('.hrowt.on'); if (on) on.scrollIntoView({ block: 'nearest' });
}
function goHistT(i) {
  if (TextEd.item) TextEd.end(true);
  if (!(i >= 0 && i < hist.stack.length) || i === hist.i) return;
  hist.i = i; restore(hist.stack[i].s);
  setDirty(true); scheduleAutosave(); refreshUI(true); requestRender();
}

function bindAiuti() {
  const hb = $('#bHome'); if (hb) hb.onclick = () => goHome();
  const fb = $('#bFind'); if (fb) { fb.dataset.k = MODK + '+K'; fb.onclick = () => Palette.open(); }
  const th = $('#tab-hist'); if (th) th.addEventListener('click', e => { const b = e.target.closest('[data-h]'); if (b) goHistT(+b.dataset.h); });
}

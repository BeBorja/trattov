// ===== home.js — schermata di benvenuto: le due app, l'ora di Roma, il calendario e gli spunti del giorno =====
const Home = (() => {
  let el = null, live = false, raf = 0, shownDay = '', calY = 0, calM = 0, selDay = '', quoteOff = 0;
  const LS = {
    get(k, d) { try { const v = localStorage.getItem('trattov.home.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('trattov.home.' + k, JSON.stringify(v)); } catch (e) { } },
  };
  const h = s => esc(String(s));
  // ---------- ora di Roma ----------
  const romeFmt = new Intl.DateTimeFormat('it-IT', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
  function rome() { const now = Date.now(), p = {}; for (const x of romeFmt.formatToParts(now)) p[x.type] = x.value; return { y: +p.year, mo: +p.month, d: +p.day, h: +p.hour % 24, mi: +p.minute, s: +p.second, ms: now % 1000 }; }
  const pad2 = n => String(n).padStart(2, '0');
  const ymd = (y, m, d) => `${y}-${pad2(m)}-${pad2(d)}`;
  const dayNum = (y, m, d) => Math.floor(Date.UTC(y, m - 1, d) / 864e5);
  const fromNum = n => { const t = new Date(n * 864e5); return [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()]; };
  const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  const GIORNI = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
  const wday = (y, m, d) => new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  // una copia di un disegno SVG deve avere identificativi suoi: con due uguali, se il primo è nascosto il secondo perde i colori
  const uniqSvg = (html, sfx) => html.replace(/\bid="([^"]+)"/g, (m, i) => `id="${i}${sfx}"`).replace(/url\(#([^)]+)\)/g, (m, i) => `url(#${i}${sfx})`).replace(/href="#([^"]+)"/g, (m, i) => `href="#${i}${sfx}"`);
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // ---------- feste italiane ----------
  function easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), hh = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - hh - k) % 7, m = Math.floor((a + 11 * hh + 22 * l) / 451), mo = Math.floor((hh + l - 7 * m + 114) / 31), da = ((hh + l - 7 * m + 114) % 31) + 1; return dayNum(y, mo, da); }
  const holCache = new Map();
  function holidays(y) {
    if (holCache.has(y)) return holCache.get(y);
    const H = { '01-01': 'Capodanno', '01-06': 'Epifania', '04-25': 'Festa della Liberazione', '05-01': 'Festa del Lavoro', '06-02': 'Festa della Repubblica', '08-15': 'Ferragosto', '11-01': 'Ognissanti', '12-08': 'Immacolata Concezione', '12-25': 'Natale', '12-26': 'Santo Stefano' };
    if (y >= 2026) H['10-04'] = 'San Francesco d’Assisi';
    const e = easter(y); for (const [n, name] of [[e, 'Pasqua'], [e + 1, 'Lunedì dell’Angelo']]) { const [, m, d] = fromNum(n); H[pad2(m) + '-' + pad2(d)] = name; }
    holCache.set(y, H); return H;
  }
  const holidayOf = (y, m, d) => holidays(y)[pad2(m) + '-' + pad2(d)] || '';
  // ---------- frasi, sfide, nomi delle palette ----------
  const QUOTES = [
    ['Il design è l’ambasciatore silenzioso del tuo marchio.', 'Paul Rand'], ['Non cercare di essere originale: cerca di essere bravo.', 'Paul Rand'],
    ['La semplicità non è l’obiettivo: è il frutto di una buona idea e di aspettative modeste.', 'Paul Rand'], ['Tutto è design. Tutto!', 'Paul Rand'],
    ['Il design è così semplice: per questo è così complicato.', 'Paul Rand'], ['Il design è il metodo per mettere insieme forma e contenuto.', 'Paul Rand'],
    ['Il pubblico conosce il cattivo design meglio di quello buono.', 'Paul Rand'], ['Se sai progettare una cosa, sai progettare tutto.', 'Massimo Vignelli'],
    ['Gli stili vanno e vengono. Il buon design è un linguaggio, non uno stile.', 'Massimo Vignelli'], ['La vita di un designer è una lotta contro la bruttezza.', 'Massimo Vignelli'],
    ['A un progetto si risponde in tre modi: sì, no e wow. Punta al wow.', 'Milton Glaser'], ['Il meno non è necessariamente il più.', 'Milton Glaser'],
    ['Il design è il pensiero reso visibile.', 'Saul Bass'], ['Il buon design è il minimo design possibile.', 'Dieter Rams'], ['Meno, ma meglio.', 'Dieter Rams'],
    ['Complicare è facile, semplificare è difficile.', 'Bruno Munari'], ['Se non siete curiosi, lasciate perdere.', 'Achille Castiglioni'],
    ['Il design è un modo di discutere la vita.', 'Ettore Sottsass'], ['I dettagli non sono dettagli: fanno il progetto.', 'Charles Eames'],
    ['Il design dipende in gran parte dai vincoli.', 'Charles Eames'], ['Il design non è solo come appare: è come funziona.', 'Steve Jobs'],
    ['La perfezione si raggiunge quando non c’è più nulla da togliere.', 'Antoine de Saint-Exupéry'], ['La tipografia è l’aspetto che prende il linguaggio.', 'Ellen Lupton'],
    ['La tipografia esiste per onorare il contenuto.', 'Robert Bringhurst'], ['La stampa dovrebbe essere invisibile.', 'Beatrice Warde'],
    ['Lo spazio bianco è un elemento attivo, non uno sfondo passivo.', 'Jan Tschichold'], ['La griglia è un aiuto, non una garanzia.', 'Josef Müller-Brockmann'],
    ['Leggiamo meglio ciò che leggiamo di più.', 'Zuzana Licko'], ['Il colore è un potere che agisce direttamente sull’anima.', 'Wassily Kandinsky'],
    ['Nella percezione visiva un colore non è quasi mai visto com’è davvero.', 'Josef Albers'], ['Le persone ignorano il design che ignora le persone.', 'Frank Chimero'],
    ['La creatività non si consuma: più la usi, più ne hai.', 'Maya Angelou'], ['La creatività richiede coraggio.', 'Henri Matisse'],
    ['Sogno i miei quadri e dipingo i miei sogni.', 'Vincent van Gogh'], ['La tipografia è un’architettura a due dimensioni.', 'Hermann Zapf'],
    ['Il buon design è ovvio. Il grande design è trasparente.', 'Joe Sparano'], ['La leggerezza si associa con la precisione e la determinazione, non con la vaghezza.', 'Italo Calvino'],
    ['L’arte non ripete le cose visibili, ma rende visibile.', 'Paul Klee'], ['Una linea è un punto che è andato a fare una passeggiata.', 'Paul Klee'],
    ['L’ispirazione esiste, ma deve trovarti mentre lavori.', 'Pablo Picasso'], ['Ogni bambino è un artista: il difficile è restarlo da grandi.', 'Pablo Picasso'],
    ['Il design crea cultura, la cultura dà forma ai valori, i valori determinano il futuro.', 'Robert L. Peters'],
    ['Il contenuto viene prima del design: senza contenuto il design è decorazione.', 'Jeffrey Zeldman'],
  ];
  const BRIEFS = [
    ['tratto', 'Disegna il logo di una caffetteria usando solo cerchi e rettangoli.'], ['tratto', 'Crea il manifesto di un concerto jazz con un solo colore più il nero.'],
    ['tratto', 'Disegna quattro icone delle stagioni con lo stesso spessore di linea.'], ['foto', 'Trasforma una tua foto in bianco e nero lasciando a colori un solo dettaglio.'],
    ['tratto', 'Progetta il biglietto da visita di un fioraio usando solo la tipografia.'], ['tratto', 'Ridisegna l’iniziale del tuo nome come un monogramma.'],
    ['foto', 'Crea un fotomontaggio surreale con due foto che non c’entrano niente.'], ['tratto', 'Disegna l’etichetta di una bottiglia d’olio con un’illustrazione a linee.'],
    ['tratto', 'Crea la copertina di un album synthwave usando solo sfumature.'], ['foto', 'Ritocca un ritratto: pelle, occhi e luce, senza esagerare.'],
    ['tratto', 'Disegna una mappa illustrata del tuo quartiere.'], ['tratto', 'Crea un motivo ripetuto ispirato alla cucina italiana.'],
    ['foto', 'Fai un collage con texture di carta, nastro adesivo e una foto.'], ['tratto', 'Progetta un’infografica sul tuo primo caffè della giornata.'],
    ['tratto', 'Disegna la mascotte di un’app per risparmiare.'], ['foto', 'Crea una doppia esposizione: un volto e un paesaggio.'],
    ['tratto', 'Progetta un logo anni ’80 per un negozio di videogiochi inventato.'], ['tratto', 'Crea un manifesto con una sola parola e una sola forma.'],
    ['tratto', 'Disegna lo stesso logo in tre versioni: a colori, monocromatico e minuscolo.'], ['foto', 'Simula la luce dell’ora d’oro su una foto scattata a mezzogiorno.'],
    ['tratto', 'Impagina una ricetta di famiglia come una pagina di rivista.'], ['tratto', 'Disegna l’icona di un’app meteo su una griglia di 24 pixel.'],
    ['foto', 'Crea la locandina di un film inventato con un tuo scatto.'], ['tratto', 'Disegna un carattere di sole cinque lettere: A, B, C, D, E.'],
    ['tratto', 'Progetta un francobollo dedicato alla tua città.'], ['foto', 'Scontorna un oggetto e mettilo su un fondo a tinta unita con la sua ombra.'],
    ['tratto', 'Usa una palette di cinque colori presa da un ricordo d’infanzia in un’illustrazione.'], ['tratto', 'Progetta l’invito di una festa con sole forme geometriche.'],
    ['foto', 'Trasforma una foto di città in una notte al neon.'], ['tratto', 'Disegna un’insegna al neon con il tuo nome.'],
    ['tratto', 'Crea il manifesto minimale di un film che ami, senza mostrare personaggi.'], ['foto', 'Fai un ritratto pop art in quattro colori.'],
    ['tratto', 'Disegna un mostriciattolo simpatico usando solo lo strumento penna.'], ['tratto', 'Progetta la copertina di un libro immaginario: «Il silenzio dei colori».'],
    ['foto', 'Crea un’immagine tutta blu ispirata alla cianotipia.'], ['tratto', 'Impagina il menu di una pizzeria con al massimo due caratteri.'],
  ];
  const PAL_NAMES = [['Agrumi di Sicilia', 'Tramonto elettrico', 'Pomodoro e basilico'], ['Ambra e fumo', 'Terracotta toscana', 'Spritz al tramonto'], ['Limonata ghiacciata', 'Campo di grano', 'Ottone e miele'],
    ['Bosco di notte', 'Salvia e menta', 'Pistacchio e cacao'], ['Laguna al neon', 'Mare d’inverno', 'Riviera anni ’60'], ['Cielo di Roma', 'Velluto notturno', 'Ossidiana fredda'],
    ['Glicine in città', 'Lavanda al mattino', 'Aurora boreale'], ['Zucchero filato', 'Corallo e sale', 'Neon su Milano']];
  const PANGRAM = 'Quel vituperabile xenofobo zelante assaggia il whisky ed esclama: alleluja!';
  // ---------- il tuo spazio privato nell'account Claude (se c'è): profilo e impegni ----------
  let cloudP = null;
  function cloudBase() {
    return cloudP || (cloudP = (async () => {
      try {
        if (!window.claude || typeof window.claude.use !== 'function') return null;
        const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); if (!db || !user) return null;
        const uid = await user.id(); if (!uid) return null;
        return { db, me: db.doc('data/users/' + uid + '/trattov') };
      } catch (e) { return null; }
    })());
  }
  // ---------- profilo: nome, cognome e compleanno di chi usa l'app (ognuno il suo) ----------
  const Profile = (() => {
    let p = LS.get('profile', null), onChange = () => { }, ref = null, cloud = false, readyRes = null;
    const ready = new Promise(r => { readyRes = r; });
    const clean = r => ({ name: String(r.name || '').trim().slice(0, 40), surname: String(r.surname || '').trim().slice(0, 40), birth: /^\d{4}-\d{2}-\d{2}$/.test(r.birth || '') ? r.birth : '' });
    p = p ? clean(p) : clean({ name: LS.get('name', '') });
    const save = () => { LS.set('profile', p); onChange(); };
    async function init(cb) {
      onChange = cb; setTimeout(() => readyRes(), 2500);
      const c = await cloudBase(); if (!c) { readyRes(); return; } ref = c.me;
      ref.onSnapshot(snap => {
        if (snap.metadata.fromCache) return;
        const r = snap.exists ? snap.data() : null;
        if (r && (r.name || r.surname || r.birth)) { p = clean(r); cloud = true; save(); }
        else if (!cloud) { cloud = true; if (p.name || p.surname || p.birth) ref.set(Object.assign({}, p)).catch(() => { cloud = false; }); }
        readyRes();
      }, () => { cloud = false; readyRes(); });
    }
    return {
      init, ready, get: () => p,
      set(np) { p = clean(np); save(); if (cloud && ref) ref.set(Object.assign({}, p)).catch(() => { cloud = false; }); },
      get cloud() { return cloud; },
    };
  })();
  // ---------- impegni: nel tuo account Claude se possibile, altrimenti su questo dispositivo ----------
  const Agenda = (() => {
    let evs = LS.get('agenda', []), mode = 'local', col = null, unsub = null, onChange = () => { };
    const save = () => { LS.set('agenda', evs); onChange(); };
    const toLocal = () => { mode = 'local'; if (unsub) { try { unsub(); } catch (e) { } unsub = null; } onChange(); };
    async function cloud() {
      try {
        const c = await cloudBase(); if (!c) return;
        col = c.me.collection('agenda');
        unsub = col.onSnapshot(snap => {
          if (snap.metadata.fromCache && mode !== 'cloud') return; // aspetto la risposta vera prima di toccare qualcosa
          const remote = snap.docs.map(d => Object.assign({}, d.data())).filter(e => e && e.id && e.date);
          if (mode !== 'cloud') { // primo contatto: porto nell'account gli impegni scritti solo qui
            mode = 'cloud'; const ids = new Set(remote.map(e => e.id));
            for (const e of evs) if (!ids.has(e.id)) { remote.push(e); col.doc(e.id).set(e).catch(err => { if (err && err.code === 'invalid_argument') toLocal(); }); }
          }
          if (mode === 'cloud') { evs = remote; save(); }
        }, () => toLocal());
      } catch (e) { mode = 'local'; }
    }
    return {
      init(cb) { onChange = cb; cloud(); },
      get mode() { return mode; },
      list: () => evs,
      add(e) { evs = evs.concat(e); save(); if (mode === 'cloud' && col) col.doc(e.id).set(e).catch(err => { if (err && err.code === 'invalid_argument') toLocal(); }); },
      del(id) { evs = evs.filter(e => e.id !== id); save(); if (mode === 'cloud' && col) col.doc(id).delete().catch(() => { }); },
    };
  })();
  // ---------- costruzione ----------
  function clockSvg() {
    let t = '';
    for (let i = 0; i < 60; i++) { const big = i % 5 === 0, a = i * 6 * Math.PI / 180, r1 = big ? 41 : 44, r2 = 47; t += `<line x1="${(50 + Math.sin(a) * r1).toFixed(2)}" y1="${(50 - Math.cos(a) * r1).toFixed(2)}" x2="${(50 + Math.sin(a) * r2).toFixed(2)}" y2="${(50 - Math.cos(a) * r2).toFixed(2)}" class="${big ? 'tk b' : 'tk'}"/>`; }
    return `<svg viewBox="0 0 100 100" class="hclock" aria-hidden="true"><defs><linearGradient id="hcR" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3de0ff"/><stop offset=".5" stop-color="#8b7bff"/><stop offset="1" stop-color="#ff4fd8"/></linearGradient><filter id="hcG" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.4"/></filter><radialGradient id="hcF" cx=".5" cy=".38" r=".7"><stop offset="0" stop-color="#2a2550"/><stop offset="1" stop-color="#0c0d18"/></radialGradient></defs>
      <circle cx="50" cy="50" r="49" fill="url(#hcF)"/><circle cx="50" cy="50" r="48.2" fill="none" stroke="url(#hcR)" stroke-width="1.6"/><circle cx="50" cy="50" r="48.2" fill="none" stroke="url(#hcR)" stroke-width="2.6" opacity=".45" filter="url(#hcG)"/>
      ${t}<text x="50" y="69" class="hcl">ROMA</text>
      <line id="hcH" x1="50" y1="54" x2="50" y2="27" class="hh"/><line id="hcM" x1="50" y1="56" x2="50" y2="15" class="hm"/>
      <g id="hcS"><line x1="50" y1="60" x2="50" y2="11" class="hs" filter="url(#hcG)" opacity=".8"/><line x1="50" y1="60" x2="50" y2="11" class="hs"/></g>
      <circle cx="50" cy="50" r="3" fill="#ff4fd8"/><circle cx="50" cy="50" r="1.3" fill="#fff"/></svg>`;
  }
  function build() {
    el = document.getElementById('home'); if (!el) return false;
    const logoT = uniqSvg((document.querySelector('.blogo.lt') || {}).innerHTML || '', '-h'), logoF = uniqSvg((document.querySelector('.blogo.lf') || {}).innerHTML || '', '-h');
    el.innerHTML = `<div class="hbg"><i></i><i></i><i></i></div>
<div class="hwrap">
  <header class="hhead">
    <button class="hav" id="hAv" data-act="name" aria-label="Il tuo profilo"></button><div class="hhello"><h1 id="hGreet"></h1><div class="hsub"><p id="hDate"></p><p class="hsave" id="hSave"></p><button class="hinst" id="hInst" data-act="install" hidden>Installa l’app</button></div></div>
    <div class="htime">${clockSvg()}<div class="hdig"><b id="hDig">--:--</b><span id="hSec">--</span><small>ora di Roma</small></div></div>
  </header>
  <article class="hcard happ" data-app="tratto">
    <button class="hthumb" data-act="tratto-open" aria-label="Riprendi in trattoV"><img id="hThT" alt=""><span class="hph">Nessun disegno aperto</span></button>
    <div class="hinfo"><div class="hname"><span class="hlogo">${logoT}</span><div><b>trattoV</b><span>Grafica vettoriale</span></div></div>
      <p class="hlast" id="hLastT"></p>
      <div class="hacts"><button class="btn pri" data-act="tratto-open">Riprendi</button><button class="btn" data-act="tratto-new">Nuovo</button><button class="btn" data-act="tratto-file">Apri file</button></div>
      <div class="hrec" id="hRecT" hidden></div></div>
  </article>
  <article class="hcard happ" data-app="foto">
    <button class="hthumb" data-act="foto-open" aria-label="Riprendi in fotoV"><img id="hThF" alt=""><span class="hph">Nessuna immagine aperta</span></button>
    <div class="hinfo"><div class="hname"><span class="hlogo">${logoF}</span><div><b>fotoV</b><span>Foto e pixel</span></div></div>
      <p class="hlast" id="hLastF"></p>
      <div class="hacts"><button class="btn pri" data-act="foto-open">Riprendi</button><button class="btn" data-act="foto-new">Nuovo</button><button class="btn" data-act="foto-file">Apri file</button></div>
      <div class="hrec" id="hRecF" hidden></div></div>
  </article>
  <aside class="hcard hcal">
    <div class="hch"><h2 id="hCalT"></h2><div class="hcnav"><button class="btn ic" data-cal="-1" aria-label="Mese precedente">‹</button><button class="btn" data-cal="0">Oggi</button><button class="btn ic" data-cal="1" aria-label="Mese successivo">›</button></div></div>
    <div class="hwd"><span>L</span><span>M</span><span>M</span><span>G</span><span>V</span><span>S</span><span>D</span></div>
    <div class="hdays" id="hDays"></div>
    <div class="hag"><div class="hagh"><b id="hAgT"></b><span id="hAgH"></span></div><ul id="hAgL"></ul>
      <form id="hAgF" autocomplete="off"><input id="hAgTime" type="time" aria-label="Ora"><input id="hAgTxt" maxlength="120" placeholder="Nuovo impegno…" aria-label="Nuovo impegno"><button class="btn pri" type="submit">Aggiungi</button></form>
      <p class="hsync" id="hSync"></p></div>
  </aside>
  <section class="hcard hquote"><div class="hq"><span class="hqm">“</span><blockquote id="hQ"></blockquote></div>
    <div class="hqf"><span id="hQA"></span><div class="hqn"><button class="btn ic" data-q="-1" aria-label="Frase precedente">‹</button><button class="btn" data-q="0" id="hQ0">Oggi</button><button class="btn ic" data-q="1" aria-label="Frase successiva">›</button><button class="btn" data-q="copy">Copia</button></div></div></section>
  <section class="hcard hpal"><div class="hk">Palette del giorno</div><h3 id="hPalN"></h3><div class="hsw" id="hPal"></div><button class="btn" data-act="pal-add">Aggiungi ai campioni</button></section>
  <section class="hcard hfont"><div class="hk">Font del giorno</div><h3 id="hFontN"></h3><div class="hspec" id="hFontS"><b>Aa</b><p>${h(PANGRAM)}</p></div><button class="btn" data-act="font-try">Prova in trattoV</button></section>
  <section class="hcard hbrief"><div class="hk">Sfida del giorno</div><p id="hBrief"></p><div class="hbf"><span class="hchip" id="hBriefApp"></span><button class="btn pri" data-act="brief-go">Accetta la sfida</button><label class="chk"><input type="checkbox" id="hBriefDone"> Fatta</label></div></section>
  <footer class="hfoot"><label class="chk"><input type="checkbox" id="hStart"> Mostra questa schermata all’avvio</label></footer>
</div>`;
    el.addEventListener('click', onClick);
    el.querySelector('#hAgF').addEventListener('submit', e => { e.preventDefault(); addEvent(); });
    el.querySelector('#hStart').checked = LS.get('startup', true);
    el.querySelector('#hStart').addEventListener('change', e => LS.set('startup', e.target.checked));
    el.querySelector('#hBriefDone').addEventListener('change', e => { const done = LS.get('briefDone', {}); if (e.target.checked) done[shownDay] = 1; else delete done[shownDay]; LS.set('briefDone', done); if (e.target.checked) toast('Sfida completata: bel lavoro!', 2200); });
    Agenda.init(() => { if (live) { renderCal(); renderAgenda(); } });
    Profile.init(() => { if (live) renderHead(rome()); });
    return true;
  }
  // ---------- parti che cambiano ----------
  function greet(t) { const hh = t.h; return hh >= 5 && hh < 12 ? 'Buongiorno' : hh >= 12 && hh < 18 ? 'Buon pomeriggio' : hh >= 18 && hh < 23 ? 'Buonasera' : 'Buonanotte'; }
  function renderHead(t) {
    const pr = Profile.get(), name = pr.name, bday = pr.birth && pr.birth.slice(5) === pad2(t.mo) + '-' + pad2(t.d);
    const gr = el.querySelector('#hGreet'); gr.classList.toggle('bday', !!bday);
    gr.innerHTML = `${bday ? 'Buon compleanno' : greet(t)}${name ? `, <button class="hname2" data-act="name" title="Il tuo profilo">${h(name)}</button>` : ` <button class="hask" data-act="name">Come ti chiami?</button>`}`;
    const ini = name ? (pr.surname ? name[0] + pr.surname[0] : name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('')).toUpperCase() : '';
    const av = el.querySelector('#hAv'); av.textContent = ini || '+'; av.title = name ? 'Il tuo profilo · ' + [name, pr.surname].filter(Boolean).join(' ') : 'Crea il tuo profilo';
    const n = dayNum(t.y, t.mo, t.d), jan1 = dayNum(t.y, 1, 1), wk = isoWeek(t.y, t.mo, t.d), hol = holidayOf(t.y, t.mo, t.d);
    el.querySelector('#hDate').textContent = `${cap(GIORNI[wday(t.y, t.mo, t.d)])} ${t.d} ${MESI[t.mo - 1]} ${t.y} · settimana ${wk}${hol ? ' · ' + hol : ''}`;
    // risparmio rispetto a un abbonamento da 80 € al mese, dal primo avvio
    let since = LS.get('since', 0); if (!since) { since = Date.now(); LS.set('since', since); }
    const eur = Math.max(0, (Date.now() - since) / (864e5 * 30.44) * 80);
    el.querySelector('#hSave').innerHTML = `<span>Con trattoV risparmi</span> <b>960 € l’anno</b> <small>· finora ${eur.toLocaleString('it-IT', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2 })}</small>`;
    el.querySelector('#hSave').title = 'Rispetto a un abbonamento da 80 € al mese; «finora» conta dal primo avvio di questa schermata';
    void n; void jan1;
  }
  function isoWeek(y, m, d) { const t = new Date(Date.UTC(y, m - 1, d)), dn = (t.getUTCDay() + 6) % 7; t.setUTCDate(t.getUTCDate() - dn + 3); const f = new Date(Date.UTC(t.getUTCFullYear(), 0, 4)); return 1 + Math.round(((t - f) / 864e5 - 3 + ((f.getUTCDay() + 6) % 7)) / 7); }
  function renderDaily(t) {
    const n = dayNum(t.y, t.mo, t.d); shownDay = ymd(t.y, t.mo, t.d);
    renderQuote(n);
    // palette: cinque colori armonici scelti dalla data
    const r = rng(n * 2654435761), base = Math.floor(r() * 360), kind = Math.floor(r() * 5), cols = palette(base, kind, r);
    const hb = (base + 15) % 360, band = [30, 60, 85, 175, 215, 265, 305, 375].findIndex(x => hb < x), names = PAL_NAMES[band < 0 ? 0 : band];
    el.querySelector('#hPalN').textContent = names[n % names.length];
    el.querySelector('#hPal').innerHTML = cols.map(c => `<button data-hex="${c}" style="background:${c}" title="Copia ${c}"><span>${c}</span></button>`).join('');
    // font del giorno, tra i Google Fonts con lettere latine
    const fonts = [...GF.keys()].filter(f => !/Noto|Icons|Symbols|Emoji|Barcode|Material|Kanji| JP| KR| TC| SC| HK|Arabic|Hebrew|Bengali|Devanagari|Tamil|Thai|Khmer|Lao|Myanmar|Sinhala|Telugu|Kannada|Malayalam|Gujarati|Gurmukhi|Oriya|Ethiopic|Armenian|Georgian|Tibetan|Mongolian|Cherokee|Yi |Hmong|Old |Linear|Cuneiform|Hieroglyph|Runic|Ogham|Adlam|Mandaic|Nko|Syriac|Thaana|Tifinagh|Vai|Bamum|Batak|Javanese|Sundanese|Balinese|Lepcha|Limbu|Chakma|Tai |Kayah|Rejang|Buginese|Tagalog|Hanunoo|Buhid|Tagbanwa|Osage|Osmanya|Shavian|Deseret|Phags|Saurashtra|Sora|Takri|Tirhuta|Wancho|Yezidi|Zanabazar/.test(f));
    const fam = fonts[(n * 7919) % fonts.length] || 'Inter';
    el.querySelector('#hFontN').textContent = fam; const sp = el.querySelector('#hFontS'); sp.style.fontFamily = famCss(fam); sp.dataset.f = fam;
    try { loadFont(fam); } catch (e) { }
    const b = BRIEFS[(n * 31) % BRIEFS.length]; el.querySelector('#hBrief').textContent = b[1];
    el.querySelector('#hBriefApp').textContent = b[0] === 'foto' ? 'fotoV' : 'trattoV'; el.querySelector('#hBriefApp').className = 'hchip ' + b[0];
    el.querySelector('#hBriefDone').checked = !!LS.get('briefDone', {})[shownDay];
  }
  function renderQuote(n) { const q = QUOTES[((n + quoteOff) % QUOTES.length + QUOTES.length) % QUOTES.length]; el.querySelector('#hQ').textContent = q[0]; el.querySelector('#hQA').textContent = '— ' + q[1]; el.querySelector('#hQ0').disabled = !quoteOff; }
  function palette(hh, kind, r) {
    const hsl = (H, S, L) => { const c = hsl2rgb(((H % 360) + 360) % 360, clamp(S, 0, 1), clamp(L, 0, 1)); return '#' + c.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join(''); };
    const s = 0.55 + r() * 0.3;
    if (kind === 0) return [-36, -18, 0, 18, 36].map((d, i) => hsl(hh + d, s, 0.28 + i * 0.13)); // analoghi
    if (kind === 1) return [hsl(hh, s, 0.22), hsl(hh, s, 0.42), hsl(hh, s * 0.5, 0.86), hsl(hh + 180, s, 0.58), hsl(hh + 180, s, 0.36)]; // complementari
    if (kind === 2) return [hsl(hh, s, 0.5), hsl(hh + 120, s, 0.5), hsl(hh + 240, s, 0.5), hsl(hh, s * 0.4, 0.9), hsl(hh + 240, s * 0.7, 0.18)]; // triade
    if (kind === 3) return [hsl(hh, s, 0.45), hsl(hh + 150, s, 0.55), hsl(hh + 210, s, 0.5), hsl(hh, s * 0.3, 0.92), hsl(hh, s * 0.8, 0.2)]; // complementari divisi
    return [0.18, 0.34, 0.52, 0.7, 0.88].map((L, i) => hsl(hh + i * 4, s * (1 - i * 0.1), L)); // monocromatica
  }
  function renderCal() {
    const t = rome(), today = ymd(t.y, t.mo, t.d);
    el.querySelector('#hCalT').textContent = cap(MESI[calM - 1]) + ' ' + calY;
    const first = dayNum(calY, calM, 1), start = first - ((wday(calY, calM, 1) + 6) % 7), evs = Agenda.list(), count = {};
    for (const e of evs) count[e.date] = (count[e.date] || 0) + 1;
    let s = '';
    for (let i = 0; i < 42; i++) {
      const [y, m, d] = fromNum(start + i), k = ymd(y, m, d), hol = holidayOf(y, m, d), wd = wday(y, m, d);
      const cls = ['hday', m !== calM ? 'out' : '', k === today ? 'today' : '', k === selDay ? 'sel' : '', hol || wd === 0 ? 'hol' : ''].filter(Boolean).join(' ');
      s += `<button class="${cls}" data-day="${k}"${hol ? ` title="${h(hol)}"` : ''}><span>${d}</span>${count[k] ? `<i>${'•'.repeat(Math.min(3, count[k]))}</i>` : ''}</button>`;
    }
    el.querySelector('#hDays').innerHTML = s;
  }
  function renderAgenda() {
    const [y, m, d] = selDay.split('-').map(Number), hol = holidayOf(y, m, d);
    el.querySelector('#hAgT').textContent = `${cap(GIORNI[wday(y, m, d)])} ${d} ${MESI[m - 1]}`;
    el.querySelector('#hAgH').textContent = hol; el.querySelector('#hAgH').hidden = !hol;
    const list = Agenda.list().filter(e => e.date === selDay).sort((a, b) => (a.time || '99').localeCompare(b.time || '99'));
    el.querySelector('#hAgL').innerHTML = list.length ? list.map(e => `<li><span class="ht">${e.time ? h(e.time) : 'tutto il giorno'}</span><span class="hx">${h(e.text)}</span><button class="hdel" data-del="${h(e.id)}" aria-label="Elimina">×</button></li>`).join('') : '<li class="hnone">Nessun impegno. Aggiungine uno qui sotto.</li>';
    el.querySelector('#hSync').textContent = Agenda.mode === 'cloud' ? 'Salvata nel tuo account Claude: la ritrovi anche sugli altri dispositivi.' : 'Salvata su questo dispositivo.';
  }
  function addEvent() {
    const txt = el.querySelector('#hAgTxt'), tm = el.querySelector('#hAgTime'), v = txt.value.trim(); if (!v) { txt.focus(); return; }
    Agenda.add({ id: 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), date: selDay, time: tm.value || '', text: v.slice(0, 120), at: Date.now() });
    txt.value = ''; tm.value = ''; txt.focus();
  }
  async function renderApps() {
    const T = typeof trattoSummary === 'function' ? trattoSummary() : null;
    const it = el.querySelector('#hThT'); if (T && T.url) { it.src = T.url; it.hidden = false; } else it.hidden = true;
    el.querySelector('#hLastT').innerHTML = T ? `Ultimo disegno: <b>${h(T.name)}</b>${T.info ? ' · ' + h(T.info) : ''}` : '';
    let F = null; try { F = await Foto.summary(); } catch (e) { }
    const iF = el.querySelector('#hThF'); if (F && F.thumb) { iF.src = F.thumb; iF.hidden = false; } else iF.hidden = true;
    el.querySelector('#hLastF').innerHTML = F ? `Ultima immagine: <b>${h(F.name)}</b> · ${F.w} × ${F.h} px` : 'Apri una foto o un file .psd per iniziare';
    el.querySelector('[data-app="foto"] .btn.pri').textContent = F ? 'Riprendi' : 'Apri fotoV';
    await Promise.all([renderRecent('tratto', '#hRecT'), renderRecent('foto', '#hRecF')]);
  }
  // file aperti o salvati di recente sul computer (Chrome ed Edge)
  function ago(t) {
    const d = new Date(t), now = new Date(), day = 864e5, d0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const hm = pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    if (t >= d0) return 'oggi ' + hm; if (t >= d0 - day) return 'ieri ' + hm;
    const n = Math.ceil((d0 - t) / day); if (n < 7) return n + ' giorni fa';
    return d.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' });
  }
  async function renderRecent(kind, id) {
    const box = el.querySelector(id); if (!box) return;
    let l = []; try { if (typeof FSA !== 'undefined' && FSA.canOpen()) l = (await Recent.list(kind)).slice(0, 4); } catch (e) { }
    box.hidden = !l.length;
    box.innerHTML = l.length ? '<span class="hrl">Recenti</span>' + l.map(e => `<button class="hri" data-rec="${h(e.k)}" title="Apri ${h(e.name)}"><span>${h(e.name)}</span><small>${h(ago(e.t))}</small></button>`).join('') : '';
  }
  // ---------- orologio ----------
  function tick() {
    if (!live) return; raf = requestAnimationFrame(tick);
    const t = rome(), sec = t.s + t.ms / 1000, min = t.mi + sec / 60, hr = (t.h % 12) + min / 60;
    const rot = (id, a) => { const n = el.querySelector(id); if (n) n.setAttribute('transform', `rotate(${a.toFixed(2)} 50 50)`); };
    rot('#hcS', sec * 6); rot('#hcM', min * 6); rot('#hcH', hr * 30);
    const dg = pad2(t.h) + ':' + pad2(t.mi); if (el.querySelector('#hDig').textContent !== dg) { el.querySelector('#hDig').textContent = dg; renderHead(t); }
    el.querySelector('#hSec').textContent = pad2(t.s);
    if (ymd(t.y, t.mo, t.d) !== shownDay) { renderDaily(t); renderCal(); }
  }
  // ---------- azioni ----------
  function onClick(e) {
    const b = e.target.closest('button'); if (!b || !el.contains(b)) return;
    if (b.dataset.rec) { openRecent(b.dataset.rec); return; }
    const act = b.dataset.act;
    if (act === 'tratto-open') { setMode('tratto'); return; }
    if (act === 'tratto-new') { setMode('tratto'); runCmd('newDoc'); return; }
    if (act === 'tratto-file') { setMode('tratto'); runCmd('open'); return; }
    if (act === 'foto-open') { setMode('foto'); return; }
    if (act === 'foto-new') { setMode('foto'); Foto.run('newDoc'); return; }
    if (act === 'foto-file') { setMode('foto'); Foto.run('open'); return; }
    if (act === 'name') { askName(); return; }
    if (act === 'install') { runCmd('install'); return; }
    if (act === 'pal-add') { const cols = [...el.querySelectorAll('#hPal [data-hex]')].map(x => x.dataset.hex); addPalette(cols); return; }
    if (act === 'font-try') { const f = el.querySelector('#hFontS').dataset.f; setMode('tratto'); useFontOfDay(f); return; }
    if (act === 'brief-go') { const app = el.querySelector('#hBriefApp').classList.contains('foto') ? 'foto' : 'tratto'; setMode(app); if (app === 'foto') Foto.run('newDoc'); else runCmd('newDoc'); return; }
    if (b.dataset.hex) { const c = b.dataset.hex; try { navigator.clipboard.writeText(c).then(() => toast('Copiato ' + c, 1400), () => toast(c, 2000)); } catch (x) { toast(c, 2000); } return; }
    if (b.dataset.cal != null) { const d = +b.dataset.cal; if (!d) { const t = rome(); calY = t.y; calM = t.mo; selDay = ymd(t.y, t.mo, t.d); } else { calM += d; if (calM < 1) { calM = 12; calY--; } if (calM > 12) { calM = 1; calY++; } } renderCal(); renderAgenda(); return; }
    if (b.dataset.day) { selDay = b.dataset.day; const [y, m] = selDay.split('-').map(Number); if (m !== calM) { calY = y; calM = m; } renderCal(); renderAgenda(); el.querySelector('#hAgTxt').focus({ preventScroll: true }); return; }
    if (b.dataset.del) { Agenda.del(b.dataset.del); return; }
    if (b.dataset.q != null) { if (b.dataset.q === 'copy') { const s = el.querySelector('#hQ').textContent + ' ' + el.querySelector('#hQA').textContent; try { navigator.clipboard.writeText(s).then(() => toast('Frase copiata', 1400), () => { }); } catch (x) { } return; } const d = +b.dataset.q; quoteOff = d ? quoteOff + d : 0; const t = rome(); renderQuote(dayNum(t.y, t.mo, t.d)); return; }
  }
  function askName() {
    const pr = Profile.get();
    openDialog({
      title: 'Il tuo profilo', body: `<p class="note">Ognuno ha il suo: ${Profile.cloud ? 'è salvato nel tuo account Claude e ti segue sugli altri dispositivi. Non lo vede nessun altro.' : 'resta salvato su questo dispositivo. Non lo vede nessun altro.'}</p>
        <div class="row"><span class="lb">Nome</span><div class="fld"><input id="hNm" maxlength="40" autocomplete="given-name" placeholder="Come ti chiami?" value="${h(pr.name)}"></div></div>
        <div class="row"><span class="lb">Cognome</span><div class="fld"><input id="hSn" maxlength="40" autocomplete="family-name" placeholder="Facoltativo" value="${h(pr.surname)}"></div></div>
        <div class="row"><span class="lb">Nato il</span>${dateSel('hBd', pr.birth, 'dsel dlgd')}</div>
        <p class="note">Cognome e data di nascita sono facoltativi: il giorno del compleanno il saluto cambia.</p>`,
      buttons: [{ label: 'Annulla' }, { label: 'Salva', pri: true, run: d => { const b = dateRead(d, 'hBd'); if (b === null) { toast('Completa la data di nascita (giorno, mese e anno) o lasciala vuota'); return false; } Profile.set({ name: d.querySelector('#hNm').value, surname: d.querySelector('#hSn').value, birth: b }); renderHead(rome()); } }],
      onOpen: d => setTimeout(() => { const i = d.querySelector('#hNm'); if (i) i.focus(); }, 30),
    });
  }
  // data di nascita: tre menu (giorno, mese, anno), sempre in ordine italiano e comodi per gli anni lontani
  function dateSel(p, val, cls) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(val || ''), y0 = rome().y;
    const o = (v, t, on) => `<option value="${v}"${on ? ' selected' : ''}>${t}</option>`;
    let d = o('', 'Giorno'), mm = o('', 'Mese'), yy = o('', 'Anno');
    for (let i = 1; i <= 31; i++) d += o(i, i, m && +m[3] === i);
    for (let i = 1; i <= 12; i++) mm += o(i, cap(MESI[i - 1]), m && +m[2] === i);
    for (let i = y0; i >= 1920; i--) yy += o(i, i, m && +m[1] === i);
    return `<div class="${cls || 'dsel'}" id="${p}"><select id="${p}D" aria-label="Giorno">${d}</select><select id="${p}M" aria-label="Mese">${mm}</select><select id="${p}Y" aria-label="Anno">${yy}</select></div>`;
  }
  // '' se vuota, la data in formato AAAA-MM-GG, oppure null se è incompleta o non esiste
  function dateRead(root, p) {
    const g = id => root.querySelector('#' + p + id).value, d = +g('D') || 0, m = +g('M') || 0, y = +g('Y') || 0;
    if (!d && !m && !y) return '';
    if (!d || !m || !y || d > new Date(y, m, 0).getDate()) return null;
    return ymd(y, m, d);
  }
  // ---------- benvenuto al primo accesso: anteprima e presentazione ----------
  let wel = null;
  const lsOk = (() => { try { localStorage.setItem('trattov.home.prova', '1'); localStorage.removeItem('trattov.home.prova'); return true; } catch (e) { return false; } })();
  const needsWelcome = () => lsOk && !Profile.get().name && !LS.get('welcomed', false);
  function welcomeArt() {
    const sw = ['#6d5cff', '#b44dff', '#ff4fd8', '#3de0ff', '#ffb547'].map((c, i) => `<circle cx="${24 + i * 28}" cy="20" r="9.5" fill="${c}" class="wpop" style="animation-delay:${1.2 + i * .07}s"/>`).join('');
    const star = (x, y, r, d) => `<path class="wtw" style="animation-delay:${d}s" d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="#fff"/>`;
    const wdg = (x, y, d) => `<g class="wpop" style="animation-delay:${d}s"><circle cx="${x}" cy="${y}" r="4.6" fill="#15122a" stroke="#8b7bff" stroke-width="1.4"/><circle cx="${x}" cy="${y}" r="1.3" fill="#8b7bff"/></g>`;
    const anc = (x, y, d) => `<rect class="wpop" style="animation-delay:${d}s" x="${x - 4}" y="${y - 4}" width="8" height="8" fill="#fff" stroke="#8b7bff" stroke-width="1.2"/>`;
    return `<svg viewBox="0 0 640 520" class="wsvg" role="img" aria-label="Anteprima: trattoV per la grafica vettoriale e fotoV per le foto">
<defs>
<linearGradient id="wg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6d5cff"/><stop offset=".5" stop-color="#b44dff"/><stop offset="1" stop-color="#ff4fd8"/></linearGradient>
<linearGradient id="wg2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3de0ff"/><stop offset="1" stop-color="#ff4fd8"/></linearGradient>
<linearGradient id="wg3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3de0ff"/><stop offset="1" stop-color="#6d5cff"/></linearGradient>
<linearGradient id="wsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#170a35"/><stop offset=".6" stop-color="#5a1b78"/><stop offset="1" stop-color="#ff5fa8"/></linearGradient>
<linearGradient id="wsun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#ff4fa0"/></linearGradient>
<linearGradient id="wwin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e1f36"/><stop offset="1" stop-color="#0f1020"/></linearGradient>
<radialGradient id="wglow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#b44dff" stop-opacity=".5"/><stop offset="1" stop-color="#b44dff" stop-opacity="0"/></radialGradient>
<radialGradient id="wglow2" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#3de0ff" stop-opacity=".35"/><stop offset="1" stop-color="#3de0ff" stop-opacity="0"/></radialGradient>
<pattern id="wdots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="rgba(255,255,255,.09)"/></pattern>
<clipPath id="wcp"><rect x="12" y="44" width="212" height="194" rx="10"/></clipPath>
<filter id="wsh" x="-25%" y="-25%" width="150%" height="160%"><feDropShadow dx="0" dy="20" stdDeviation="20" flood-color="#000" flood-opacity=".6"/></filter>
</defs>
<circle cx="210" cy="190" r="200" fill="url(#wglow)"/><circle cx="500" cy="380" r="170" fill="url(#wglow2)"/>
${star(590, 120, 7, 0)}${star(40, 420, 5, 1.1)}${star(270, 30, 4, .6)}${star(620, 470, 4, 1.7)}
<g transform="translate(18 52)"><g class="wwin1">
 <rect width="404" height="300" rx="16" fill="url(#wwin)" stroke="rgba(255,255,255,.13)" filter="url(#wsh)"/>
 <circle cx="20" cy="18" r="4.5" fill="#ff5f57"/><circle cx="34" cy="18" r="4.5" fill="#febc2e"/><circle cx="48" cy="18" r="4.5" fill="#28c840"/>
 <rect x="64" y="9" width="18" height="18" rx="5" fill="url(#wg1)"/><text x="90" y="23" class="wtt">trattoV</text>
 <line x1="0" y1="35" x2="404" y2="35" stroke="rgba(255,255,255,.08)"/>
 <rect x="1" y="36" width="402" height="250" fill="url(#wdots)"/>
 <rect x="10" y="48" width="28" height="150" rx="10" fill="rgba(255,255,255,.05)"/>
 ${[0, 1, 2, 3, 4].map(i => `<rect x="17" y="${58 + i * 27}" width="14" height="14" rx="4" fill="${i === 0 ? 'url(#wg1)' : 'rgba(255,255,255,.18)'}"/>`).join('')}
 <rect x="56" y="52" width="332" height="234" rx="8" fill="#0b0c18" stroke="rgba(255,255,255,.07)"/>
 <rect x="84" y="84" width="136" height="100" rx="28" fill="url(#wg1)" class="wpop" style="animation-delay:.25s"/>
 <rect x="84" y="84" width="136" height="100" fill="none" stroke="#8b7bff" stroke-width="1" stroke-dasharray="3 3" opacity=".8"/>
 ${wdg(104, 104, .9)}${wdg(200, 104, .95)}${wdg(104, 164, 1)}${wdg(200, 164, 1.05)}
 <text x="256" y="150" class="waa">Aa</text>
 <path class="wdraw" d="M96 246C146 170 206 296 272 210" fill="none" stroke="url(#wg2)" stroke-width="5" stroke-linecap="round"/>
 <g class="wpop" style="animation-delay:1.5s"><line x1="96" y1="246" x2="134" y2="196" stroke="#8b7bff" stroke-width="1"/><circle cx="134" cy="196" r="3.4" fill="#8b7bff"/><line x1="272" y1="210" x2="236" y2="240" stroke="#8b7bff" stroke-width="1"/><circle cx="236" cy="240" r="3.4" fill="#8b7bff"/></g>
 ${anc(96, 246, 1.4)}${anc(272, 210, 1.55)}
 <g transform="translate(276 212)"><g class="wpop" style="animation-delay:1.7s"><path d="M0 0l9.6 3.6 7.6 7.6-6 6-7.6-7.6z" fill="#fff" stroke="#121212" stroke-width="1.2" stroke-linejoin="round"/><circle cx="7.4" cy="7.4" r="1.4" fill="#121212"/></g></g>
</g></g>
<g transform="translate(306 252)"><g class="wwin2">
 <rect width="326" height="252" rx="16" fill="url(#wwin)" stroke="rgba(255,255,255,.13)" filter="url(#wsh)"/>
 <circle cx="20" cy="18" r="4.5" fill="#ff5f57"/><circle cx="34" cy="18" r="4.5" fill="#febc2e"/><circle cx="48" cy="18" r="4.5" fill="#28c840"/>
 <rect x="64" y="9" width="18" height="18" rx="5" fill="url(#wg3)"/><text x="90" y="23" class="wtt">fotoV</text>
 <line x1="0" y1="35" x2="326" y2="35" stroke="rgba(255,255,255,.08)"/>
 <g clip-path="url(#wcp)">
  <rect x="12" y="44" width="212" height="194" fill="url(#wsky)"/>
  <circle cx="118" cy="164" r="58" fill="url(#wsun)"/>
  ${[0, 1, 2, 3].map(i => `<rect x="50" y="${170 + i * 11}" width="140" height="${3 + i * 1.2}" fill="#5a1b78"/>`).join('')}
  <path d="M12 196L58 156 92 186 128 150 170 190 202 166 224 182V238H12Z" fill="#26093f"/>
  <path d="M12 214L60 190 110 212 160 192 224 214V238H12Z" fill="#170530"/>
  ${[0, 1, 2, 3, 4, 5, 6].map(i => `<line x1="${118 + (i - 3) * 14}" y1="214" x2="${118 + (i - 3) * 60}" y2="240" stroke="#ff4fd8" stroke-width=".8" opacity=".7"/>`).join('')}
  <line x1="12" y1="222" x2="224" y2="222" stroke="#ff4fd8" stroke-width=".8" opacity=".6"/><line x1="12" y1="231" x2="224" y2="231" stroke="#ff4fd8" stroke-width=".8" opacity=".6"/>
 </g>
 <rect x="236" y="44" width="78" height="194" rx="10" fill="rgba(255,255,255,.04)"/>
 ${[0, 1, 2].map(i => `<g class="wpop" style="animation-delay:${1.3 + i * .12}s"><rect x="244" y="${54 + i * 30}" width="62" height="24" rx="6" fill="${i === 0 ? 'rgba(124,92,255,.32)' : 'rgba(255,255,255,.05)'}"/><rect x="249" y="${59 + i * 30}" width="18" height="14" rx="3" fill="${['url(#wsky)', 'url(#wsun)', '#26093f'][i]}"/><rect x="272" y="${64 + i * 30}" width="${[28, 22, 26][i]}" height="4" rx="2" fill="rgba(255,255,255,.35)"/></g>`).join('')}
</g></g>
<g transform="translate(456 22)"><g class="wsw"><rect width="160" height="40" rx="20" fill="rgba(22,24,37,.94)" stroke="rgba(255,255,255,.13)"/><g transform="translate(-2 0)">${sw}</g></g></g>
</svg>`;
  }
  async function showWelcome() {
    if (wel || !needsWelcome()) return;
    const logoT = uniqSvg((document.querySelector('.blogo.lt') || {}).innerHTML || '', '-w');
    wel = document.createElement('div'); wel.id = 'welcome'; wel.setAttribute('role', 'dialog'); wel.setAttribute('aria-modal', 'true'); wel.setAttribute('aria-labelledby', 'wTitle');
    const where = Profile.cloud ? 'Restano nel tuo account Claude e li vedi solo tu' : 'Restano solo su questo dispositivo';
    wel.innerHTML = `<div class="wbg"><i></i><i></i><i></i></div>
<div class="wbox">
  <div class="wart">${welcomeArt()}</div>
  <form class="wform" id="wForm" novalidate>
    <div class="wbrand"><span class="wlogo">${logoT}</span><b>trattoV</b><span class="wtag">vettoriale e foto</span></div>
    <h1 id="wTitle">Benvenuto nel tuo studio</h1>
    <p class="wlead">Grafica vettoriale e ritocco delle foto in un’unica app. Presentati: la tua home ti saluterà ogni giorno per nome.</p>
    <div class="wrow2"><label class="wf"><span>Nome</span><input id="wNm" autocomplete="given-name" maxlength="40" placeholder="Il tuo nome"></label><label class="wf"><span>Cognome</span><input id="wSn" autocomplete="family-name" maxlength="40" placeholder="Il tuo cognome"></label></div>
    <div class="wf" role="group" aria-labelledby="wBdL"><span id="wBdL">Data di nascita</span>${dateSel('wBd', '', 'dsel wdate')}</div>
    <p class="wnote">${where}. Il giorno del tuo compleanno trattoV ti farà gli auguri.</p>
    <div class="wacts"><button type="submit" class="btn pri wgo">Inizia</button><button type="button" class="wskip" id="wSkip">Più tardi</button></div>
    <ul class="wfeat"><li>Vettoriale come Illustrator</li><li>Livelli e ritocco come Photoshop</li><li>PSD, SVG, PDF e tutti i font</li></ul>
  </form>
</div>`;
    document.body.appendChild(wel);
    const nm = wel.querySelector('#wNm'), close = () => { LS.set('welcomed', true); if (!wel) return; const w = wel; wel = null; w.classList.add('out'); setTimeout(() => w.remove(), 420); if (live) renderHead(rome()); };
    wel.querySelector('#wForm').onsubmit = e => {
      e.preventDefault();
      if (!nm.value.trim()) { nm.focus(); nm.parentElement.classList.remove('err'); void nm.offsetWidth; nm.parentElement.classList.add('err'); return; }
      const bd = dateRead(wel, 'wBd'), box = wel.querySelector('#wBd').parentElement;
      if (bd === null) { box.classList.remove('err'); void box.offsetWidth; box.classList.add('err'); toast('Completa la data di nascita o lasciala vuota'); return; }
      Profile.set({ name: nm.value, surname: wel.querySelector('#wSn').value, birth: bd });
      close(); setTimeout(() => toast('Piacere di conoscerti, ' + Profile.get().name + '!', 2600), 300);
    };
    nm.oninput = () => nm.parentElement.classList.remove('err');
    wel.querySelector('#wBd').onchange = () => wel.querySelector('#wBd').parentElement.classList.remove('err');
    wel.querySelector('#wSkip').onclick = close;
    setTimeout(() => nm.focus({ preventScroll: true }), 350);
  }
  return {
    recentChanged() { if (live) renderApps(); },
    installable(on) { const b = el && el.querySelector('#hInst'); if (b) b.hidden = !on; },
    startup: () => LS.get('startup', true),
    show() {
      if (!el && !build()) return; live = true; el.hidden = false;
      const t = rome(); if (!selDay) { calY = t.y; calM = t.mo; selDay = ymd(t.y, t.mo, t.d); }
      renderHead(t); renderDaily(t); renderCal(); renderAgenda(); renderApps();
      cancelAnimationFrame(raf); tick();
      Profile.ready.then(() => { if (live) showWelcome(); });
      el.querySelector('#hInst').hidden = !installOffer();
    },
    hide() { live = false; cancelAnimationFrame(raf); if (el) el.hidden = true; },
    keydown(e) { if (wel) return e.key !== 'Escape' ? false : true; if (e.key === 'Escape') { leaveHome(); return true; } return false; },
    get welcome() { return !!wel; },
    drop(files) { const f = files[0]; if (!f) return; const n = f.name.toLowerCase(); if (/\.(svg|pdf|ai|json|tratto|trattov)$/.test(n)) { setMode('tratto'); importFiles(files, { asDoc: true }); } else { setMode('foto'); Foto.drop(files); } },
    get live() { return live; },
  };
})();

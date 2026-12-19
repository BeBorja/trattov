// ---------- versione e novità (le mostra Informazioni e l'avviso dopo un aggiornamento) ----------
// Per ogni nuova versione: aumenta "version" in package.json e aggiungi qui in cima cosa cambia, in italiano semplice.
const APP_VERSION = '/*VERSION*/';
const NOVITA = [
  {
    v: '1.1.0', d: '18 dicembre 2026', items: [
      'Cerca comando: premi Ctrl+K (o la lente in alto), scrivi cosa vuoi fare e premi Invio. Trova menu, strumenti, livelli e filtri, anche in fotoV.',
      'Nuova scheda «Storia» nel pannello di destra: clicca un passaggio per tornare a quel punto.',
      'Pulsante con la casetta in alto a sinistra per tornare alla schermata iniziale.',
      'Su una tavola vuota compaiono i primi passi: gli strumenti principali e come importare immagini, PDF e file .ai.',
      'Oggetto › Tracciato › «Arrotonda angoli…», e nel menu del tasto destro anche «Esporta selezione…».',
      'La barra in basso dice sempre la verità sul salvataggio: «Salvato in Poster.trattov.json», «Modifiche non salvate» o «Non ancora salvato in un file».',
      'Se il salvataggio automatico non può funzionare (per esempio il file aperto in Safari) compare un avviso, e chiudendo la finestra trattoV chiede conferma prima di perdere il lavoro.',
      'Installazione più semplice su Windows e Mac: nuova pagina «Installa» sul sito e voce File › «Installa trattoV sul computer…».',
      'Da installato, i file .trattov.json, .svg, .pdf, .ai, .psd e le immagini si aprono con «Apri con › trattoV».',
      'File .ai: se non si possono leggere, il messaggio spiega il motivo e cosa fare in Illustrator.',
      'Griglia con valori tondi in ogni unità (5 mm, 0,5 cm, 12 pt, 20 px).',
      'Testi secondari più leggibili e suggerimento dello strumento completo al passaggio del mouse.',
      'Corretti: logo «V» che a volte spariva nella barra in alto e piccole sviste nel codice.'
    ]
  },
  {
    v: '1.0.0', d: '18 dicembre 2026', items: [
      'Angoli arrotondati trascinando i cerchi dentro gli angoli, come in Illustrator. Doppio clic per raggio e tipo, Alt+clic per cambiare tipo.',
      'Il campo «Raggio angoli» funziona con qualsiasi forma, non solo con i rettangoli.',
      'Salva e Salva con nome aprono la finestra del sistema: scegli tu cartella e nome. Poi Ctrl+S riscrive lo stesso file. Vale anche per i .psd di fotoV e per le esportazioni.',
      'File recenti nella schermata iniziale.',
      'Benvenuto al primo avvio con nome, cognome e data di nascita.',
      'Installabile come app: si apre in una finestra sua, funziona anche senza internet e si aggiorna da sola.',
      'Corretti: maniglie di selezione deformate e griglia della schermata iniziale.'
    ]
  }
];
function novitaHtml(max) {
  return NOVITA.slice(0, max || NOVITA.length).map(n => `<h4 style="margin:12px 0 4px">Versione ${esc(n.v)} <small style="color:var(--faint);font-weight:500">· ${esc(n.d)}</small></h4><ul style="padding-left:18px;margin:4px 0 8px">${n.items.map(i => `<li style="margin:3px 0">${esc(i.replace(/Ctrl\+/g, MODK + '+'))}</li>`).join('')}</ul>`).join('');
}
function novitaDialog() { openDialog({ title: 'Novità di trattoV', wide: true, body: novitaHtml(3), buttons: [{ label: 'Chiudi', pri: true }] }); }

# trattoV: istruzioni per Claude Code

## Cos'è

trattoV è un'app web a pagina singola con due modalità, **trattoV** (grafica vettoriale) e **fotoV** (ritocco foto e PSD). Viene pubblicata con GitHub Pages direttamente da questo repository ed è installabile come app (PWA) con aggiornamento automatico. Interfaccia e testi sono in italiano e l'uso principale è da computer.

## Struttura

- Radice del repository (`index.html`, `installa.html`, `sw.js`, `manifest.webmanifest`, `icons/`): è il sito pubblicato. Questi file sono **generati da `build.py`**: non modificarli mai a mano.
- `sorgente/src/`: il codice vero.
  - I file `.js` vengono concatenati, nell'ordine di `APP_FILES` in `build.py`, in un unico blocco `'use strict'`.
  - `index.html` contiene stili e segnaposto (`<!--LIBS-->`, `/*APP*/`, `/*LOGO*/`…).
  - Ci sono anche `installa.html` (la pagina con i passaggi per installare l'app su Windows e Mac), `sw.js`, `manifest.webmanifest` e `icons/`.
- `sorgente/build.py`: assembla il sito nella radice del repository. Calcola anche le impronte SRI delle librerie dai file in `sorgente/node_modules`.
- `sorgente/package.json`: contiene il numero di versione dell'app e le versioni esatte delle librerie (paper.js, jsPDF, svg2pdf.js, ag-psd, pdf.js), che il sito carica da cdn.jsdelivr.net.
- `sorgente/fonts-google.txt`: l'elenco dei Google Fonts del selettore dei caratteri.

## Come lavorare

1. In `sorgente/` esegui `npm ci`: serve la prima volta e quando cambiano le librerie.
2. Modifica i file in `sorgente/src/`.
3. In `sorgente/` esegui `python3 build.py`: rigenera i file del sito nella radice.
4. Prova in locale dalla radice con `python3 -m http.server 8000` e apri http://localhost:8000. Il service worker funziona solo via http o https, non aprendo il file direttamente.
5. Controlla nella console del browser che non ci siano errori, in tutte e due le modalità (trattoV e fotoV), nella schermata iniziale e in `installa.html`.

## Nuova versione

Fallo ogni volta che cambia qualcosa per chi usa l'app.

1. Aumenta `version` in `sorgente/package.json`: 1.0.0 diventa 1.0.1 per le correzioni e 1.1.0 per le novità.
2. Aggiungi in cima all'elenco `NOVITA` di `sorgente/src/novita.js` una voce con:
   - la versione;
   - la data in italiano;
   - le novità scritte per chi usa l'app, in frasi brevi e senza gergo tecnico.
3. Esegui `python3 build.py`. Il numero di versione finisce nell'app e in `sw.js`: è così che le app installate si accorgono dell'aggiornamento e mostrano il pulsante «Aggiorna».

## Regole

- Git: **non fare mai commit né push** e non lanciare procedure che li facciano. Alla fine proponi un messaggio di commit in italiano: l'utente lo copia e fa tutto lui.
- Non aggiungere al repository cartelle di build o dipendenze. `sorgente/node_modules` resta fuori.
- Gli unici host esterni ammessi sono `cdn.jsdelivr.net` (librerie con SRI) e Google Fonts. Lo stesso codice gira anche come artefatto di Claude, con regole di sicurezza strette.
- Il codice di `sorgente/src/*.js` non usa `import` né `export` e non deve contenere la sequenza di chiusura del tag script.
- I testi dell'interfaccia sono in italiano, con tono semplice.
- Nei file Markdown del repository non scrivere due parentesi graffe aperte di seguito, né una graffa seguita dal simbolo di percentuale. GitHub Pages elabora quei file con Liquid e la pubblicazione fallirebbe.

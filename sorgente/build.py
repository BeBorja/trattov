#!/usr/bin/env python3
"""Assembla trattoV: dist/index.html + dist/lib/*"""
import urllib.parse
import json, os, re, shutil, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, 'src')
DIST = os.path.join(ROOT, 'dist')
# nel repository GitHub questo file sta in sorgente/ e il sito pubblicato è la cartella sopra
REPO = os.path.basename(ROOT) == 'sorgente'
LIBS = os.path.join(ROOT, 'node_modules') if (REPO or os.path.isdir(os.path.join(ROOT, 'node_modules'))) else '/home/claude/libs/node_modules'
PAGES = os.path.dirname(ROOT) if REPO else os.path.join(ROOT, 'pages')
VERSION = os.environ.get('TRATTOV_VERSION') or json.load(open(os.path.join(ROOT, 'package.json'), encoding='utf-8'))['version']

def gfonts():
    txt = os.path.join(ROOT, 'fonts-google.txt')
    if REPO or not os.path.isdir(os.path.join(LIBS, '@next/font')):
        return open(txt, encoding='utf-8').read().strip()
    d = json.load(open(os.path.join(LIBS, '@next/font/dist/google/font-data.json')))
    out = []
    for name, v in sorted(d.items()):
        ws = v.get('weights', [])
        ital = 'italic' in v.get('styles', [])
        w = None
        if 'variable' in ws:
            ax = [a for a in v.get('axes', []) if a.get('tag') == 'wght']
            if ax:
                w = f"{ax[0]['min']}..{ax[0]['max']}"
        if w is None:
            w = ','.join(x for x in ws if x != 'variable') or '400'
        if '|' in name or '`' in name or '\\' in name:
            continue
        out.append(f"{name}|{w}|{1 if ital else 0}")
    open(txt, 'w', encoding='utf-8').write('\n'.join(out) + '\n')
    return '\n'.join(out)

V_PATH = 'M15 17C20 32 25.5 41 32 47.5L49 17'

def logo(p, small=False):
    """Logo trattoV: tessera scura, V al neon con nodo e maniglia di Bézier. p = prefisso id univoco."""
    d = (f'<linearGradient id="{p}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22143f"/><stop offset="1" stop-color="#0a0b14"/></linearGradient>'
         f'<linearGradient id="{p}s" x1="15" y1="0" x2="49" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#8b7bff"/><stop offset=".55" stop-color="#ff4fd8"/><stop offset="1" stop-color="#3de0ff"/></linearGradient>')
    if small:
        body = (f'<rect width="64" height="64" rx="15" fill="url(#{p}b)"/>'
                f'<path d="{V_PATH}" fill="none" stroke="url(#{p}s)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>'
                f'<rect x="26.5" y="42" width="11" height="11" rx="2" fill="#0f0c1d" stroke="#fff" stroke-width="3"/>')
        return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs>{d}</defs>{body}</svg>'
    d += f'<filter id="{p}g" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.2"/></filter>'
    body = (f'<rect width="64" height="64" rx="16" fill="url(#{p}b)"/>'
            f'<rect x=".5" y=".5" width="63" height="63" rx="15.5" fill="none" stroke="#fff" stroke-opacity=".14"/>'
            f'<path d="{V_PATH}" fill="none" stroke="url(#{p}s)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" filter="url(#{p}g)" opacity=".75"/>'
            f'<path d="{V_PATH}" fill="none" stroke="url(#{p}s)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="M32 47.5L46.5 52" stroke="#eef0f8" stroke-width="1.6" stroke-linecap="round" stroke-opacity=".9"/>'
            f'<circle cx="47" cy="52.2" r="2.6" fill="#eef0f8"/>'
            f'<rect x="28.3" y="43.8" width="7.4" height="7.4" rx="1.1" fill="#0f0c1d" stroke="#fff" stroke-width="1.8"/>')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-hidden="true"><defs>{d}</defs>{body}</svg>'

def logo_f(p):
    """Logo fotoV: stessa tessera, V dritta e una scia di pixel al vertice."""
    v = 'M15 17L32 47.5L49 17'
    d = (f'<linearGradient id="{p}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22143f"/><stop offset="1" stop-color="#0a0b14"/></linearGradient>'
         f'<linearGradient id="{p}s" x1="15" y1="0" x2="49" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#3de0ff"/><stop offset=".5" stop-color="#8b7bff"/><stop offset="1" stop-color="#ff4fd8"/></linearGradient>'
         f'<filter id="{p}g" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.2"/></filter>')
    body = (f'<rect width="64" height="64" rx="16" fill="url(#{p}b)"/>'
            f'<rect x=".5" y=".5" width="63" height="63" rx="15.5" fill="none" stroke="#fff" stroke-opacity=".14"/>'
            f'<path d="{v}" fill="none" stroke="url(#{p}s)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" filter="url(#{p}g)" opacity=".75"/>'
            f'<path d="{v}" fill="none" stroke="url(#{p}s)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<rect x="27.6" y="43.1" width="8.8" height="8.8" rx="1.4" fill="#fff"/>'
            f'<rect x="39.2" y="48.6" width="5.2" height="5.2" rx="1" fill="#fff" fill-opacity=".78"/>'
            f'<rect x="46.6" y="52.2" width="3.4" height="3.4" rx=".8" fill="#fff" fill-opacity=".5"/>')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-hidden="true"><defs>{d}</defs>{body}</svg>'

def favicon():
    return 'data:image/svg+xml,' + urllib.parse.quote(logo('f', True), safe=':/=,;')

# librerie: servite come file dell'app (lib/); il CDN resta solo come riserva verificata (SRI)
LIBDEF = {
    'paper':   ('paper', '0.12.18', 'dist/paper-core.min.js', 'paper-core.min.js'),
    'jspdf':   ('jspdf', '4.2.1', 'dist/jspdf.umd.min.js', 'jspdf.umd.min.js'),
    'svg2pdf': ('svg2pdf.js', '2.9.0', 'dist/svg2pdf.umd.min.js', 'svg2pdf.umd.min.js'),
    'agpsd':   ('ag-psd', '34.2.6', 'dist/bundle.js', 'ag-psd.js'),
    'pdf':     ('pdfjs-dist', '6.5.438', 'build/pdf.min.mjs', 'pdfjs.min.js'),
    'pdfw':    ('pdfjs-dist', '6.5.438', 'build/pdf.worker.min.mjs', 'pdfjs.worker.min.js'),
}
APP_FILES = ['core.js', 'tools.js', 'cmds.js', 'corners.js', 'novita.js', 'ui.js', 'aiuti.js', 'kern.js', 'f1_core.js', 'f2_view.js', 'f3_tools.js', 'f4_ops.js', 'f5_ui.js', 'f6_io.js', 'pdfvec.js', 'home.js', 'io.js']
WORKER_FILES = ['kern.js', 'w_worker.js']

def sri(path):
    import hashlib, base64
    return 'sha384-' + base64.b64encode(hashlib.sha384(open(path, 'rb').read()).digest()).decode()

def lib_table():
    t = {}
    for k, (pkg, ver, path, dst) in LIBDEF.items():
        srcf = os.path.join(LIBS, pkg, path)
        got = json.load(open(os.path.join(LIBS, pkg, 'package.json')))['version']
        if got != ver:
            sys.exit(f'ERRORE: {pkg} installato {got}, atteso {ver}')
        t[k] = {'src': 'lib/' + dst, 'cdn': f'https://cdn.jsdelivr.net/npm/{pkg}@{ver}/{path}', 'sri': sri(srcf), 'file': srcf}
    return t

SW_REG = """<script>
(() => {
  if (!('serviceWorker' in navigator) || !/^https:|^http:\\/\\/localhost|^http:\\/\\/127\\./.test(location.href)) return;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (window.__trattoUpdating) location.reload(); });
  addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('./sw.js');
      const offer = w => { if (w && navigator.serviceWorker.controller && window.trattoUpdate) window.trattoUpdate(() => w.postMessage('skipWaiting')); };
      if (reg.waiting) offer(reg.waiting);
      reg.addEventListener('updatefound', () => { const w = reg.installing; if (w) w.addEventListener('statechange', () => { if (w.state === 'installed') offer(w); }); });
      const check = () => reg.update().catch(() => { });
      setInterval(check, 36e5); document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
    } catch (e) { console.warn('Aggiornamenti automatici non attivi:', e); }
  });
})();
</script>"""
PAGES_HEAD = ('<link rel="manifest" href="manifest.webmanifest">\n'
              '<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">\n'
              '<link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png">\n'
              '<meta name="apple-mobile-web-app-title" content="trattoV">\n'
              '<meta name="mobile-web-app-capable" content="yes">\n')

def main():
    libs = lib_table()
    src_js = "'use strict';\n{\n"
    for f in APP_FILES:
        fp = os.path.join(SRC, f)
        if os.path.exists(fp):
            src_js += f'// ---- {f} ----\n' + open(fp, encoding='utf-8').read() + '\n'
    src_js += '}\n'
    # il lavoratore in sottofondo viaggia dentro la pagina (parte da un blob): la pagina resta un solo file
    wjs = "'use strict';\n" + ''.join(f'// ---- {f} ----\n' + open(os.path.join(SRC, f), encoding='utf-8').read() + '\n' for f in WORKER_FILES if os.path.exists(os.path.join(SRC, f)))
    if not REPO:
        open(os.path.join(ROOT, 'test', 'worker.js'), 'w', encoding='utf-8').write(wjs)
    html0 = open(os.path.join(SRC, 'index.html'), encoding='utf-8').read()
    fail = "document.getElementById('loadMsg').textContent='Non riesco a caricare il motore grafico: controlla la connessione e ricarica la pagina.'"
    gf = gfonts()
    # dist: librerie dai file locali (per i test); publish (artefatto) e pages (sito): dal CDN, ognuna bloccata dalla sua impronta (SRI)
    targets = ['pages'] if REPO else ['dist', 'publish', 'pages']
    for target in targets:
        cdn = target != 'dist'
        pub = {k: ({'src': v['cdn'], 'sri': v['sri']} if cdn else {'src': v['src'], 'sri': None}) for k, v in libs.items()}
        js = src_js.replace('/*GFONTS*/', gf).replace('/*LIBS_JSON*/', json.dumps(pub)).replace('/*WORKER_SRC*/', json.dumps(wjs)).replace('/*VERSION*/', VERSION)
        if '</script' in js.lower():
            sys.exit('ERRORE: il codice contiene </script')
        if target == 'dist':
            open(os.path.join(ROOT, 'test', 'app.js'), 'w', encoding='utf-8').write(js)
        pp = pub['paper']
        sri_attr = f' integrity="{pp["sri"]}" crossorigin="anonymous"' if cdn else ''
        tag = f'<script src="{pp["src"]}"{sri_attr} onerror="{fail}"></script>'
        if cdn:
            imap = {'imports': {}, 'integrity': {pub['pdf']['src']: pub['pdf']['sri']}}
            tag = f'<script type="importmap">{json.dumps(imap)}</script>\n' + tag
        html = html0.replace('<!--LIBS-->', tag)
        n = [0]
        def one(m):
            n[0] += 1
            return logo(f'tv{n[0]}')
        html = re.sub(r'/\*LOGO\*/', one, html)
        k = [0]
        def onef(_):
            k[0] += 1
            return logo_f(f'fv{k[0]}')
        html = re.sub(r'/\*LOGOF\*/', onef, html)
        html = html.replace('/*FAVICON*/', favicon()).replace('/*APP*/', js)
        if target == 'pages':
            html = re.sub(r'<meta name="claude:search"[^>]*>\n?', '', html)
            html = html.replace('<link rel="preconnect" href="https://fonts.googleapis.com">', PAGES_HEAD + '<link rel="preconnect" href="https://fonts.googleapis.com">', 1)
            html = html.replace('</body>', SW_REG + '\n</body>', 1)
        outdir = {'dist': DIST, 'publish': os.path.join(ROOT, 'publish'), 'pages': PAGES}[target]
        os.makedirs(outdir, exist_ok=True)
        if target != 'pages' and os.path.isdir(os.path.join(outdir, 'lib')):
            shutil.rmtree(os.path.join(outdir, 'lib'))
        open(os.path.join(outdir, 'index.html'), 'w', encoding='utf-8').write(html)
        if target == 'dist':
            os.makedirs(os.path.join(outdir, 'lib'), exist_ok=True)
            for kk, v in libs.items():
                shutil.copyfile(v['file'], os.path.join(outdir, v['src']))
        if target == 'pages':
            inst = open(os.path.join(SRC, 'installa.html'), encoding='utf-8').read()
            inst = inst.replace('<!--HEAD-->', PAGES_HEAD.replace('<link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png">\n', '') + f'<link rel="icon" href="{favicon()}">').replace('/*LOGO*/', logo('in1')).replace('/*VERSION*/', VERSION).replace('</body>', SW_REG + '\n</body>', 1)
            open(os.path.join(outdir, 'installa.html'), 'w', encoding='utf-8').write(inst)
            open(os.path.join(outdir, 'sw.js'), 'w', encoding='utf-8').write(open(os.path.join(SRC, 'sw.js'), encoding='utf-8').read().replace('/*VERSION*/', VERSION).replace('[]/*LIBS*/', json.dumps([v['cdn'] for v in libs.values()])))
            shutil.copyfile(os.path.join(SRC, 'manifest.webmanifest'), os.path.join(outdir, 'manifest.webmanifest'))
            os.makedirs(os.path.join(outdir, 'icons'), exist_ok=True)
            for f in sorted(os.listdir(os.path.join(SRC, 'icons'))):
                shutil.copyfile(os.path.join(SRC, 'icons', f), os.path.join(outdir, 'icons', f))
        print('ok', target, VERSION, len(html), 'byte', '→', os.path.relpath(outdir, os.path.dirname(ROOT)))

if __name__ == '__main__':
    main()

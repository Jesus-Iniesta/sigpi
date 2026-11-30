// Renderiza cada diagramas/*.mmd a img/diag-<nombre>.png con Mermaid en Chromium.
// Uso: MERMAID_JS=/ruta/a/mermaid.min.js node diagramas.js [nombre.mmd ...]
// Sin nombres renderiza todos los diagramas.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const dir = __dirname;
const mermaidJs = process.env.MERMAID_JS;
if (!mermaidJs) throw new Error('Define MERMAID_JS con la ruta de mermaid.min.js (mermaid 11).');

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ deviceScaleFactor: 2, viewport: { width: 1400, height: 900 } });
  await p.setContent('<html><body style="margin:0;background:#fff"><div id="c"></div></body></html>');
  await p.addScriptTag({ path: mermaidJs });
  await p.evaluate(() => mermaid.initialize({
    startOnLoad: false, securityLevel: 'loose', fontFamily: 'Arial, Liberation Sans, sans-serif',
    theme: 'base',
    themeVariables: {
      primaryColor: '#edf2f8', primaryBorderColor: '#1f3a5f', primaryTextColor: '#1f2a36',
      lineColor: '#5f6b76', secondaryColor: '#eaf5ef', tertiaryColor: '#f7f9fb',
      clusterBkg: '#f7f9fb', clusterBorder: '#9fb0c2', fontSize: '17px',
      actorBkg: '#edf2f8', actorBorder: '#1f3a5f', noteBkgColor: '#fdf6e3',
    },
    flowchart: { htmlLabels: true, curve: 'basis', useMaxWidth: false },
    state: { useMaxWidth: false },
    er: { useMaxWidth: false, fontSize: 20, minEntityWidth: 120, entityPadding: 12 }, sequence: { useMaxWidth: false, mirrorActors: false, actorMargin: 22, width: 118, boxMargin: 6, messageFontSize: 16, actorFontSize: 16, noteFontSize: 15 },
  }));
  const solo = process.argv.slice(2);
  for (const f of fs.readdirSync(path.join(dir, 'diagramas')).filter((x) => x.endsWith('.mmd') && (!solo.length || solo.includes(x))).sort()) {
    const src = fs.readFileSync(path.join(dir, 'diagramas', f), 'utf8');
    const svg = await p.evaluate(async (code) => (await mermaid.render('g' + Date.now(), code)).svg, src);
    await p.evaluate((s) => { const c = document.getElementById('c'); c.innerHTML = s;
      const el = c.querySelector('svg'); el.style.maxWidth = 'none'; }, svg);
    const el = await p.$('#c svg');
    const out = path.join(dir, 'img', 'diag-' + f.replace('.mmd', '.png'));
    await el.screenshot({ path: out, omitBackground: false });
    console.log('ok', out);
  }
  await b.close();
})();

// בונה דף A4 אחד לכל תוצר, וקובץ אחד לכולם: node tools/works-pdf.cjs [כתובת]. להריץ אחרי כל שינוי ב-src/works.js.
// הטקסט גדל עד שהדף מלא, ומתכווץ עד שהכול נכנס.
const { chromium } = require('playwright'); const fs = require('fs'); const { execFileSync } = require('child_process');
const url = process.argv[2] || 'http://localhost:4173/', dir = 'public/works'; fs.mkdirSync(dir, { recursive: true });
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 794, height: 1123 }, serviceWorkers: 'block' }), home = await c.newPage();
  await home.goto(url + '#/works'); await home.waitForSelector('.work');
  const ids = await home.$$eval('.work', (a) => a.map((x) => x.getAttribute('href')));
  const files = await Promise.all(ids.map(async (h, i) => {
    const p = await c.newPage(); await p.goto(url + h); await p.emulateMedia({ media: 'print' }); await p.waitForSelector('.sheet'); await p.evaluate(() => document.fonts.ready);
    const z = await p.evaluate(() => { const s = document.querySelector('.sheet'); document.querySelector('#view').style.cssText = 'padding:0;max-width:none'; document.querySelector('.ver').remove();
      const W = 794, H = 1121, put = (k) => { s.style.cssText = `width:${W / k}px;box-sizing:border-box;padding:${44 / k}px ${50 / k}px;margin:0;zoom:${k}`; return s.getBoundingClientRect().height; };
      let k = 1.6; while (k > 0.7 && put(k) > H) k -= 0.01; s.style.height = `${H / k}px`; s.style.alignContent = 'space-between'; return [+k.toFixed(2), s.scrollHeight <= s.clientHeight + 1]; });
    const f = `${dir}/${String(i + 1).padStart(2, '0')}.pdf`; await p.pdf({ path: f, width: '210mm', height: '297mm', printBackground: true, margin: { top: 0, bottom: 0, left: 0, right: 0 } });
    console.log(f, 'קנה מידה', z[0], z[1] ? 'נכנס' : 'גולש'); return f;
  }));
  await b.close(); execFileSync('pdfunite', [...files, `${dir}/all.pdf`]);
  for (const f of [...files, `${dir}/all.pdf`]) { const n = +execFileSync('pdfinfo', [f]).toString().match(/Pages:\s+(\d+)/)[1]; if (n !== (f.endsWith('all.pdf') ? files.length : 1)) { console.log('FAIL', f, n, 'עמודים'); process.exitCode = 1; } }
})();

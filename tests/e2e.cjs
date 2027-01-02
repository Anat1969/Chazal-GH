// בדיקת קצה לקצה מול vite preview: node tests/e2e.cjs [url] [תיקיית צילומים]
const { chromium } = require('playwright');
const url = process.argv[2] || 'http://localhost:4173/'; const out = process.argv[3];
const db = {}; let fail = 0;
const ok = (c, m) => { console.log(c ? 'ok  ' : 'FAIL', m); if (!c) fail++; };
(async () => {
  const b = await chromium.launch();
  const device = async (w, h) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' }); const p = await c.newPage(); p.setDefaultTimeout(6000);
    p.on('pageerror', (e) => ok(false, 'שגיאה בדף: ' + e.message));
    await p.route('**/appofapp-gh.vercel.app/**', (r) => r.abort());
    await p.route('**/rest/v1/rpc/**', (r) => { // ענן מדומה, כדי לא לכתוב למסד בבדיקה
      const q = r.request().postDataJSON(); const load = r.request().url().endsWith('load');
      if (!load) db[q.p_key] = q.p_data; r.fulfill({ json: load ? db[q.p_key] ?? null : 'ok' });
    });
    return p;
  };
  const sizes = [[1440, 900], [1280, 720], [390, 844]];
  await Promise.all(sizes.map(async ([w, h]) => {
    const p = await device(w, h), desk = w > 860;
    const see = async (name, limit = true) => {
      await p.waitForTimeout(150);
      const m = await p.evaluate(() => ({ x: document.documentElement.scrollWidth - innerWidth, r: document.documentElement.scrollHeight / innerHeight }));
      ok(m.x <= 0 && (!desk || !limit || m.r <= 1.01), `${w} ${name}: גלילה ${m.r.toFixed(2)}, רוחב עודף ${m.x}`);
      if (out) await p.screenshot({ path: `${out}/${w}-${name}.png`, fullPage: !desk });
    };
    await p.goto(url); await p.waitForSelector('app-cover'); await p.waitForTimeout(600); await see('cover');
    ok(await p.locator('.tab path[d=undefined]').count() === 0, 'אייקון לכל לשונית');
    ok(await p.locator('ai-menu .logo').isVisible(), 'כפתור הלוגו');
    await p.goto(url + '#/map'); await p.waitForSelector('#grid'); await see('map');
    ok(await p.locator('.cell').count() === 36 && await p.evaluate(() => [...document.querySelectorAll('.cell')].every((c) => c.querySelector('.chip[data-i]'))) && await p.locator('.chip.open').count() === 6, 'המפה: 36 מקומות, שישה סיפורים פתוחים');
    await p.click('.chip[data-i=boat]'); await p.click('[data-wish]'); ok(await p.locator('.chip.wish[data-i=boat]').count() === 1, 'סימון הבא בתור');
    if (!desk) await p.click('.shut'); await p.click('.chip[data-i=feast]'); await p.click('[data-learn=feast]'); ok(await p.locator('.chip.learned[data-i=feast]').count() === 1, 'סימון נלמד במפה'); await p.click('#own'); await p.fill('#mn', 'סיפור שלי'); await p.locator('#mn').blur(); ok(await p.locator('[data-add="5-5"]').textContent() === 'סיפור שלי', 'הוספת סיפור משלי'); await see('mapfill', false);
    await p.goto(url + '#/map/path'); await see('path', false); await p.click('.path [data-learn=hillel]'); ok((await p.locator('#phead h1').textContent()).includes('הבא: קמצא'), 'הצעד הבא מתקדם'); await p.click('.stages summary >> nth=5'); ok(await p.locator('.stages li').count() === 41, 'כל השאר בסדר הקריאה'); await see('path2', false);
    await p.goto(url + '#/map/why'); await see('why', false); await p.goto(url + '#/map/template'); await see('template', false); await p.click('[data-s="3"]');
    { // תנורו של עכנאי: הפורמט החדש
      await p.goto(url + '#/open/achnai'); await see('achnai-open'); await p.click('.side .btn.primary'); await p.waitForSelector('.kinmap'); await see('achnai-bg', false);
      ok((await p.locator('.sec h2').allTextContents()).map((t) => t.slice(1, 7).split(':')[0]).join() === 'הזמן,הדמויו,המילים', 'עכנאי: זמן, דמויות, מילים'); await p.click('.endrow .btn.primary'); await p.waitForSelector('.stage');
      ok(await p.locator('.pairs').count() === 6 && await p.evaluate(() => [...document.querySelectorAll('.pairs dl>div')].every((d) => d.children.length === 2 && d.children[1].textContent)), 'עכנאי: תרגום לכל משפט'); await see('achnai-full', false);
      await p.click('#play'); await p.waitForTimeout(3500); ok(await p.getAttribute('.stage', 'data-k') === '2', 'האנימציה מתקדמת'); await p.click('#play'); await p.click('.act-b >> nth=5'); ok(await p.getAttribute('.stage', 'data-k') === '6' && await p.locator('#fwd').isDisabled(), 'מעבר לפי פסקה');
      await p.click('.endrow .btn.primary'); await p.waitForSelector('.whys'); await see('achnai-meaning', false); ok(await p.locator('.fixes li').count() === 4, 'ארבע תשובות לשאלה'); await p.click('.endrow .btn.primary');
      for (let n = 1; n <= 4; n++) { await p.waitForSelector(`.stepper [aria-current]:has-text("${n}")`); await see(`achnai-s${n}`, false); if (n < 4) await p.click('#next'); } await p.goto(url + '#/sources/achnai'); await see('achnai-sources', false);
    }
    for (const id of ['hillel', 'ugly', 'yohanan', 'honi']) {
      await p.goto(`${url}#/open/${id}`); await see(`${id}-open`); ok(await p.locator('.tab').count() === 7, `${id}: סרגל קבוע`);
      await p.click('.side .btn.primary'); await p.waitForSelector('.axis'); await see(`${id}-bg`, false); await p.click('.side .btn.primary'); await p.waitForSelector('.tale');
      ok(await p.locator('.tale .src').count() === await p.locator('.tale article').count(), `${id}: מקור לכל חלק`); await see(`${id}-full`, false);
      await p.click('.main .btn.primary'); await p.waitForSelector('.insight'); await see(`${id}-meaning`, false); await p.click('.main .btn.primary');
      for (let n = 1; n <= 4; n++) { await p.waitForSelector(`.stepper [aria-current]:has-text("${n}")`); if (id === 'hillel') { await p.click('[data-c="1"]'); await p.click('#keep'); } await see(`${id}-s${n}`, false); if (n < 4) await p.click('#next'); }
      await p.goto(`${url}#/sources/${id}`); await see(`${id}-sources`, false);
    }
    await p.goto(url + '#/journal'); ok((await p.locator('.log li').count()) === 4, 'הלל ביומן'); await p.click('[data-del]');
    await p.goto(url + '#/open'); await see('open'); await p.click('.btn.primary');
    ok(p.url().endsWith('#/story/background'), 'הכפתור הראשון מוביל לסיפור, לא להתלבטות'); await see('background', false); await p.click('.side .btn.primary');
    await p.waitForSelector('.tale'); ok(await p.locator('.tale article').count() === 7, 'הסיפור המלא: שבעה חלקים'); ok(await p.locator('.tale .src').count() === 7, 'ולכל חלק המקור'); await see('full', false); await p.click('.btn.primary');
    await p.waitForSelector('.insight'); await see('meaning', false); await p.click('.main .btn.primary');
    for (let n = 1; n <= 5; n++) {
      await p.waitForSelector(`.stepper [aria-current]:has-text("${n}")`);
      ok(await p.evaluate(() => ['.he', '.src'].every((q) => document.querySelector('.col ' + q).compareDocumentPosition(document.querySelector('.ask')) & 4)), `תחנה ${n}: הסיפור והמקור לפני השאלה`);
      await p.click(`[data-c="${n % 3}"]`); await p.fill('#why', 'כי ברגע הזה עוד אפשר לשנות, והמחיר קטן.'); await p.click('#keep');
      await p.waitForSelector('.stop'); if (n === 3) await p.click('[data-c="1"]');
      await see(`s${n}`, false); await p.click('#next');
    }
    await see('defence', false); await p.fill('#n-verdict', 'לא אשם'); await p.goto(url + '#/versions'); await see('versions');
    await p.goto(url + '#/journal'); ok((await p.locator('.log li').count()) === 5, 'חמש הכרעות ביומן'); ok(await p.locator('.turned').count() === 1, 'שינוי דעה נרשם'); await see('journal', false);
    await p.goto(url + '#/journal/lesson'); await p.fill('#n-d1', 'בדיקה'); await see('lesson');
    await p.goto(url + '#/works'); ok((await p.locator('.work').count()) === 12, '12 תוצרים'); await see('works'); await p.click('.work >> nth=3');
    await p.waitForSelector('.sheet'); await see('sheet', false);
    const pdf = await p.request.get(new URL(await p.locator('.stepper .btn').getAttribute('href'), url).href); ok(pdf.ok() && (await pdf.body()).subarray(0, 4).toString() === '%PDF', 'קובץ להורדה');
    await p.goto(url + '#/sources'); await see('sources', false);
    await p.waitForTimeout(1200);
    const code = await p.evaluate(() => localStorage.getItem('chazal.key'));
    const q = await device(w, h); await q.goto(url + '#/journal/device'); await q.fill('#code', code); await q.click('#codeform .btn'); await q.waitForTimeout(400);
    await q.goto(url + '#/journal'); ok((await q.locator('.log li').count()) === 5, 'מכשיר שני רואה את היומן');
    await q.click('[data-del]'); ok((await q.locator('.log li').count()) === 0, 'מחיקה'); await q.click('.undo button'); ok((await q.locator('.log li').count()) === 5, 'שחזור');
    await p.close(); await q.close();
  }));
  await b.close(); console.log(fail ? `נכשלו ${fail}` : 'הכול עבר'); process.exit(fail ? 1 : 0);
})();

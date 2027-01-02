import './style.css';
import { VALUES, DEFENCE, VERSIONS } from './content.js';
import { STORIES, story } from './stories/index.js';
import { TYPES, QS, ITEMS, WHY, PLACE, FIRST, THEN } from './map.js';
import { WORKS, KINDS, LEVELS, REFS } from './works.js';
import * as S from './store.js';
import { plan, legend } from './plan.js';
import { attachVoice } from './voice.js';
import { deepPages } from './deep.js';

const $ = (q, r = document) => r.querySelector(q);
const $$ = (q, r = document) => [...r.querySelectorAll(q)];
const view = $('#view');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const rich = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const lines = (a) => a.map((t) => `<span class="ln">${rich(t)}</span>`).join('');

// רכיבים משותפים מאפליקציית האם, עם עותק מקומי כגיבוי
const shared = (n) => new Promise((ok) => {
  const add = (src, next) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => (next ? add(next) : ok()); document.head.append(s); };
  add(`https://appofapp-gh.vercel.app/${n}.js`, `./vendor/${n}.js`);
});
shared('ai-menu'); shared('cover');

const ICON = { // אייקון קו לכל לשונית
  map: 'M4 4h16v16H4zM4 9.3h16M4 14.7h16M9.3 4v16M14.7 4v16', open: 'M4 20V5h10v15M14 8l6-2v16l-6-2M11 12v2', story: 'M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1v14', hall: 'M4 4h16v16H4zM4 12h6M14 12h6M12 4v4M12 16v4',
  defence: 'M12 4v16M6 20h12M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z', versions: 'M4 5h6v14H4zM14 5h6v14h-6z', works: 'M4 4h9v9H4zM16 4h4v9h-4zM4 16h4v4H4zM11 16h9v4h-9z', journal: 'M6 3h13v18H6zM9 3v18M12 8h4M12 12h4', sources: 'M4 20h16M6 20V9M10 20V9M14 20V9M18 20V9M3 9l9-6 9 6z',
};
const icon = (k) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
const TABS = [['map', 'המפה'], ['open', 'פתיחה'], ['story', 'הסיפור'], ['hall', 'החדר'], ['works', 'יצירות'], ['journal', 'היומן'], ['sources', 'מקורות']];
// הסיפור שבו נמצאים. הכתובת קובעת: #/hall/2/hillel. בלי שם, זה קמצא ובר קמצא.
let cur = STORIES[0];
const IN_STORY = ['open', 'story', 'hall', 'defence', 'versions', 'sources'], ONLY_KAMTZA = ['defence', 'versions'];
const to = (page, arg = '', st = cur) => `#/${page}${st === STORIES[0] ? (arg ? `/${arg}` : '') : `/${arg ? `${arg}/` : ''}${st.id}`}`;
const STORY_TABS = [['background', 'הרקע והדמויות'], ['full', 'הסיפור והמקור'], ['meaning', 'למה סיפרו אותו'], ['defence', 'הסנגוריה'], ['versions', 'שתי גרסאות']];
const storyNav = (tab) => { const i = STORY_TABS.findIndex((t) => t[0] === tab); return `<nav class="stepper" aria-label="חלקי הסיפור">${STORY_TABS.slice(0, cur.extra ? 5 : 3).map(([k, t], j) => `<a class="press${j < i ? ' past' : ''}" href="${ONLY_KAMTZA.includes(k) ? `#/${k}` : to('story', k)}"${j === i ? ' aria-current="step"' : ''}><i class="num">${j + 1}</i>${t}</a>`).join('')}</nav>`; };
const isDone = (x) => !!S.entry(x.key)?.rev;
const doneCount = () => cur.stations.filter(isDone).length;
const afterHall = () => (cur.extra ? ['#/defence', 'לסנגוריה'] : ['#/journal', 'ליומן']);
const nextHref = () => { const x = cur.stations.find((t) => !isDone(t)); return x ? to('hall', x.id) : afterHall()[0]; };
const srcLink = ([t, u]) => `<a class="srcl" href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`;
const KIND = { fact: 'לשון המקור', reading: 'פרשנות', mine: 'פרשנות שלנו', study: 'מהמחקר' };

function voice(v) {
  return `<li class="voice-item k-${v.kind}"><h4>${esc(v.who)} <small>${KIND[v.kind]}</small></h4><p>${rich(v.t)}</p>${v.q ? `<q class="src">${esc(v.q)}</q>` : ''}${v.src ? srcLink(v.src) : ''}</li>`;
}

const pages = {
  cover() {
    view.innerHTML = `<app-cover src="./cover.json"><div slot="art" class="art">${plan(STORIES[0].scene, { all: true })}</div></app-cover>`;
  },

  map(tab) { mapPage(tab); },

  open() {
    const n = doneCount(), c = cur, all = c.stations.length;
    view.innerHTML = `<div class="page golden">
      <section class="main">
        <h1>${esc(c.h1)}</h1>
        <p class="lead">${lines(c.lead)}</p>
        <div class="fig">${plan(c.scene, { all: true })}</div>${legend(c.scene)}
      </section>
      <aside class="side">
        <h2>קודם מכירים את הסיפור, ואז נכנסים אליו</h2>
        <ol class="steps">
          <li><a class="press" href="${to('story', 'background')}"><b>הסיפור</b><span>הרקע, הדמויות, הסיפור המלא והמקור.</span></a></li>
          <li><a class="press" href="${to('hall', 1)}"><b>החדר</b><span>${all === 5 ? 'חמישה' : 'ארבעה'} רגעים של הכרעה. מה הייתי עושה?</span></a></li>
          ${c.extra ? '<li><a class="press" href="#/defence"><b>מבט שני</b><span>האם האשם באמת אשם, ומה מספר מקור אחר.</span></a></li>' : ''}
          <li><a class="press" href="#/journal/lesson"><b>הלקח שלי</b><span>דילמה מהעבודה, לאור הסיפור.</span></a></li>
        </ol>
        <p class="note">${lines([`**למה:** ${c.why}`, '**מה יוצא מזה:** יומן פרטי של ההכרעות שלי והנימוקים.'])}</p>
        <div class="acts"><a class="btn primary" href="${n ? nextHref() : to('story', 'background')}">${n === 0 ? 'להתחיל מהסיפור' : n === all ? afterHall()[1] : 'להמשיך בחדר'}</a>${learnBtn(c.id)}</div>
        <p class="tiny">${lines([`המקור: ${c.src}.`, 'זו אגדה, לא תיעוד היסטורי.'])}</p>
      </aside></div>`;
    bindLearn();
  },

  story(tab = 'background') {
    if (!STORY_TABS.slice(0, 3).some((t) => t[0] === tab)) tab = 'background';
    view.innerHTML = `<div class="page storypage">${storyNav(tab)}${cur.deep ? deep[tab](cur) : { background: sBackground, full: sFull, meaning: sMeaning }[tab]()}</div>`;
    if (tab === 'full') (cur.deep ? deep.bind(cur) : followStory());
  },

  hall(arg) {
    const all = cur.stations.length, n = Math.min(Math.max(1, Math.trunc(+arg) || 1), all);
    if (String(n) !== arg) history.replaceState(null, '', to('hall', n));
    const st = cur.stations[n - 1], part = cur.parts[st.part], prev = cur.parts[st.part - 1];
    view.innerHTML = `<div class="page hall">
      <nav class="stepper" aria-label="תחנות">${cur.stations.map((x) => `<a class="press${isDone(x) && x.id !== n ? ' past' : ''}" href="${to('hall', x.id)}"${x.id === n ? ' aria-current="step"' : ''}><i class="num">${x.id}</i>${esc(x.name)}</a>`).join('')}</nav>
      <h1>${esc(st.moment)}</h1>
      <p class="sofar"><b>${n === 1 ? 'איפה אנחנו:' : 'עד עכשיו:'}</b> ${esc(n === 1 ? (cur.extra ? 'ירושלים, לפני החורבן. אדם מכין סעודה בביתו.' : cur.card) : `${prev.title}.`)} <a href="${to('story', 'full')}">לסיפור המלא</a></p>
      <div class="three">
      <section class="col"><h2><i class="num">1</i>מה קרה</h2>
        <p class="he">${lines(part.he)}</p>
        <p class="src" lang="arc">${esc(part.src)}</p><p class="tiny">לשון התלמוד, ${esc(part.by)}</p></section>
      <section class="col"><h2><i class="num">2</i>איך מבינים את זה</h2>
        <div class="fig">${plan(cur.scene, { at: n, revealed: n })}</div>${legend(cur.scene)}
        <ul class="voices">${st.voices.map(voice).join('')}</ul></section>
      <section class="col act"><h2><i class="num">3</i>מה הייתי עושה</h2>
        <p class="ask">${esc(st.ask)}</p>
        <div class="opts" role="group" aria-label="אפשרויות">${st.options.map((o, i) => `<button class="press opt" data-c="${i}"><b>${esc(o.t)}</b><small>המחיר: ${esc(o.cost)}</small></button>`).join('')}</div>
        <label for="why">ולמה? <small>רשות</small></label>
        <textarea id="why" class="field" rows="2" maxlength="1500" placeholder="משפט אחד מספיק">${esc(S.entry(st.key)?.why)}</textarea>
        <div id="after" role="status"></div>
        <a class="btn" id="next" href="${n === all ? afterHall()[0] : to('hall', n + 1)}">${n === all ? afterHall()[1] : `לתחנה הבאה: ${esc(cur.stations[n].name)}`}</a>
      </section></div></div>`;
    const paint = () => {
      const e = S.entry(st.key) || {}, fin = e.c2 ?? e.c, turned = e.c2 != null && e.c2 !== e.c;
      $$('[data-c]').forEach((b) => b.setAttribute('aria-pressed', String(fin === +b.dataset.c)));
      $('#next').classList.toggle('primary', !!e.rev);
      $('#after').innerHTML = e.c == null ? '<p class="hint">בוחרים דרך אחת. אין תשובה נכונה.</p>'
        : !e.rev ? '<button class="btn primary" id="keep">זו ההכרעה שלי</button>'
          : `<p class="kept">${turned ? `הדעה השתנתה. קודם בחרתי: ${esc(st.options[e.c].t)}.` : 'נשמר ביומן. לחיצה על דרך אחרת תירשם כשינוי דעה.'}</p><p class="stop"><small>${cur.extra ? 'לפי הסיפור, יכול היה לעצור:' : 'מי החזיק את הרגע בידיים:'}</small>${esc(st.who)}</p>`;
      $('#keep')?.addEventListener('click', () => { S.save(st.key, { why: $('#why').value.trim(), rev: true }); paint(); $('#next').focus({ preventScroll: true }); });
    };
    $$('[data-c]').forEach((b) => b.addEventListener('click', () => { S.save(st.key, S.entry(st.key)?.rev ? { c2: +b.dataset.c } : { c: +b.dataset.c }); paint(); }));
    $('#why').addEventListener('input', (ev) => S.save(st.key, { why: ev.target.value }));
    paint();
  },

  defence() {
    const d = DEFENCE;
    view.innerHTML = `<div class="page">${storyNav('defence')}<div class="golden">
      <section class="main"><h1>${d.title}</h1><p class="lead">${lines([d.lead])}</p>
        <ol class="points">${d.points.map((p) => `<li><h2>${esc(p.h)}</h2><p>${rich(p.t)}</p>${p.q ? `<q class="src">${esc(p.q)}</q>` : ''}<p class="tiny">${p.href ? srcLink([p.by, p.href]) : esc(p.by)}</p></li>`).join('')}</ol></section>
      <aside class="side"><h2>והקולות שמנגד</h2>
        <ul class="voices">${d.against.map((v) => voice({ ...v, kind: 'reading' })).join('')}</ul>
        <label for="n-verdict">הפסק שלי: אשם, או לא?</label>
        <textarea id="n-verdict" data-note="verdict" class="field" rows="2" maxlength="1500">${esc(S.note('verdict'))}</textarea>
        <a class="btn primary" href="#/versions">לשתי הגרסאות</a></aside></div></div>`;
  },

  versions() {
    const v = VERSIONS;
    view.innerHTML = `<div class="page">${storyNav('versions')}<h1>${v.title}</h1><p class="lead">${lines([v.lead])}</p>
      <table class="vs"><thead><tr><th scope="col"><span class="sr">השאלה</span></th><th scope="col">תלמוד בבלי, גיטין</th><th scope="col">איכה רבה</th></tr></thead>
      <tbody>${v.rows.map((r) => `<tr${r[3] ? ' class="key"' : ''}><th scope="row">${esc(r[0])}</th><td>${rich(r[1])}</td><td>${rich(r[2])}</td></tr>`).join('')}</tbody></table>
      <p class="insight"><mark>${rich(v.insight)}</mark></p>
      <div class="row"><a class="btn primary" href="#/journal/lesson">ללקח שלי</a><p class="tiny">${esc(v.note)}</p></div></div>`;
  },

  works(id) {
    const i = WORKS.findIndex((w) => w.id === id);
    if (i >= 0) { sheet(i); return; }
    view.innerHTML = `<div class="page"><div class="headrow"><h1>קמצא ובר קמצא, בארבע דרכי חשיבה</h1><a class="btn primary" href="./works/all.pdf" download="kamtza-all.pdf">הורדת הכול, 12 דפי A4</a></div><p class="lead">${lines(['הכתבה **מספרת**, המאמר **מכריע**, המסה **שואלת**, והיצירה **ממציאה**.', 'המאמרים, המסות והיצירות נולדו משאלה שתוצר קודם השאיר פתוחה.'])}</p>
      <div class="kinds">${Object.entries(KINDS).map(([k, d]) => `<section><h2>${d[0]}</h2><p class="tiny">${d[1]}. ${d[3]}.</p>${WORKS.map((w, j) => w.kind !== k ? '' : `<a class="press work" href="#/works/${w.id}"><span class="num">${nn(j)}</span><b>${esc(w.title)}</b><small>${esc(w.lead)}</small></a>`).join('')}</section>`).join('')}</div></div>`;
  },

  journal(tab = 'choices') {
    const tabs = [['choices', 'ההכרעות'], ['lesson', 'הלקח והדילמה'], ['device', 'מכשיר נוסף']];
    if (!tabs.some((t) => t[0] === tab)) tab = 'choices';
    const head = `<nav class="stepper" aria-label="חלקי היומן">${tabs.map(([k, t]) => `<a class="press" href="#/journal/${k}"${k === tab ? ' aria-current="step"' : ''}>${t}</a>`).join('')}</nav>`;
    view.innerHTML = `<div class="page journal">${head}${{ choices: jChoices, lesson: jLesson, device: jDevice }[tab]()}</div>`;
    $('#again')?.addEventListener('click', () => { cur = story($('#which').value); S.newRound(cur.id); location.hash = to('hall', 1); });
    $('#print')?.addEventListener('click', () => window.print());
    $$('[data-del]').forEach((b) => b.addEventListener('click', () => {
      const r = +b.dataset.del, sid = b.dataset.sid, ids = Object.entries(S.getData().entries).filter(([, e]) => e.r === r && S.storyOf(e.s) === sid && !e.del).map(([k]) => k);
      ids.forEach((k) => S.putEntry(k, { del: true })); render();
      const u = document.createElement('p'); u.className = 'undo'; u.innerHTML = 'הסבב נמחק. <button class="press">שחזור</button>';
      $('.journal').prepend(u); $('button', u).addEventListener('click', () => { ids.forEach((k) => S.putEntry(k, { del: false })); render(); });
    }));
    $('#copy')?.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(S.getCode()); $('#cmsg').textContent = 'הקוד הועתק.'; } catch { $('#cmsg').textContent = S.getCode(); }
    });
    $('#codeform')?.addEventListener('submit', async (ev) => {
      ev.preventDefault(); const err = await S.useCode($('#code').value);
      $('#umsg').textContent = err || 'היומן מחובר. ההכרעות מהמכשיר השני מופיעות כאן.';
    });
  },

  sources() {
    view.innerHTML = `<div class="page"><h1>${cur.extra ? 'מה נבדק במקור, ומה מובא מיד שנייה' : `${cur.name}: כל ציטוט נבדק מול המקור`}</h1>
      <nav class="stepper pick" aria-label="מקורות לפי סיפור">${STORIES.map((x) => `<a class="press" href="${to('sources', '', x)}"${x === cur ? ' aria-current="page"' : ''}>${esc(x.name)}</a>`).join('')}</nav>
      <div class="golden">${(cur.extra ? cur.sources : [['המקורות עצמם, והפרשנים', cur.sources]]).map(([h, list]) => `<section><h2>${h}</h2><ul class="srclist">${list.map(([t, u, d]) => `<li>${srcLink([t, u])}<span>${esc(d)}</span></li>`).join('')}</ul></section>`).reverse().join('')}</div>
      <p class="note">${lines(['**לשון המקור:** ציטוט, או תיאור צמוד של הכתוב.', '**פרשנות:** עמדה של פרשן או חוקר, בשמו.', '**פרשנות שלנו:** התחנות, האפשרויות, המחירים ושמות הערכים.'])}</p></div>`;
  },
};

// תחילת הדף: סדר הלמידה הוא מכירים, קוראים, מבינים
function axisSvg(A) { const X = (y) => 960 - ((y - A.from) / (A.to - A.from)) * 920; return `<svg class="axis" viewBox="0 0 1000 150" role="img" aria-label="ציר זמן: ${A.pts.map((y) => y.slice(1, 4).join(' ')).join(', ')}"><path class="ax" d="M20 62 H980"/>${A.pts.map((y) => `<g${y[4] ? ' class="ev"' : ''}><circle cx="${X(y[0])}" cy="62" r="9"/><text x="${X(y[0])}" y="34">${esc(y[1])}</text><text x="${X(y[0])}" y="100">${esc(y[2])}</text><text x="${X(y[0])}" y="126">${esc(y[3])}</text></g>`).join('')}</svg>`; }
const deep = deepPages({ esc, rich, lines, srcLink, axisSvg, to, $, $$ });
function sBackground() {
  const B = cur.bg, A = B.axis;
  return `<h1>${B.title}</h1><p class="lead">${lines(B.lead)}</p><div class="golden">
    <section class="main"><h2>מי בסיפור, ומה כל אחד רוצה</h2>
      <table class="who"><thead><tr><th scope="col">הדמות</th><th scope="col">מי זה</th><th scope="col">מה הוא רוצה</th></tr></thead><tbody>${B.people.map((r) => `<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table>
      <h2>${A.title}</h2>
      ${axisSvg(A)}
    </section>
    <aside class="side"><h2>חמש מילים שכדאי להכיר</h2><dl class="words">${B.words.map((w) => `<div><dt>${esc(w[0])}</dt><dd>${esc(w[1])}</dd></div>`).join('')}</dl>
      <a class="btn primary" href="${to('story', 'full')}">לסיפור ולמקור</a>
      <p class="tiny">${B.sources.map(srcLink).join('<br>')}</p></aside></div>`;
}
function sFull() {
  return `<h1>הסיפור המלא, והמקור לצידו</h1><p class="lead">${lines(['בכל שורה: הסבר בעברית של היום, ולידו לשון התלמוד.', 'התוכנית מתקדמת יחד עם הקריאה.'])}</p><div class="golden">
    <section class="main tale">${cur.parts.map((p, i) => `<article data-part="${i}"><h2>${esc(p.title)}</h2><p class="he">${lines(p.he)}</p><div><p class="src" lang="arc">${esc(p.src)}</p><p class="tiny">${esc(p.by)}</p></div></article>`).join('')}
      <a class="btn primary" href="${to('story', 'meaning')}">למה סיפרו אותו</a></section>
    <aside class="side follow"><div class="fig" id="map"></div><p class="now" id="now"></p>${legend(cur.scene)}
      <p class="tiny">${lines(['**עובדה:** לשון התלמוד. **פרשנות:** הכותרות והחלוקה לחלקים.'])}<br>${srcLink(cur.extra ? ['ספריא, גיטין נ"ה ע"ב', 'https://www.sefaria.org/Gittin.55b'] : cur.sources[0])}</p></aside></div>`;
}
function followStory() {
  let on = -1; const c = cur, last = c.parts.length - 1;
  const show = (k) => { if (k === on) return; on = k; const st = c.stations.findLast((x) => x.part <= k); $('#map').innerHTML = plan(c.scene, { at: st?.part === k ? st.id : 0, revealed: st?.id || 0 }); $('#now').textContent = c.parts[k].name; $$('.tale article').forEach((x) => x.classList.toggle('on', +x.dataset.part === k)); };
  const pick = () => {
    if (!$('.tale')) { window.removeEventListener('scroll', pick); return; }
    const end = innerHeight + scrollY >= document.documentElement.scrollHeight - 8;
    const line = innerHeight * 0.45; let k = 0;
    $$('.tale article').forEach((x) => { if (x.getBoundingClientRect().top < line) k = +x.dataset.part; });
    show(end ? last : scrollY < 10 ? 0 : k);
  };
  window.addEventListener('scroll', pick, { passive: true }); show(0);
}
function sMeaning() {
  const M = cur.meaning;
  return `<h1>${M.title}</h1><p class="lead">${lines(M.lead)}</p><div class="golden">
    <section class="main"><table class="who"><thead><tr>${M.head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${M.rows.map((r) => `<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table>
      <p class="insight"><mark>${rich(M.ask)}</mark></p><a class="btn primary" href="${to('hall', 1)}">להיכנס לחדר</a></section>
    <aside class="side"><h2>אגדה, ומה שמאחוריה</h2><ul class="voices">${M.cards.map(voice).join('')}</ul></aside></div>`;
}

const nn = (i) => String(i + 1).padStart(2, '0');
function sheet(i) {
  const w = WORKS[i], k = KINDS[w.kind], from = WORKS.findIndex((x) => x.id === w.from), kids = WORKS.filter((x) => x.from === w.id);
  const words = w.blocks.flatMap((b) => b[2]).join(' ').split(/\s+/).length, refs = [...new Set(w.blocks.flatMap((b) => b[3] || []))];
  const go = (x, t) => `<a class="press" href="#/works/${x.id}">${t}: ${esc(x.title)}</a>`;
  view.innerHTML = `<div class="page workpage"><nav class="stepper" aria-label="ניווט בין התוצרים"><a class="press" href="#/works">כל היצירות</a>${i ? `<a class="press" href="#/works/${WORKS[i - 1].id}">הקודם</a>` : ''}${WORKS[i + 1] ? `<a class="press" href="#/works/${WORKS[i + 1].id}">הבא</a>` : ''}<a class="btn primary" href="./works/${nn(i)}.pdf" download="kamtza-${nn(i)}.pdf">הורדה כ-PDF</a></nav>
    <article class="sheet kind-${w.kind}"><header><p class="genre"><b>${k[0]}</b><span>${w.form || k[1]}</span><span>${k[3]}</span><span>${words < 200 ? 'דקת קריאה' : 'כשתי דקות קריאה'}</span>${from >= 0 ? `<span>התפתח מ: ${esc(WORKS[from].title)}</span>` : ''}<span class="num">${nn(i)}/${WORKS.length}</span></p>
      <h1>${esc(w.title)}</h1><p class="lead">${esc(w.lead)}</p>${w.sure ? `<p class="sure"><b>עד כמה זה בטוח: ${w.sure[0]}</b><i aria-hidden="true">${[1, 2, 3, 4].map((x) => `<u${x <= w.sure[1] ? ' class="on"' : ''}></u>`).join('')}</i></p>` : ''}</header>
      <div class="body">${w.blocks.map(([l, h, t, , c]) => `<section class="lv-${l} ${c || ''}"><h2>${esc(h)} <small>${LEVELS[l]}</small></h2><p>${lines(t)}</p></section>`).join('')}</div>
      <p class="insight"><mark>${rich(w.insight)}</mark></p><p class="openq"><small>השאלה שנשארת פתוחה</small>${esc(w.question)}</p>
      <footer>מקורות: ${refs.map((r) => srcLink(REFS[r])).join(' , ').replaceAll(' , ', ', ')}</footer></article>
    <div class="row kin">${from >= 0 ? go(WORKS[from], `נולד מתוך ${KINDS[WORKS[from].kind][0]}`) : ''}${kids.map((x) => go(x, `הוליד ${KINDS[x.kind][0]}`)).join('')}</div></div>`;
}
function stats() {
  const chosen = {}, offered = {}; const seen = new Set(); let total = 0, turned = 0;
  for (const sy of STORIES) for (const r of S.rounds(sy.id)) for (const st of sy.stations) {
    const e = S.entry(st.key, r); if (!e?.rev) continue;
    total++; seen.add(sy.id); if (e.c2 != null && e.c2 !== e.c) turned++;
    st.options.forEach((o) => { offered[o.v] = (offered[o.v] || 0) + 1; });
    const v = st.options[e.c].v; chosen[v] = (chosen[v] || 0) + 1;
  }
  const rows = Object.keys(VALUES).filter((v) => offered[v]).map((v) => ({ v, c: chosen[v] || 0, o: offered[v] })).sort((a, b) => b.c - a.c || a.o - b.o);
  return { rows, total, turned, seen: seen.size };
}

function jChoices() {
  const { rows, total, turned, seen } = stats();
  if (!total) return `<div class="empty"><h1>היומן מחכה להכרעה הראשונה</h1><p class="lead">${lines(['כל הכרעה בחדר, והנימוק שלה, נשמרים כאן.'])}</p><a class="btn primary" href="#/map">לבחור סיפור במפה</a></div>`;
  const top = rows.filter((r) => r.c === rows[0].c);
  const title = rows[0].c < 2 ? 'עדיין אין ערך שחוזר' : top.length === 1 ? `הערך שחזר הכי הרבה: ${VALUES[top[0].v]}` : `חוזרים במידה שווה: ${top.map((t) => VALUES[t.v]).join(', ')}`;
  const max = Math.max(...rows.map((r) => r.o));
  const rs = STORIES.flatMap((sy) => S.rounds(sy.id).filter((r) => sy.stations.some((x) => S.entry(x.key, r)?.rev)).map((r) => [sy, r])).sort((a, b) => b[1] - a[1]);
  return `<h1>${title}</h1><p class="lead">${lines([`${total === 1 ? 'הכרעה אחת' : `${total} הכרעות`}, ${turned === 0 ? 'ובלי שינוי דעה בינתיים' : turned === 1 ? 'ופעם אחת הדעה השתנתה' : `וב-${turned} מהן הדעה השתנתה`}.`, seen === 1 ? 'זה דפוס בסיפור אחד, לא אבחנה.' : `זה דפוס ב-${seen} סיפורים, לא אבחנה.`])}</p>
  <div class="golden">
    <section class="main">${rs.map(([sy, r]) => `<div class="round"><h2>${esc(sy.name)} <small>${new Date(r).toLocaleDateString('he-IL')}</small> <button class="press small" data-del="${r}" data-sid="${sy.id}">מחיקה</button></h2><ol class="log">${sy.stations.map((st) => {
      const e = S.entry(st.key, r); if (!e?.rev) return '';
      const t = e.c2 != null && e.c2 !== e.c;
      return `<li><h3>${esc(st.name)}</h3><div><p><b>${esc(st.options[e.c].t)}</b> <small>${VALUES[st.options[e.c].v]}</small></p>${e.why ? `<p class="why">${esc(e.why)}</p>` : ''}${t ? `<p class="turned">ואחר כך: ${esc(st.options[e.c2].t)} <small>${VALUES[st.options[e.c2].v]}</small></p>` : ''}</div></li>`;
    }).join('')}</ol></div>`).join('')}</section>
    <aside class="side"><h2>במה בחרתי, מתוך מה שהוצע</h2>
      <dl class="bars">${rows.map((r) => `<div><dt>${VALUES[r.v]}</dt><dd><i class="off" style="width:${(r.o / max) * 100}%"><i class="on" style="width:${(r.c / r.o) * 100}%"></i></i><span class="num">${r.c}/${r.o}</span></dd></div>`).join('')}</dl>
      <p class="tiny">${lines(['הפס הבהיר: כמה פעמים הערך הוצע.', 'הכהה: כמה פעמים נבחר, בהכרעה הראשונה.'])}</p>
      <label for="which">לעבור שוב על סיפור</label><select id="which" class="field">${STORIES.map((x) => `<option value="${x.id}"${x === cur ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select>
      <div class="acts"><button class="btn" id="again">סבב חדש</button><button class="btn" id="print">הדפסת היומן</button><a class="btn" href="./kamtza-a4.pdf" target="_blank" rel="noopener">דף סיכום A4: קמצא</a></div></aside></div>`;
}

const field = (k, l, rows = 2) => `<label for="n-${k}">${l}</label><textarea id="n-${k}" data-note="${k}" class="field" rows="${rows}" maxlength="3000">${esc(S.note(k))}</textarea>`;
function jLesson() {
  return `<h1>מהסיפור אל השולחן שלי</h1><div class="golden">
    <section class="main"><h2>דילמה אמיתית מהעבודה</h2><p class="tiny">בלי שמות של אנשים.</p>
      ${field('d1', 'מה קרה, ומי נפגע?', 3)}${field('d2', 'מי ראה ושתק? מי יכול היה לעצור?')}${field('d3', 'מה הטיעון הטוב ביותר בעד מי שלא הכריע?')}</section>
    <aside class="side"><h2>הלקח שלי</h2>${field('lesson', 'מה לקחתי מהסיפור, במילים שלי?', 3)}${field('tomorrow', 'מה אעשה אחרת מחר?')}</aside></div>`;
}
function jDevice() {
  return `<h1>אותו יומן, גם בטלפון</h1><p class="lead">${lines(['היומן פרטי. אין התחברות, ולכן **הקוד הוא המפתח**.', 'מי שמחזיק בקוד יכול לקרוא את היומן. בלי הקוד אי אפשר לשחזר אותו במכשיר אחר.'])}</p>
    <div class="golden"><section class="main"><h2>במכשיר השני</h2><form id="codeform"><label for="code">הדבקת הקוד</label><input id="code" type="password" class="field" autocomplete="off" dir="ltr"><button class="btn primary">חיבור היומן</button></form><p id="umsg" role="status"></p></section>
    <aside class="side"><h2>במכשיר הזה</h2><button class="btn" id="copy">העתקת קוד היומן</button><p id="cmsg" role="status"></p></aside></div>`;
}

// המפה: שורה = סוג הסיפור, טור = השאלה. כל תא הוא מקום, גם כשהוא ריק.
const at = (t, q) => ITEMS.filter((x) => x.t === t && x.q === q);
const mine = (t, q) => S.note(`map-${t}-${q}-n`).trim();
const wish = (x) => S.note(`next-${x.id}`) === '1';
const learned = (id) => S.note(`learned-${id}`) === '1';
const learnBtn = (id) => `<button class="press learn" data-learn="${id}" aria-pressed="${learned(id)}">נלמד</button>`;
const bindLearn = (after, r = view) => $$('[data-learn]', r).forEach((b) => b.addEventListener('click', () => { const id = b.dataset.learn; S.putNote(`learned-${id}`, learned(id) ? '' : '1'); $$(`[data-learn="${id}"]`).forEach((x) => x.setAttribute('aria-pressed', String(learned(id)))); after?.(); }));
const cells = TYPES.flatMap((_, t) => QS.map((_, q) => ({ t, q, list: at(t, q) })));
let pickd = null, filter = '', sortBy = -1;
function mapPage(tab = 'places') {
  const tabs = [['places', 'המפה'], ['path', 'סדר קריאה'], ['why', 'למה דווקא אלה'], ['template', 'התבנית']];
  if (!tabs.some((t) => t[0] === tab)) tab = 'places';
  view.innerHTML = `<div class="page mappage"><nav class="stepper" aria-label="חלקי המפה">${tabs.map(([k, t], i) => `<a class="press" href="#/map/${k}"${k === tab ? ' aria-current="step"' : ''}><i class="num">${i + 1}</i>${t}</a>`).join('')}</nav>${{ places: mPlaces, path: mPath, why: mWhy, template: mTemplate }[tab]()}</div>`;
  ({ places: bindPlaces, path: () => bindLearn(mTitle), why: bindWish, template: bindTemplate }[tab])();
}
function mPlaces() {
  const open = ITEMS.filter((x) => x.open), homes = new Set(open.map((x) => `${x.t}-${x.q}`)).size;
  const F = [['open', 'אפשר להיכנס', open.length], ['known', 'מוכר, עוד לא נבנה', ITEMS.length - open.length], ['wish', 'הבא בתור שלי', ITEMS.filter(wish).length], ['learned', 'נלמד', ITEMS.filter((x) => learned(x.id)).length]];
  return `<h1>בכל אחד מ-${cells.length} המקומות יש סיפור, וב-${homes} כבר אפשר להיכנס</h1>
  <div class="mapwrap"><section>
    <p class="legend filters" role="group" aria-label="סינון המפה">${F.map(([k, t, n]) => `<button class="press" data-f="${k}" aria-pressed="${filter === k}"><i class="m-${k}"></i>${t} <span class="num">${n}</span></button>`).join('')}</p>
    <div class="grid" id="grid" data-f="${filter}"><span class="corner">מה השאלה<br>ומי הגיבורים</span>${QS.map((x, q) => `<button class="press ax-q" data-q="${q}">${x.name}</button>`).join('')}
    ${TYPES.map((x, t) => `<button class="press ax-t" data-t="${t}">${x.name}</button>${QS.map((qx, q) => { const L = at(t, q), m = mine(t, q); return `<div class="cell" data-cell="${t}-${q}"><small class="in">${qx.name}</small>${L.map((i) => `<button class="chip${i.open ? ' open' : ''}${wish(i) ? ' wish' : ''}${learned(i.id) ? ' learned' : ''}" data-i="${i.id}">${esc(i.name)}</button>`).join('')}${m ? `<button class="chip add wish" data-add="${t}-${q}">${esc(m)}</button>` : ''}</div>`; }).join('')}`).join('')}</div>
  </section><aside class="side" id="info" aria-live="polite"></aside></div>`;
}
function info() {
  const k = pickd, box = $('#info'), gap = QS.filter((_, q) => !ITEMS.some((x) => x.open && x.q === q)).map((x) => x.name).join(', על ').replace(/, על ([^,]*)$/, ', ועל $1'); let h;
  const list = (L) => `<ul class="mini">${L.map((x) => `<li><button class="press" data-i="${x.id}"><b>${esc(x.name)}</b><small>${esc(x.tension)}</small></button></li>`).join('')}</ul>`;
  if (!k) h = `<h2>איך קוראים את המפה</h2><p>${lines(['**שורה** היא סוג הסיפור: מי הגיבורים.', '**טור** הוא השאלה האנושית: מה כואב.', 'לחיצה על שם, על כותרת פותחת אותם כאן.'])}</p>
    <p class="insight small-i"><mark>${esc(gap ? `אין עדיין סיפור פתוח על ${gap}.` : 'לכל שאלה יש כבר סיפור פתוח.')}</mark></p>
    <a class="btn primary" href="#/map/path">לסדר הקריאה</a>
    <p class="tiny">${lines(['בכל מקום יש סיפור אחד לפחות, כדוגמה. אפשר להוסיף סיפורים משלי.', 'המיון הוא הצעה שלנו. הנימוק בלשונית "למה דווקא אלה".'])}</p>`;
  else if (k.i) {
    const x = ITEMS.find((i) => i.id === k.i), w = wish(x);
    h = `<p class="tiny">${TYPES[x.t].name}, ${QS[x.q].name}</p><h2>${esc(x.name)}</h2><p>${esc(x.line)}</p><dl class="words"><div><dt>המתח</dt><dd>${esc(x.tension)}</dd></div><div><dt>המקור</dt><dd>${srcLink([x.src, x.u])}</dd></div></dl>
    ${x.fit ? `<p class="tiny">${esc(x.fit)}</p>` : ''}<div class="acts">${learnBtn(x.id)}</div>
    ${x.open ? `<a class="btn primary" href="${to('open', '', story(x.id))}">להיכנס לסיפור</a>` : `<button class="btn" data-wish="${x.id}" aria-pressed="${w}">${w ? 'מסומן כבא בתור. ביטול' : 'לסמן כבא בתור'}</button><p class="tiny">הסיפור עוד לא נבנה כאן. הקישור למקור פותח אותו בספריא.</p>`}<button class="btn" id="own">להוסיף כאן סיפור משלי</button>`;
  } else if (k.add) {
    const [t, q] = k.add;
    h = `<h2>${mine(t, q) ? esc(mine(t, q)) : 'סיפור משלי'}</h2><p>${lines([`**${TYPES[t].name}:** ${TYPES[t].what}`, `**${QS[q].name}:** ${QS[q].what}`])}</p>
    <label for="mn">איזה סיפור שייך לכאן?</label><input id="mn" class="field" data-note="map-${t}-${q}-n" maxlength="80" value="${esc(S.note(`map-${t}-${q}-n`))}">
    <label for="mw">מה מול מה, ואיפה קראתי</label><textarea id="mw" class="field" rows="2" maxlength="600" data-note="map-${t}-${q}-w">${esc(S.note(`map-${t}-${q}-w`))}</textarea><p class="tiny">נשמר ביומן הפרטי, ומופיע במפה.</p>`;
  } else {
    const isT = k.t != null, x = isT ? TYPES[k.t] : QS[k.q], L = ITEMS.filter((i) => (isT ? i.t === k.t : i.q === k.q));
    h = `<p class="tiny">${isT ? 'סוג הסיפור' : 'השאלה האנושית'}</p><h2>${x.name}</h2><p>${lines([x.what, ...(isT ? [`**הסימן:** ${x.sign}`] : [])])}</p>${list(L)}`;
  }
  box.innerHTML = (k ? '<button class="press small shut">סגירה</button>' : '') + h; box.classList.toggle('up', !!k);
  $('.shut', box)?.addEventListener('click', () => { pickd = null; info(); });
  $$('[data-i]', box).forEach((b) => b.addEventListener('click', () => choose({ i: b.dataset.i })));
  $('#own')?.addEventListener('click', () => { const x = ITEMS.find((i) => i.id === k.i); choose({ add: [x.t, x.q] }); $('#mn').focus(); });
  bindLearn(redraw, box);
  $('[data-wish]', box)?.addEventListener('click', (ev) => { const id = ev.currentTarget.dataset.wish; S.putNote(`next-${id}`, S.note(`next-${id}`) === '1' ? '' : '1'); redraw(); $('[data-wish]')?.focus(); });
  $$('[data-note]', box).forEach((f) => f.addEventListener('input', () => S.putNote(f.dataset.note, f.value)));
  $('#mn')?.addEventListener('change', () => { const id = k.add.join('-'), m = mine(...k.add); let b = $(`[data-add="${id}"]`); if (!b && m) { b = document.createElement('button'); b.className = 'chip add wish'; b.dataset.add = id; $(`[data-cell="${id}"]`).append(b); } if (b) { if (m) b.textContent = m; else b.remove(); } });
  if ($('#mw')) attachVoice($('#mw'));
  $$('#grid button').forEach((b) => b.setAttribute('aria-pressed', String(!!k && ((k.i && b.dataset.i === k.i) || (k.add && b.dataset.add === k.add.join('-')) || (k.t != null && b.dataset.t === String(k.t)) || (k.q != null && b.dataset.q === String(k.q))))));
}
function choose(k) { pickd = k; info(); }
function redraw() { const y = scrollY; mapPage('places'); scrollTo(0, y); }
function bindPlaces() {
  $$('[data-f].press').forEach((b) => b.addEventListener('click', () => { filter = filter === b.dataset.f ? '' : b.dataset.f; $('#grid').dataset.f = filter; $$('.filters button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.f === filter))); }));
  $('#grid').addEventListener('click', (ev) => {
    const d = ev.target.closest('button')?.dataset; if (!d) return;
    choose(d.i ? { i: d.i } : d.add ? { add: d.add.split('-').map(Number) } : d.t ? { t: +d.t } : { q: +d.q });
  });
  info();
}
const wishBtn = (x) => `<button class="press small" data-wish="${x.id}" aria-pressed="${wish(x)}">${wish(x) ? 'בתור' : 'לסמן'}</button>`;
// סדר הקריאה: קודם הבנויים, אחר כך השאר במקור
const byId = (id) => ITEMS.find((x) => x.id === id);
function pathHead() {
  const done = FIRST.filter(([id]) => learned(id)).length, next = FIRST.find(([id]) => !learned(id)), all = ITEMS.filter((x) => learned(x.id)).length;
  return `<h1>${next ? (done ? `נלמדו ${done} מתוך ${FIRST.length}. הבא: ${byId(next[0]).name}` : `מתחילים מ${byId(next[0]).name}, ומסיימים בחוני`) : 'ששת הסיפורים נלמדו. ממשיכים במקור'}</h1><p class="lead">${lines(['הסדר הולך **מהקל למורכב**: אדם מול אדם, חברים, קבוצה, ובסוף הזמן.', `זו המלצה, לא חובה. בסך הכול נלמדו ${all} מתוך ${ITEMS.length} סיפורים במפה.`])}</p>${next ? `<a class="btn primary" href="${to('open', '', story(next[0]))}">להיכנס ל${byId(next[0]).name}</a>` : ''}`;
}
function mTitle() { $('#phead').innerHTML = pathHead(); $$('[data-stage]').forEach((d) => { const L = THEN[+d.dataset.stage][2]; d.textContent = `${L.filter(learned).length}/${L.length}`; }); }
function mPath() {
  return `<div id="phead" class="phead">${pathHead()}</div><div class="golden"><section class="main"><h2>קודם: שישה סיפורים שמוכנים כאן</h2>
    <ol class="path">${FIRST.map(([id, why], i) => `<li><i class="num">${i + 1}</i><div><h3><a href="${to('open', '', story(id))}">${esc(byId(id).name)}</a></h3><p>${esc(why)}</p></div>${learnBtn(id)}</li>`).join('')}</ol></section>
    <aside class="side"><h2>אחר כך: לקריאה במקור, לפי שאלה</h2><div class="stages">${THEN.map(([t, why, L], i) => `<details name="stage"><summary class="press"><i class="num">${i + 1}</i><span><b>${t}</b><small>${why}</small></span><span class="num" data-stage="${i}">${L.filter(learned).length}/${L.length}</span></summary><ol class="path mini-p">${L.map((id) => `<li><div><h3><a href="${esc(byId(id).u)}" target="_blank" rel="noopener">${esc(byId(id).name)}</a></h3><p class="tiny">${esc(byId(id).tension)}. ${esc(byId(id).src)}</p></div>${learnBtn(id)}</li>`).join('')}</ol></details>`).join('')}</div>
    <p class="tiny">הסימון נשמר ביומן, ומופיע גם במפה.</p></aside></div>`;
}
const heads = (L) => L.map((t) => `<th scope="col"><button class="press small">${t}</button></th>`).join('');
function sortable(t) { $$('thead button', t).forEach((b, i, all) => b.addEventListener('click', () => { const B = $('tbody', t); [...B.rows].sort((a, c) => a.cells[i].textContent.localeCompare(c.cells[i].textContent, 'he')).forEach((x) => B.append(x)); all.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); })); }
function mWhy() {
  const open = ITEMS.filter((x) => x.open), next = ITEMS.filter((x) => x.next);
  return `<h1>שישה סיפורים מוכרים, לא מדגם של עולם שלם</h1><p class="lead">${lines(WHY.lead)}</p><div class="golden"><section class="main">
    <table class="who sortable"><thead><tr>${heads(['הסיפור', 'למה נבחר', 'המקום במפה'])}</tr></thead><tbody>${open.map((x) => `<tr><th scope="row"><a href="${to('open', '', story(x.id))}">${esc(x.name)}</a></th><td>${esc(x.why)}</td><td>${TYPES[x.t].name}, ${QS[x.q].name}</td></tr>`).join('')}</tbody></table>
    <p class="insight small-i"><mark>${rich(WHY.note)}</mark></p>
    <h2>מה חסר: חמישה סיפורים שיפתחו סוגים ושאלות חדשים</h2>
    <table class="who sortable"><thead><tr>${heads(['הסיפור', 'המתח', 'מה הוא פותח', 'הבא בתור'])}</tr></thead><tbody>${next.map((x) => `<tr><th scope="row">${esc(x.name)}</th><td>${esc(x.tension)}</td><td>${TYPES[x.t].name}, ${QS[x.q].name}</td><td>${wishBtn(x)}</td></tr>`).join('')}</tbody></table></section>
    <aside class="side"><h2>האם אפשר לסדר את סיפורי חז"ל?</h2><p>${lines(['**כן, ויש יותר מדרך אחת.**', 'לא מצאנו מיון אחד שכולם מסכימים עליו. מצאנו שתי דרכים.'])}</p><ul class="voices">${WHY.cards.map(voice).join('')}</ul><a class="btn primary" href="#/map">למפה</a></aside></div>`;
}
function bindWish() { $$('.sortable').forEach(sortable); $$('[data-wish]').forEach((b) => b.addEventListener('click', () => { const x = ITEMS.find((i) => i.id === b.dataset.wish); S.putNote(`next-${x.id}`, wish(x) ? '' : '1'); b.setAttribute('aria-pressed', String(wish(x))); b.textContent = wish(x) ? 'בתור' : 'לסמן'; })); }
const COLS = [['הסיפור', (x) => x.name], ['הסוג', (x) => TYPES[x.t].name], ['השאלה', (x) => QS[x.q].name], ['המתח', (x) => x.tension], ['מי מכריע', (x) => x.who], ['איך זה נגמר', (x) => x.end]];
function mTemplate() {
  return `<h1>שלוש שאלות, וכל סיפור מוצא את מקומו</h1><div class="golden"><section class="main"><h2>אותן שש משבצות, לכל סיפור</h2><p class="tiny">לחיצה על כותרת ממיינת.</p><div class="scrollx"><table class="who dna"><thead><tr>${COLS.map((c, i) => `<th scope="col"><button class="press small" data-s="${i}" aria-pressed="${sortBy === i}">${c[0]}</button></th>`).join('')}</tr></thead><tbody id="dna"></tbody></table></div></section>
    <aside class="side"><ol class="points">${PLACE.map(([h, t]) => `<li><h2>${h}</h2><p>${esc(t)}</p></li>`).join('')}</ol><a class="btn primary" href="#/map">למפה, להוסיף סיפור</a></aside></div>`;
}
function bindTemplate() {
  const draw = () => { const L = ITEMS.filter((x) => x.open); if (sortBy >= 0) L.sort((a, b) => COLS[sortBy][1](a).localeCompare(COLS[sortBy][1](b), 'he')); $('#dna').innerHTML = L.map((x) => `<tr>${COLS.map((c, i) => (i ? `<td data-l="${c[0]}">${esc(c[1](x))}</td>` : `<th scope="row"><a href="${to('open', '', story(x.id))}">${esc(x.name)}</a></th>`)).join('')}</tr>`).join(''); };
  $$('[data-s]').forEach((b) => b.addEventListener('click', () => { sortBy = +b.dataset.s; $$('[data-s]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); draw(); }));
  draw();
}

function render() {
  const [, p = '', arg, sid] = location.hash.split('/');
  const name = p === '' ? 'cover' : pages[p] && p !== 'cover' ? p : 'map', inside = IN_STORY.includes(name);
  if (inside) cur = ONLY_KAMTZA.includes(name) ? STORIES[0] : story(STORIES.some((x) => x.id === arg) ? arg : sid);
  document.body.dataset.page = name;
  $('#tabs').innerHTML = TABS.map(([k, t]) => [k, k === 'open' ? cur.name : t]).map(([k, t]) => `<a class="tab" href="${IN_STORY.includes(k) ? to(k) : `#/${k}`}"${k === (ONLY_KAMTZA.includes(name) ? 'story' : name) ? ' aria-current="page"' : ''} title="${t}">${icon(k)}<span>${t}</span></a>`).join('');
  $('#tabs [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  pages[name](arg);
  const foot = document.createElement('p'); foot.className = 'ver'; foot.textContent = `גרסה ${__SHA__}`; view.append(foot);
  $$('[data-note]').forEach((f) => f.addEventListener('input', () => S.putNote(f.dataset.note, f.value)));
  $$('textarea').forEach((f) => attachVoice(f));
  document.title = `${name === 'cover' ? 'מי יכול היה לעצור?' : inside ? `${cur.name}, ${[...TABS, ...STORY_TABS].find((t) => t[0] === name)[1]}` : TABS.find((t) => t[0] === name)[1]} | חדר ההכרעה`;
}
window.addEventListener('hashchange', () => { render(); scrollTo(0, 0); });
S.setStatus((t) => { $('#saved').textContent = t; });
render();
const before = JSON.stringify(S.getData());
S.sync().then(() => { if (JSON.stringify(S.getData()) !== before && !view.contains(document.activeElement)) render(); });
if ('serviceWorker' in navigator && !import.meta.env.DEV) navigator.serviceWorker.register('./sw.js').catch(() => {});

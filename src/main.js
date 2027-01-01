import './style.css';
import { STATIONS, VALUES, DEFENCE, VERSIONS, SOURCES } from './content.js';
import { PARTS, BACKGROUND, MEANING } from './story.js';
import { WORKS, KINDS, LEVELS, REFS } from './works.js';
import * as S from './store.js';
import { plan, legend } from './plan.js';
import { attachVoice } from './voice.js';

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
  open: 'M4 20V5h10v15M14 8l6-2v16l-6-2M11 12v2', story: 'M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1v14', hall: 'M4 4h16v16H4zM4 12h6M14 12h6M12 4v4M12 16v4',
  defence: 'M12 4v16M6 20h12M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z', versions: 'M4 5h6v14H4zM14 5h6v14h-6z', works: 'M4 4h9v9H4zM16 4h4v9h-4zM4 16h4v4H4zM11 16h9v4h-9z', journal: 'M6 3h13v18H6zM9 3v18M12 8h4M12 12h4', sources: 'M4 20h16M6 20V9M10 20V9M14 20V9M18 20V9M3 9l9-6 9 6z',
};
const icon = (k) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
const TABS = [['open', 'פתיחה'], ['story', 'הסיפור'], ['hall', 'החדר'], ['defence', 'הסנגוריה'], ['versions', 'שתי גרסאות'], ['works', 'יצירות'], ['journal', 'היומן'], ['sources', 'מקורות']];
const isDone = (n) => !!S.entry(n)?.rev;
const doneCount = () => STATIONS.filter((x) => isDone(x.id)).length;
const nextHref = () => { const x = STATIONS.find((t) => !isDone(t.id)); return x ? `#/hall/${x.id}` : '#/defence'; };
const srcLink = ([t, u]) => `<a class="srcl" href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`;
const KIND = { fact: 'לשון המקור', reading: 'פרשנות', mine: 'פרשנות שלנו' };

function voice(v) {
  return `<li class="voice-item k-${v.kind}"><h4>${esc(v.who)} <small>${KIND[v.kind]}</small></h4><p>${rich(v.t)}</p>${v.q ? `<q class="src">${esc(v.q)}</q>` : ''}${v.src ? srcLink(v.src) : ''}</li>`;
}

const pages = {
  cover() {
    view.innerHTML = `<app-cover src="./cover.json"><div slot="art" class="art">${plan({ all: true })}</div></app-cover>`;
  },

  open() {
    const n = doneCount();
    view.innerHTML = `<div class="page golden">
      <section class="main">
        <h1>עלבון אחד בסעודה, ועיר שלמה נחרבה</h1>
        <p class="lead">${lines(['בירושלים, לפני כמעט אלפיים שנה, אדם הוזמן לסעודה בטעות.', 'המארח גירש אותו לעיני כולם, והחכמים שישבו שם **שתקו**.', 'הנעלב הלשין לקיסר, והתלמוד תולה בזה את **חורבן ירושלים**.'])}</p>
        <div class="fig">${plan({ all: true })}</div>${legend}
      </section>
      <aside class="side">
        <h2>קודם מכירים את הסיפור, ואז נכנסים אליו</h2>
        <ol class="steps">
          <li><a class="press" href="#/story/background"><b>הסיפור</b><span>הרקע, הדמויות, הסיפור המלא והמקור.</span></a></li>
          <li><a class="press" href="#/hall/1"><b>החדר</b><span>חמישה רגעים שבהם אפשר היה לעצור. מה הייתי עושה?</span></a></li>
          <li><a class="press" href="#/defence"><b>מבט שני</b><span>האם האשם באמת אשם, ומה מספר מקור אחר.</span></a></li>
          <li><a class="press" href="#/journal/lesson"><b>הלקח שלי</b><span>דילמה מהעבודה, לאור הסיפור.</span></a></li>
        </ol>
        <p class="note">${lines(['**למה:** הרבה אנשים ראו, ואיש לא עצר. זה קורה גם היום.', '**מה יוצא מזה:** יומן פרטי של ההכרעות שלי והנימוקים.'])}</p>
        <a class="btn primary" href="${n ? nextHref() : '#/story/background'}">${n === 0 ? 'להתחיל מהסיפור' : n === 5 ? 'לסנגוריה' : 'להמשיך בחדר'}</a>
        <p class="tiny">${lines(['המקור: תלמוד בבלי, גיטין נ"ה ע"ב עד נ"ו ע"א.', 'זו אגדה, לא תיעוד היסטורי.'])}</p>
      </aside></div>`;
  },

  story(tab = 'background') {
    const tabs = [['background', 'הרקע והדמויות'], ['full', 'הסיפור והמקור'], ['meaning', 'למה סיפרו אותו']];
    if (!tabs.some((t) => t[0] === tab)) tab = 'background';
    const at = tabs.findIndex((t) => t[0] === tab);
    view.innerHTML = `<div class="page storypage"><nav class="stepper" aria-label="חלקי הסיפור">${tabs.map(([k, t], i) => `<a class="press${i < at ? ' past' : ''}" href="#/story/${k}"${k === tab ? ' aria-current="step"' : ''}><i class="num">${i + 1}</i>${t}</a>`).join('')}</nav>${{ background: sBackground, full: sFull, meaning: sMeaning }[tab]()}</div>`;
    if (tab === 'full') followStory();
  },

  hall(arg) {
    const n = Math.min(Math.max(1, Math.trunc(+arg) || 1), 5);
    if (String(n) !== arg) history.replaceState(null, '', `#/hall/${n}`);
    const st = STATIONS[n - 1], part = PARTS[n], prev = PARTS[n - 1];
    view.innerHTML = `<div class="page hall">
      <nav class="stepper" aria-label="תחנות">${STATIONS.map((x) => `<a class="press${isDone(x.id) && x.id !== n ? ' past' : ''}" href="#/hall/${x.id}"${x.id === n ? ' aria-current="step"' : ''}><i class="num">${x.id}</i>${esc(x.name)}</a>`).join('')}</nav>
      <h1>${esc(st.moment)}</h1>
      <p class="sofar"><b>${n === 1 ? 'איפה אנחנו:' : 'עד עכשיו:'}</b> ${esc(n === 1 ? 'ירושלים, לפני החורבן. אדם מכין סעודה בביתו.' : `${prev.title}.`)} <a href="#/story/full">לסיפור המלא</a></p>
      <div class="three">
      <section class="col"><h2><i class="num">1</i>מה קרה</h2>
        <p class="he">${lines(part.he)}</p>
        <p class="src" lang="arc">${esc(part.src)}</p><p class="tiny">לשון התלמוד, ${esc(part.by)}</p></section>
      <section class="col"><h2><i class="num">2</i>איך מבינים את זה</h2>
        <div class="fig">${plan({ at: n, revealed: n })}</div>${legend}
        <ul class="voices">${st.voices.map(voice).join('')}</ul></section>
      <section class="col act"><h2><i class="num">3</i>מה הייתי עושה</h2>
        <p class="ask">${esc(st.ask)}</p>
        <div class="opts" role="group" aria-label="אפשרויות">${st.options.map((o, i) => `<button class="press opt" data-c="${i}"><b>${esc(o.t)}</b><small>המחיר: ${esc(o.cost)}</small></button>`).join('')}</div>
        <label for="why">ולמה? <small>רשות</small></label>
        <textarea id="why" class="field" rows="2" maxlength="1500" placeholder="משפט אחד מספיק">${esc(S.entry(n)?.why)}</textarea>
        <div id="after" role="status"></div>
        <a class="btn" id="next" href="${n === 5 ? '#/defence' : `#/hall/${n + 1}`}">${n === 5 ? 'לסנגוריה' : `לתחנה הבאה: ${esc(STATIONS[n].name)}`}</a>
      </section></div></div>`;
    const paint = () => {
      const e = S.entry(n) || {}, fin = e.c2 ?? e.c, turned = e.c2 != null && e.c2 !== e.c;
      $$('[data-c]').forEach((b) => b.setAttribute('aria-pressed', String(fin === +b.dataset.c)));
      $('#next').classList.toggle('primary', !!e.rev);
      $('#after').innerHTML = e.c == null ? '<p class="hint">בוחרים דרך אחת. אין תשובה נכונה.</p>'
        : !e.rev ? '<button class="btn primary" id="keep">זו ההכרעה שלי</button>'
          : `<p class="kept">${turned ? `הדעה השתנתה. קודם בחרתי: ${esc(st.options[e.c].t)}.` : 'נשמר ביומן. לחיצה על דרך אחרת תירשם כשינוי דעה.'}</p><p class="stop"><small>לפי הסיפור, יכול היה לעצור:</small>${esc(st.who)}</p>`;
      $('#keep')?.addEventListener('click', () => { S.save(n, { why: $('#why').value.trim(), rev: true }); paint(); $('#next').focus({ preventScroll: true }); });
    };
    $$('[data-c]').forEach((b) => b.addEventListener('click', () => { S.save(n, S.entry(n)?.rev ? { c2: +b.dataset.c } : { c: +b.dataset.c }); paint(); }));
    $('#why').addEventListener('input', (ev) => S.save(n, { why: ev.target.value }));
    paint();
  },

  defence() {
    const d = DEFENCE;
    view.innerHTML = `<div class="page golden">
      <section class="main"><h1>${d.title}</h1><p class="lead">${lines([d.lead])}</p>
        <ol class="points">${d.points.map((p) => `<li><h2>${esc(p.h)}</h2><p>${rich(p.t)}</p>${p.q ? `<q class="src">${esc(p.q)}</q>` : ''}<p class="tiny">${p.href ? srcLink([p.by, p.href]) : esc(p.by)}</p></li>`).join('')}</ol></section>
      <aside class="side"><h2>והקולות שמנגד</h2>
        <ul class="voices">${d.against.map((v) => voice({ ...v, kind: 'reading' })).join('')}</ul>
        <label for="n-verdict">הפסק שלי: אשם, או לא?</label>
        <textarea id="n-verdict" data-note="verdict" class="field" rows="2" maxlength="1500">${esc(S.note('verdict'))}</textarea>
        <a class="btn primary" href="#/versions">לשתי הגרסאות</a></aside></div>`;
  },

  versions() {
    const v = VERSIONS;
    view.innerHTML = `<div class="page"><h1>${v.title}</h1><p class="lead">${lines([v.lead])}</p>
      <table class="vs"><thead><tr><th scope="col"><span class="sr">השאלה</span></th><th scope="col">תלמוד בבלי, גיטין</th><th scope="col">איכה רבה</th></tr></thead>
      <tbody>${v.rows.map((r) => `<tr${r[3] ? ' class="key"' : ''}><th scope="row">${esc(r[0])}</th><td>${rich(r[1])}</td><td>${rich(r[2])}</td></tr>`).join('')}</tbody></table>
      <p class="insight"><mark>${rich(v.insight)}</mark></p>
      <div class="row"><a class="btn primary" href="#/journal/lesson">ללקח שלי</a><p class="tiny">${esc(v.note)}</p></div></div>`;
  },

  works(id) {
    const i = WORKS.findIndex((w) => w.id === id);
    if (i >= 0) { sheet(i); return; }
    view.innerHTML = `<div class="page"><div class="headrow"><h1>סיפור אחד, ארבע דרכי חשיבה</h1><a class="btn primary" href="./works/all.pdf" download="kamtza-all.pdf">הורדת הכול, 12 דפי A4</a></div><p class="lead">${lines(['הכתבה **מספרת**, המאמר **מכריע**, המסה **שואלת**, והיצירה **ממציאה**.', 'המאמרים, המסות והיצירות נולדו משאלה שתוצר קודם השאיר פתוחה.'])}</p>
      <div class="kinds">${Object.entries(KINDS).map(([k, d]) => `<section><h2>${d[0]}</h2><p class="tiny">${d[1]}. ${d[3]}.</p>${WORKS.map((w, j) => w.kind !== k ? '' : `<a class="press work" href="#/works/${w.id}"><span class="num">${nn(j)}</span><b>${esc(w.title)}</b><small>${esc(w.lead)}</small></a>`).join('')}</section>`).join('')}</div></div>`;
  },

  journal(tab = 'choices') {
    const tabs = [['choices', 'ההכרעות'], ['lesson', 'הלקח והדילמה'], ['device', 'מכשיר נוסף']];
    if (!tabs.some((t) => t[0] === tab)) tab = 'choices';
    const head = `<nav class="stepper" aria-label="חלקי היומן">${tabs.map(([k, t]) => `<a class="press" href="#/journal/${k}"${k === tab ? ' aria-current="step"' : ''}>${t}</a>`).join('')}</nav>`;
    view.innerHTML = `<div class="page journal">${head}${{ choices: jChoices, lesson: jLesson, device: jDevice }[tab]()}</div>`;
    $('#again')?.addEventListener('click', () => { S.newRound(); location.hash = '#/hall/1'; });
    $('#print')?.addEventListener('click', () => window.print());
    $$('[data-del]').forEach((b) => b.addEventListener('click', () => {
      const r = +b.dataset.del, ids = Object.entries(S.getData().entries).filter(([, e]) => e.r === r && !e.del).map(([k]) => k);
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
    view.innerHTML = `<div class="page"><h1>מה נבדק במקור, ומה מובא מיד שנייה</h1>
      <div class="golden">${SOURCES.map(([h, list]) => `<section><h2>${h}</h2><ul class="srclist">${list.map(([t, u, d]) => `<li>${srcLink([t, u])}<span>${esc(d)}</span></li>`).join('')}</ul></section>`).reverse().join('')}</div>
      <p class="note">${lines(['**לשון המקור:** ציטוט, או תיאור צמוד של הכתוב.', '**פרשנות:** עמדה של פרשן או חוקר, בשמו.', '**פרשנות שלנו:** התחנות, האפשרויות, המחירים ושמות הערכים.'])}</p></div>`;
  },
};

// תחילת הדף: סדר הלמידה הוא מכירים, קוראים, מבינים
function sBackground() {
  const B = BACKGROUND, X = (y) => 960 - ((y - 40) / 540) * 920;
  return `<h1>${B.title}</h1><p class="lead">${lines(B.lead)}</p><div class="golden">
    <section class="main"><h2>מי בסיפור, ומה כל אחד רוצה</h2>
      <table class="who"><thead><tr><th scope="col">הדמות</th><th scope="col">מי זה</th><th scope="col">מה הוא רוצה</th></tr></thead><tbody>${B.people.map((r) => `<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table>
      <h2>המספר כבר ידע את הסוף</h2>
      <svg class="axis" viewBox="0 0 1000 150" role="img" aria-label="ציר זמן: ${B.years.map((y) => `${y[1]} ${y[2]}`).join(', ')}"><path class="ax" d="M20 62 H980"/><path class="war" d="M${X(66)} 62 H${X(70)}"/>${B.years.map((y, i) => `<g class="y${i}"><circle cx="${X(y[0])}" cy="62" r="8"/></g>`).join('')}
        <g class="t"><text x="${X(68)}" y="34">66 עד 70</text><text x="${X(68)}" y="100">המרד ברומאים</text><text x="${X(68)}" y="126">וחורבן המקדש</text><text x="${X(250)}" y="34">המאה ה-3</text><text x="${X(250)}" y="100">רבי יוחנן, שבשמו</text><text x="${X(250)}" y="126">נמסר הסיפור</text><text x="${X(550)}" y="34">המאה ה-6</text><text x="${X(550)}" y="100">התלמוד הבבלי</text><text x="${X(550)}" y="126">נחתם</text></g></svg>
    </section>
    <aside class="side"><h2>חמש מילים שכדאי להכיר</h2><dl class="words">${B.words.map((w) => `<div><dt>${esc(w[0])}</dt><dd>${esc(w[1])}</dd></div>`).join('')}</dl>
      <a class="btn primary" href="#/story/full">לסיפור ולמקור</a>
      <p class="tiny">${B.sources.map(srcLink).join('<br>')}</p></aside></div>`;
}
function sFull() {
  return `<h1>הסיפור המלא, והמקור לצידו</h1><p class="lead">${lines(['בכל שורה: הסבר בעברית של היום, ולידו לשון התלמוד.', 'התוכנית מתקדמת יחד עם הקריאה.'])}</p><div class="golden">
    <section class="main tale">${PARTS.map((p) => `<article data-part="${p.id}"><h2>${p.id >= 1 && p.id <= 5 ? `<i class="num">${p.id}</i>` : ''}${esc(p.title)}</h2><p class="he">${lines(p.he)}</p><div><p class="src" lang="arc">${esc(p.src)}</p><p class="tiny">${esc(p.by)}</p></div></article>`).join('')}
      <a class="btn primary" href="#/story/meaning">למה סיפרו אותו</a></section>
    <aside class="side follow"><div class="fig" id="map"></div><p class="now" id="now"></p>${legend}
      <p class="tiny">${lines(['**עובדה:** לשון התלמוד. **פרשנות:** הכותרות והחלוקה לחלקים.'])}<br>${srcLink(['ספריא, גיטין נ"ה ע"ב', 'https://www.sefaria.org/Gittin.55b'])}</p></aside></div>`;
}
function followStory() {
  let cur = -1;
  const show = (k) => { if (k === cur) return; cur = k; $('#map').innerHTML = plan({ at: k > 5 ? 0 : k, revealed: Math.min(k, 5) }); $('#now').textContent = PARTS[k].name; $$('.tale article').forEach((x) => x.classList.toggle('on', +x.dataset.part === k)); };
  const pick = () => {
    if (!$('.tale')) { window.removeEventListener('scroll', pick); return; }
    const end = innerHeight + scrollY >= document.documentElement.scrollHeight - 8;
    const line = innerHeight * 0.45; let k = 0;
    $$('.tale article').forEach((x) => { if (x.getBoundingClientRect().top < line) k = +x.dataset.part; });
    show(end ? 6 : scrollY < 10 ? 0 : k);
  };
  window.addEventListener('scroll', pick, { passive: true }); show(0);
}
function sMeaning() {
  const M = MEANING;
  return `<h1>${M.title}</h1><p class="lead">${lines(M.lead)}</p><div class="golden">
    <section class="main"><table class="who"><thead><tr><th scope="col">מה נחרב</th><th scope="col">במה זה התחיל</th><th scope="col">מה נאמר לקיסר</th></tr></thead><tbody>${M.rows.map((r) => `<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table>
      <p class="insight"><mark>${rich(M.ask)}</mark></p><a class="btn primary" href="#/hall/1">להיכנס לחדר</a></section>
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
  const chosen = {}, offered = {}; let total = 0, turned = 0;
  for (const r of S.rounds()) for (const st of STATIONS) {
    const e = S.entry(st.id, r); if (!e?.rev) continue;
    total++; if (e.c2 != null && e.c2 !== e.c) turned++;
    st.options.forEach((o) => { offered[o.v] = (offered[o.v] || 0) + 1; });
    const v = st.options[e.c].v; chosen[v] = (chosen[v] || 0) + 1;
  }
  const rows = Object.keys(VALUES).filter((v) => offered[v]).map((v) => ({ v, c: chosen[v] || 0, o: offered[v] })).sort((a, b) => b.c - a.c || a.o - b.o);
  return { rows, total, turned };
}

function jChoices() {
  const { rows, total, turned } = stats();
  if (!total) return `<div class="empty"><h1>היומן מחכה להכרעה הראשונה</h1><p class="lead">${lines(['כל הכרעה בחדר, והנימוק שלה, נשמרים כאן.'])}</p><a class="btn primary" href="${nextHref()}">לחדר</a></div>`;
  const top = rows.filter((r) => r.c === rows[0].c);
  const title = rows[0].c < 2 ? 'עדיין אין ערך שחוזר' : top.length === 1 ? `הערך שחזר הכי הרבה: ${VALUES[top[0].v]}` : `חוזרים במידה שווה: ${top.map((t) => VALUES[t.v]).join(', ')}`;
  const max = Math.max(...rows.map((r) => r.o));
  const rs = S.rounds().filter((r) => STATIONS.some((s) => S.entry(s.id, r)?.rev)).reverse();
  return `<h1>${title}</h1><p class="lead">${lines([`${total === 1 ? 'הכרעה אחת' : `${total} הכרעות`}, ${turned === 0 ? 'ובלי שינוי דעה בינתיים' : turned === 1 ? 'ופעם אחת הדעה השתנתה' : `וב-${turned} מהן הדעה השתנתה`}.`, 'זה דפוס בסיפור אחד, לא אבחנה.'])}</p>
  <div class="golden">
    <section class="main">${rs.map((r, i) => `<div class="round"><h2>${rs.length > 1 ? `סבב ${rs.length - i}, ` : ''}${new Date(r).toLocaleDateString('he-IL')} <button class="press small" data-del="${r}">מחיקה</button></h2><ol class="log">${STATIONS.map((st) => {
      const e = S.entry(st.id, r); if (!e?.rev) return '';
      const t = e.c2 != null && e.c2 !== e.c;
      return `<li><h3>${esc(st.name)}</h3><div><p><b>${esc(st.options[e.c].t)}</b> <small>${VALUES[st.options[e.c].v]}</small></p>${e.why ? `<p class="why">${esc(e.why)}</p>` : ''}${t ? `<p class="turned">ואחר כך: ${esc(st.options[e.c2].t)} <small>${VALUES[st.options[e.c2].v]}</small></p>` : ''}</div></li>`;
    }).join('')}</ol></div>`).join('')}</section>
    <aside class="side"><h2>במה בחרתי, מתוך מה שהוצע</h2>
      <dl class="bars">${rows.map((r) => `<div><dt>${VALUES[r.v]}</dt><dd><i class="off" style="width:${(r.o / max) * 100}%"><i class="on" style="width:${(r.c / r.o) * 100}%"></i></i><span class="num">${r.c}/${r.o}</span></dd></div>`).join('')}</dl>
      <p class="tiny">${lines(['הפס הבהיר: כמה פעמים הערך הוצע.', 'הכהה: כמה פעמים נבחר, בהכרעה הראשונה.'])}</p>
      <div class="acts"><button class="btn" id="again">לעבור שוב על הסיפור</button><button class="btn" id="print">הדפסת היומן</button><a class="btn" href="./kamtza-a4.pdf" target="_blank" rel="noopener">דף סיכום A4</a></div></aside></div>`;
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

function render() {
  const [, p = '', arg] = location.hash.split('/');
  const name = p === '' ? 'cover' : pages[p] && p !== 'cover' ? p : 'open';
  document.body.dataset.page = name;
  $('#tabs').innerHTML = TABS.map(([k, t]) => `<a class="tab" href="#/${k}"${k === name ? ' aria-current="page"' : ''} title="${t}">${icon(k)}<span>${t}</span></a>`).join('');
  $('#tabs [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  pages[name](arg);
  const foot = document.createElement('p'); foot.className = 'ver'; foot.textContent = `גרסה ${__SHA__}`; view.append(foot);
  $$('[data-note]').forEach((f) => f.addEventListener('input', () => S.putNote(f.dataset.note, f.value)));
  $$('textarea').forEach((f) => attachVoice(f));
  document.title = `${name === 'cover' ? 'מי יכול היה לעצור?' : TABS.find((t) => t[0] === name)[1]} | חדר ההכרעה`;
}
window.addEventListener('hashchange', () => { render(); scrollTo(0, 0); });
S.setStatus((t) => { $('#saved').textContent = t; });
render();
const before = JSON.stringify(S.getData());
S.sync().then(() => { if (JSON.stringify(S.getData()) !== before && !view.contains(document.activeElement)) render(); });
if ('serviceWorker' in navigator && !import.meta.env.DEV) navigator.serviceWorker.register('./sw.js').catch(() => {});

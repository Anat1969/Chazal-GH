import './style.css';
import { STATIONS, VALUES, DEFENCE, VERSIONS, SOURCES } from './content.js';
import * as S from './store.js';
import { plan, legend } from './plan.js';
import { attachVoice } from './voice.js';

const $ = (q, r = document) => r.querySelector(q);
const $$ = (q, r = document) => [...r.querySelectorAll(q)];
const view = $('#view');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const rich = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const lines = (a) => a.map((t) => `<span class="ln">${rich(t)}</span>`).join('');
const MIN = 10;

// רכיבים משותפים מאפליקציית האם, עם עותק מקומי כגיבוי
const shared = (n) => new Promise((ok) => {
  const add = (src, next) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => (next ? add(next) : ok()); document.head.append(s); };
  add(`https://appofapp-gh.vercel.app/${n}.js`, `./vendor/${n}.js`);
});
shared('ai-menu'); shared('cover');

const TABS = [['open', 'פתיחה'], ['hall', 'החדר'], ['defence', 'הסנגוריה'], ['versions', 'שתי גרסאות'], ['journal', 'היומן'], ['sources', 'מקורות']];
const revealedCount = () => { let n = 0; while (n < 5 && S.entry(n + 1)?.rev) n++; return n; };
const nextHref = () => { const n = revealedCount(); return n === 5 ? '#/defence' : `#/hall/${n + 1}`; };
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
    const n = revealedCount();
    view.innerHTML = `<div class="page golden">
      <section class="main">
        <h1>הסיפור נעצר, וההכרעה עוברת אליך</h1>
        <p class="lead">${lines(['קוראים סיפור מהסוף: כבר יודעים מי טעה.', 'כאן קוראים אותו **מתוך הרגע**, כשעוד לא ידוע מה יקרה.'])}</p>
        <div class="fig">${plan({ at: 1, revealed: 0 })}</div>
      </section>
      <aside class="side">
        <ol class="steps">
          <li><b>לקרוא</b><span>תחנה אחת, מקור והסבר.</span></li>
          <li><b>להכריע</b><span>שלוש דרכים, ולכל אחת מחיר.</span></li>
          <li><b>לנמק</b><span>משפט אחד, בכתיבה או בהקלטה.</span></li>
          <li><b>לגלות</b><span>מה קרה, ומה אומרים הפרשנים.</span></li>
        </ol>
        <p class="note">${lines(['אין תשובה נכונה, ואין ציון.', 'ההכרעות נאספות ב**יומן** פרטי, שמראה אילו ערכים חוזרים ומתי השתנתה דעה.'])}</p>
        <a class="btn primary" href="${nextHref()}">${n === 0 ? 'לתחנה הראשונה' : n === 5 ? 'לסנגוריה' : `להמשיך בתחנה ${n + 1}`}</a>
        <p class="tiny">${lines(['הסיפור: תלמוד בבלי, גיטין נ"ה ע"ב עד נ"ו ע"א.', 'זו אגדה, לא תיעוד היסטורי.'])}</p>
      </aside></div>`;
  },

  hall(arg) {
    const done = revealedCount();
    const n = Math.min(Math.max(1, +arg || Math.min(done + 1, 5)), Math.min(done + 1, 5));
    if (String(n) !== arg) history.replaceState(null, '', `#/hall/${n}`);
    const st = STATIONS[n - 1], e = S.entry(n) || {}, rev = !!e.rev;
    const fin = e.c2 ?? e.c;
    view.innerHTML = `<div class="page hall">
      <nav class="stepper" aria-label="תחנות">${STATIONS.map((x) => {
        const open = x.id <= done + 1;
        return open ? `<a class="press" href="#/hall/${x.id}"${x.id === n ? ' aria-current="step"' : ''}><i class="num">${x.id}</i>${esc(x.name)}</a>` : `<span class="locked" title="נפתחת אחרי ההכרעה בתחנה הקודמת"><i class="num">${x.id}</i></span>`;
      }).join('')}</nav>
      <div class="golden">
      <section class="main">
        <div class="fig">${plan({ at: n, revealed: rev ? n : n - 1 })}</div>${legend}
        <div class="story">
          <div><h2>${rev ? 'מה קרה' : esc(st.name)}</h2><p>${lines(rev ? st.after : st.scene)}</p></div>
          <p class="src" lang="arc">${esc(rev ? st.afterSrc : st.src)}</p>
        </div>
      </section>
      <aside class="side">${rev ? `
        <p class="stop"><small>יכול לעצור</small>${esc(st.who)}</p>
        <div class="mine"><h3>ההכרעה שלי</h3><p><b>${esc(st.options[e.c].t)}</b></p><p class="why">${esc(e.why)}</p></div>
        <div class="rethink"><h3 id="re">ועכשיו, כשידוע מה קרה?</h3>
          <div class="re" role="group" aria-labelledby="re">${st.options.map((o, i) => `<button class="press opt2" data-c2="${i}" aria-pressed="${fin === i}">${esc(o.t)}</button>`).join('')}</div></div>
        <ul class="voices">${st.voices.map(voice).join('')}</ul>
        <a class="btn primary" href="${n === 5 ? '#/defence' : `#/hall/${n + 1}`}">${n === 5 ? 'לסנגוריה' : 'לתחנה הבאה'}</a>` : `
        <h2 class="ask">${esc(st.ask)}</h2>
        <div class="opts" role="group" aria-label="אפשרויות">${st.options.map((o, i) => `<button class="press opt" data-c="${i}" aria-pressed="${e.c === i}"><b>${esc(o.t)}</b><small>המחיר: ${esc(o.cost)}</small></button>`).join('')}</div>
        <label for="why">ולמה?</label>
        <textarea id="why" class="field" rows="3" maxlength="1500" placeholder="משפט אחד מספיק">${esc(e.why)}</textarea>
        <button class="btn primary" id="reveal">לגלות מה קרה</button><p class="hint" id="hint" role="status"></p>`}
      </aside></div></div>`;
    const why = $('#why');
    if (why) {
      const state = () => {
        const c = S.entry(n)?.c, ok = c != null && why.value.trim().length >= MIN;
        $('#reveal').disabled = !ok;
        $('#hint').textContent = ok ? '' : c == null ? 'קודם בוחרים דרך.' : 'חסר נימוק: לפחות כמה מילים.';
      };
      $$('[data-c]').forEach((b) => b.addEventListener('click', () => {
        S.save(n, { c: +b.dataset.c, why: why.value });
        $$('[data-c]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); state();
      }));
      why.addEventListener('input', () => { S.save(n, { why: why.value }); state(); });
      $('#reveal').addEventListener('click', () => { S.save(n, { why: why.value.trim(), rev: true }); render(); });
      state();
    }
    $$('[data-c2]').forEach((b) => b.addEventListener('click', () => {
      S.save(n, { c2: +b.dataset.c2 });
      $$('[data-c2]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    }));
  },

  defence() {
    if (gate()) return;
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
    if (gate()) return;
    const v = VERSIONS;
    view.innerHTML = `<div class="page"><h1>${v.title}</h1><p class="lead">${lines([v.lead])}</p>
      <table class="vs"><thead><tr><th scope="col"><span class="sr">השאלה</span></th><th scope="col">תלמוד בבלי, גיטין</th><th scope="col">איכה רבה</th></tr></thead>
      <tbody>${v.rows.map((r) => `<tr${r[3] ? ' class="key"' : ''}><th scope="row">${esc(r[0])}</th><td>${rich(r[1])}</td><td>${rich(r[2])}</td></tr>`).join('')}</tbody></table>
      <p class="insight"><mark>${rich(v.insight)}</mark></p>
      <div class="row"><a class="btn primary" href="#/journal/lesson">ללקח שלי</a><p class="tiny">${esc(v.note)}</p></div></div>`;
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

function gate() {
  const n = revealedCount();
  if (n === 5) return false;
  view.innerHTML = `<div class="page empty"><h1>הדף הזה נפתח אחרי התחנה החמישית</h1><p class="lead">${lines(['הוא חושף את הסוף ואת דעות הפרשנים.', `נשארו ${5 - n === 1 ? 'תחנה אחת' : `${5 - n} תחנות`}.`])}</p><a class="btn primary" href="${nextHref()}">${n ? `להמשיך בתחנה ${n + 1}` : 'לתחנה הראשונה'}</a></div>`;
  return true;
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
  if (!total) return `<div class="empty"><h1>היומן מחכה להכרעה הראשונה</h1><p class="lead">${lines(['כל הכרעה ונימוק נשמרים כאן לבד.'])}</p><a class="btn primary" href="${nextHref()}">לחדר</a></div>`;
  const top = rows.filter((r) => r.c === rows[0].c);
  const title = rows[0].c < 2 ? 'עדיין אין ערך שחוזר' : top.length === 1 ? `הערך שחזר הכי הרבה: ${VALUES[top[0].v]}` : `חוזרים במידה שווה: ${top.map((t) => VALUES[t.v]).join(', ')}`;
  const max = Math.max(...rows.map((r) => r.o));
  const rs = S.rounds().filter((r) => STATIONS.some((s) => S.entry(s.id, r)?.rev)).reverse();
  return `<h1>${title}</h1><p class="lead">${lines([`${total === 1 ? 'הכרעה אחת' : `${total} הכרעות`}, ${turned === 0 ? 'ובלי שינוי דעה בינתיים' : turned === 1 ? 'ופעם אחת הדעה השתנתה' : `וב-${turned} מהן הדעה השתנתה`}.`, 'זה דפוס בסיפור אחד, לא אבחנה.'])}</p>
  <div class="golden">
    <section class="main">${rs.map((r, i) => `<div class="round"><h2>${rs.length > 1 ? `סבב ${rs.length - i}, ` : ''}${new Date(r).toLocaleDateString('he-IL')} <button class="press small" data-del="${r}">מחיקה</button></h2><ol class="log">${STATIONS.map((st) => {
      const e = S.entry(st.id, r); if (!e?.rev) return '';
      const t = e.c2 != null && e.c2 !== e.c;
      return `<li><h3>${esc(st.name)}</h3><div><p><b>${esc(st.options[e.c].t)}</b> <small>${VALUES[st.options[e.c].v]}</small></p><p class="why">${esc(e.why)}</p>${t ? `<p class="turned">ואחרי הגילוי: ${esc(st.options[e.c2].t)} <small>${VALUES[st.options[e.c2].v]}</small></p>` : ''}</div></li>`;
    }).join('')}</ol></div>`).join('')}</section>
    <aside class="side"><h2>במה בחרתי, מתוך מה שהוצע</h2>
      <dl class="bars">${rows.map((r) => `<div><dt>${VALUES[r.v]}</dt><dd><i class="off" style="width:${(r.o / max) * 100}%"><i class="on" style="width:${(r.c / r.o) * 100}%"></i></i><span class="num">${r.c}/${r.o}</span></dd></div>`).join('')}</dl>
      <p class="tiny">${lines(['הפס הבהיר: כמה פעמים הערך הוצע.', 'הכהה: כמה פעמים נבחר, לפני הגילוי.'])}</p>
      <div class="acts"><button class="btn" id="again">לעבור שוב על הסיפור</button><button class="btn" id="print">הדפסת היומן</button>${revealedCount() === 5 ? '<a class="btn" href="./kamtza-a4.pdf" target="_blank" rel="noopener">דף סיכום A4</a>' : ''}</div></aside></div>`;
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
  $('#tabs').innerHTML = TABS.map(([k, t]) => `<a class="tab" href="#/${k}"${k === name ? ' aria-current="page"' : ''}>${t}</a>`).join('');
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

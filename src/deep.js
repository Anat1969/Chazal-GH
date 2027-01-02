// הפורמט החדש של סיפור: רקע לפי חשיבות, המעשה בשפה פשוטה, הבעיה והפתרון, מקור מול תרגום, ולמה סיפרו.
// הפורמט אושר ב-02.01.2027 וחל על כל הסיפורים. כל הטקסט מגיע מקובץ הסיפור, ואין כאן תוכן.
const KIND = { fact: 'מקור', reading: 'פרשנות', mine: 'הסבר שלנו', study: 'מחקר, מיד שנייה' };
const tag = (k) => `<small class="tag g-${k}">${KIND[k]}</small>`;

export function deepPages({ esc, rich, lines, srcLink, axisSvg, to, $, $$ }) {
  const quote = (q, by, src) => `<div class="quo">${tag('fact')}${[].concat(q).map((x) => `<q class="src">${esc(x)}</q>`).join('')}${by ? `<p class="tiny">${esc(by)}</p>` : ''}${src ? srcLink(src) : ''}</div>`;
  const sec = (n, t, body, id = '') => `<section class="sec"${id ? ` id="${id}"` : ''}><h2><i class="num">${n}</i>${esc(t)}</h2>${body}</section>`;

  const background = (c) => { const B = c.bg; return `<div class="deep"><h1>${esc(B.title)}</h1><p class="lead">${lines(B.lead)}</p>
    ${sec(1, 'הזמן: מה קרה בעולם שלהם', `<div class="facts">${B.facts.map((f) => `<div><h3>${esc(f.k)}</h3><p>${rich(f.t)}</p>${f.q ? `<q class="src">${esc(f.q)}</q><p class="tiny">${esc(f.by)}</p>` : ''}</div>`).join('')}</div><h3 class="axh">${esc(B.axis.title)}</h3>${axisSvg(B.axis)}`)}
    ${sec(2, `הדמויות: ${B.peopleTitle}`, `<div class="kinmap"><div class="hero"><h3>${esc(B.hero.name)}</h3><p>${esc(B.hero.t)}</p><p><b>רוצה:</b> ${esc(B.hero.want)}</p></div>${B.people.map((p) => `<div class="rel"><small>${esc(p.rel)}</small><h3>${esc(p.name)}</h3><p>${esc(p.t)}</p><p><b>רוצה:</b> ${esc(p.want)}</p></div>`).join('')}</div>`)}
    ${sec(3, `המילים: ${B.wordsTitle}`, `<dl class="twist">${B.words.map((w) => `<div><dt>${esc(w[0])}</dt><dd><small>נדמה:</small> <span class="seem">${esc(w[1])}</span></dd><dd><small>כאן:</small> ${rich(w[2])}</dd></div>`).join('')}</dl>`)}
    <div class="endrow"><a class="btn primary" href="${to('story', 'full')}">לסיפור ולמקור</a><p class="tiny">${B.sources.map(srcLink).join(', ')}</p></div></div>`; };

  const full = (c) => `<div class="deep"><h1>${esc(c.tell.h1)}</h1><p class="lead">${lines(['קודם **המעשה** כולו, בשפה של היום. אחריו **הבעיה והפתרון**, ובסוף **המקור** ותרגומו, משפט מול משפט.'])}</p>
    ${sec(1, 'המעשה', `<div class="telling"><ol class="acts-l">${c.tale.map((a, i) => `<li><button class="press act-b" data-k="${i + 1}" aria-pressed="${i === 0}"><i class="num">${i + 1}</i>${esc(a.name)}</button><p>${lines(a.t)}</p></li>`).join('')}</ol>
      <aside class="player"><p class="point"><b>מה רואים:</b> ${esc(c.tell.point)}</p><div class="fig" id="stage">${c.scene.draw(1)}</div><p class="now" id="cap" role="status">${esc(c.tale[0].cap)}</p>
      <div class="acts"><button class="btn" id="play">להפעיל את הסיפור</button><button class="btn" id="back">הקודם</button><button class="btn" id="fwd">הבא</button></div><p class="legend">${c.scene.legend.map(([k, t]) => `<span><i class="${k}"></i>${t}</span>`).join('')}</p></aside></div>`)}
    ${sec(2, 'הבעיה, והפתרון', `<ol class="knot">${c.knot.map((x) => `<li><h3>${esc(x.k)}</h3><p>${rich(x.t)}</p>${x.q ? `<q class="src">${esc(x.q)}</q>` : ''}</li>`).join('')}</ol>`)}
    ${sec(3, 'המקור, ותרגום לשפה של היום', `<p class="note">מימין לשון התלמוד, מלאה וברצף. משמאל אותו משפט בעברית פשוטה.</p>${c.parts.map((p, i) => `<article class="pairs"><h3><i class="num">${i + 1}</i> ${esc(p.title)} <small>${esc(p.by)}</small></h3><dl>${p.pairs.map(([s, t]) => `<div><dt class="src" lang="arc">${esc(s)}</dt><dd>${esc(t)}</dd></div>`).join('')}</dl><div class="mind">${tag(p.note.kind)}<p><b>${esc(p.note.who)}:</b> ${rich(p.note.t)}${p.note.q ? ` <q class="src">${esc(p.note.q)}</q>` : ''} ${p.note.src ? srcLink(p.note.src) : ''}</p></div></article>`).join('')}`)}
    ${sec(4, c.tell.after.title, `<div class="after2"><p>${lines(c.tell.after.t)}</p>${quote(c.tell.after.q, '', c.tell.after.src)}</div>`)}
    <div class="endrow"><a class="btn primary" href="${to('story', 'meaning')}">למה סיפרו אותו</a>${srcLink(c.bg.sources[0])}</div></div>`;

  const meaning = (c) => { const M = c.meaning, W = M.two, R = M.right; return `<div class="deep"><h1>${esc(M.title)}</h1><p class="lead">${lines(M.lead)}</p>
    ${sec(1, 'למה, מדוע, מה ואיך', `<div class="whys">${M.why.map((w) => `<div><h3>${esc(w.k)}<small>${esc(w.s)}</small></h3><div class="exp">${tag('mine')}<p>${rich(w.t)}</p></div>${quote(w.q, w.by, w.src)}</div>`).join('')}</div>`)}
    ${sec(2, W.title, `<div class="cmp" role="table" aria-label="השוואה בין שני מקורות"><div role="row" class="cmp-h">${W.head.map((h) => `<b role="columnheader">${h || '<span class="sr">נושא</span>'}</b>`).join('')}</div>${W.rows.map((r) => `<div role="row"><span role="rowheader">${esc(r[0])}</span><p role="cell" data-l="${esc(W.head[1])}">${rich(r[1])}</p><p role="cell" data-l="${esc(W.head[2])}">${rich(r[2])}</p></div>`).join('')}</div>
      <div class="mind">${tag(W.note.kind)}<p><b>${esc(W.note.who)}:</b> ${rich(W.note.t)} ${srcLink(W.note.src)}<br>המקור של הטור השמאלי: ${srcLink(W.src)}</p></div>`)}
    ${sec(3, R.title, `<div class="four">${R.rows.map((r) => `<div>${tag(r.kind)}<h3>${esc(r.k)}</h3><p class="who-l">${esc(r.who)}</p><p>${rich(r.t)}</p>${r.q ? `<q class="src">${esc(r.q)}</q>` : ''}${r.src ? srcLink(r.src) : ''}</div>`).join('')}</div>`)}
    ${sec(4, 'השאלה שנשארת, וארבע הצעות לפתרון', `<p class="insight"><mark>${rich(M.ask)}</mark></p><p class="note">${esc(M.askNote)}</p><ol class="four fixes">${M.fixes.map((f) => `<li${f.best ? ' class="best"' : ''}>${f.best ? `<small class="tag g-best">ההמלצה שלנו: ${esc(f.best)}</small>` : tag('mine')}<h3>${esc(f.k)}</h3><p>${esc(f.t)}</p><p><b>מחר בבוקר:</b> ${esc(f.now)}</p><p class="tiny">${esc(f.from)} ${srcLink(f.src)}</p></li>`).join('')}</ol>`)}
    <div class="endrow"><a class="btn primary" href="${to('hall', 1)}">להיכנס לחדר, ולהכריע בעצמי</a></div></div>`; };

  // הנגן: כפתור, צעד, או לחיצה על פסקה
  const bind = (c) => {
    let k = 1, t = 0; const n = c.tale.length, svg = $('.stage'), play = $('#play');
    const show = (v) => { k = v; c.scene.apply ? c.scene.apply(svg, k) : (svg.dataset.k = k); $('#cap').textContent = c.tale[k - 1].cap; $$('.act-b').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.k === k))); $('#back').disabled = k === 1; $('#fwd').disabled = k === n; };
    const stop = () => { clearInterval(t); t = 0; play.textContent = k === n ? 'להפעיל מההתחלה' : 'להפעיל את הסיפור'; };
    const go = (v) => { show(v); stop(); };
    play.addEventListener('click', () => {
      if (t) return stop();
      if (k === n) show(1); play.textContent = 'לעצור';
      t = setInterval(() => { if (!svg.isConnected) return clearInterval(t); show(k + 1); if (k === n) stop(); }, 3200);
    });
    $('#back').addEventListener('click', () => go(k - 1)); $('#fwd').addEventListener('click', () => go(k + 1));
    $$('.act-b').forEach((b) => b.addEventListener('click', () => go(+b.dataset.k))); show(1);
  };
  return { background, full, meaning, bind };
}

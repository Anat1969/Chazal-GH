// מנוע האנימציה המשותף. סצנה היא רשימת עצמים, ולכל עצם מצב בכל שלב של המעשה.
// שלב שלא נכתב יורש את השלב שלפניו, ולכן כל מעבר הוא שינוי אחד שאפשר לראות.
// מצב: x, y = מקום. o = נראות. r = סיבוב. s = גודל. sy = גובה (ישיבה).
export const GROUND = 440;
export const man = (c = 'sage', extra = '') => `<g class="pose ${c}"><circle cx="0" cy="-88" r="15"/><path d="M-19 0 L-13 -68 Q0 -76 13 -68 L19 0 Z"/>${extra}</g>`;
export const flame = '<g class="pose hot"><path d="M0 0 C-50 0 -48 -48 -22 -66 C-24 -44 -10 -46 -10 -66 C-10 -94 8 -104 12 -132 C42 -98 50 -70 34 -52 C46 -54 50 -62 52 -70 C64 -32 50 0 0 0 Z"/></g>';
export const house = (x, w, top = 220) => `<g class="wall"><path d="M${x} ${GROUND} V${top} M${x + w} ${GROUND} V${top}"/><path class="roof" d="M${x - 16} ${top} L${x + w / 2} ${top - 74} L${x + w + 16} ${top}"/></g>`;
// עצם שנראה רק בשלבים מסוימים
export const at = (svg, steps, pos = {}) => { const s = {}; for (let k = 1; k <= 8; k++) s[k] = { ...pos, o: steps.includes(k) ? 1 : 0 }; return [svg, s]; };
export const text = (t, x, y, steps, c = '') => at(`<text class="${c}" x="${x}" y="${y}">${t}</text>`, steps);

export function stage({ caps, objs, legend, steps }) {
  const state = (o, k) => { const s = { x: 0, y: 0, o: 0, r: 0, s: 1, sy: 1 }; for (let i = 1; i <= k; i++) Object.assign(s, o[1][i]); return s; };
  const outer = (s) => `transform:translate(${s.x}px,${s.y}px);opacity:${s.o}`;
  const inner = (s) => `transform:rotate(${s.r}deg) scale(${s.s},${s.s * s.sy})`;
  const draw = (k) => `<svg class="stage st2" data-k="${k}" viewBox="0 0 960 540" role="img" aria-label="${caps[k - 1]}"><path class="ground" d="M20 ${GROUND} H940"/>${objs.map((o, i) => { const s = state(o, k); return `<g class="ob" data-i="${i}" style="${outer(s)}">${o[0].replace('<g class="pose', `<g style="${inner(s)}" class="pose`)}</g>`; }).join('')}</svg>`;
  const apply = (svg, k) => {
    svg.dataset.k = k; svg.setAttribute('aria-label', caps[k - 1]);
    for (const g of svg.querySelectorAll('.ob')) { const s = state(objs[g.dataset.i], k), p = g.querySelector('.pose'); g.style.cssText = outer(s); if (p) p.style.cssText = inner(s); }
  };
  return { draw, apply, legend, steps, n: caps.length };
}

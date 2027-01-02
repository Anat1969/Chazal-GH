// האנימציה של עכנאי. רעיון אחד: כל ניצחון מרחיק אותו, ובסוף הכאב חוזר אליהם.
// במה קבועה ושישה מצבים. הכול נקבע ב-data-k (1 עד 6) וב-CSS, ולכן כל מעבר הוא שינוי אחד שאפשר לראות.
const man = (c, x, label, y = 0) => `<g class="man ${c}"><g class="body"><circle cx="${x}" cy="392" r="15"/><path d="M${x - 19} 478 L${x - 13} 412 Q${x} 404 ${x + 13} 412 L${x + 19} 478 Z"/></g>${label ? `<text x="${x}" y="${510 + y}">${label}</text>` : ''}</g>`;
const gate = (x, c = '') => `<g class="door ${c}"><rect x="${x}" y="26" width="46" height="62"/><path d="M${x + 23} 26 V88"/></g>`;
const CAP = ['', 'רבי אליעזר והחכמים סביב התנור', 'העץ נעקר, המים חוזרים לאחור והקירות נוטים', 'קרן מהשמיים יורדת על רבי אליעזר', 'אש בבית המדרש, ורבי אליעזר בחוץ', 'רבי אליעזר על הקרקע, ורבי עקיבא בשחור רחוק ממנו', 'דמעה עולה בשער פתוח, ומכה יורדת על רבן גמליאל'];
export const draw = (k) => `<svg class="stage" data-k="${k}" viewBox="0 0 960 540" role="img" aria-label="${CAP[k]}">
  <g class="doors">${gate(80)}${gate(250)}${gate(420)}${gate(590)}${gate(760)}<g class="door opened"><path d="M80 26 H126 M80 26 V88 M126 26 V88"/></g></g>
  <text class="t6" x="118" y="175" style="text-anchor:end">השער הפתוח</text>
  <path class="ground" d="M20 480 H940"/>
  <g class="water"><path d="M30 530 H930"/></g>
  <g class="hall-w"><path class="w1" d="M470 480 V220"/><path class="w2" d="M925 480 V220"/><path class="roof" d="M455 220 L698 150 L940 220"/></g><text x="698" y="205" class="t1 t2">בית המדרש</text>
  <g class="tree"><path d="M0 480 V400"/><circle cx="0" cy="362" r="46"/><text x="0" y="300">החרוב</text></g>
  <g class="m2"><path d="M372 440 H262 M280 426 L262 440 L280 454"/></g><text class="t2" x="250" y="514">המים זורמים לאחור</text>
  <path class="ray" d="M530 0 L508 370 H552 Z"/><text class="t3" x="566" y="300" style="text-anchor:end">ההלכה כמוהו</text>
  <g class="oven"><path d="M604 478 L612 446 H668 L676 478 Z M612 441 L618 418 H662 L668 441 Z M618 413 L624 396 H656 L662 413 Z"/></g><text class="t1 ov" x="640" y="376">התנור</text>
  <path class="fire" d="M640 478 C590 478 592 430 618 412 C616 434 630 432 630 412 C630 384 648 374 652 346 C682 380 690 408 674 426 C686 424 690 416 692 408 C704 446 690 478 640 478 Z"/>
  ${man('s1', 740, '')}${man('s2', 795, '')}${man('nasi', 860, '')}
  <text class="t1" x="790" y="368">החכמים</text><text class="t3" x="730" y="368">רבי יהושע</text>
  <text class="t6" x="822" y="368">רבן גמליאל</text>
  <g class="span"><path d="M150 440 H300 M150 430 V450 M300 430 V450"/><text x="225" y="470">ארבע אמות</text></g>
  ${man('akiva', 330, '')}<text class="t5" x="345" y="368">רבי עקיבא</text>
  <g class="eli">${man('me', 530, '')}</g><text class="e1" x="546" y="368">רבי אליעזר</text><text class="e4" x="362" y="368">רבי אליעזר</text><text class="e5" x="110" y="394">רבי אליעזר</text>
  <path class="tear up" pathLength="1" d="M103 366 V60"/><path class="tear down" pathLength="1" d="M103 60 C140 190 850 40 850 342"/>
</svg>`;
export const scene = {
  draw, // at = מספר התחנה. התחנה הראשונה היא המצב השני.
  legend: [['k-bar', 'רבי אליעזר, והכאב שלו'], ['k-ink', 'רבי עקיבא, השליח'], ['k-sage', 'החכמים']],
};

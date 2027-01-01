// תוכנית האולם: אותו שרטוט בכל המסכים. אדום = המסלול של בר קמצא. פס ירוק = כאן אפשר היה לעצור.
const SEG = [
  'M900 426 L900 372 Q900 268 838 264',
  'M838 264 Q740 300 612 300',
  'M612 300 C540 300 560 84 484 84',
  'M484 84 C400 84 480 300 400 300 L322 300',
  'M322 300 L176 300',
];
const START = [[900, 426], [838, 264], [612, 300], [484, 84], [322, 300], [176, 300]];
const GATE = ['M878 388 H922', 'M716 268 V318', 'M590 274 V326', 'M424 210 L462 232', 'M240 276 V324'];
const dots = (xs, y, c = '') => xs.map((x) => `<circle class="${c}" cx="${x}" cy="${y}" r="11"/>`).join('');

export function plan({ at = 1, revealed = 0, all = false } = {}) {
  const on = (n) => (!all && at === n ? ' class="role"' : '');
  const done = all ? 5 : revealed;
  const [x, y] = START[done];
  const title = all ? 'תוכנית האולם, הדרך והמקדש, עם מסלולו של בר קמצא וחמש נקודות עצירה' : `תוכנית האולם, הדרך והמקדש. תחנה ${at}`;
  return `<svg class="plan${all ? ' all' : ''}" viewBox="20 30 960 410" role="img" aria-label="${title}">
  <g class="wall">
    <path d="M882 380 H640 V326 M640 274 V60 H960 V380 H918"/>
    <path d="M300 326 V380 H50 V120 H300 V274"/>
  </g>
  <rect class="table" x="690" y="170" width="200" height="62"/>
  <g${on(3)}>${dots([715, 757, 799, 841], 146, 'sage')}</g>
  <g${on(2)}>${dots([772], 256, 'host')}</g>
  <g${on(1)}>${dots([834], 412, 'serv')}</g>
  <path class="crown" d="M466 62 l6 -18 l12 11 l12 -11 l6 18 z"/>
  <rect class="altar" x="96" y="268" width="62" height="62"/>
  <g${on(5)}>${dots([110, 152, 194, 236], 200, 'sage')}</g>
  <g class="lbl"><text x="800" y="106">הסעודה</text><text x="390" y="64">הקיסר</text><text x="175" y="162">המקדש</text></g>
  ${SEG.slice(0, done).map((d, i) => `<path class="trail${i === done - 1 || all ? ' new' : ''}" pathLength="1" style="--i:${all ? i : 0}" d="${d}"/>`).join('')}
  ${GATE.slice(0, done).map((d, i) => `<path class="gate" style="--i:${all ? i : 0}" d="${d}"/>`).join('')}
  <g${on(4)}><circle class="bar" cx="${x}" cy="${y}" r="13"/></g>
</svg>`;
}
export const legend = `<p class="legend"><span><i class="k-bar"></i>בר קמצא והדרך שלו</span><span><i class="k-gate"></i>כאן אפשר היה לעצור</span><span><i class="k-role"></i>מי שמכריע עכשיו</span></p>`;

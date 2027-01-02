// שרטוט הסיפור: מסלול אחד על תוכנית. אדום = מי שנושא את הסיפור. פס ירוק = כאן אפשר היה אחרת. מרקר = מי שמכריע עכשיו.
const C = (x, y, c = 'sage') => `<circle class="${c}" cx="${x}" cy="${y}" r="11"/>`;
export const KAMTZA = {
  mover: 'בר קמצא והדרך שלו', gate: 'כאן אפשר היה לעצור', aria: 'תוכנית האולם, הדרך והמקדש',
  bg: `<g class="wall"><path d="M882 380 H640 V326 M640 274 V60 H960 V380 H918"/><path d="M300 326 V380 H50 V120 H300 V274"/></g><rect class="table" x="690" y="170" width="200" height="62"/>
  ${[715, 757, 799, 841].map((x) => C(x, 146)).join('')}${C(772, 256, 'host')}${C(834, 412)}<path class="crown" d="M466 62 l6 -18 l12 11 l12 -11 l6 18 z"/><rect class="altar" x="96" y="268" width="62" height="62"/>${[110, 152, 194, 236].map((x) => C(x, 200)).join('')}`,
  lbl: [[800, 106, 'הסעודה'], [390, 64, 'הקיסר'], [175, 162, 'המקדש']],
  start: [[900, 426], [838, 264], [612, 300], [484, 84], [322, 300], [176, 300]],
  seg: ['M900 426 L900 372 Q900 268 838 264', 'M838 264 Q740 300 612 300', 'M612 300 C540 300 560 84 484 84', 'M484 84 C400 84 480 300 400 300 L322 300', 'M322 300 L176 300'],
  gates: ['M878 388 H922', 'M716 268 V318', 'M590 274 V326', 'M424 210 L462 232', 'M240 276 V324'],
  roles: [[[834, 412]], [[772, 256, 'host']], [[715, 146], [757, 146], [799, 146], [841, 146]], null, [[110, 200], [152, 200], [194, 200], [236, 200]]],
};
// at = התחנה המוארת, revealed = עד איזו תחנה נמתח המסלול
export function plan(sc, { at = 0, revealed = 0, all = false } = {}) {
  if (sc.draw) return sc.draw(all ? sc.n || 6 : sc.steps?.[at - 1] ?? at + 1);
  const done = all ? sc.seg.length : revealed, [x, y] = sc.start[done], role = !all && at ? sc.roles[at - 1] : undefined;
  return `<svg class="plan${all ? ' all' : ''}" viewBox="20 30 960 410" role="img" aria-label="${sc.aria}${all || !at ? '' : `. תחנה ${at}`}">${sc.bg}
  <g class="lbl">${sc.lbl.map(([a, b, t]) => `<text x="${a}" y="${b}">${t}</text>`).join('')}</g>
  ${sc.seg.slice(0, done).map((d, i) => `<path class="trail${i === done - 1 || all ? ' new' : ''}" pathLength="1" style="--i:${all ? i : 0}" d="${d}"/>`).join('')}
  ${sc.gates.slice(0, done).map((d, i) => `<path class="gate" style="--i:${all ? i : 0}" d="${d}"/>`).join('')}
  ${role ? `<g class="role">${role.map(([a, b, c]) => C(a, b, c)).join('')}</g>` : ''}<g${role === null ? ' class="role"' : ''}><circle class="bar" cx="${x}" cy="${y}" r="13"/></g></svg>`;
}
export const legend = (sc) => sc.draw ? `<p class="legend">${sc.legend.map(([k, t]) => `<span><i class="${k}"></i>${t}</span>`).join('')}</p>` : `<p class="legend"><span><i class="k-bar"></i>${sc.mover}</span><span><i class="k-gate"></i>${sc.gate}</span><span><i class="k-role"></i>מי שמכריע עכשיו</span></p>`;

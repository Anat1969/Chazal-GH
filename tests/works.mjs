// שלמות התוצרים: node tests/works.mjs
import { WORKS, REFS, KINDS } from '../src/works.js';
const bad = [], ids = new Set(WORKS.map((w) => w.id));
for (const k of Object.keys(KINDS)) if (WORKS.filter((w) => w.kind === k).length < 3) bad.push(`פחות משלושה: ${k}`);
for (const w of WORKS) {
  if (w.from && !ids.has(w.from)) bad.push(`${w.id}: מקור התפתחות חסר`);
  for (const [l, h, , r] of w.blocks) { if (l === 'f' && !r?.length) bad.push(`${w.id} ${h}: עובדה בלי מקור`); for (const x of r || []) if (!REFS[x]) bad.push(`${w.id}: מקור לא קיים ${x}`); }
}
console.log(bad.length ? bad.join('\n') : 'התוצרים שלמים'); process.exit(bad.length ? 1 : 0);

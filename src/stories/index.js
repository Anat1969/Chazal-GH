// כל הסיפורים באותו מבנה. קמצא ובר קמצא מורכב מהקבצים הראשונים של האפליקציה.
import { STATIONS, SOURCES } from '../content.js';
import { PARTS } from '../story.js';
import D from './kamtza-deep.js';
import { join } from './part.js';
import hillel from './hillel.js';
import achnai from './achnai.js';
import honi from './honi.js';
import ugly from './ugly.js';
import yohanan from './yohanan.js';

const kamtza = {
  id: 'kamtza', name: 'קמצא ובר קמצא', h1: 'עלבון אחד בסעודה, ועיר שלמה נחרבה',
  lead: ['בירושלים, לפני כמעט אלפיים שנה, אדם הוזמן לסעודה בטעות.', 'המארח גירש אותו לעיני כולם, והחכמים שישבו שם **שתקו**.', 'הנעלב הלשין לקיסר, והתלמוד תולה בזה את **חורבן ירושלים**.'],
  why: 'הרבה אנשים ראו, ואיש לא עצר. זה קורה גם היום.', src: 'תלמוד בבלי, גיטין נ"ה ע"ב עד נ"ו ע"א',
  ...D, parts: join(PARTS, D.pairs), stations: STATIONS.map((s) => ({ ...s, part: s.id })), sources: SOURCES, extra: true,
};
export const STORIES = [kamtza, hillel, ugly, achnai, yohanan, honi];
for (const s of STORIES) s.stations.forEach((x, i) => { x.id = i + 1; x.key = s === kamtza ? i + 1 : `${s.id}-${i + 1}`; x.sid = s.id; });
// כל מקור שמופיע בדפי הסיפור נכנס לבד לדף המקורות, כדי שאף ציטוט לא יישאר בלי כתובת.
const linksIn = (o, out = new Map()) => { if (Array.isArray(o) && o.length === 2 && /^https:/.test(o[1])) out.set(o[1], o[0]); else if (o && typeof o === 'object') Object.values(o).forEach((x) => linksIn(x, out)); return out; };
for (const s of STORIES) {
  const flat = s.extra ? s.sources.flatMap((g) => g[1]) : s.sources, have = new Set(flat.map((x) => x[1]));
  const more = [...linksIn([s.bg, s.parts, s.tell, s.meaning])].filter(([u]) => !have.has(u)).map(([u, t]) => [t, u, 'מצוטט בדפי הסיפור. הלשון נבדקה מול הקובץ המלא של ספריא.']);
  s.sources = s.extra ? [...s.sources, ['מקורות נוספים בדפי הסיפור', more]] : [...s.sources, ...more];
}
export const story = (id) => STORIES.find((s) => s.id === id) || kamtza;

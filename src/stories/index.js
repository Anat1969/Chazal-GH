// כל הסיפורים באותו מבנה. קמצא ובר קמצא מורכב מהקבצים הראשונים של האפליקציה.
import { STATIONS, SOURCES } from '../content.js';
import { PARTS, BACKGROUND, MEANING } from '../story.js';
import { KAMTZA } from '../plan.js';
import hillel from './hillel.js';
import achnai from './achnai.js';
import honi from './honi.js';
import ugly from './ugly.js';
import yohanan from './yohanan.js';

const kamtza = {
  id: 'kamtza', name: 'קמצא ובר קמצא', h1: 'עלבון אחד בסעודה, ועיר שלמה נחרבה',
  lead: ['בירושלים, לפני כמעט אלפיים שנה, אדם הוזמן לסעודה בטעות.', 'המארח גירש אותו לעיני כולם, והחכמים שישבו שם **שתקו**.', 'הנעלב הלשין לקיסר, והתלמוד תולה בזה את **חורבן ירושלים**.'],
  why: 'הרבה אנשים ראו, ואיש לא עצר. זה קורה גם היום.', src: 'תלמוד בבלי, גיטין נ"ה ע"ב עד נ"ו ע"א',
  bg: BACKGROUND, parts: PARTS, meaning: MEANING, stations: STATIONS.map((s) => ({ ...s, part: s.id })), sources: SOURCES, scene: KAMTZA, extra: true,
};
export const STORIES = [kamtza, hillel, ugly, achnai, yohanan, honi];
for (const s of STORIES) s.stations.forEach((x, i) => { x.id = i + 1; x.key = s === kamtza ? i + 1 : `${s.id}-${i + 1}`; x.sid = s.id; });
export const story = (id) => STORIES.find((s) => s.id === id) || kamtza;

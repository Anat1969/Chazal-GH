// יומן שיקול הדעת. בלי התחברות: מפתח אקראי ארוך נשמר במכשיר, ובמסד נשמר רק ה-sha256 שלו.
const URL_ = 'https://ktqmwpbzcnzkhjskqisy.supabase.co/rest/v1/rpc/';
const KEY = 'sb_publishable_IkreG7naPa1h-d4kGp1gpA_sLU4tg5q'; // מפתח ציבורי. הגישה ליומן רק עם קוד היומן.
const ls = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* אחסון חסום */ } } };
const isCode = (c) => /^[0-9a-f]{64}$/.test(c);

let code = ls.get('chazal.key');
if (!code || !isCode(code)) {
  code = [...crypto.getRandomValues(new Uint8Array(32))].map((b) => b.toString(16).padStart(2, '0')).join('');
  ls.set('chazal.key', code);
}
let data = { entries: {}, notes: {} };
try { const d = JSON.parse(ls.get('chazal.data')); if (d?.entries && d?.notes) data = d; } catch { /* יומן חדש */ }

let onStatus = () => {}, timer = null, chain = Promise.resolve();
export const setStatus = (f) => { onStatus = f; };
export const getCode = () => code;
export const getData = () => data;

const rpc = async (fn, body) => {
  const r = await fetch(URL_ + fn, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
};
// בכל פריט מנצחת הגרסה המאוחרת, ולכן שני מכשירים לא דורסים זה את זה
function merge(a, b) {
  const out = { entries: { ...a.entries }, notes: { ...a.notes } };
  for (const part of ['entries', 'notes']) for (const [k, v] of Object.entries(b?.[part] || {})) if (!out[part][k] || (v.at || 0) > (out[part][k].at || 0)) out[part][k] = v;
  return out;
}
const persist = () => ls.set('chazal.data', JSON.stringify(data));
const empty = () => !Object.keys(data.entries).length && !Object.keys(data.notes).length;

export function sync() {
  chain = chain.then(async () => {
    try {
      const sent = code;
      const remote = await rpc('chazal_load', { p_key: sent });
      if (sent !== code) return;
      data = merge(data, remote); persist();
      if (!empty() && JSON.stringify(remote) !== JSON.stringify(data)) await rpc('chazal_save', { p_key: sent, p_data: data });
      ls.set('chazal.dirty', '');
      onStatus(empty() ? '' : 'נשמר');
    } catch { if (!empty()) onStatus('נשמר במכשיר. יישלח לענן כשיהיה חיבור'); }
  });
  return chain;
}
function changed() {
  persist(); ls.set('chazal.dirty', '1'); onStatus('שומר');
  clearTimeout(timer); timer = setTimeout(sync, 700);
}
export function putEntry(id, patch) { data.entries[id] = { ...data.entries[id], ...patch, at: Date.now() }; changed(); }
export function putNote(id, t) { data.notes[id] = { t, at: Date.now() }; changed(); }
export const note = (id) => data.notes[id]?.t || '';
export async function useCode(c) {
  c = c.trim().toLowerCase();
  if (!isCode(c)) return 'הקוד לא תקין. צריך להעתיק את כולו: 64 תווים.';
  let remote;
  try { remote = await rpc('chazal_load', { p_key: c }); } catch { return 'אין חיבור לענן כרגע. אפשר לנסות שוב.'; }
  if (!remote) return 'לא נמצא יומן עם הקוד הזה.';
  clearTimeout(timer); code = c; ls.set('chazal.key', c);
  await sync();
  return '';
}

// סבבים: כל מעבר על סיפור הוא סבב נפרד. מפתח תחנה: מספר בקמצא ובר קמצא, ו"סיפור-מספר" בשאר.
export const storyOf = (s) => (/^[a-z]+-/.exec(String(s)) ? String(s).split('-')[0] : 'kamtza');
export const rounds = (sid) => [...new Set(Object.values(data.entries).filter((e) => !e.del && storyOf(e.s) === sid).map((e) => e.r))].sort((a, b) => a - b);
const fresh = {};
export const round = (sid) => fresh[sid] ?? rounds(sid).at(-1) ?? (fresh[sid] = Date.now());
export const newRound = (sid) => { fresh[sid] = Date.now(); };
export const entry = (s, r = round(storyOf(s))) => { const e = data.entries[`${r}-${s}`]; return e && !e.del ? e : null; };
export const save = (s, patch) => { const r = round(storyOf(s)); putEntry(`${r}-${s}`, { r, s, ...patch }); };
window.addEventListener('online', sync);
window.addEventListener('pagehide', () => { if (ls.get('chazal.dirty') === '1') fetch(URL_ + 'chazal_save', { method: 'POST', keepalive: true, headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_key: code, p_data: data }) }).catch(() => {}); });

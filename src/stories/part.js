// מחבר לכל חלק בסיפור את זוגות המקור והתרגום. src נגזר מהזוגות, ולכן יש לשון מקור אחת.
export const join = (parts, pairs) => parts.map((p, i) => ({ ...p, pairs: pairs[i].pairs, note: pairs[i].note, src: pairs[i].pairs.map((x) => x[0]).join(' ') }));

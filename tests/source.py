# בודק שלשון המקור של עכנאי זהה לקובץ של ספריא, ברצף ובלי השמטות. python3 -I tests/source.py <Bava_Metzia merged.json> <תיקיית הקבצים של שאר המקורות>
import json,re,sys,subprocess
d=sys.argv[1]
cl=lambda s:re.sub('[\u0591-\u05bd\u05bf-\u05c7]','',re.sub('<[^>]+>','',s))
norm=lambda s:re.sub(r'[^\u05d0-\u05ea]','',s.replace('[הו]','הו').replace('(קטלית לאחי) [קטליתה לאח]','קטליתה לאח'))
def load(f): return json.load(open(f'{d}/{f}.json'))['text']
def flat(x): return cl(x) if isinstance(x,str) else ' '.join(map(flat,x.values() if isinstance(x,dict) else x))
B=load('Bava_Metzia'); want=norm(cl(B[116][11])+' '.join(cl(l) for l in B[117][:11]))
js="import('./src/stories/achnai.js').then(async m=>{const t=await import('./src/stories/achnai-text.js');const a=m.default,q=[];const w=o=>{if(o&&typeof o=='object'){if(o.q)[].concat(o.q).forEach(x=>q.push(x));Object.values(o).forEach(w)}};w(a);w(t.AFTER);console.log(JSON.stringify({src:a.parts.map(p=>p.src).join(' '),q}))})"
o=json.loads(subprocess.check_output(['node','-e',js]))
got=norm(o['src']); print('ok' if got==want else 'FAIL','רצף הסוגיה',len(got),len(want))
if got!=want:
    i=next(i for i,(a,b) in enumerate(zip(got,want)) if a!=b); print(got[i-20:i+30],'|',want[i-20:i+30])
fs=['Bava_Metzia','Rashi_on_Bava_Metzia','Tosafot_on_Bava_Metzia','Chidushei_Agadot_on_Bava_Metzia','Jerusalem_Talmud_Moed_Katan','Berakhot','Sanhedrin','Ran','Lev','Exodus','Deut','Eduyot']
H={f:norm(flat(load(f))) for f in fs}; bad=0
for q in dict.fromkeys(o['q']):
    for seg in q.split('…'):
        hit=[f for f in fs if norm(seg) in H[f]]; bad+=not hit; print('ok' if hit else 'FAIL',seg.strip()[:60],hit[:2])
sys.exit(bool(bad or got!=want))

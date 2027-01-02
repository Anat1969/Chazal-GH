# בודק שלשון המקור של כל סיפור זהה לקובץ של ספריא, ברצף ובלי השמטות, ושכל ציטוט נמצא במקור שלו.
# python3 -I tests/source.py <תיקיית הקבצים של ספריא>
import json,re,sys,unicodedata,subprocess,glob,os
d=sys.argv[1]; bad=0
cl=lambda s:re.sub('[\u0591-\u05bd\u05bf-\u05c7]','',re.sub('<[^>]+>','',s))
norm=lambda s:re.sub(r'[^\u05d0-\u05ea]','',unicodedata.normalize('NFKD',s).replace('[הו]','הו').replace('(קטלית לאחי) [קטליתה לאח]','קטליתה לאח'))
def load(f): return json.load(open(f'{d}/{f}.json'))['text']
def flat(x): return cl(x) if isinstance(x,str) else ' '.join(map(flat,x.values() if isinstance(x,dict) else x))
def say(ok,*a):
    global bad; bad+=not ok
    if not ok or '-v' in sys.argv: print('ok' if ok else 'FAIL',*a)
# סיפור: (מסכת, [(דף, עמוד, מפסקה, עד פסקה)]). התחלה וסוף נחתכים לפי הסיפור.
SEQ={'achnai':('Bava_Metzia',[(59,'a',12,12),(59,'b',1,11)]),'hillel':('Shabbat',[(31,'a',5,9)]),'kamtza':('Gittin',[(55,'b',16,18),(56,'a',1,5)]),
 'ugly':('Taanit',[(20,'a',16,16),(20,'b',1,3)]),'yohanan':('Bava_Metzia',[(84,'a',12,18)]),'honi':('Taanit',[(23,'a',14,17)])}
js="import('./src/stories/index.js').then(({STORIES})=>{const r={};for(const s of STORIES){const q=[];const w=o=>{if(o&&typeof o=='object'){if(o.q)[].concat(o.q).forEach(x=>q.push([x,o.src?.[0]||'']));Object.values(o).forEach(w)}};w([s.bg,s.parts,s.knot,s.tell,s.meaning,s.stations]);r[s.id]={src:s.parts.map(p=>p.src).join(' '),q}}console.log(JSON.stringify(r))})"
o=json.loads(subprocess.check_output(['node','-e',js]))
H={os.path.basename(f)[:-5]:None for f in glob.glob(d+'/*.json')}
for f in H:
    try: H[f]=norm(flat(load(f)))
    except (KeyError,TypeError): H[f]=''
for k,(t,rs) in SEQ.items():
    T=load(t); want=norm(' '.join(cl(l) for p,s,a,b in rs for l in T[p*2-2+(s=='b')][a-1:b])); got=norm(o[k]['src'])
    say(got==want,k,'רצף',len(got),len(want)); print(k,len(got),'אותיות, ',len(o[k]['q']),'ציטוטים')
    if got!=want:
        i=next((i for i,(a,b) in enumerate(zip(got,want)) if a!=b),min(len(got),len(want))); print(got[max(0,i-20):i+30],'|',want[max(0,i-20):i+30])
    for q,src in o[k]['q']:
        for seg in q.split('…'):
            hit=[f for f in H if norm(seg) in H[f]]; say(hit,k,seg.strip()[:70],'|',src,'|',hit[:3])
print('נכשלו',bad) if bad else print('הכול עבר'); sys.exit(bool(bad))

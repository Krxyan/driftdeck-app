"""Rebuild the self-contained Driftdeck Community edition. Python 3.9+, standard library."""
from pathlib import Path
import sys,hashlib,json,base64,os,re
os.chdir(Path(__file__).resolve().parent)
def text(f):return Path('src',f).read_text(encoding='utf8')
def b64(x):return base64.b64encode(x).decode()
def raw(f):return b64(Path('assets',f).read_bytes())
def digest(s):return b64(hashlib.sha256(s.encode()).digest())
def jsdata(obj):return json.dumps(obj,ensure_ascii=False).replace('</','<\\/')
lessons=json.loads(text('lessons.json'))
codes={f'{d}.{i+1}' for d,n in enumerate([3,6,4,8,6],1) for i in range(n)}
assert all(d['obj'] in codes for d in lessons)
links=json.loads(text('links.json'))
questions=[r.split('|') for r in text('mock.txt').strip().splitlines()]
assert len(lessons)==60 and len(questions)==85 and all(len(q)==7 for q in questions)
parts=['sprint-core','lab-core','ui','preview','progress','objectives','dashboard','experiments','labs','sprint','study','mock','soc','store','learn','desk','studyLog','tickets','workshop','videos','aplus-windows','advanced','question-review','aplus-board','aplus-visual','aplus-tools','worked','core-exam','service','aplus-ui','courses','sim-world','invoice','benefits','operations','sim-engine','sim-backup','sim-store','sim-export','sim-kit','invoice-ui','benefits-ui','operations-ui','sim-ui','studio','analyst','guided','weekly','repair','casefiles','toolkit','shift','guide']
js='const samples='+jsdata(json.loads(text('practice.json')))+',links='+jsdata(links)+',data='+jsdata(lessons)+',icons='+jsdata(json.loads(text('icons.json')))+';\n'
units=json.loads(text('units.json'))
assert [sum(u['path']==k for u in units) for k in ['core1','core2','net']]==[5,4,5]
assert all(len(u['ideas'])==3 and len(u['questions'])==5 and all(len(q)==(5 if u['path']=='net' else 6) for q in u['questions']) for u in units)
for u in units:
 if u['path']=='net':continue
 for concept,reading,prompt,example,choices,reason in u['ideas']:
  assert all([concept,reading,prompt,example,reason]) and len(choices)==len(set(choices))==3 and all(choices)
finals=[line.split('|') for line in text('finals.txt').splitlines()]
assert len(finals)==70 and len(set(q[0] for q in finals+[q for u in units for q in u['questions']]))==140
assert all(len(q)==5 and all(q) and len(set(q[1:4]))==3 and '<' not in ''.join(q) for q in finals)
for i,u in enumerate(units):u['finals']=finals[5*i:5*i+5]
alternate=[row.split('|') for row in text('alternate-finals.txt').splitlines()]
assert len(alternate)==70 and all(len(q)==5 and all(q) and len(set(q[1:4]))==3 and '<' not in ''.join(q) for q in alternate)
for i,u in enumerate(units):u['alternate']=alternate[5*i:5*i+5]
guides=[row.split('|') for row in text('guides.txt').splitlines()]
for g in guides:
 g[2]=g[2].replace(r'\n','\n')
assert len(guides)==88 and all(len(g) in (8,9) and all(g) and len(set(g[4:-1]))==len(g)-5 and '<' not in ''.join(g) for g in guides)
assert len(set([q[0] for q in finals+alternate]+[q[0] for u in units for q in u['questions']]+[g[3] for g in guides]))==298
cursor=0
for i,(u,count) in enumerate(zip(units,[3,8,8,2,6,11,11,4,10,8,4,5,3,5])):
 u['guide']=guides[cursor:cursor+count]
 domain=1+sum(v['path']==u['path'] for v in units[:i])
 assert [v[0] for v in u['guide']]==[f'{domain}.{j+1}' for j in range(count)]
 cursor+=count
practice={}
seen={q[0] for u in units for q in u['questions']+u['finals']+u['alternate']}|{g[3] for g in guides}
for path,targets in [('core1',[39,69,75,33,84]),('core2',[84,84,69,63])]:
 rows=[row.split('|') for row in text('practice-'+path+'.txt').splitlines()]
 practice[path]=rows
 current=[u for u in units if u['path']==path]
 codes={g[0] for u in current for g in u['guide']}
 for code,prompt,*rest in rows:
  assert code in codes and prompt not in seen,prompt
  seen.add(prompt)
 for i,u in enumerate(current):
  bank=u['questions']+[g[3:] for g in u['guide']]+[r[1:] for r in rows if r[0].startswith(str(i+1)+'.')]
  assert len(bank)==targets[i],(path,i,len(bank))
  for q in bank:
   assert len(q)==6 and len(set(x.strip().casefold() for x in q[1:5]))==4 and all(x.strip() for x in q),q
reserved={}
for path,sizes in [('core1',[24,42,44,20,50]),('core2',[50,50,42,38])]:
 rows=[line.split('|') for line in text('reserved-'+path+'.txt').splitlines()]
 codes={g[0] for u in units if u['path']==path for g in u['guide']}
 for row in rows:
  assert len(row)==7 and all(row) and row[0] in codes and len(set(row[2:6]))==4 and row[1] not in seen,row
  seen.add(row[1])
 assert [sum(int(r[0][0])==d for r in rows) for d in range(1,len(sizes)+1)]==sizes
 for parity in range(2):
  assert [sum(int(r[0][0])==d for r in rows[parity::2]) for d in range(1,len(sizes)+1)]==[n//2 for n in sizes]
 reserved[path]=rows
js+='const reservedData='+jsdata(reserved)+';\n'
levels=json.loads(text('practice-levels.json'))
for path,rows in practice.items():
 assert len(levels[path])==len(rows) and set(levels[path])=={'foundation','application','diagnosis','multi-step'}
js+='const practiceLevels='+jsdata(levels)+';\n'
js+='const coursePractice='+jsdata(practice)+';\n'
js+='const courseUnits='+jsdata(units)+';\n'
videos={'channels':{
 'core1':['Professor Messer','https://www.youtube.com/@professormesser','https://www.professormesser.com/free-a-plus-training/220-1201/220-1201-video/220-1201-training-course/'],
 'core2':['Professor Messer','https://www.youtube.com/@professormesser','https://www.professormesser.com/free-a-plus-training/220-1202/220-1202-video/220-1202-training-course/']},'videos':{'core1':[],'core2':[]}}
for row in text('aplus-videos.txt').splitlines():
 if not row or row.startswith('#'):continue
 kind,*f=row.split('|')
 if kind=='V':
  path,objective,vid,title,duration=f
  assert len(vid)==11 and all(c.isalnum() or c in '-_' for c in vid) and title and duration.replace(':','').isdigit()
  videos['videos'][path].append({'objective':objective,'video':vid,'title':title,'duration':duration,'questions':[]})
 else:
  assert kind=='Q' and len(f)==6 and all(f) and len(set(f[1:5]))==4 and '<' not in row,row
  videos['videos'][path][-1]['questions'].append(f)
for path in ('core1','core2'):
 objectives={g[0] for u in units if u['path']==path for g in u['guide']}
 listed={v['objective'] for v in videos['videos'][path]}
 assert listed==objectives,(path,objectives^listed)
 assert all(len(v['questions'])>=3 for v in videos['videos'][path])
 assert len({v['video'] for v in videos['videos'][path]})==len(videos['videos'][path])
# One reading and at least six questions per video. See docs/APLUS-QUESTION-QUALITY.md for the wider screen.
topics=json.loads(text('aplus-lessons.json'))
assert list(topics)==[v['video'] for p in ('core1','core2') for v in videos['videos'][p]]
for path in ('core1','core2'):
 for v in videos['videos'][path]:
  lesson=v['lesson']=topics[v['video']]
  assert {'title','means','why','how','example','mistake','terms','existing','questions'}<=set(lesson)<={'title','means','why','how','flow','example','mistake','terms','existing','questions'},v['video']
  assert 2<=len(lesson['how'])<=8 and lesson['terms'] and all(len(t)==2 and all(t) for t in lesson['terms'])
  assert len(lesson['existing'])==len(v['questions']) and all(len(q['wrong'])==3 and all(q['wrong']) for q in lesson['existing']+lesson['questions'])
  assert 6<=len(v['questions'])+len(lesson['questions'])<=8,v['video']
  for q in lesson['questions']:
   assert len(q['a'])==4 and len({a.strip().casefold() for a in q['a']})==4 and q['q'] and q['why'] and q['q'] not in seen,q['q']
   assert q['level'] in ('recall','apply','diagnose','reason') and (q['ref'] in lesson)
   seen.add(q['q'])
foundations=json.loads(text('foundations.json'))
for path,domains in foundations.items():
 for domain,chapters in domains.items():
  assert any(u['path']==path and u['guide'][0][0].startswith(domain+'.') for u in units)
  for chapter in chapters:
   assert all(chapter.values()) and len(chapter['questions'])==3
   for q in chapter['questions']:
    assert len(q)==6 and all(q) and len(set(q[1:5]))==4 and q[0] not in seen
    seen.add(q[0])
js+='const foundationData='+jsdata(foundations)+';\n'
desk=json.loads(text('service.json'))
assert len(desk)==18
for i,c in enumerate(desk):
 assert c['code'] in {g[0] for u in units if u['path']==('core1' if i<10 else 'core2') for g in u['guide']}
 assert len(c['hints'])==2 and c['after'] and c['resolution']
 for field in ['tools','diagnosis','action','retest']:
  rows=c[field]
  assert len(rows)==len({r[0] for r in rows})==3 and all(len(r)==2 and all(r) for r in rows)
js+='const serviceData='+jsdata(desk)+';\n'
worked=json.loads(text('worked.json'))
for path,cards in worked.items():
 assert path in practice
 for code,card in cards.items():
  assert any(g[0]==code for u in units if u['path']==path for g in u['guide'])
  assert len(card['questions'])==3 and card['visual']
  for q in card['questions']:
   assert len(q)==6 and all(q) and len(set(q[1:5]))==4 and q[0] not in seen
   seen.add(q[0])
transfer=json.loads(text('transfer.json'))
assert len({c['id'] for c in transfer})==len(transfer)
for c in transfer:
 assert c['core'] in (1,2) and re.fullmatch(r't[0-9]+',c['id'])
 assert any(c['objective']==g[0] for u in units if u['path']=='core'+str(c['core']) for g in u['guide'])
 assert len(set(c['options']))==len(c['options'])==len(c['feedback'])==3
 assert type(c['correct']) is int and 0<=c['correct']<3
 assert all(isinstance(v,str) and v.strip() for v in [c['title'],c['question'],c['evidence'],*c['options'],*c['feedback']])
js+='const transferData='+jsdata(transfer)+';\n'
js+='const workedData='+jsdata(worked)+';\n'
quiz_lessons=json.loads(text('unit-quiz-lessons.json'))
assert len(quiz_lessons)==135 and all(v in topics for v in quiz_lessons.values())
practice_lessons=json.loads(text('practice-lessons.json'))
assert all(v in topics for v in practice_lessons.values())
js+='const practiceLessons='+jsdata(practice_lessons)+';\n'
js+='const unitQuizLessons='+jsdata(quiz_lessons)+';\n'
js+='const topicVideoData='+jsdata(videos)+';\n'
js+='\n'.join(text(x+'.js') for x in parts)+'\nboot();render(false)'
statuses=json.loads(text('question-review.json'))
assert all(v.get('review') in ('unreviewed','rewritten','verified') for v in statuses.values())
js=js.replace('REVIEWDATA',jsdata(statuses)).replace('QUESTIONDATA',jsdata(questions))
css='\n'.join(text(x+'.css') for x in ['style','slate','design','labs','sprint','new','frame','palette','reader','courses','aplus-visual','aplus-ui','studio','guide']).replace('FONTDATA',raw('geist.woff2')).replace('SERIFDATA',raw('newsreader.woff2'))
assert '</script' not in js.lower() and '</style' not in css.lower()
labcss=text('sim.css')+'\n'+text('invoice.css')+'\n'+text('benefits.css')+'\n'+text('operations.css')
assert '</style' not in labcss
html=text('template.html').replace('LABHASH',digest(labcss)).replace('LABCSS',labcss).replace('SCRIPTHASH',digest(js)).replace('STYLEHASH',digest(css)).replace('STYLEBODY',css).replace('SCRIPTBODY',js)
checking='--check' in sys.argv
def output(name,content):
 path=Path(name)
 if checking:
  if not path.exists() or path.read_bytes()!=content:
   sys.exit(f'{name} is stale. Run python build.py and commit the generated files.')
 else:
  path.write_bytes(content)
output('index.html',html.encode())
dest=[r[2] for r in links]+[d['link'] for d in lessons]+['https://www.youtube.com/watch?v='+d['video'] for d in lessons]+sorted({u for path in videos['videos'] for u in ['https://www.youtube.com/watch?v='+v['video'] for v in videos['videos'][path]]+videos['channels'][path][1:]})
# The desktop host lets its frame load only these A+ embeds (see PlayerFrame in desktop/Driftdeck.cs).
dest+=sorted({'https://www.youtube-nocookie.com/embed/'+v['video'] for path in videos['videos'] for v in videos['videos'][path]})
assert all(s.startswith('https://') and '\n' not in s and '\r' not in s for s in dest)
output('desktop/allow.txt','\n'.join(dest).encode())
print('Verified index.html' if checking else 'Built index.html',hashlib.sha256(html.encode()).hexdigest())


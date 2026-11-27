from pathlib import Path
import json, re, sys

root = Path('interactive/cicd/src/lessons')
scratch = Path('tmp/cicd-expansion')
groups = [
 ('ch01-foundations.js','Foundation'),('ch02-tools.js','Tools'),('ch03-quality.js','Quality'),
 ('ch04-build-outputs.js','Build outputs'),('ch05-delivery.js','Delivery'),('ch06-operate.js','Operations'),
]
steps = {}
def js(x): return json.dumps(x,ensure_ascii=False,separators=(',', ': '))
def parse(path):
    lessons = []
    for line in path.read_text().splitlines():
        if not line.strip(): continue
        prefix,text=line[0],line[1:].strip()
        if prefix=='@':
            slug,title,subtitle,minutes,*level=text.split(' § ')
            item = {'id':slug, 'title':title,'subtitle':subtitle,'minutes':int(minutes),'level':level[0] if level else 'Beginner','steps':[]}
            lessons.append(item)
        elif prefix=='#':
            short, *titles=text.split(' § ')
            step={'short':short,'title':titles[0] if titles else short,'body':[],'beats':[]}
            item['steps'].append(step)
        elif prefix=='+': step['body'].append(text)
        elif prefix=='!': step['takeaway']=text
        elif prefix=='-':
            label,kind,node,state,status,caption,log,*from_=text.split(' § ')
            beat=dict(label=label,kind=kind,node=node,state=state,status=status,caption=caption,
                transcript=log.split(' ¦ '))
            if from_: beat['from']=False if from_[0]=='none' else int(from_[0])
            step['beats'].append(beat)
        else: raise ValueError(line)
    return lessons
def format_lesson(item):
    chunks=[f'  {js(item["id"])}: walkthrough({{',f'    subtitle: {js(item["subtitle"])},',
        f'    minutes: {item["minutes"]}, level: {js(item["level"])},',
        '    steps: [']
    for step in item['steps']:
        assert len(step['body'])==2 and all(len(p)>60 for p in step['body']), (item['id'],step)
        assert 3<=len(step['beats'])<=5
        assert step['takeaway']
        chunks += ['      {',f'        short: {js(step["short"])}, title: {js(step["title"])},',
            '        body: [', *['          '+js(p)+',' for p in step['body']],
            '        ],',f'        takeaway: {js(step["takeaway"])},','        beats: [']
        for beat in step['beats']:
            tail=(', from: '+js(beat['from'])) if 'from' in beat else ''
            chunks += ['          { '+', '.join(k+': '+js(beat[k]) for k in ['label','kind','node','state','status'])+',',
              f'            caption: {js(beat["caption"])},', f'            transcript: {js(beat["transcript"])}{tail} }},']
        chunks += ['        ],','      },']
    return '\n'.join(chunks+['    ],','  }),'])
for number in map(int, sys.argv[1:]):
    path=root/groups[number-1][0]
    original=(scratch / (path.name+'.base')).read_text()
    new=parse(scratch/f'part{number}.txt')
    for item in new:
        steps[item['id']]=[item['id'],item['title'],[[s['short'],s['title'],s['body'][0]] for s in item['steps']]]
    if new:
        marker='export default {'
        assert marker in original
        a=original.index(marker)
        original=original[:a]+"import { walkthrough } from './_walkthrough.js';\n\n"+original[a:]
        a=original.rindex('\n};')
        original=original[:a]+'\n\n'+'\n\n'.join(format_lesson(item) for item in new)+original[a:]
    path.write_text(original)
(scratch/'new-topics.json').write_text(json.dumps(steps,ensure_ascii=False,indent=2)+'\n')

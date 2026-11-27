from pathlib import Path
from shlex import split
import json,sys

folder=Path('interactive/cicd/src/lessons')
scratch=Path('tmp/foundations-stories')
part=sys.argv[1]
source=(scratch/(part+'.txt')).read_text().strip().splitlines()
subtitle, minutes=source.pop(0).split(' § ')
positions=dict(zip('ABCDEF',[(-310,-140),(0,-140),(310,-140),(-310,140),(0,140),(310,140)]))
def js(value):return json.dumps(value,ensure_ascii=False)
def ident(s):return s[:1].upper()+s[1:]

steps=[];headers=[]
for line in source:
 if not line.strip():continue
 prefix,text=line[0],line[2:]
 if prefix=='@':
  short,title=text.split(' § ')
  step={'short':short,'title':title,'nodes':[],'links':[],'body':[],'beats':[]}
  steps.append(step)
 elif prefix=='+':step['body'].append(text)
 elif prefix=='!':step['note']=text
 elif prefix=='^':step['changes']=text.split(' § ')
 elif prefix=='N':
  for spec in text.split(' § '):
   node,kind,slot,label=split(spec)
   step['nodes'].append((node,kind,slot,label))
 elif prefix=='E':
  for spec in text.split(' § '):
   fields=split(spec)
   step['links'].append(fields)
 elif prefix=='B':step['beats'].append(text.split(' § '))
 else:raise ValueError(line)

out=["import { e, lesson, n } from './_kit.js';","import { story } from './_story.js';",f"import {{ COMMANDS, GUIDE }} from './_{part if part!='pipeline-anatomy' and part!='build-systems' else {'pipeline-anatomy':'pipeline','build-systems':'build'}[part]}-guides.js';","",
      "const checkoutStory = (spec) => story({ commands: GUIDE, transcriptContext: 'Example: checkout 1.4.1 · Asha and Ben', ...spec });","","const nodes = {"]
for i,s in enumerate(steps,1):
 if i>1:out.append('')
 out.append('  // '+s['short'])
 for node,kind,slot,label in s['nodes']:
  x,y=positions[slot]
  out.append(f'  s{i}{ident(node)}: n({js(kind)}, {js(label)}, {x}, {y}),')
out.extend(['};',''])
for i,s in enumerate(steps,1):
 def node(n):
  assert any(x[0]==n for x in s['nodes']), (s['short'],n)
  return 's'+str(i)+ident(n)
 def nodes(seq):return js([node(n) for n in seq.split(',')])
 names=['overview']+['step'+str(j) for j in range(2,len(steps))]+['recap']
 out.extend([f"const {names[i-1]} = checkoutStory({{",f"  short: {js(s['short'])}, title: {js(s['title'])}, tag: '{'recap' if i==len(steps) else 'problem' if i==1 else 'technique'}',","  body: [",*(f'    {js(p)},' for p in s['body']),"  ],",
  f"  note: ['key', {js(s['note'])}],","  changes: ["+', '.join(f'[{js(op)}, {js(t)}]' for op,t in zip('+-~',s['changes']))+"],",f"  event: {js(s['short'] if i>1 else 'Checkout change')},","  links: ["])
 for a,b,label,*options in s['links']:
  args=[js(node(a)),js(node(b)),js(label)]
  if options:args.append("{ style: '"+options[0]+"' }")
  out.append("    e("+', '.join(args)+"),")
 out.extend(["  ],","  frames: ["])
 for beat in s['beats']:
  label,visible,path,role,status,duration,command,caption,*output=beat
  state='down' if label.endswith('!') else 'hot' if label.endswith('~') else 'ok'
  label=label.rstrip('!~')
  route=f"focus: {js(node(path))}" if ',' not in path else f"path: {nodes(path)}"
  out.extend([f"    {{ label: {js(label)}, caption: {js(caption)}, show: {nodes(visible)},",
              f"      {route}, role: {js(role)}, status: {js(status)}, time: {js('Example · '+duration)}," + (f" state: '{state}'," if state!='ok' else ''),
              f"      command: COMMANDS.{command}, output: {js(output)} }},"])
 out+=["  ],","});",""]
out += [f"const steps = [{', '.join(names)}];","export default lesson({",f"  subtitle: {js(subtitle)}, minutes: {int(minutes)}, nodes, steps,","  learn: steps.map(({ title: text }, at) => ({ text, at })),","});",""]
(folder/(part+'.js')).write_text('\n'.join(out))

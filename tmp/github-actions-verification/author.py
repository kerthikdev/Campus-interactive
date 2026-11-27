from pathlib import Path
import json

root = Path('tmp/github-actions-verification')
jq = lambda v: json.dumps(v,ensure_ascii=False)
data=[]
for line in (root/'steps.txt').read_text().splitlines():
    if not line:
        continue
    marker, body = line[0], line[2:]
    if marker=='@':
        short,title = line[1:].split('|')
        step=dict(short=short,title=title,body=[],changes=[],nodes={},edges=[],details=[],frames=[])
        data.append(step)
    elif marker=='P':
        step['body'].append(body)
    elif marker=='T':
        step['note']=['key',body]
    elif marker=='C':
        step['changes'].append([body[0],body[2:]])
    elif marker=='N':
        slot,node=body.split(' ',1)
        fields=node.split('|')
        labels={
            'actions/checkout':['actions/','checkout'],
            'actions/setup-node':['actions/','setup-node'],
            'actions/upload-artifact':['actions/','upload-artifact'],
        }
        if fields[1] in labels:
            fields.append(labels[fields[1]])
        step['nodes'][slot]=fields
    elif marker=='F':
        label,status,caption,role,command,state,time,event,key,snippet,output=body.split('|',10)
        seq='ABCFED'
        i=len(step['frames'])
        show=seq[:i+1]
        step['frames'].append([label,status,caption,show,show[-2:],role,command,output.split('~'),state])
        values=[time,event]
        if key or snippet:
            values.append(key or None)
        details=jq(values)
        if snippet:
            details=details[:-1]+', ...githubActionsSnippets.'+snippet+']'
        step['details'].append(details)
    elif marker=='L':
        step['edges']=[list(pair)+[label] for pair,label in zip(['AB','BC','CF','FE','ED'],body.split('|'))]
    else:
        raise ValueError(line)
new=[]
for step in data:
    assert len(step['frames'])==6
    assert len(step['body'])==2
    assert len(step['nodes'])==6
    tag='recap' if step['short']=='Recap' else 'technique'
    new += ['    {', f'      short: {jq(step["short"])}, tag: {jq(tag)}, title: {jq(step["title"])},', '      body: [',
         *[f'        {jq(p)},' for p in step['body']], '      ],', f'      note: {jq(step["note"])},',
         f'      changes: {jq(step["changes"])},', '      nodes: {',
         *[f'        {slot}: {jq(fields)},' for slot,fields in step['nodes'].items()], '      },',
         f'      links: {jq(step["edges"])},', '      workflow: {', '        beats: [',
         *[f'          {detail},' for detail in step['details']], '        ],', '      },', '      frames: [',
         *[f'        {jq(frame)},' for frame in step['frames']], '      ],', '    },']
p=Path('interactive/cicd/src/lessons/ch02-tools.js')
s=p.read_text().replace('githubActionsCommands, githubActionsYaml','githubActionsCommands, githubActionsSnippets, githubActionsYaml')
a=s.index("  'github-actions': toolsLesson")
b=s.index('    {\n      short: "Workflow file"',a)
c=s.index('  ]),',b)
p.write_text(s[:b]+'\n'.join(new)+'\n'+s[c:])

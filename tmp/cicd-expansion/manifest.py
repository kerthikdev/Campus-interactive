from pathlib import Path
import json

tmp=Path('tmp/cicd-expansion')
src=Path('interactive/cicd/src')
read=lambda file: json.loads((tmp/file).read_text())
original=read('original.json')
old={topic[0]:topic for topic in original['topics']}
parts=read('order.json')
authored=read('new-topics.json') if (tmp/'new-topics.json').is_file() else {}
def js(data): return json.dumps(data,ensure_ascii=False,separators=(',', ': '))
def pending(id,title,items):
    return [id,title,[['Overview',title,'Trace the parts of '+title+'.'],*[[label,label,'Study '+label+' in a CI/CD pipeline.'] for label in items],['Recap','Recap','Review '+title+' across the release path.']]]
expanded=[]
for name,items in parts:
    for row in items:
        id,*fields=row
        entry=old.get(id) or authored.get(id) or pending(*row)
        if fields:
            assert entry[1]==fields[0]
            assert [step[0] for step in entry[2]]==['Overview',*fields[1],'Recap'], id
        expanded.append(entry)

cheats=original['cheats']
grouping=[[name,[row[0] for row in items]] for name,items in parts]
code=(tmp/'devops.base').read_text()
start=code.index("  course('cicd',")
end=code.rfind('  // 7', start, code.index("  course('docker',",start))
head=code[start:code.index(', [\n',code.index(original['tagline'],start))]
part_lines='export const CICD_PARTS = [\n'+''.join('  '+js(row)+',\n' for row in grouping)+'];\n\n'
archive='export const CICD_ARCHIVE = '+js(old['quality-gates'])+';\n\n'
block=head+', [\n'+''.join('      ['+js(id)+', '+js(title)+', [\n'+''.join('        '+js(row)+',\n' for row in steps)+'      ]],\n' for id,title,steps in expanded)+'    ], [\n'+''.join('      '+js(row)+',\n' for row in cheats)+'    ]),\n\n'
code=code[:start]+block+code[end:]
code=code.replace('export default [',part_lines+archive+'export default [',1)
Path('scripts/courses/devops-track.mjs').write_text(code)
heading='// Generated syllabus data from scripts/courses/devops-track.mjs.\n'
(src/'sections.js').write_text(heading+'export const PARTS = [\n'+''.join('  '+js(row)+',\n' for row in grouping)+'];\n\nexport const SECTIONS = [\n'+''.join('  '+js([id,title,[[step[0],i] for i,step in enumerate(steps) if 0<i<len(steps)-1]])+',\n' for id,title,steps in expanded)+'];\n\nexport const ARCHIVED_SECTION = '+js(['quality-gates',old['quality-gates'][1],[[step[0],i] for i,step in enumerate(old['quality-gates'][2]) if 0<i<5]])+';\n')
(src/'outlines.js').write_text(heading+'export const OUTLINES = {\n'+''.join('  '+js(id)+': [\n'+''.join('    '+js(row)+',\n' for row in steps)+'  ],\n' for id,_,steps in expanded)+'};\n')

from pathlib import Path
import json
import re
import sys

topic = sys.argv[1]
root = Path('tmp/cicd-part2')
path = Path('interactive/cicd/src/lessons/ch02-tools.js')
source = path.read_text()
back = Path((root / 'backup.txt').read_text().strip()) / 'cicd/src/lessons/ch02-tools.js'
original = back.read_text()
key = ('jenkins' if topic == 'jenkins' else f'"{topic}"'
       if topic in ('other-ci-tools', 'pipeline-as-code') else f"'{topic}'")
match = re.search(rf'^  {key}: (?:lesson|walkthrough)\(\{{.*?^  \}}\),', original, re.M | re.S)
old = match.group()
subtitle = re.search(r'^    subtitle: (.+),$', old, re.M)[1]
minutes = re.search(r'^    minutes: (\d+),', old, re.M)[1]
learn = re.search(r'^    learn: \[.*?^    \],', old, re.M | re.S)
rows = []
jq = lambda v: json.dumps(v, ensure_ascii=False)
for line in (root / (topic + '.txt')).read_text().splitlines():
    if not line:
        continue
    marker, data = line[0], line[2:]
    if marker == '@':
        short, title, event = line[1:].split('|')
        item = dict(short=short, title=title, event=event, body=[], changes=[], nodes={}, links=[], frames=[])
        rows.append(item)
    elif marker == 'P':
        item['body'].append(data)
    elif marker == 'T':
        item['note'] = ['key', data]
    elif marker == 'C':
        item['changes'].append([data[0], data[2:]])
    elif marker == 'N':
        spot, node = data.split(' ', 1)
        item['nodes'][spot] = node.split('|')
    elif marker == 'L':
        spots, caption = data.split(' ', 1)
        item['links'].append(list(spots) + caption.split('|'))
    elif marker == 'F':
        label, status, caption, shown, active, role, command, output = data.split('|', 7)
        state = 'down' if not item['frames'] else 'hot' if status.startswith('~') else 'ok'
        assert set(active) <= set(shown) <= set(item['nodes']), line
        assert all([frm,to] in [edge[:2] for edge in item['links']] for frm,to in zip(active,active[1:])), line
        item['frames'].append([label, status.removeprefix('~'), caption, shown, active, role, command, output.split('~'), state])
    elif marker == 'H':
        item['comparison'] = data
    else:
        raise ValueError(line)
new = [f'  {key}: toolsLesson({{', f'    subtitle: {subtitle},', f'    minutes: {minutes},']
if learn:
    new += [learn[0]]
else:
    new.extend(['    learn: [', *[f'      {{ text: {jq(item["title"])}, at: {i} }},' for i,item in enumerate(rows[:-1])], '    ],'])
new += ['  }, [']
for item in rows:
    assert len(item['frames']) == 6 and len(item['body']) == 2
    assert all(len(p) > 60 for p in item['body'])
    tag = {'Overview':'setup','Recap':'recap'}.get(item['short'], 'technique')
    new.extend(['    {', f'      short: {jq(item["short"])}, tag: {jq(tag)}, title: {jq(item["title"])},',
        f'      event: {jq(item["event"])},', '      body: [', *[f'        {jq(p)},' for p in item['body']], '      ],',
        f'      note: {jq(item["note"])},', f'      changes: {jq(item["changes"])},', '      nodes: {',
        *[f'        {slot}: {jq(node)},' for slot,node in item['nodes'].items()], '      },',
        f'      links: {jq(item["links"])},'])
    if 'comparison' in item:
        new += [f'      comparison: {item["comparison"]},']
    new += ['      frames: [', *[f'        {jq(frame)},' for frame in item['frames']], '      ],', '    },']
new += ['  ]),']
assert old in source
path.write_text(source.replace(old, '\n'.join(new), 1))
testfile = Path('interactive/cicd/tests/diagram-interaction.test.mjs')
test = testfile.read_text()
test = test.replace('limited to the first five lessons', 'limited to the authored interactive lessons')
pos = test.index('  ]);', test.index('assert.deepEqual(enhanced.map'))
test = test[:pos] + f"    '{topic}',\n" + test[pos:]
testfile.write_text(test)

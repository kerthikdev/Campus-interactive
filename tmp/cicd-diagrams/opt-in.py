from pathlib import Path
import re
import sys
topic = sys.argv[1]
folder = Path('interactive/cicd/src/lessons')
path = folder / f'{topic}.js'
source = path.read_text()
head, remainder = source.split('const nodes = {', 1)
nodes, tail = remainder.split('\n};', 1)
nodes = re.sub(r'(, -?)310(?=,)',r'\g<1>236',nodes)
nodes = re.sub(r'(, -?)14[05](?=[,)])',r'\g<1>108',nodes)
nodes = nodes.replace('{ s: 3.2 }', '{ s: 2.65 }')
keys = re.findall(r'^  (\w+): n\(', nodes, re.M)
notes = dict(line.split('|',1) for line in Path(f'tmp/cicd-diagrams/{topic}.notes').read_text().splitlines() if line)
assert set(keys) == set(notes), (set(keys)-set(notes),set(notes)-set(keys))
block = 'const nodeNotes = {\n' + ''.join(f'  {key}: "{notes[key]}",\n' for key in keys) + '};\n\n'
tail = tail.replace('export default lesson({',block+'export default lesson({\n  interactiveDiagram: true,\n  nodeNotes,')
path.write_text(head + 'const nodes = {' + nodes + '\n};' + tail)

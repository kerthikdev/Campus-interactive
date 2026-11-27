import json
import re
import sys
from pathlib import Path

audit = json.loads(Path('tmp/audit/inventory-data.json').read_text())
modules = {'files': 'm02', 'users': 'm01', 'groups': 'm01', 'permissions': 'm03',
           'processes': 'm04', 'services': 'm08', 'packages': 'm05', 'disks': 'm06', 'filesystems': 'm06'}
for group in sys.argv[2:]:
    print(group)
    pattern = re.compile(group, re.I)
    section = sys.argv[1]
    corpus = [(route, item['text'] + '\n' + '\n'.join(item['noted'])) for route, item in audit[section]['notes'].items()]
    module = modules.get(section)
    if module:
        theory = json.loads(Path(f'interactive/linux/src/theory-data/{module}.json').read_text())
        corpus += [(route, item.get('markdown', '')) for route, item in theory['pages'].items()]
    for route, text in corpus:
        hits = []
        for line in text.splitlines():
            m = pattern.search(line)
            if m:
                hits.append(line[max(0,m.start()-48):m.end()+92].strip())
        if hits:
            print(f'  {route} ({len(hits)}): {hits[0]}')

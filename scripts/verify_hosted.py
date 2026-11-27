"""Verify the deployable source closure without importing the app or opening a database."""
import ast
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

def verify():
    pending = ['main', 'work_automation']
    seen = set()
    while pending:
        name = pending.pop()
        if name in seen: continue
        seen.add(name)
        path = ROOT / 'backend' / (name + '.py')
        tree = ast.parse(path.read_text(), filename=str(path))
        for node in ast.walk(tree):
            imports = [a.name.split('.')[0] for a in node.names] if isinstance(node, ast.Import) else [node.module.split('.')[0]] if isinstance(node, ast.ImportFrom) and node.module else []
            pending.extend(m for m in imports if (ROOT / 'backend' / (m + '.py')).is_file() and m not in seen)
    files = [name + '.py' for name in sorted(seen)] + ['teaching_content.json', 'admin_catalog.json', 'platform_courses.json', 'certification_catalog.json', 'requirements.txt']
    errors = []
    for name in files:
        hosted = ROOT / 'appsail' / name
        if not hosted.is_file():
            errors.append('Missing hosted runtime file: ' + name)
        elif name != 'requirements.txt' and hosted.read_bytes() != (ROOT / 'backend' / name).read_bytes():
            errors.append('Hosted runtime differs from backend: ' + name)
        if subprocess.run(['git', 'check-ignore', '--no-index', '-q', 'appsail/' + name], cwd=ROOT).returncode == 0:
            errors.append('Required hosted runtime is ignored by Git: ' + name)
    for private in ['.env', 'learnhub.db', 'management_private/mfa.key', 'runtime_private/jwt.key', 'work_artifacts/private.txt', 'ssh_credentials/private.key']:
        if subprocess.run(['git', 'check-ignore', '--no-index', '-q', 'appsail/' + private], cwd=ROOT).returncode != 0:
            errors.append('Private runtime path must stay ignored: ' + private)
    if errors: raise SystemExit('\n'.join(errors))
    print(f'PASS hosted source closure: {len(files)} mirrored files; private runtime paths excluded.')

if __name__ == '__main__': verify()

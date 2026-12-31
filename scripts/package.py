"""Package source plus the built direct-open edition. Python 3 standard library only."""
from pathlib import Path
import json
import zipfile

root = Path(__file__).resolve().parents[1]
version = json.loads((root / 'package.json').read_text())['version']
if not (root / 'dist' / 'leaving-flatland.html').is_file():
    raise SystemExit('Run npm run build first.')
out = root / 'release'
out.mkdir(exist_ok=True)
target = out / f'leaving-flatland-{version}.zip'
excluded = {'.git', 'node_modules', 'release', '__pycache__'}
with zipfile.ZipFile(target, 'w', compression=zipfile.ZIP_DEFLATED) as archive:
    for path in sorted(root.rglob('*')):
        relative = path.relative_to(root)
        if not path.is_file() or any(p in excluded for p in relative.parts):
            continue
        if path.name.startswith('.env') or path.suffix == '.log':
            continue
        archive.write(path, 'leaving-flatland/' + relative.as_posix())
with zipfile.ZipFile(target) as archive:
    bad = archive.testzip()
    if bad:
        raise SystemExit('Archive verification failed: ' + bad)
print(target)

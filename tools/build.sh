#!/bin/sh
set -eu
mkdir -p ../out
G=${GODOT:-godot}
[ -f art/ridge.png ] || python3 tools/art.py
"$G" --headless --import
python3 - <<'PYTHON'
from pathlib import Path
for path in Path('art').glob('*.import'):
    text = path.read_text()
    if 'mipmaps/generate=false' in text:
        path.write_text(text.replace('mipmaps/generate=false', 'mipmaps/generate=true'))
PYTHON
"$G" --headless --import
"$G" --headless --export-release Web ../out/index.html
"$G" --headless --script tools/notices.gd
python3 tools/offline.py

#!/bin/sh
set -eu
mkdir -p ../out
G=${GODOT:-godot}
[ -f art/ridge.png ] || python3 tools/art.py
"$G" --headless --import
sed -i "s|mipmaps/generate=false|mipmaps/generate=true|" art/*.import
"$G" --headless --import
"$G" --headless --export-release Web ../out/index.html
"$G" --headless --script tools/notices.gd
python3 tools/offline.py

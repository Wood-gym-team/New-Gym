#!/usr/bin/env bash
# Instala rea-video, que analiza los videos de referencia, en reels/.rea/ (no va al repo).
#   bash reels/scripts/instalar-rea.sh
# Cómo se usa: .claude/skills/rea-video/SKILL.md
set -euo pipefail
cd "$(dirname "$0")/.."
COMMIT=52d2e0a2007272dc565961aba6fd198feba99139   # la versión revisada: no la cambies sin revisar

command -v ffmpeg >/dev/null || { echo "Falta ffmpeg (Mac: brew install ffmpeg)"; exit 1; }
if [ "$(cat .rea/version 2>/dev/null)" = "$COMMIT" ]; then echo "Ya está instalado: reels/.rea/bin/rea-video"; exit 0; fi

python3 -c 'import sys; sys.exit(not (3, 10) <= sys.version_info[:2] <= (3, 14))' || { echo "Necesita Python 3.10 a 3.14"; exit 1; }
python3 -m venv --clear .rea
PIP=".rea/bin/pip --disable-pip-version-check"
$PIP install -q "rea-video[ocr,asr] @ git+https://github.com/JuneYaooo/rea-video@$COMMIT"
# con Python 3.12 o menos se instalan dos copias de OpenCV que chocan: queda una
if $PIP show opencv-python >/dev/null 2>&1; then
    $PIP uninstall -qy opencv-python
    $PIP install -q --force-reinstall --no-deps "opencv-python-headless>=4.8,<5"
fi
.rea/bin/rea-video --help >/dev/null
echo "$COMMIT" > .rea/version
echo "Listo: reels/.rea/bin/rea-video"

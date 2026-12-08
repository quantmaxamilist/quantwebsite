#!/bin/bash
# bash scripts/encode-tours.sh TOURS_DIR key [key...]
# Turns the frames kept by `node scripts/record-tours.mjs TOURS_DIR key...` into the site's films:
#   public/media/reel/<key>.mp4    1280x800, for the work cards and case-study headers
#   public/media/reel/w-<key>.mp4  for the hero windows (800 wide for the large window, 640 for the two small ones)
# and a first-frame poster for each (needs Pillow: any Python with PIL will do).
# record-tours.mjs needs puppeteer-core and Google Chrome; it clicks menus, tabs and links only, and submits nothing.
set -u
T="$1"; shift
R="$(cd "$(dirname "$0")/.." && pwd)/public/media/reel"
PY="${PYTHON:-python3}"
for k in "$@"; do
  src="$T/$k/list.txt"
  [ -f "$src" ] || { echo "no recording for $k"; continue; }
  secs=$(awk '/duration/{s+=$2} END{printf "%.2f", s}' "$src")
  case "$k" in goldtrop|voyager) w=800;; *) w=640;; esac
  ffmpeg -y -v error -f concat -safe 0 -i "$src" -an -t "$secs" -vf "fps=30,scale=1280:800:flags=lanczos" -c:v libx264 -crf 27 -preset slow -pix_fmt yuv420p -movflags +faststart "$R/$k.mp4"
  ffmpeg -y -v error -f concat -safe 0 -i "$src" -an -t "$secs" -vf "fps=30,scale=$w:$((w * 5 / 8)):flags=lanczos" -c:v libx264 -crf 27 -preset slow -pix_fmt yuv420p -movflags +faststart "$R/w-$k.mp4"
  "$PY" -c "
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB'); w = int(sys.argv[3])
im.resize((1280, 800), Image.LANCZOS).save(sys.argv[2] + '.webp', quality=78, method=6)
im.resize((w, w * 5 // 8), Image.LANCZOS).save(sys.argv[2].replace('/reel/', '/reel/w-') + '.webp', quality=76, method=6)
" "$T/$k/f00004.jpg" "$R/$k" "$w"
  echo "$k ${secs}s"
done

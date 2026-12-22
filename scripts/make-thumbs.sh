#!/usr/bin/env bash
#
# Generate optimised WebP thumbnails for the figures in images/ -> images/thumbs/.
# The page falls back to the original image when a thumbnail is missing, so this
# is purely a loading-speed optimisation. Safe to re-run: only missing or stale
# thumbnails are rebuilt.
#
# Requires ImageMagick 7:  brew install imagemagick
#
set -euo pipefail
cd "$(dirname "$0")/.."

mkdir -p images/thumbs

for src in images/*.png images/*.jpg images/*.jpeg; do
  [ -f "$src" ] || continue
  name="$(basename "${src%.*}")"
  case "$name" in
    og-card) continue ;;   # social preview card: served as-is
  esac
  out="images/thumbs/$name.webp"
  if [ ! -f "$out" ] || [ "$src" -nt "$out" ]; then
    magick "$src" -resize '960x960>' -strip -quality 84 -define webp:method=6 "$out"
    echo "wrote $out"
  fi
done

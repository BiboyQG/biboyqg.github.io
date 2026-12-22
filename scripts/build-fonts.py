#!/usr/bin/env python3
"""Rebuild the self-hosted web fonts in assets/fonts/.

Each family is a variable font. This script narrows the variable axes to the
range the site uses, keeps only the Latin glyphs and punctuation it needs, and
writes compressed WOFF2 files. See assets/fonts/README.md for where to get the
source TTFs.

    pip install fonttools brotli
    python3 scripts/build-fonts.py <dir-with-source-ttfs> assets/fonts
"""
import io, os, sys
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset

src, out = sys.argv[1], sys.argv[2]

LATIN = "U+0020-007E,U+00A0-00FF,U+0131,U+0152-0153,U+0160-0161,U+0178,U+017D-017E,U+02C6,U+02DA,U+02DC"
PUNCT = "U+2002-2003,U+2009-200A,U+2010-2015,U+2018-201E,U+2020-2022,U+2026,U+202F,U+2030,U+2032-2033,U+2039-203A,U+2044,U+20AC,U+2122,U+2212,U+2248,U+2260,U+2264-2265"
ARROWS = "U+2190-2193,U+2196-2199"
LATIN_EXT_A = "U+0100-017F"
FEATURES = "kern,liga,locl,case,pnum,tnum,rvrn,ccmp,mark,mkmk,calt"

JOBS = [
    # (source ttf, output, axis limits, unicode ranges)
    ("Newsreader.ttf",        "newsreader-roman.woff2",  {"opsz": (16, 72), "wght": (400, 600)}, [LATIN, PUNCT]),
    ("Newsreader-Italic.ttf", "newsreader-italic.woff2", {"opsz": 18,       "wght": (400, 500)}, [LATIN, PUNCT]),
    ("Geist.ttf",             "geist.woff2",             {"wght": (400, 600)},                   [LATIN, LATIN_EXT_A, PUNCT, ARROWS]),
    ("GeistMono.ttf",         "geist-mono.woff2",        {"wght": (400, 500)},                   [LATIN, PUNCT, ARROWS]),
]

for ttf, name, limits, ranges in JOBS:
    font = instancer.instantiateVariableFont(TTFont(os.path.join(src, ttf)), limits)
    buf = io.BytesIO()          # round-trip so gvar is normalised before subsetting
    font.save(buf)
    buf.seek(0)
    font = TTFont(buf)
    opts = subset.Options()
    opts.layout_features = FEATURES.split(",")
    opts.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]
    opts.hinting = False
    opts.notdef_outline = True
    opts.flavor = "woff2"
    unicodes = []
    for r in ",".join(ranges).split(","):
        r = r.replace("U+", "")
        lo, _, hi = r.partition("-")
        unicodes.extend(range(int(lo, 16), int(hi or lo, 16) + 1))
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=unicodes)
    sub.subset(font)
    dst = os.path.join(out, name)
    font.flavor = "woff2"
    font.save(dst)
    check = TTFont(dst)
    axes = {a.axisTag: (a.minValue, a.defaultValue, a.maxValue) for a in check["fvar"].axes}
    print(f"{name:26s} {os.path.getsize(dst):7d} bytes  glyphs={len(check.getGlyphOrder()):4d}  axes={axes}")

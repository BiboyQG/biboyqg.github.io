# Fonts

The site self-hosts four small variable fonts (about 165 KB in total), so it
makes no requests to a font CDN.

| File | Family | Used for | Axes kept |
| --- | --- | --- | --- |
| `newsreader-roman.woff2` | Newsreader | Name, bio, titles | `opsz` 16–72, `wght` 400–600 |
| `newsreader-italic.woff2` | Newsreader Italic | Emphasis (`*like this*`) | `wght` 400–500 (`opsz` fixed at 18) |
| `geist.woff2` | Geist | Body text, navigation | `wght` 400–600 |
| `geist-mono.woff2` | Geist Mono | Dates, labels, metadata | `wght` 400–500 |

All three families are licensed under the SIL Open Font License 1.1; the
licence texts are the `OFL-*.txt` files next to this one. None of them
declares a Reserved Font Name, so the subsetted files keep the family names.

## What is in the files

Each file is a subset: Basic Latin, Latin-1 Supplement and common typographic
punctuation (dashes, curly quotes, `†`, `…`, `×`, `−`, `≈`, `≤`, `≥`). Geist
additionally carries Latin Extended-A, for names with diacritics, and Geist
and Geist Mono carry arrows.

A character outside these ranges still displays, in the system fallback font.
If that starts to show (a name in another script, say), widen the ranges at
the top of `scripts/build-fonts.py` and rebuild.

## Rebuilding

1. Download the variable TTFs from <https://github.com/google/fonts> and save
   them in one folder under these names:

   | Save as | Source file |
   | --- | --- |
   | `Newsreader.ttf` | `ofl/newsreader/Newsreader[opsz,wght].ttf` |
   | `Newsreader-Italic.ttf` | `ofl/newsreader/Newsreader-Italic[opsz,wght].ttf` |
   | `Geist.ttf` | `ofl/geist/Geist[wght].ttf` |
   | `GeistMono.ttf` | `ofl/geistmono/GeistMono[wght].ttf` |

2. Run the build:

   ```sh
   pip install fonttools brotli
   python3 scripts/build-fonts.py path/to/that/folder assets/fonts
   ```

The `@font-face` rules are at the top of `assets/css/main.css`. If you change
an axis range in the script, change the matching `font-weight` range there.

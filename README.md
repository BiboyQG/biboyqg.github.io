# banghaochi.com

Source for [banghaochi.com](https://banghaochi.com), Banghao Chi's academic
homepage. It is a single-page Jekyll site served by GitHub Pages: content
lives in YAML and Markdown, and the design is plain HTML, CSS and JavaScript
with no build step beyond Jekyll itself.

## Updating the site

Everything you normally edit is content. Each data file starts with a comment
that documents its fields.

| To change | Edit |
| --- | --- |
| News | `_data/news.yml` |
| Bio (the two paragraphs at the top) | `index.md` |
| Name, role, email, profile links, CV path | `_data/profile.yml` |
| Publications | `_data/publications.yml` |
| Ongoing projects, manuscripts, reports | `_data/projects.yml` |
| Open-source repositories | `_data/open_source.yml` |
| Research and teaching experience | `_data/experience.yml` |
| Education | `_data/education.yml` |
| Honors | `_data/awards.yml` |
| Section order, titles and notes | `_data/sections.yml` |
| Site title, social preview text, analytics ID | `_config.yml` |
| CV | replace `pdfs/CV.pdf` |

Commit and push to `master` and GitHub Pages publishes the change in about a
minute.

### Add a news item

Add an entry to `_data/news.yml`:

```yaml
- date: 2027-01-15
  text: >-
    Something happened, with a [link](https://example.com) and *emphasis*.
```

- Entries are sorted by date at build time, so position in the file does not
  matter.
- The newest five show by default and the rest sit behind "Earlier news".
  Change the number with `news_limit` in `_config.yml`.
- Only the month and year are displayed. Entries from the last 45 days get a
  small "new" dot automatically.
- To point at an entry on the page, link to its `id`:
  `[*SysPilot*](#syspilot)`.

### Add a publication or project

Copy an existing entry in `_data/publications.yml` or `_data/projects.yml` and
edit it. The `id` becomes the entry's anchor (`banghaochi.com/#id`), and the
first item under `links` is also where the title links.

When a project is published, move its entry from `projects.yml` to
`publications.yml` and add `venue`, `venue_short`, `year` and `authors`.

### Figures

Put the full-size figure in `images/`, name it in the entry's `image` field,
then generate its thumbnail:

```sh
scripts/make-thumbs.sh    # needs ImageMagick 7: brew install imagemagick
```

The script writes `images/thumbs/<name>.webp` and only rebuilds thumbnails
that are missing or older than their source. An entry without a thumbnail
still works: the page falls back to the full-size image.

## Run it locally

You need Ruby 3.3 or newer and Bundler (matching GitHub Pages' Ruby 3.3
environment; on macOS, install it with `brew install ruby@3.3` and put
`/opt/homebrew/opt/ruby@3.3/bin` on your `PATH`).

```sh
bundle config set --local path vendor/bundle   # once
bundle install                                 # once
bundle exec jekyll serve --livereload          # http://localhost:4000
```

The `Gemfile` pins the same Jekyll, Liquid and kramdown versions GitHub Pages
runs, so a local build matches production. GitHub Pages itself ignores the
`Gemfile`.

Google Analytics is only included in production builds, so local previews are
never counted. To build exactly what GitHub Pages builds:

```sh
JEKYLL_ENV=production bundle exec jekyll build   # output in _site/
```

## How it is put together

```
index.md                  Bio text; uses the home layout
404.html                  Not-found page
_config.yml               Site settings
_data/                    All content (see the table above)
_layouts/
  default.html            Page skeleton: head, header, footer
  home.html               Hero, then one section per entry in sections.yml
_includes/
  head.html               Metadata, social cards, fonts, theme boot script
  header.html             Top bar, section nav, mobile menu
  footer.html             Contact block and footer
  work.html               One publication or project entry
  news-item.html          One news row
  icon.html               Inline SVG icons
  sections/<id>.html      One template per section
assets/
  css/main.css            All styles, in numbered sections
  js/main.js              All behaviour, in numbered sections
  fonts/                  Self-hosted fonts (see assets/fonts/README.md)
  icons/                  Favicon and touch icon
images/                   Figures, portrait, social card
images/thumbs/            Generated thumbnails
pdfs/                     CV and manuscripts
scripts/                  make-thumbs.sh, build-fonts.py
```

A section is its entry in `_data/sections.yml` plus the template
`_includes/sections/<id>.html`. Reorder the entries to reorder the page, or
remove one to hide that section. To add a section, add an entry and a template
with the same `id`.

### Design

- **Type.** Newsreader (serif) for the name, bio and titles; Geist for body
  text; Geist Mono for dates and labels. Emphasis is always set in the serif
  italic.
- **Colour.** Warm paper in the light theme and near-black in the dark theme,
  with one accent, Illini orange. Every colour is a custom property at the top
  of `main.css`, defined once per theme.
- **Layout.** A left rail holds the section titles and the content sits in two
  columns beside it. Below about 990px the rail moves above the content, and
  below 640px everything is a single column.
- **Theme.** Follows the system setting until the visitor uses the toggle,
  then remembers their choice.

### Behaviour

`main.js` is one dependency-free file. Everything in it is an enhancement:
with JavaScript off the page shows all of its content, with every news item
and summary expanded.

- Theme toggle, sticky header, scroll-spy navigation, mobile menu
- Reveal-on-scroll and the load animation of the name
- "Earlier news" and the three-line summaries with "More"
- Figure viewer, opened by clicking a thumbnail
- Copy-email button and the local clock in the footer
- Live GitHub star and fork counts, cached for six hours in the browser and
  hidden if the GitHub API cannot be reached

Animation is switched off for visitors who ask their system for reduced
motion, and the page has a print stylesheet.

## Deployment

GitHub Pages builds the `master` branch. `CNAME` maps the site to
`banghaochi.com`, and `jekyll-sitemap` generates `sitemap.xml`.

## Licence

The fonts are under the SIL Open Font License (see `assets/fonts/`). For
everything else see `LICENSE`.

# Local build only — GitHub Pages ignores this file and uses its own pinned
# toolchain. The versions below mirror that toolchain (github-pages v233) for
# the pieces this site actually uses, so a local build matches production.
#
#   bundle config set --local path vendor/bundle   # once
#   bundle install                                  # once
#   bundle exec jekyll serve --livereload           # http://localhost:4000

source "https://rubygems.org"

gem "jekyll", "3.10.0"
gem "kramdown", "2.4.0"
gem "kramdown-parser-gfm", "1.1.0"
gem "liquid", "4.0.4"
gem "webrick", "~> 1.8"

group :jekyll_plugins do
  gem "jekyll-sitemap", "1.4.0"
end

# The Ruby 2.6 that ships with macOS needs an older ffi (a jekyll-watch dependency).
if Gem::Version.new(RUBY_VERSION) < Gem::Version.new("3.0")
  gem "ffi", "< 1.17"
end

# Ruby 3.4+ no longer bundles these standard libraries.
if Gem::Version.new(RUBY_VERSION) >= Gem::Version.new("3.4")
  gem "base64"
  gem "bigdecimal"
  gem "logger"
end

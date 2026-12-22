# Local build only — GitHub Pages ignores this file and uses its own pinned
# toolchain (Ruby 3.3, github-pages v232). The versions below mirror that
# toolchain for the pieces this site actually uses, so a local build matches
# production.
#
#   brew install ruby@3.3                           # once, on macOS
#   export PATH="/opt/homebrew/opt/ruby@3.3/bin:$PATH"
#   bundle config set --local path vendor/bundle    # once
#   bundle install                                  # once
#   bundle exec jekyll serve --livereload           # http://localhost:4000

source "https://rubygems.org"

ruby ">= 3.3"

gem "jekyll", "3.10.0"
gem "kramdown", "2.4.0"
gem "kramdown-parser-gfm", "1.1.0"
gem "liquid", "4.0.4"
gem "webrick", "~> 1.8"

group :jekyll_plugins do
  gem "jekyll-sitemap", "1.4.0"
end

# Standard-library gems unbundled in Ruby 3.4+ (also silences Ruby 3.3 warnings).
gem "base64"
gem "bigdecimal"
gem "csv"
gem "logger"

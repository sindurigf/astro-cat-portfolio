#!/bin/sh
# Checks the deployed site against this repository, since dashboard settings
# change what ships without changing the build. Fails per response on:
#   1. a header public/_headers sets or detaches (`! Name`) that differs live
#   2. `cdn-cgi` anywhere in the body, escaped or not
#   3. `__cf_email__` or `email-protection` in the body
#   4. a fetching element pointing at another origin, each srcset candidate too
#   5. an inline <script>/<style> whose sha256 is not in the CSP (not a data
#      block: DATA_SCRIPT_TYPES in scripts/csp-hashes.mjs)
#   6. an unexpected status
#   7. CSS or JS under /_astro/, a favicon, a feed or a page the Worker
#      gzips, without Content-Encoding
#   8. /sitemap.xml not 301 to /sitemap-index.xml, or /about not 301 to /about/
#   9. a public/_headers pattern no request below exercises
#  10. an unsent contact email over an hour old (production D1; needs
#      `npx cf auth login`, or CLOUDFLARE_API_TOKEN with CLOUDFLARE_ACCOUNT_ID;
#      else exits 2; CHECK_LIVE_SKIP_D1=1 skips it and says so)
#  11. the default og:image refused to a request referred by another site
#  12. a missing file under /_astro/ that browsers may store
# Body rules match anywhere, not inside expected tag shapes: injections vary.
#
# Usage: sh scripts/check-live.sh [origin]   (default: src/site.config.ts `site.url`)
# Exit:  0 production matches, 1 it does not, 2 the check could not run.
#        `site.url` on an RFC 2606 example host is 2: nothing deployed matches it.
#        A real `site.url` whose ACCESSIBILITY.md still names the template's
#        maintainer is 2: its barrier reports would go to that maintainer.

set -eu

cd "$(dirname "$0")/.."

CONFIG=src/site.config.ts
HEADERS_FILE=public/_headers

BLOG_DIR=src/content/blog
PUBLIC_DIR=public
# Only the Markdown copy of a post matches this public/_headers rule.
POST_MARKDOWN_PATTERN='/blog/*.md'
# Only a published PDF matches this one; a site may ship none. The paths are
# word-split in the loop, so a PDF's file name must hold no space.
PDF_PATTERN='/*.pdf'
PDFS=$(cd "$PUBLIC_DIR" && find . -name '*.pdf' | sed 's|^\.||')
UNKNOWN_PATH=/check-live-no-such-page/
TIMEOUT_SECONDS=20

# A browser's headers: Cloudflare injected its beacon for a browser, not curl.
USER_AGENT='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/151.0.0.0 Safari/537.36'
ACCEPT='text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'

TAB=$(printf '\t')
FAILURES=0
RESPONSES=0

die() {
  echo "check-live: $*" >&2
  exit 2
}

for tool in curl awk sed grep tr cut openssl base64 mktemp date node npx; do
  command -v "$tool" >/dev/null 2>&1 || die "needs $tool, which is not installed"
done

SITE=$(node --input-type=module -e "const { SITE_CONFIG } = await import('./$CONFIG'); console.log(SITE_CONFIG.site.url)") ||
  die "$CONFIG did not load"
SITE=${SITE%/}
case "$SITE" in
  https://*/*) die "\`site.url\` in $CONFIG has a path; only an origin is supported" ;;
  https://?*) ;;
  *) die "no https \`site.url\` found in $CONFIG" ;;
esac

# A placeholder origin is someone else's site: nothing deployed can match it.
PLACEHOLDER=$(node --input-type=module -e "const { placeholderSiteNotice } = await import('./src/lib/example-host.ts'); console.log(placeholderSiteNotice(process.argv[1]) ?? '')" "$SITE") ||
  die "src/lib/example-host.ts did not load"
[ -z "$PLACEHOLDER" ] || die "$PLACEHOLDER"

# A real site that still publishes the template maintainer's reporting routes.
STALE_STATEMENT=$(node --input-type=module -e "const { SITE_CONFIG } = await import('./$CONFIG'); const { staleStatement } = await import('./scripts/stale-statement.mjs'); console.log(staleStatement(SITE_CONFIG.site.url, SITE_CONFIG.site.repository) ?? '')") ||
  die "scripts/stale-statement.mjs did not load"
[ -z "$STALE_STATEMENT" ] || die "$STALE_STATEMENT"

TARGET=${1:-$SITE}
TARGET=${TARGET%/}

# Script types the CSP does not gate, from the list the build's hashes skip.
DATA_SCRIPT_TYPES=$(node --input-type=module -e \
  "import { DATA_SCRIPT_TYPES } from './scripts/csp-hashes.mjs'; console.log(DATA_SCRIPT_TYPES.join(' '))") ||
  die "could not read DATA_SCRIPT_TYPES from scripts/csp-hashes.mjs"
[ -n "$DATA_SCRIPT_TYPES" ] || die "scripts/csp-hashes.mjs lists no DATA_SCRIPT_TYPES"

COMPRESSED_PAGES=$(node --input-type=module -e \
  "import { COMPRESSED_PAGE_PATHS } from './src/lib/html-compression.ts'; console.log([...COMPRESSED_PAGE_PATHS].join(' '))") ||
  die "could not read COMPRESSED_PAGE_PATHS from src/lib/html-compression.ts"
case "$TARGET" in
  https://*/*) die "pass an origin, not a URL with a path: $TARGET" ;;
  https://?*) ;;
  *) die "the origin must be https: $TARGET" ;;
esac

# The first post, by file name, whose first frontmatter block says
# `placeholder: false`: only published posts get a Markdown copy.
POST_FILE=$(for file in "$BLOG_DIR"/*.md; do
  [ -f "$file" ] || continue
  awk 'NR == 1 && $0 != "---" { exit 1 }
    NR > 1 && $0 == "---" { exit 1 }
    /^placeholder:[ ]*false[ ]*$/ { found = 1; exit }
    END { exit !found }' "$file" && printf '%s\n' "$file" && break
done || true)
POST_PATH=
[ -z "$POST_FILE" ] || POST_PATH="/blog/$(basename "$POST_FILE" .md)/"

TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
trap 'exit 2' INT TERM

# Defeats edge caches from before a dashboard change.
CACHE_BUST="check-live=$(date +%s)-$$"

# `pattern<TAB>name<TAB>value`, detaches as `!name`; same grammar as
# parseHeadersFile in tests/policy-server.ts.
cat > "$TMP/rules.awk" <<'AWK'
{
  line = $0
  sub(/#.*/, "", line)
  sub(/[ \t\r]+$/, "", line)
}
line ~ /^[ \t]*$/ { next }
line !~ /^[ \t]/ { pattern = line; next }
{
  if (pattern == "") {
    print "a header line comes before any pattern: " $0 > "/dev/stderr"
    exit 2
  }
  if (line ~ /^[ \t]+![ \t]*[^ \t:]+$/) {
    name = line
    sub(/^[ \t]+![ \t]*/, "", name)
    printf "%s\t!%s\t-\n", pattern, tolower(name)
    next
  }
  i = index(line, ":")
  if (i == 0) {
    print "neither a pattern nor a header: " $0 > "/dev/stderr"
    exit 2
  }
  name = substr(line, 1, i - 1)
  value = substr(line, i + 1)
  gsub(/^[ \t]+|[ \t]+$/, "", name)
  gsub(/^[ \t]+|[ \t]+$/, "", value)
  printf "%s\t%s\t%s\n", pattern, tolower(name), value
}
AWK

# Prints `ref` lines for fetching elements and `inline` lines (body written to
# OUT.<tag>.<n>.body). Comments are skipped whole, or a `<style>` in one would
# stop the scan early. Prints `complete` only at the end of the document.
cat > "$TMP/elements.awk" <<'AWK'
BEGIN {
  OFS = "\t"
  split("script link img iframe video audio source embed object track", t, " ")
  for (k in t) FETCHING[t[k]] = 1
  NATTRS = split("src href data poster srcset imagesrcset", ATTRS, " ")
  SRCSETS["srcset"] = SRCSETS["imagesrcset"] = 1
  ABSENT = "\001"
}
# One `ref` per candidate URL, as the HTML srcset parser splits them: a URL may
# hold commas, and only a trailing one ends its candidate.
function candidates(v, name, key,    u, c) {
  for (;;) {
    sub(/^[ \t\n\r,]+/, "", v)
    if (v == "") return
    match(v, /^[^ \t\n\r]+/)
    u = substr(v, 1, RLENGTH)
    v = substr(v, RLENGTH + 1)
    if (u ~ /,$/) sub(/,+$/, "", u)
    else { c = index(v, ","); v = c ? substr(v, c + 1) : "" }
    print "ref", name, key, u
  }
}
function attr(a, name,    la, v, q) {
  la = tolower(a)
  if (!match(la, "(^|[ \t\n\r/])" name "[ \t\n\r]*=")) return ABSENT
  v = substr(a, RSTART + RLENGTH)
  sub(/^[ \t\n\r]+/, "", v)
  q = substr(v, 1, 1)
  if (q == "\"" || q == "'") {
    v = substr(v, 2)
    return substr(v, 1, index(v, q) - 1)
  }
  match(v, /^[^ \t\n\r>]*/)
  return substr(v, 1, RLENGTH)
}
{ doc = doc (NR > 1 ? "\n" : "") $0 }
END {
  low = tolower(doc)
  pos = 1
  while ((i = index(substr(low, pos), "<")) > 0) {
    start = pos + i - 1
    if (substr(low, start, 4) == "<!--") {
      end_at = index(substr(low, start + 4), "-->")
      if (end_at == 0) { print "truncated", "!--", start, "-"; exit }
      pos = start + end_at + 6
      continue
    }
    if (!match(substr(low, start + 1), /^[a-z][a-z0-9-]*/)) { pos = start + 1; continue }
    name = substr(low, start + 1, RLENGTH)
    gt = index(substr(doc, start), ">")
    if (gt == 0) { print "truncated", name, start, "-"; exit }
    gt += start - 1
    attrs = substr(doc, start + 1 + length(name), gt - start - 1 - length(name))
    pos = gt + 1

    src = attr(attrs, "src")
    if (name in FETCHING) {
      for (k = 1; k <= NATTRS; k++) {
        if (name == "script" && ATTRS[k] != "src") continue
        v = attr(attrs, ATTRS[k])
        if (v == ABSENT) continue
        if (ATTRS[k] in SRCSETS) candidates(v, name, ATTRS[k])
        else print "ref", name, ATTRS[k], v
      }
    }

    if (name != "script" && name != "style") continue
    close_at = index(substr(low, gt + 1), "</" name)
    if (close_at == 0) { print "truncated", name, start, "-"; exit }
    close_at += gt
    pos = close_at + 1
    if (name == "script" && src != ABSENT) continue

    n[name]++
    file = OUT "." name "." n[name] ".body"
    printf "%s", substr(doc, gt + 1, close_at - gt - 1) > file
    close(file)
    type = attr(attrs, "type")
    if (type == ABSENT || type == "") type = "-"
    print "inline", name, n[name], tolower(type)
  }
  print "complete", "-", "-", "-"
}
AWK

awk -f "$TMP/rules.awk" "$HEADERS_FILE" > "$TMP/rules" ||
  die "could not parse $HEADERS_FILE"
[ -s "$TMP/rules" ] || die "$HEADERS_FILE sets no headers"
if cut -f1 "$TMP/rules" | grep -q ':'; then
  die "a pattern in $HEADERS_FILE uses a placeholder, which this script does not implement. Extend it in the same commit."
fi

fail() {
  FAILURES=$((FAILURES + 1))
  printf 'FAIL  %s  %s\n' "$1" "$2"
}

detail() {
  printf '        %s\n' "$1"
}

# Every matching rule in file order; repeats joined with a comma, as Cloudflare
# does. A name detached and not set again must not be sent.
DETACHED='(detached)'
expected_for() {
  while IFS="$TAB" read -r pattern name value; do
    # Unquoted glob: in `case`, `*` crosses `/`, as Cloudflare's does.
    # shellcheck disable=SC2254
    case "$1" in $pattern) printf '%s\t%s\n' "$name" "$value" ;; esac
  done < "$TMP/rules" | awk -F "$TAB" -v detached="$DETACHED" '
    $1 ~ /^!/ { name = substr($1, 2); delete v[name]; gone[name] = 1; next }
    {
      if (!($1 in seen)) { seen[$1] = 1; order[++n] = $1 }
      if ($1 in v) v[$1] = v[$1] ", " $2; else v[$1] = $2
    }
    END {
      for (i = 1; i <= n; i++) if (order[i] in v) printf "%s\t%s\n", order[i], v[order[i]]
      for (name in gone) if (!(name in v)) printf "%s\t%s\n", name, detached
    }'
}

# Exits 1 when the header was not sent.
live_header() {
  awk -v want="$1" '
    { name = $0; sub(/:.*/, "", name) }
    tolower(name) != want || index($0, ":") == 0 { next }
    {
      value = $0
      sub(/^[^:]*:[ \t]*/, "", value)
      sub(/[ \t]+$/, "", value)
      out = found ? out ", " value : value
      found = 1
    }
    END { if (!found) exit 1; print out }' "$2"
}

same_origin() {
  case "$1" in
    "$SITE" | "$SITE"/* | "$TARGET" | "$TARGET"/*) return 0 ;;
    //*) return 1 ;;
  esac
  # A colon before the first slash is a scheme: another origin, or data:.
  case "${1%%/*}" in *:*) return 1 ;; esac
  return 0
}

sha256() {
  openssl dgst -sha256 -binary "$1" | base64 | tr -d '\n'
}

directive_hashes() {
  printf '%s\n' "$2" | tr ';' '\n' |
    sed -n "s/^[[:space:]]*$1[[:space:]]//p" |
    grep -o "'sha256-[A-Za-z0-9+/=]*'" |
    sed "s/^'sha256-//; s/'\$//" || true
}

check_headers() {
  expected_for "$1" > "$TMP/expected"
  while IFS="$TAB" read -r name want; do
    if [ "$want" = "$DETACHED" ]; then
      got=$(live_header "$name" "$2") || continue
      fail "$1" "$name is sent, but public/_headers detaches it"
      detail "production:      $got"
      continue
    fi
    if got=$(live_header "$name" "$2"); then
      [ "$got" = "$want" ] && continue
      fail "$1" "$name differs from public/_headers"
    else
      got='(not sent)'
      fail "$1" "$name is not sent"
    fi
    detail "public/_headers: $want"
    detail "production:      $got"
  done < "$TMP/expected"
}

check_strings() {
  for needle in cdn-cgi __cf_email__ email-protection; do
    grep -qF -- "$needle" "$2" || continue
    fail "$1" "\`$needle\` in the body, $(grep -oF -- "$needle" "$2" | wc -l | tr -d ' ') time(s)"
    LC_ALL=C grep -o ".\{0,50\}$needle.\{0,70\}" "$2" | head -n 3 |
      while IFS= read -r context; do detail "$context"; done
  done
}

# $1 path, $2 body file, $3 script or style. Uses check_elements' hash lists.
check_inline() {
  hash=$(sha256 "$2")
  if [ "$3" = script ]; then
    allowed=$script_hashes directive=script-src
  else
    allowed=$style_hashes directive=style-src
  fi
  printf '%s\n' "$allowed" | grep -qxF -- "$hash" && return 0
  fail "$1" "inline <$3> the build did not write: its hash is not in $directive"
  detail "sha256-$hash"
  detail "$(tr '\n' ' ' < "$2" | cut -c1-120)"
}

check_elements() {
  LC_ALL=C awk -v OUT="$2" -f "$TMP/elements.awk" "$2.body" > "$2.index" || true
  csp=$(awk -F "$TAB" '$1 == "content-security-policy" { print $2 }' "$TMP/expected")
  script_hashes=$(directive_hashes script-src "$csp")
  style_hashes=$(directive_hashes style-src "$csp")
  refs=0
  inlines=0
  complete=0
  truncated=0

  while IFS="$TAB" read -r kind tag key value; do
    case "$kind" in
      complete)
        complete=1
        continue
        ;;
      truncated)
        truncated=1
        fail "$1" "the element scan stopped at byte $key, at an unterminated <$tag>, so nothing after it was checked"
        continue
        ;;
    esac

    if [ "$kind" = ref ]; then
      refs=$((refs + 1))
      same_origin "$value" && continue
      fail "$1" "<$tag> fetches from another origin"
      detail "$key=\"$value\""
      continue
    fi

    inlines=$((inlines + 1))
    if [ "$tag" = script ]; then
      case " $DATA_SCRIPT_TYPES " in *" $value "*) continue ;; esac
    fi
    check_inline "$1" "$2.$tag.$key.body" "$tag"
  done < "$2.index"

  [ "$complete" -eq 1 ] || [ "$truncated" -eq 1 ] ||
    fail "$1" "the element scan did not finish, so the page was not fully checked"

  # Floors: every page has a stylesheet and Astro's inline island loader.
  [ "$refs" -gt 0 ] ||
    fail "$1" "no fetching element was found; the parser matched nothing"
  [ "$inlines" -gt 0 ] ||
    fail "$1" "no inline <script> or <style> was found; the parser matched nothing"
}

check_encoding() {
  case "$1" in
    /_astro/* | /favicon.* | *rss.xml) by=Cloudflare ;;
    *)
      case " $COMPRESSED_PAGES " in *" $1 "*) by='the Worker' ;; *) return 0 ;; esac
      ;;
  esac
  case "$3" in
    text/css* | text/javascript* | application/javascript* | image/svg+xml* | \
      image/vnd.microsoft.icon* | image/x-icon* | application/xml* | \
      application/rss+xml* | text/html*) ;;
    *) return 0 ;;
  esac
  live_header content-encoding "$2" >/dev/null && return 0
  fail "$1" "served without Content-Encoding, so $by did not compress it"
  detail "cache-control: $(live_header cache-control "$2" || echo '(not sent)')"
}

# $1 path, $2 expected status. Leaves the body at $LAST_BODY.
check_response() {
  RESPONSES=$((RESPONSES + 1))
  printf '%s\n' "$1" >> "$TMP/requested"
  out="$TMP/r$RESPONSES"
  url="$TARGET$1"
  case "$1" in *\?*) query="&$CACHE_BUST" ;; *) query="?$CACHE_BUST" ;; esac

  status=$(curl --silent --show-error --compressed --max-time "$TIMEOUT_SECONDS" \
    --user-agent "$USER_AGENT" --header "Accept: $ACCEPT" \
    --header 'Cache-Control: no-cache' \
    --dump-header "$out.raw" --output "$out.body" \
    --write-out '%{http_code}' "$url$query") || die "could not fetch $url"
  tr -d '\r' < "$out.raw" > "$out.head"
  LAST_BODY="$out.body"
  before=$FAILURES

  if [ "$status" != "$2" ]; then
    fail "$1" "status $status, expected $2"
    location=$(live_header location "$out.head" || true)
    [ -z "$location" ] || detail "location: $location"
  fi

  check_headers "$1" "$out.head"
  check_strings "$1" "$out.body"

  content_type=$(live_header content-type "$out.head" || true)
  case "$content_type" in text/html*) check_elements "$1" "$out" ;; esac
  check_encoding "$1" "$out.head" "$content_type"

  [ "$FAILURES" -ne "$before" ] || printf 'ok    %s\n' "$1"
}

echo "check-live: $TARGET against $HEADERS_FILE"

check_response / 200
ASSET=$(grep -o '/_astro/[A-Za-z0-9._-]*\.css' "$LAST_BODY" | head -n 1 || true)
[ -n "$ASSET" ] ||
  ASSET=$(grep -o '/_astro/[A-Za-z0-9._-]*' "$LAST_BODY" | head -n 1 || true)

check_response /privacy/ 200
for page in $COMPRESSED_PAGES; do check_response "$page" 200; done
NO_POST="no published post in $BLOG_DIR"
if [ -n "$POST_PATH" ]; then
  check_response "$POST_PATH" 200
else
  printf 'skip  %s\n' "a post page and its Markdown copy: $NO_POST"
fi

if [ -n "$ASSET" ]; then
  check_response "$ASSET" 200
else
  fail / "the homepage references nothing under /_astro/, so no hashed asset was checked"
fi

# Its Content-Type comes from public/_headers; tests/served-types.spec.ts
# checks the local side.
check_response /speculationrules.json 200

# Rule 7 for the favicons and feeds, and rule 1 for the noindex on the
# Markdown copy and every published PDF.
check_response /favicon.ico 200
check_response /favicon-96x96.png 200
check_response /rss.xml 200
[ -z "$POST_PATH" ] || check_response "${POST_PATH%/}.md" 200
for pdf in $PDFS; do
  check_response "$pdf" 200
done

check_response "$UNKNOWN_PATH" 404

# Rule 8. The test suites ignore the /sitemap.xml alias; tests/served-types.spec.ts
# checks the page redirects locally.
REDIRECT_STATUS=301
check_redirect() {
  RESPONSES=$((RESPONSES + 1))
  redirect_result=$(curl --silent --show-error --max-time "$TIMEOUT_SECONDS" \
    --user-agent "$USER_AGENT" --output /dev/null \
    --write-out '%{http_code} %{redirect_url}' "$TARGET$1") ||
    die "could not fetch $TARGET$1"
  redirect_status=${redirect_result%% *}
  redirect_location=${redirect_result#* }
  if [ "$redirect_status" != "$REDIRECT_STATUS" ] ||
    [ "$redirect_location" != "$TARGET$2" ]; then
    fail "$1" "expected $REDIRECT_STATUS to $TARGET$2, got $redirect_status to ${redirect_location:-nothing}"
  else
    printf 'ok    %s\n' "$1"
  fi
}
check_redirect /sitemap.xml /sitemap-index.xml
check_redirect /about /about/

# Rule 11. Hotlink Protection refuses png/jpg/gif/ico referred by another
# host, which breaks link previews and feed readers; docs/DEPLOYMENT.md.
OG_IMAGE=/images/og-default.png
FOREIGN_REFERER=https://example.com/
RESPONSES=$((RESPONSES + 1))
og_result=$(curl --silent --show-error --max-time "$TIMEOUT_SECONDS" \
  --user-agent "$USER_AGENT" --referer "$FOREIGN_REFERER" --output /dev/null \
  --write-out '%{http_code} %{content_type}' "$TARGET$OG_IMAGE?$CACHE_BUST") ||
  die "could not fetch $TARGET$OG_IMAGE"
case "$og_result" in
  '200 image/png'*) printf 'ok    %s\n' "$OG_IMAGE referred by another site" ;;
  *)
    fail "$OG_IMAGE" "not served when referred by $FOREIGN_REFERER: $og_result; a 403 is Hotlink Protection"
    ;;
esac

# Rule 12. public/_headers marks these paths immutable, missing ones too, and a
# deploy can miss a file for minutes: docs/DEPLOYMENT.md#missing-hashed-files.
MISSING_ASSET=/_astro/check-live-no-such-file.js
RESPONSES=$((RESPONSES + 1))
missing_status=$(curl --silent --show-error --max-time "$TIMEOUT_SECONDS" \
  --user-agent "$USER_AGENT" --dump-header "$TMP/missing.raw" --output /dev/null \
  --write-out '%{http_code}' "$TARGET$MISSING_ASSET?$CACHE_BUST") ||
  die "could not fetch $TARGET$MISSING_ASSET"
tr -d '\r' < "$TMP/missing.raw" > "$TMP/missing.head"
missing_cache=$(live_header cache-control "$TMP/missing.head" || true)
if [ "$missing_status" != 404 ]; then
  fail "$MISSING_ASSET" "status $missing_status, expected 404"
elif [ "$missing_cache" != no-store ]; then
  fail "$MISSING_ASSET" "browsers may store this 404: Cache-Control is ${missing_cache:-not sent}, expected no-store"
  detail "add the response header rule in docs/DEPLOYMENT.md#missing-hashed-files"
else
  printf 'ok    %s\n' "$MISSING_ASSET is not stored"
fi

# Rule 9, with expected_for's glob. From a file: a `for` list would expand `/*`
# and a pipe's subshell would lose FAILURES.
cut -f1 "$TMP/rules" | awk '!seen[$0]++' > "$TMP/patterns"
while IFS= read -r pattern; do
  covered=
  while IFS= read -r path; do
    # shellcheck disable=SC2254
    case "$path" in $pattern) covered=1 && break ;; esac
  done < "$TMP/requested"
  if [ -z "$covered" ] && [ -z "$POST_PATH" ] &&
    [ "$pattern" = "$POST_MARKDOWN_PATTERN" ]; then
    printf 'skip  %s\n' "$pattern: $NO_POST"
  elif [ -z "$covered" ] && [ -z "$PDFS" ] && [ "$pattern" = "$PDF_PATTERN" ]; then
    printf 'skip  %s\n' "$pattern: no PDF in $PUBLIC_DIR"
  elif [ -z "$covered" ]; then
    fail "$pattern" "no request in this script matches this rule in $HEADERS_FILE, so its headers are never compared; add one"
  fi
done < "$TMP/patterns"

# Rule 10. RESEND_AFTER_MS in src/lib/contact-resend.ts;
# tests/contact-resend.spec.ts fails when the two differ.
RESEND_AFTER_MS=3600000
if [ "${CHECK_LIVE_SKIP_D1:-}" = 1 ]; then
  printf 'skip  %s\n' "D1: CHECK_LIVE_SKIP_D1=1, unsent notifications were not counted"
else
  D1_DATABASE=$(node --input-type=module -e \
    "const { default: settings } = await import('./cloudflare.config.ts'); console.log(settings({ mode: 'production', isPreview: false }).worker.env.MESSAGES_DB.name)") ||
    die "could not read MESSAGES_DB from cloudflare.config.ts"
  # cf takes a database ID only; `--name` also finds names that merely contain it.
  databases_json=$(node_modules/.bin/cf d1 list --name "$D1_DATABASE" 2>"$TMP/cf.err") ||
    die "could not list D1, so unsent notifications were not counted: $(tail -n 3 "$TMP/cf.err")"
  database_id=$(printf '%s' "$databases_json" |
    node -e 'let s="";process.stdin.on("data",(c)=>(s+=c)).on("end",()=>{const d=JSON.parse(s).find(({name})=>name===process.argv[1]);if(!d?.uuid)process.exit(1);console.log(d.uuid)})' "$D1_DATABASE") ||
    die "the account has no D1 database named $D1_DATABASE"
  unsent_before=$(($(date +%s) * 1000 - RESEND_AFTER_MS))
  unsent_json=$(node_modules/.bin/cf d1 raw "$database_id" \
    --sql "SELECT COUNT(*) FROM messages WHERE notified_at IS NULL AND created_at < $unsent_before" \
    2>"$TMP/cf.err") ||
    die "could not read D1, so unsent notifications were not counted: $(tail -n 3 "$TMP/cf.err")"
  unsent=$(printf '%s' "$unsent_json" |
    node -e 'let s="";process.stdin.on("data",(c)=>(s+=c)).on("end",()=>{const n=JSON.parse(s)?.[0]?.results?.rows?.[0]?.[0];if(!Number.isInteger(n))process.exit(1);console.log(n)})') ||
    die "cf answered without a count of unsent notifications"
  if [ "$unsent" -gt 0 ]; then
    fail "D1 $D1_DATABASE" "$unsent message(s) stored over an hour ago have not been emailed; read them in D1"
  else
    printf 'ok    %s\n' "D1 $D1_DATABASE: every message was emailed"
  fi
fi

if [ "$FAILURES" -gt 0 ]; then
  echo
  echo "check-live: $FAILURES divergence(s) between $TARGET and this repository, over $RESPONSES responses."
  exit 1
fi

echo "check-live: $RESPONSES responses match this repository."

#!/bin/bash
set -euo pipefail

# Load nvm so npm is available
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"

# This checkout's scripts, absolute so they still resolve after a cd. Every git call below reads
# the current folder, so start in this one: run from another repo, MAIN_DIR was that repo and its
# .env got sourced (2026-12-04, `bash <site>/deploy.sh` from the homelab checkout)
SCRIPT_DIR=$(cd "$(dirname "$0")" && pwd)
cd "$SCRIPT_DIR"
# The main checkout, even when this runs from a worktree: .env and node_modules live there
MAIN_DIR=$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")
# Each phase's time against its budget, printed at the end (scripts/deploy-phases.sh)
source "$SCRIPT_DIR/scripts/deploy-phases.sh"

if [[ -f "$MAIN_DIR/.env" ]]; then
    set -a
    source "$MAIN_DIR/.env"
    set +a
fi
SITE_URL="https://www.joekarlsson.com"

# The CI wait and the now-feed both call api.github.com. A stuck entry in the Mac's DNS cache
# made both time out while dig still answered, and gh only said "check your internet
# connection" (2026-12-02), so name the cause before either runs.
if [[ "${SKIP_CI:-}" != "1" || "${SKIP_NOW_REFRESH:-}" != "1" ]] &&
    ! curl -s --max-time 8 -o /dev/null https://api.github.com/zen; then
    if [[ -z "$(dscacheutil -q host -a name api.github.com)" && -n "$(dig +short +time=3 +tries=1 api.github.com)" ]]; then
        echo "ERROR: DNS servers answer for api.github.com but this Mac's DNS cache doesn't. Flush it, then deploy:" >&2
        echo "  sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder" >&2
    else
        echo "ERROR: can't reach api.github.com, which the CI wait and the now-feed need. Check this network, then https://www.githubstatus.com" >&2
    fi
    exit 1
fi

# Every deploy ships the newest origin/main, so one deploy carries every session's
# pushed commits. This session's own commits must be on origin first, so the live
# site never runs ahead of it. Old local "Refresh now-feed snapshot" commits (from
# before the snapshot moved into the build copy) are exempt if they touch nothing else.
git fetch --quiet origin main
UNPUSHED=$(git log origin/main..HEAD --format='%h %s' | grep -v ' chore: Refresh now-feed snapshot$' || true)
# The exemption is for the snapshot only: a commit with that subject that touches
# anything else still has to be pushed first (security audit run-1)
for SNAPSHOT_SHA in $(git log origin/main..HEAD --format='%h %s' | grep ' chore: Refresh now-feed snapshot$' | cut -d' ' -f1); do
    if grep -qvE '^(src/data/now-feed\.json|public/images/now/)' < <(git diff-tree --no-commit-id --name-only -r "$SNAPSHOT_SHA"); then
        UNPUSHED+=$'\n'"$SNAPSHOT_SHA touches files outside the now-feed snapshot"
    fi
done
if [[ -n "$UNPUSHED" ]]; then
    echo "ERROR: these commits aren't on origin/main yet. Push them, then deploy:" >&2
    echo "$UNPUSHED" >&2
    exit 1
fi
TARGET=$(git rev-parse origin/main)
LOCK_DIR="$(git rev-parse --path-format=absolute --git-common-dir)/deploy.lock"

# Already live: a deploy that ran while this one waited shipped this commit or a newer
# one. Deploying it again would only redo the work, and an older commit would undo theirs.
# FORCE_DEPLOY=1 deploys anyway, for a fresh now-feed with nothing new to ship. Checked
# before building, so a deploy with nothing to ship skips the build, and again under the lock.
LIVE_COMMIT=""
exit_if_already_live() {
    local live fetch_status=0
    live=$(curl -sf --max-time 20 "$SITE_URL/deployed-commit.txt?deploy=$(date +%s)" | tr -dc '0-9a-f') || fetch_status=$?
    LIVE_COMMIT=$live
    # Deploying is how a down site gets fixed, so an unreadable live commit doesn't stop it
    if [[ "$fetch_status" -ne 0 ]]; then
        echo "WARNING: couldn't read $SITE_URL/deployed-commit.txt (curl exit $fetch_status), so the already-live check is skipped." >&2
    fi
    if [[ "${FORCE_DEPLOY:-}" != "1" && -n "$live" ]] && git cat-file -e "$live^{commit}" 2>/dev/null &&
        git merge-base --is-ancestor "$TARGET" "$live"; then
        echo "Already live: $SITE_URL runs ${live:0:8}, which includes ${TARGET:0:8}. Nothing to deploy (FORCE_DEPLOY=1 to deploy anyway)."
        exit 0
    fi
}
exit_if_already_live

# Build from a clean copy of that commit, never from the working tree. Other sessions
# share this checkout, and building it shipped whatever they had half-finished on disk
# (2026-11-07). Anything not committed and pushed doesn't ship.
# The copy lives in ~/.cache, not $TMPDIR: Microsoft Defender on the work Mac scans each file
# on its first read outside its excluded folders, and ~/.cache is one. The build manifest's
# read of all 14,600 freshly built files took 14-15s in $TMPDIR against 1s in ~/.cache,
# and up to 42s on a busy Mac (#118, #120, #124).
mkdir -p "$HOME/.cache"
BUILD_DIR=$(mktemp -d "$HOME/.cache/joekarlsson-deploy.XXXXXX")
BUILD_LOG="$BUILD_DIR.build.log"
BUILD_PID=""
LOCK_TAKEN=0
git worktree add --quiet --detach "$BUILD_DIR" "$TARGET"
# The lock is only removed once this deploy holds it: before that it's another deploy's
cleanup() {
    # A deploy that stopped shows how far it got and how long each step took
    if [[ -z "${DEPLOY_PHASES_PRINTED:-}" ]]; then print_phases; fi
    # The whole group: killing the subshell alone left npm and Astro building on their own
    if [[ -n "$BUILD_PID" ]]; then kill -- "-$BUILD_PID" 2>/dev/null || true; fi # the build may have finished already
    if [[ "$LOCK_TAKEN" == "1" ]]; then rm -rf "$LOCK_DIR"; fi
    cd "$MAIN_DIR" && git worktree remove --force "$BUILD_DIR"
    rm -f "$BUILD_LOG"
}
trap cleanup EXIT
# The build borrows the main checkout's node_modules, so it must have been installed
# from the lockfile being built, not one another session changed (security audit run-1)
if ! cmp -s "$MAIN_DIR/package-lock.json" "$BUILD_DIR/package-lock.json"; then
    echo "ERROR: the main checkout's package-lock.json differs from HEAD's, so its node_modules may not match what HEAD locks." >&2
    echo "Commit or discard the lockfile change there and run npm ci, then deploy." >&2
    exit 1
fi
# Link each package, not the whole folder, so the build's Astro and Vite caches (.astro,
# .vite) start empty in the build copy and never touch the ones other sessions are using in
# the main checkout. .cache holds the image variants, each checked against its source's bytes
# and written atomically, so two builds can share it (src/integrations/responsive-images.mjs).
mkdir -p "$MAIN_DIR/node_modules/.cache" "$BUILD_DIR/node_modules"
for entry in "$MAIN_DIR"/node_modules/* "$MAIN_DIR"/node_modules/.bin "$MAIN_DIR"/node_modules/.cache; do
    ln -s "$entry" "$BUILD_DIR/node_modules/"
done
if [[ -f "$MAIN_DIR/.env" ]]; then cp "$MAIN_DIR/.env" "$BUILD_DIR/.env"; fi

# How much this deploy tests depends on what changed since the live commit (scripts/change-kind.mjs,
# DECISIONS.md 2026-12-21): tooling ships nothing, content checks its own build and ships without
# waiting for CI's browser tests, code waits for the full CI run. Read from the build copy, so it
# sees the commit being shipped. An unreadable live commit, or one not behind this one, means code.
# FULL_CI=1 always takes the full run; FORCE_DEPLOY=1 always ships.
DEPLOY_KIND=code
if [[ "${FULL_CI:-}" != "1" && -n "$LIVE_COMMIT" ]] && git cat-file -e "$LIVE_COMMIT^{commit}" 2>/dev/null &&
    git merge-base --is-ancestor "$LIVE_COMMIT" "$TARGET"; then
    DEPLOY_KIND=$(node "$BUILD_DIR/scripts/change-kind.mjs" "$LIVE_COMMIT" "$TARGET")
fi
echo "Change since live ${LIVE_COMMIT:0:8}: $DEPLOY_KIND"
if [[ "$DEPLOY_KIND" == "tooling" && "${FORCE_DEPLOY:-}" != "1" ]]; then
    echo "Nothing the site is built from changed since ${LIVE_COMMIT:0:8}, so there is nothing to deploy (FORCE_DEPLOY=1 to deploy anyway)."
    echo "CI still checks the change: bash scripts/wait-for-ci.sh $TARGET"
    exit 0
fi

# The build runs while CI does: both take about three and a half minutes, and one after
# the other they were most of a deploy. Nothing ships until CI passes and the build checks out.
build_copy() {
    local started=$SECONDS
    cd "$BUILD_DIR"
    # Audiobookshelf and Prometheus are only reachable on the LAN, so the now-feed snapshot
    # is taken here, in the build copy, and baked into the build (it used to be committed in
    # the session's checkout, where it collided with every rebase). A failure stops the
    # deploy rather than shipping stale data. SKIP_NOW_REFRESH=1 builds with the committed
    # snapshot instead, for when a source is down or you're off the home network.
    if [[ "${SKIP_NOW_REFRESH:-}" == "1" ]]; then
        echo "SKIP_NOW_REFRESH=1: deploying with the committed now-feed snapshot"
    else
        echo "Refreshing now-feed snapshot..."
        npm run update:now
    fi
    # Astro caches rendered markdown without tracking the diagram SVGs it inlines, so a
    # warm cache can ship old diagrams: the build copy's own .astro starts empty, so this builds cold
    echo "Building a clean copy of $(git rev-parse --short HEAD)..."
    npm run build
    # The pre-push hook doesn't build, and a warm Astro cache can render a converted image
    # as an <img> pointing at a file that no longer exists. Validate what is about to ship.
    echo "Validating build output..."
    npm run test:images
    npm run test:caddyfile
    echo "Build copy ready in $((SECONDS - started))s"
}
echo "Building ${TARGET:0:8} in the background (log: $BUILD_LOG)..."
# set -m gives the build its own process group, which cleanup kills when CI fails
set -m
build_copy >"$BUILD_LOG" 2>&1 &
BUILD_PID=$!
set +m
# A red CI stops a code deploy (scripts/wait-for-ci.sh). SKIP_CI=1 ships without waiting,
# for when GitHub's runners are down. The lock comes after: holding it through the CI wait
# made every other session's deploy fail for ten minutes at a time (2026-11-14).
if [[ "$DEPLOY_KIND" == "content" ]]; then
    start_phase "build (content change, so no CI wait)" 180
    echo "Content-only change: the build is checked here and ships without waiting for CI"
elif [[ "${SKIP_CI:-}" == "1" ]]; then
    start_phase "build (SKIP_CI=1)" 180
    echo "SKIP_CI=1: deploying without waiting for GitHub CI"
else
    start_phase "CI wait (the build runs alongside)" 480
    bash "$SCRIPT_DIR/scripts/wait-for-ci.sh" "$TARGET"
fi

if ! wait "$BUILD_PID"; then
    BUILD_PID=""
    echo "ERROR: the build of ${TARGET:0:8} failed. The end of its log:" >&2
    tail -40 "$BUILD_LOG" >&2
    exit 1
fi
BUILD_PID=""
grep -E '^(Refreshing|Building|Validating|SKIP_NOW_REFRESH)|page\(s\) built in' "$BUILD_LOG" || true

if [[ "$DEPLOY_KIND" == "content" ]]; then
    # What CI's built-site jobs would catch in a content change, on the build about to ship: the
    # unit tests that read dist/ (missing images, sitemap, embeds, budgets), dead internal links and
    # broken feeds. Image budgets ran in the build. E2E, Pa11y and Script Policy run in CI after.
    start_phase "content checks" 60
    (cd "$BUILD_DIR" && npm run --silent test:unit:dist && npm run --silent test:links && npm run --silent test:feeds)
elif [[ "${SKIP_CI:-}" != "1" ]]; then
    add_phase "build (during the CI wait)" "$(sed -n 's/^Build copy ready in \([0-9]*\)s$/\1/p' "$BUILD_LOG")" 300
fi

# One deploy at a time; a second one waits its turn (scripts/deploy-lock.sh)
start_phase "waiting for another deploy" 0
source "$SCRIPT_DIR/scripts/deploy-lock.sh"
take_deploy_lock "$LOCK_DIR"
LOCK_TAKEN=1
# take_deploy_lock sets its own EXIT trap; this one also removes the build copy
trap cleanup EXIT
exit_if_already_live
cd "$BUILD_DIR"
start_phase "build manifest" 20

# The serving container is immutable — managed by OpenTofu.
# Direct SSH/rsync/scp to the container is forbidden.
# tofu apply sees the new site_content_hash (below) and pushes content via push_content.
#
# To update the Caddyfile: edit ~/claude/opentofu/services/joekarlsson-astro/provision.sh.tpl
# and run tofu apply from that directory — do NOT scp Caddyfile directly.
TOFU_DIR="$HOME/claude/opentofu/services/joekarlsson-astro"
if [[ ! -f "$TOFU_DIR/terraform.tfvars" ]]; then
    echo "ERROR: $TOFU_DIR/terraform.tfvars not found"
    exit 1
fi

# A hash of every built file, so the next deploy purges only what changed
# (scripts/purge-urls.mjs); its hash is also the content hash below.
# The commit this build is, so a later deploy can tell it's already live
git rev-parse HEAD > dist/deployed-commit.txt
node scripts/purge-urls.mjs write-manifest dist
bash "$SCRIPT_DIR/scripts/check-dist-fits-ct.sh" dist "$TOFU_DIR/main.tf"

start_phase "purge list" 10
# What to purge after the push: compare with the manifest the live site serves. A
# query string sends the request past Cloudflare's cache to the origin, so this is
# the build actually deployed. No live manifest (the first deploy with one, or the
# fetch failed) means the list says EVERYTHING.
PURGE_LIST="$BUILD_DIR/purge-list.txt"
LIVE_MANIFEST="$BUILD_DIR/live-manifest.json"
curl -sf --max-time 20 "$SITE_URL/deploy-manifest.json?deploy=$(date +%s)" -o "$LIVE_MANIFEST" || rm -f "$LIVE_MANIFEST"
node scripts/purge-urls.mjs urls "$SITE_URL" dist "$LIVE_MANIFEST" > "$PURGE_LIST"
echo "Files to purge after the push: $(grep -c . "$PURGE_LIST" || true) URL(s) ($(head -1 "$PURGE_LIST"))"

start_phase "content hash and plan" 15
# Update site_content_hash in terraform.tfvars so tofu detects the new build.
# It must change with any built file (pages, images, video), or tofu sees no trigger
# change and skips push_content: hashing only HTML once let an image-only change
# "deploy" without shipping. The manifest holds every file's path and sha256
# (deployed-commit.txt included), so its hash does that. Hashing all of dist again
# here re-read 760 MB in 14,000 files one at a time: up to 84 s a deploy (issue #107).
NEW_HASH=$(sha256sum dist/deploy-manifest.json | cut -d' ' -f1)
# Tolerate `tofu fmt` column alignment ("site_content_hash       = ..."). A
# pattern that misses leaves the old hash in place and tofu skips the push.
sed -i '' -E "s/^(site_content_hash[[:space:]]*=[[:space:]]*).*/\1\"$NEW_HASH\"/" "$TOFU_DIR/terraform.tfvars"
if ! grep -qE "^site_content_hash[[:space:]]*=[[:space:]]*\"$NEW_HASH\"" "$TOFU_DIR/terraform.tfvars"; then
    echo "ERROR: could not write site_content_hash to $TOFU_DIR/terraform.tfvars"
    exit 1
fi
echo "Content hash updated: $NEW_HASH"

echo "Deploying via OpenTofu..."
# Without purge credentials, removed or retracted pages stay at the Cloudflare edge,
# so the deploy stops here instead of warning after the fact (security audit run-1)
if [[ -z "${CLOUDFLARE_ZONE_ID:-}" || -z "${CLOUDFLARE_API_TOKEN:-}" ]]; then
    echo "ERROR: CLOUDFLARE_ZONE_ID and CLOUDFLARE_API_TOKEN must be set (in .env) to purge after deploying." >&2
    echo "  CLOUDFLARE_ZONE_ID: Cloudflare Dashboard → joekarlsson.com → Overview → Zone ID" >&2
    echo "  CLOUDFLARE_API_TOKEN: My Profile → API Tokens, with Zone.Cache Purge permission" >&2
    exit 1
fi
# This script purges just the changed files below; tell tofu's purge_cache step
# (cloudflare-purge.sh) not to purge the whole zone first
export CF_PURGE_HANDLED_BY_DEPLOY=1
# The push sends only the files that changed since the live deploy-manifest.json;
# FORCE_DEPLOY=1 sends every file (push-content.sh in the OpenTofu service)
if [[ "${FORCE_DEPLOY:-}" == "1" ]]; then export ASTRO_FULL_PUSH=1; fi
# A content deploy ships content only. Plan first, and stop if the plan would change
# anything besides the content push and purge: provision.sh.tpl, the NPM proxy host
# and the container are infra changes, applied on purpose from $TOFU_DIR, never
# swept along unreviewed (security audit run-1)
TOFU_PLAN="$BUILD_DIR/content.tfplan"
tofu -chdir="$TOFU_DIR" plan -input=false -var-file=terraform.tfvars -var "site_dist_path=$BUILD_DIR/dist" -out="$TOFU_PLAN" >/dev/null
INFRA_CHANGES=$(tofu -chdir="$TOFU_DIR" show -json "$TOFU_PLAN" |
    jq -r '.resource_changes[]? | select(.mode == "managed" and .change.actions != ["no-op"]) | .address' |
    grep -vxE 'null_resource\.(push_content|purge_cache)' || true)
if [[ -n "$INFRA_CHANGES" ]]; then
    echo "ERROR: this deploy would also change infrastructure. Review and apply it from $TOFU_DIR first:" >&2
    echo "$INFRA_CHANGES" >&2
    # 2026-12-01: a fleet-wide change to how provision_hash is computed re-ran provision with an
    # unchanged script, and finding that out took a plan and a tofu console
    # 2026-12-04: another session's committed but unapplied Wazuh snippet stopped a deploy, and
    # naming it took a plan and three git logs; these are the files the provision renders from
    echo "Recent commits to this service and the shared provision snippets it includes:" >&2
    SHARED_SNIPPETS=$(grep -o 'shared/provision/[A-Za-z0-9_.-]*' "$TOFU_DIR/main.tf" | sort -u | sed 's|^|../../|')
    # shellcheck disable=SC2086 # one path per snippet
    git -C "$TOFU_DIR" log --format='  %h %cd %s' --date=format:'%Y-%m-%d %H:%M' -5 -- . $SHARED_SNIPPETS >&2
    echo "A provision_hash formula change in main.tf re-runs an unchanged provision.sh.tpl, which is" >&2
    echo "safe to apply with -target=null_resource.provision" >&2
    exit 1
fi
start_phase "content push" 60
# terraform.tfvars loads again at apply time, so pass the same dist path the plan used
tofu -chdir="$TOFU_DIR" apply -input=false -var-file=terraform.tfvars -var "site_dist_path=$BUILD_DIR/dist" "$TOFU_PLAN"

echo "Deployed to origin server"
start_phase "purge and verify live" 90

# Purge what this deploy changed from Cloudflare, so HTML and CSS stay in sync
# while unchanged images keep their cache (scripts/purge-urls.mjs)
# Requires CLOUDFLARE_ZONE_ID and CLOUDFLARE_API_TOKEN environment variables
purge_cloudflare_cache() {
    echo "Purging Cloudflare cache..."
    node scripts/purge-urls.mjs purge "$PURGE_LIST"
}
# Checked before the apply, so the credentials are there. A failed purge exits here
# (set -e), loudly, rather than leaving stale pages cached.
purge_cloudflare_cache

# Verify the deploy actually landed rather than just reporting success: the
# homepage visitors get must carry exactly the <body> just built. Two earlier
# versions of this check passed against a stale site:
#   - a hashed CSS filename: unchanged by most edits, so the old page matched
#   - a ?cachebust= URL: a separate cache key, so it always reached the origin
#     and never saw the cached homepage (2026-10-28: Cloudflare re-cached the
#     old homepage right after the purge, and the deploy reported success)
# Only <body> is compared because Cloudflare Fonts rewrites <head>. The homepage
# is used because it has no email addresses, which Cloudflare also rewrites.
page_body_hash() {
    tr '\n' ' ' | sed -E 's/.*(<body[ >].*<\/body>).*/\1/' | shasum -a 256 | cut -d' ' -f1
}
EXPECTED_BODY=$(page_body_hash < dist/index.html)
# Cloudflare caches phones separately (cache by device type), so check the copy an
# iPhone gets too: on 2026-11-09 desktops got the new build while phones kept one
# from hours earlier, because the purge only cleared the desktop copy.
IPHONE_UA='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'

echo "Verifying the homepage desktops and phones get matches this build..."
VERIFIED=0
for attempt in $(seq 1 12); do
    LIVE_BODY=$(curl -s --max-time 20 "$SITE_URL/" | page_body_hash || true) # a failed fetch reads as stale: retried, then the ERROR below
    PHONE_BODY=$(curl -s --max-time 20 -A "$IPHONE_UA" "$SITE_URL/" | page_body_hash || true) # same as the desktop fetch above
    if [[ "$LIVE_BODY" == "$EXPECTED_BODY" && "$PHONE_BODY" == "$EXPECTED_BODY" ]]; then
        echo "  new build is live on desktop and phone (after ${attempt} attempt(s))"
        VERIFIED=1
        break
    fi
    # A stale copy can be re-cached after the purge, and it then stays until
    # its TTL, so waiting alone would not clear it: purge again.
    if [[ $((attempt % 3)) -eq 0 ]]; then
        [[ "$LIVE_BODY" != "$EXPECTED_BODY" ]] && echo "  desktop copy still stale after ${attempt} attempt(s)"
        [[ "$PHONE_BODY" != "$EXPECTED_BODY" ]] && echo "  phone copy still stale after ${attempt} attempt(s)"
        purge_cloudflare_cache
    fi
    sleep 5
done

if [[ "$VERIFIED" -ne 1 ]]; then
    echo "ERROR: $SITE_URL/ is not serving the build just deployed to both desktops and phones." >&2
    echo "  The origin may have failed to update, or the CDN is still stale." >&2
    echo "  If the homepage gained an email address, Cloudflare's email obfuscation" >&2
    echo "  rewrites it in <body> and this comparison needs a different page." >&2
    exit 1
fi

# Spot-check representative routes so a broken render is not reported as success, plus a
# hashed asset the homepage loads (its stylesheet ships inline, astro.config.mjs)
FINGERPRINT=$(grep -oE '/_astro/[A-Za-z0-9_./-]+\.(js|css|woff2)' dist/index.html | head -1)
FAILED=0
for path in "/" "/blog/" "/about/" "/rss.xml" ${FINGERPRINT:+"$FINGERPRINT"}; do
    CODE=$(curl -sL --max-time 20 -o /dev/null -w "%{http_code}" "$SITE_URL$path" || true) # curl prints 000 when it can't connect, reported below
    if [[ "$CODE" != "200" ]]; then
        echo "ERROR: $path returned $CODE" >&2
        FAILED=1
    fi
done

if [[ "$FAILED" -ne 0 ]]; then
    echo "ERROR: post-deploy checks failed." >&2
    exit 1
fi
echo "  all smoke checks passed"

# Load the heaviest pages as an iPhone in WebKit: catches crashes, reload loops,
# script errors and desktop-only games loading on a phone (scripts/smoke-phone.mjs)
# A burst of simultaneous origin requests, as a cold-cache /work/ makes: fails if a
# rate limit in front of the site comes back (scripts/smoke-burst.mjs)
start_phase "smoke checks" 90
echo "Checking the site takes a burst of requests..."
node scripts/smoke-burst.mjs "$SITE_URL"

echo "Checking the site on an iPhone..."
node scripts/smoke-phone.mjs "$SITE_URL"

# Last, once the new build is verified live: Bing and the other IndexNow engines
# recrawl the pages this deploy added, changed or removed (scripts/indexnow.mjs)
start_phase "IndexNow" 30
node scripts/indexnow.mjs dist "$LIVE_MANIFEST"

echo "Done! Site available at $SITE_URL"
if [[ "$DEPLOY_KIND" == "content" ]]; then
    # Nothing waited for CI's browser tests, so a watcher does, after this deploy exits, and a red
    # run puts up a notification on this Mac. Its log stays in ~/.cache until the next one.
    rm -f "$HOME"/.cache/joekarlsson-ci-watch-*.log
    CI_WATCH_LOG="$HOME/.cache/joekarlsson-ci-watch-${TARGET:0:8}.log"
    # From the main checkout: this deploy deletes its build copy on exit, and gh can't run in a deleted folder
    nohup bash -c 'cd "$3" && bash "$1" "$2" || osascript -e "display notification \"CI failed on ${2:0:8} after a content deploy: gh run list --workflow CI\" with title \"joekarlsson.com\""' \
        _ "$SCRIPT_DIR/scripts/wait-for-ci.sh" "$TARGET" "$MAIN_DIR" >"$CI_WATCH_LOG" 2>&1 &
    disown
    echo "CI is still running on ${TARGET:0:8}; a red run puts up a notification (log: $CI_WATCH_LOG)"
fi
print_phases
DEPLOY_PHASES_PRINTED=1
report_deploy_speed "${TARGET:0:8}"

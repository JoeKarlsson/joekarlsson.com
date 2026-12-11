#!/usr/bin/env bash
# Voice lint (Vale, errors only) for blog posts changed relative to origin/main,
# plus uncommitted ones. Same scope as the CI "voice" job, so a post that would
# fail CI fails here first. Older posts aren't linted until they're edited.
set -euo pipefail
cd "$(dirname "$0")/.."
# CI passes the commit to diff against in VALE_BASE; locally it is the merge base with origin/main.
BASE=${VALE_BASE:-$(git merge-base HEAD origin/main 2>/dev/null || git rev-parse HEAD)}
if ! git cat-file -e "${BASE}^{commit}" 2>/dev/null; then
  echo "Base commit $BASE not available, so no post can be voice linted" >&2
  exit 1
fi
if ! command -v vale >/dev/null; then
  echo "vale not installed (brew install vale); skipping voice lint" >&2
  exit 0
fi
[ -d .vale/styles/JoeKarlsson ] || vale sync >/dev/null
# write-good is committed, not downloaded (see .vale.ini).
# Replace it rather than copy over it: in a worktree its files are links into the main
# checkout's .vale/styles (.worktreeinclude), and copying through them writes there.
mkdir -p .vale/styles && rm -rf .vale/styles/write-good && cp -R vale/write-good .vale/styles/
# A post whose only change is its date/updatedDate line (a publish time or a freshness bump)
# isn't an edit of the writing, so it isn't linted.
# grep -q reads from a variable, not a pipe: exiting early on a long diff sent SIGPIPE upstream,
# and pipefail turned the match into a failure, so new posts skipped the lint.
prose_changed() {
  local lines
  lines=$(git diff -U0 "$BASE" -- "$1" | grep -E '^[+-]' | grep -vE '^(\+\+\+|---) ') || return 1
  grep -qvE '^[+-](date|updatedDate):' <<<"$lines"
}
CHANGED=$( { git diff --name-only "$BASE" -- 'src/content/blog/*.md' 'src/content/talks/*.md' | while read -r f; do [ -f "$f" ] && prose_changed "$f" && echo "$f"; done; git ls-files --others --exclude-standard -- 'src/content/blog/*.md' 'src/content/talks/*.md'; } | sort -u)
if [ -z "$CHANGED" ]; then
  echo "No changed blog posts; skipping voice lint"
  exit 0
fi
echo "Voice lint on:"; echo "$CHANGED" | sed 's/^/  /'
files=()
while IFS= read -r f; do files+=("$f"); done <<<"$CHANGED"
vale --minAlertLevel error "${files[@]}"

#!/bin/bash
# The pre-push checks (npm run test:prepush), all at once: one after another they took about
# 45s, and astro check alone takes about 19s, so in parallel a push waits about 20s.
# Each check writes its own log; a failed one prints its log and fails the push.
# Written for macOS's bash 3.2: no associative arrays, no empty arrays under set -u.
set -o pipefail

LOG_DIR=$(mktemp -d "${TMPDIR:-/tmp}/prepush.XXXXXX")
trap 'rm -rf "$LOG_DIR"' EXIT

CHECKS=(
    test:workflows
    format:check
    lint
    check
    test:images
    test:spelling
    test:markdown
    test:voice
    test:unit:source
)

PIDS=()
for check in "${CHECKS[@]}"; do
    npm run --silent "$check" >"$LOG_DIR/$check.log" 2>&1 &
    PIDS+=($!)
done

FAILED=""
for i in "${!CHECKS[@]}"; do
    if ! wait "${PIDS[$i]}"; then
        echo "==== npm run ${CHECKS[$i]} failed:"
        cat "$LOG_DIR/${CHECKS[$i]}.log"
        FAILED+=" ${CHECKS[$i]}"
    fi
done
if [[ -n "$FAILED" ]]; then
    echo "Pre-push checks failed:$FAILED" >&2
    exit 1
fi
echo "Pre-push checks passed (${#CHECKS[@]} in parallel)"

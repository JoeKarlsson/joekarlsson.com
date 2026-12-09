#!/bin/bash
# Waits for the GitHub "CI" run on a pushed commit and exits non-zero unless it passes.
# deploy.sh calls this so a red CI stops the deploy: e2e and Pa11y run only
# in CI, and on 2026-11-10 a renamed montage video failed e2e on a dozen pushes in a row
# because nothing looked at CI after pushing.
# Usage: scripts/wait-for-ci.sh <commit-sha>
set -euo pipefail

COMMIT_SHA="${1:?usage: wait-for-ci.sh <commit-sha>}"
SHORT_SHA="${COMMIT_SHA:0:8}"

# A run can take a few seconds to show up after a push. Match the SHA in the recent runs
# rather than with --commit: GitHub's head_sha filter returned no runs for minutes while the
# commit's CI run was already in progress, and the deploy gave up (2026-12-02)
RUN_ID=""
for attempt in $(seq 1 24); do
    RUN_ID=$(gh run list --workflow CI --limit 20 --json databaseId,headSha \
        --jq "[.[] | select(.headSha == \"$COMMIT_SHA\")][0].databaseId // empty") || RUN_ID=""
    [[ -n "$RUN_ID" ]] && break
    sleep 5
done
if [[ -z "$RUN_ID" ]]; then
    echo "ERROR: no CI run found for $SHORT_SHA after 2 minutes. Check GitHub Actions." >&2
    exit 1
fi

# Every job but Lighthouse decides the deploy. Lighthouse audits every page in .lighthouserc.json 3 times (about
# 3 minutes across its three jobs, the last to finish) and still turns the run red if a score drops, but
# the deploy doesn't wait for it (2026-11-14).
# Lighthouse runs as a matrix, so its jobs are named "Lighthouse CI (0)" and so on
NOT_BLOCKING=$'^Lighthouse CI( \\([0-9]+\\))?\t'
echo "Waiting for CI run $RUN_ID on $SHORT_SHA (not for Lighthouse)..."
# Every 10s: at 20s a deploy waited 10s on average after CI had already finished. A run takes
# about 6 minutes, so 20 minutes means a step is stuck (as checkout was on 2026-11-17)
# GitHub's jobs endpoint returns an occasional 500 or 502 while CI is fine; one of those stopped two
# deploys in a row on 2026-12-09. A failed poll warns and polls again; a minute of failures stops.
API_FAILURES=0
for _ in $(seq 1 120); do
    if ! JOBS=$(gh run view "$RUN_ID" --json jobs --jq '.jobs[] | "\(.name)\t\(.status)\t\(.conclusion)"'); then
        API_FAILURES=$((API_FAILURES + 1))
        if ((API_FAILURES >= 6)); then
            echo "ERROR: GitHub's API failed 6 polls in a row for CI run $RUN_ID. Check githubstatus.com, then deploy again." >&2
            exit 1
        fi
        echo "WARNING: polling CI run $RUN_ID failed ($API_FAILURES in a row); trying again in 10s" >&2
        sleep 10
        continue
    fi
    API_FAILURES=0
    BLOCKING=$(grep -vE "$NOT_BLOCKING" <<< "$JOBS" || true)
    FAILED=$(awk -F'\t' '$2 == "completed" && $3 != "success" && $3 != "skipped" {print "  failed: " $1 " (" $3 ")"}' <<< "$BLOCKING")
    if [[ -n "$FAILED" ]]; then
        echo "ERROR: CI failed on $SHORT_SHA, so the deploy stopped. Fix CI, push, and deploy again." >&2
        echo "$FAILED" >&2
        echo "  details: gh run view $RUN_ID --log-failed" >&2
        exit 1
    fi
    if [[ -n "$BLOCKING" ]] && ! awk -F'\t' '$2 != "completed"' <<< "$BLOCKING" | grep -q .; then
        echo "CI passed on $SHORT_SHA (Lighthouse may still be running: gh run view $RUN_ID)"
        exit 0
    fi
    sleep 10
done
echo "ERROR: CI on $SHORT_SHA still hadn't finished after 20 minutes, so a step is probably stuck. Cancel the run (gh run cancel $RUN_ID), rerun it, and deploy again." >&2
exit 1

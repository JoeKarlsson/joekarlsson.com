# shellcheck shell=bash
# Sourced by deploy.sh. Times each phase of a deploy against a budget and prints the table
# when it ends, so a slow step shows on its first run: 16,000 tar warnings cost every deploy
# 50 seconds for weeks before anyone pieced the timings together by hand (2026-12-02).
#   start_phase "<name>" <budget s>       ends the running phase and starts the next
#   add_phase "<name>" <s> <budget s>     records one timed elsewhere (the background build)
#   print_phases                          ends the running phase and prints the table
# A budget of 0 means none (waiting for another deploy's lock). Phases over budget are
# listed in DEPLOY_SLOW_PHASES, one per line.
DEPLOY_PHASES=""
DEPLOY_SLOW_PHASES=""
DEPLOY_PHASE_NAME=""
DEPLOY_PHASE_BUDGET=0
DEPLOY_PHASE_START=0

add_phase() {
    local name=$1 seconds=$2 budget=$3 flag=""
    # Timing never stops a deploy: a missing time is said out loud and left out of the table
    if [[ ! "$seconds" =~ ^[0-9]+$ ]]; then
        echo "WARNING: no time recorded for \"$name\", so the timing table leaves it out" >&2
        return 0
    fi
    if ((budget > 0 && seconds > budget)); then
        flag="  SLOW (budget ${budget}s)"
        DEPLOY_SLOW_PHASES+="$name: ${seconds}s, budget ${budget}s"$'\n'
    fi
    DEPLOY_PHASES+="$(printf '%6ds  %s%s' "$seconds" "$name" "$flag")"$'\n'
}

start_phase() {
    if [[ -n "$DEPLOY_PHASE_NAME" ]]; then
        add_phase "$DEPLOY_PHASE_NAME" $((SECONDS - DEPLOY_PHASE_START)) "$DEPLOY_PHASE_BUDGET"
    fi
    DEPLOY_PHASE_NAME=$1
    DEPLOY_PHASE_BUDGET=${2:-0}
    DEPLOY_PHASE_START=$SECONDS
}

print_phases() {
    start_phase ""
    [[ -n "$DEPLOY_PHASES" ]] || return 0
    echo "Deploy timing:"
    printf '%s' "$DEPLOY_PHASES"
    printf '%6ds  total\n' "$SECONDS"
}

# A deploy over budget keeps one "Deploy speed check" issue open, as standards.yml does for
# the field speed check; the next deploy within every budget closes it. A deploy that ran
# but couldn't reach GitHub says so and still succeeds: the site is already live.
DEPLOY_SPEED_ISSUE="Deploy speed check"
report_deploy_speed() {
    local commit=$1 open body
    if ! open=$(gh issue list --state open --search "\"$DEPLOY_SPEED_ISSUE\" in:title" --json number --jq '.[0].number // empty'); then
        echo "WARNING: couldn't read GitHub issues, so the $DEPLOY_SPEED_ISSUE issue wasn't updated" >&2
        return 0
    fi
    if [[ -n "$DEPLOY_SLOW_PHASES" ]]; then
        echo "WARNING: this deploy was slow. Over budget:" >&2
        printf '%s' "$DEPLOY_SLOW_PHASES" | sed 's/^/  /' >&2
        body=$(printf 'Deploy of %s ran over budget (budgets in deploy.sh, start_phase):\n\n%s\n```\n%s```\n' \
            "$commit" "$(printf '%s' "$DEPLOY_SLOW_PHASES" | sed 's/^/- /')" "$DEPLOY_PHASES")
        if [[ -n "$open" ]]; then
            gh issue comment "$open" --body "$body" >/dev/null || echo "WARNING: couldn't comment on issue #$open" >&2
        else
            gh issue create --title "$DEPLOY_SPEED_ISSUE" --body "$body" >/dev/null || echo "WARNING: couldn't open the $DEPLOY_SPEED_ISSUE issue" >&2
        fi
    elif [[ -n "$open" ]]; then
        gh issue close "$open" --comment "Deploy of $commit ran within every budget." >/dev/null ||
            echo "WARNING: couldn't close issue #$open" >&2
    fi
}

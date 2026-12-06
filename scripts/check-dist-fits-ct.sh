#!/bin/bash
# Usage: check-dist-fits-ct.sh <dist> <the OpenTofu service's main.tf>
# The site is served from CT 165's page cache: dist plus ~250 MB (kernel slab, Caddy, Alloy)
# must fit in the CT's memory, or every request stalls on reclaim (2026-11-17, 11-27).
# Exits 1 when it doesn't fit, warns past 75%.
set -euo pipefail
DIST=$1 MAIN_TF=$2

MEM_MB=$(sed -n 's/^ *memory *= *\([0-9]*\).*/\1/p' "$MAIN_TF")
DIST_MB=$(($(du -sk "$DIST" | awk '{print $1}') / 1024))
if [[ -z "$MEM_MB" ]]; then
    echo "ERROR: couldn't read memory from $MAIN_TF" >&2
    exit 1
elif ((DIST_MB + 250 > MEM_MB)); then
    echo "ERROR: dist is ${DIST_MB} MB; it needs ${DIST_MB}+250 MB of the CT's ${MEM_MB} MB. Raise memory in $MAIN_TF (and apply it) first." >&2
    exit 1
elif (((DIST_MB + 250) * 4 > MEM_MB * 3)); then
    echo "WARNING: dist is ${DIST_MB} MB, over 75% of the CT's ${MEM_MB} MB with overhead. Raise memory in $MAIN_TF soon." >&2
fi

#!/usr/bin/env bash
set -euo pipefail

ERRORS=0

echo "=== RSS & Sitemap Validation ==="
echo ""

# Step 1: Validate RSS feed
echo "--- Validating RSS feed ---"
if [ -f "dist/rss.xml" ]; then
  if xmllint --noout "dist/rss.xml" 2>/dev/null; then
    echo "OK: rss.xml is well-formed XML"
  else
    echo "ERROR: rss.xml is not valid XML"
    ERRORS=$((ERRORS + 1))
  fi
else
  echo "ERROR: dist/rss.xml not found"
  ERRORS=$((ERRORS + 1))
fi
echo ""

# Step 2: Validate the sitemap index and every sitemap it points at
echo "--- Validating sitemaps ---"
shopt -s nullglob
SITEMAPS=(dist/sitemap-*.xml)
if [ ${#SITEMAPS[@]} -eq 0 ]; then
  echo "ERROR: No sitemap file found in dist/"
  ERRORS=$((ERRORS + 1))
fi
for SITEMAP in "${SITEMAPS[@]}"; do
  if xmllint --noout "$SITEMAP" 2>/dev/null; then
    echo "OK: $SITEMAP is well-formed XML"
  else
    echo "ERROR: $SITEMAP is not valid XML"
    ERRORS=$((ERRORS + 1))
  fi
done
echo ""

echo "=== Summary ==="
echo "Errors: $ERRORS"

if [ "$ERRORS" -gt 0 ]; then
  exit 1
fi

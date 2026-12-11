#!/usr/bin/env bash
set -euo pipefail

# Scan frontend/src for CSS/Tailwind features forbidden on Chrome 78.
TARGET_DIR="frontend/src"

PATTERNS=(
  '\bgap-[0-9a-z]'
  '\bgap-x-'
  '\bgap-y-'
  '\binset-[0-9a-z]'
  '\binset-x-'
  '\binset-y-'
  '\baspect-'
  'subgrid'
  ':has\('
  ':is\('
  ':where\('
  'oklch\('
  'lch\('
  '\blab\('
  'color-mix\('
)

FOUND=0
for pattern in "${PATTERNS[@]}"; do
  if grep -rnE --include='*.tsx' --include='*.ts' --include='*.css' "$pattern" "$TARGET_DIR"; then
    echo "ERROR: Forbidden Chrome 78 pattern matched: $pattern"
    FOUND=1
  fi
done

if [ "$FOUND" -ne 0 ]; then
  echo "Chrome 78 compatibility check FAILED."
  exit 1
fi

echo "Chrome 78 compatibility check PASSED."

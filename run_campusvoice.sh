#!/usr/bin/env bash
# Runs CampusVoice on this macOS or Linux computer: ./run_campusvoice.sh
# Needs Node.js 22+ (https://nodejs.org) and MySQL 8 running. See RUN_LOCALLY.md.
cd "$(dirname "$0")" || exit 1
if ! command -v node >/dev/null 2>&1; then
  echo
  echo "  Node.js is not installed. Install the LTS version from https://nodejs.org, then run this again."
  echo
  exit 1
fi
exec node scripts/run-campusvoice.mjs

#!/bin/bash
# Publish the site to the public repo quantmaxamilist/quantwebsite (Keeron's, for going live) without the internal
# design notes: design/ and DIRECTION.md stay in the private repo (origin) only. Run after committing on main:
#   bash scripts/push-live.sh ["commit message"]
set -euo pipefail
cd "$(dirname "$0")/.."
git diff --quiet && git diff --cached --quiet || { echo "Commit your changes first."; exit 1; }
git remote get-url live >/dev/null 2>&1 || git remote add live https://github.com/quantmaxamilist/quantwebsite.git
idx=$(mktemp -u); export GIT_INDEX_FILE="$idx"
git read-tree HEAD
git rm -r -q --cached --ignore-unmatch design DIRECTION.md
tree=$(git write-tree)
unset GIT_INDEX_FILE; rm -f "$idx"
parent=$(git ls-remote live refs/heads/main | cut -f1)
msg=${1:-$(git log -1 --format=%B HEAD)}  # optional message; defaults to the last commit's
if [ -n "$parent" ]; then git fetch -q live main; c=$(git commit-tree "$tree" -p "$parent" -m "$msg"); else c=$(git commit-tree "$tree" -m "$msg"); fi
git push live "$c:refs/heads/main"
echo "Published $(git rev-parse --short "$c") to quantmaxamilist/quantwebsite (from $(git rev-parse --short HEAD))."

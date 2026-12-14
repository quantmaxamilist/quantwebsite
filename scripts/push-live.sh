#!/bin/bash
# Publish the site to the public repo quantmaxamilist/quantwebsite (Keeron's, for going live) without the internal
# design notes: design/ and DIRECTION.md stay in the private repo (origin) only. Run after committing on main:
#   bash scripts/push-live.sh ["commit message"]
#
# Other people also push to quantwebsite. Each publish replaces the whole tree, so the script first checks that
# quantwebsite still holds exactly something we published; if anyone has pushed since, it stops and lists their
# commits. Bring their changes into main (git diff <our last publish> live/main), commit, then run it again with
# --merged to publish over them.
set -euo pipefail
cd "$(dirname "$0")/.."
merged=0; if [ "${1:-}" = "--merged" ]; then merged=1; shift; fi
git diff --quiet && git diff --cached --quiet || { echo "Commit your changes first."; exit 1; }
git remote get-url live >/dev/null 2>&1 || git remote add live https://github.com/quantmaxamilist/quantwebsite.git

clean_tree() { # the tree of commit $1 without the design notes
  local idx; idx=$(mktemp -u)
  GIT_INDEX_FILE="$idx" git read-tree "$1"
  GIT_INDEX_FILE="$idx" git rm -r -q -f --cached --ignore-unmatch design DIRECTION.md  # -f: only the temporary index is touched
  GIT_INDEX_FILE="$idx" git write-tree
  rm -f "$idx"
}

parent=$(git ls-remote live refs/heads/main | cut -f1)
if [ -n "$parent" ]; then
  git fetch -q live main
  live_tree=$(git rev-parse "$parent^{tree}")
  ours=""
  for c in $(git rev-list -n 80 HEAD); do [ "$(clean_tree "$c")" = "$live_tree" ] && { ours=$c; break; }; done
  if [ -z "$ours" ] && [ $merged = 0 ]; then
    echo "Stopped: quantwebsite has changes that are not in main. Its latest commits:"
    git log --format='  %h %an %ad %s' --date=short -8 "$parent"
    echo "Bring them into main, commit, then run: bash scripts/push-live.sh --merged"
    exit 1
  fi
fi
tree=$(clean_tree HEAD)
if [ -n "$parent" ] && [ "$tree" = "$(git rev-parse "$parent^{tree}")" ]; then echo "quantwebsite is already up to date."; exit 0; fi
msg=${1:-$(git log -1 --format=%B HEAD)}
if [ -n "$parent" ]; then c=$(git commit-tree "$tree" -p "$parent" -m "$msg"); else c=$(git commit-tree "$tree" -m "$msg"); fi
git push live "$c:refs/heads/main"
echo "Published $(git rev-parse --short "$c") to quantmaxamilist/quantwebsite (from $(git rev-parse --short HEAD))."

#!/usr/bin/env bash
# CIV-3271: a pull request opened with GITHUB_TOKEN gets a pull_request CI run that waits for
# approval and never starts. When auto-merge deletes the branch, GitHub marks that run failed with
# 0 jobs and emails a failure. The dispatched CI run is the real check (CIV-1029), so cancel the
# stub here: a cancelled run sends no failure email.
# Usage: cancel-bot-pr-ci.sh <branch>   (needs GH_TOKEN with actions: write)
set -uo pipefail
branch="$1"
for attempt in 1 2 3; do
  ids="$(gh run list --workflow ci.yml --branch "$branch" --event pull_request --limit 20 \
    --json databaseId,status --jq '.[] | select(.status != "completed") | .databaseId')"
  if [ -n "$ids" ]; then
    for id in $ids; do
      gh run cancel "$id" && echo "Cancelled pull_request CI run $id on $branch" || echo "::warning::could not cancel run $id"
    done
    exit 0
  fi
  sleep 10
done
echo "No waiting pull_request CI run on $branch"

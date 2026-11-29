#!/usr/bin/env bash
# CIV-3271: a pull request opened with GITHUB_TOKEN gets a pull_request CI run that waits for
# approval and never starts. When auto-merge deletes the branch, GitHub marks that run failed with
# 0 jobs and emails a failure. The dispatched CI run is the real check (CIV-1029), so cancel the
# stub here: a cancelled run sends no failure email.
# The stub can take a while to show in the runs list (on #1980 three tries over 30 s missed it),
# so this looks for up to about 3 minutes and logs what each look returned.
# Usage: cancel-bot-pr-ci.sh <branch>   (needs GH_TOKEN with actions: write)
set -uo pipefail
branch="$1"
for attempt in $(seq 1 18); do
  listed="$(gh api "repos/${GITHUB_REPOSITORY}/actions/workflows/ci.yml/runs?branch=${branch}&event=pull_request&per_page=10" \
    --jq '.workflow_runs[] | "\(.id) \(.status)"' 2>&1)" || echo "::warning::listing runs failed: $listed"
  ids="$(printf '%s\n' "$listed" | awk '$2 != "completed" && $1 ~ /^[0-9]+$/ {print $1}')"
  if [ -n "$ids" ]; then
    for id in $ids; do
      gh run cancel "$id" && echo "Cancelled pull_request CI run $id on $branch" || echo "::warning::could not cancel run $id"
    done
    exit 0
  fi
  echo "look $attempt: no unfinished pull_request CI run on $branch yet (${listed:-none listed})" | head -c 400; echo
  sleep 10
done
echo "::warning::no waiting pull_request CI run found on $branch; GitHub may still email a failure for it"

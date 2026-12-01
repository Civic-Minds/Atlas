#!/usr/bin/env bash
# CIV-3658: deploy the Live recorder Worker (atlas-live-recorder) stamped with the commit it runs, so the daily deploy's
# parity step can say which commit is recording. Run from the repo root: npm run deploy:recorder
# Refuses when the files the recorder bundles have uncommitted changes, since the stamp would then be wrong.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
files=$(node scripts/live/recorder-sources.mjs)
if [ -n "$(git status --porcelain -- $files workers/gtfs-rt-archiver/wrangler.recorder.toml)" ]; then
  echo "The recorder's files have uncommitted changes; commit them first so the deploy's build stamp is right." >&2
  exit 1
fi
sha=$(git rev-parse HEAD)
cd workers/gtfs-rt-archiver
npx --yes wrangler@4.164.0 deploy -c wrangler.recorder.toml --message "build $sha"

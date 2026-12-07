#!/usr/bin/env bash
# Merge one finished branch into local main, the manager's way, in one command (CIV-3950, CIV-3948 d).
#
#   scripts/ops/merge-ready.sh <branch> <CIV-ID> [--summary "what it does"] [--area "path/ other/path"]
#                            [--validated "TTC, Rennes"] [--yes] [--check-only]
#
# Run it from the main checkout (on main, nothing uncommitted). In order:
#   1. Shows `git diff --stat main...<branch>`.
#   2. Flags what needs a second look (MANAGER.md §5, CIV-3783): files the branch deletes, files it puts back to an
#      older version from main's history (a stale-file revert), and, with --area, files outside those paths.
#      Any flag stops here with the list; rerun with --yes once you've read them.
#   3. Merges with --no-ff ("Merge <branch> (<CIV-ID>: <summary>)"). The commit-msg hook's pipeline gate wants a
#      "Validated:" line: --validated gives it; without it, a branch whose own commits carry one gets
#      "Validated: n/a - merge of <branch>; its commits carry the validation".
#   4. Runs the MANAGER.md §5 merge checks, the UI guard suites when the branch touches src/, the source-reading guard
#      tests (names with Guard, rulesBoundary, Parity or Copies) when it touches workers/ or shared/, and the tests related
#      to the branch's files, through run-checks.sh / run-heavy.sh (vitest runs with CI=true there, so a missing
#      snapshot fails). Merge and checks run on a detached HEAD: main moves only once all pass (CIV-4404), so a
#      failing check undoes the merge without main ever holding it, and stops.
#   5. Deletes the branch (and a short-lived worktree holding it; chat homes stay and are named).
#   6. Brings the review bundle (worktree `bundle`) up to main.
#   7. Prints the merge SHA and the Linear line to post (Ready to Ship). Linear stays out of the script.
# It never pushes. --check-only stops after step 2.
set -uo pipefail

usage() { sed -n '2,23p' "$0" | sed 's/^# \{0,1\}//'; exit 2; }

branch="" civ="" summary="" area="" validated="" yes=0 check_only=0
while [ $# -gt 0 ]; do
  case "$1" in
    --summary) summary="${2:-}"; shift 2 ;;
    --area) area="${2:-}"; shift 2 ;;
    --validated) validated="${2:-}"; shift 2 ;;
    --yes) yes=1; shift ;;
    --check-only) check_only=1; shift ;;
    -h|--help) usage ;;
    -*) echo "Unknown option: $1" >&2; usage ;;
    *) if [ -z "$branch" ]; then branch="$1"; elif [ -z "$civ" ]; then civ="$1"; else echo "Too many arguments: $1" >&2; usage; fi; shift ;;
  esac
done
[ -n "$branch" ] && [ -n "$civ" ] || usage
[[ "$civ" =~ ^CIV-[0-9]+$ ]] || { echo "Second argument must be a Linear ID like CIV-1234, got: $civ" >&2; exit 2; }

# One run at a time, --check-only included: a second run while one is merging or testing could undo the wrong merge.
# Same mkdir lock as _tools/run-checks.sh; a lock left by a run that died is cleared. A second run refuses, never waits.
MERGE_LOCK="${MERGE_READY_LOCK:-/tmp/atlas-merge-ready.lock}"
got_lock=0
if mkdir "$MERGE_LOCK" 2>/dev/null; then got_lock=1; else
  holder="$(cat "$MERGE_LOCK/pid" 2>/dev/null)"
  if [ -n "$holder" ] && ! kill -0 "$holder" 2>/dev/null; then
    rm -rf "$MERGE_LOCK"; mkdir "$MERGE_LOCK" 2>/dev/null && got_lock=1
  fi
fi
if [ "$got_lock" != 1 ]; then
  echo "merge-ready.sh is already running for $(cat "$MERGE_LOCK/what" 2>/dev/null || echo 'another branch') (pid $(cat "$MERGE_LOCK/pid" 2>/dev/null || echo '?')). Wait for it to finish, then rerun." >&2
  exit 6
fi
echo $$ > "$MERGE_LOCK/pid"
echo "$branch ($civ)$([ "$check_only" = 1 ] && echo ', --check-only')" > "$MERGE_LOCK/what"
# CIV-4404: the merge is checked on a detached HEAD; a run stopped part-way goes back to main, which never moved.
detached=0
cleanup() { [ "$detached" = 1 ] && git switch --quiet main 2>/dev/null; rm -rf "$MERGE_LOCK"; }
trap cleanup EXIT
trap 'exit 130' INT TERM

root="$(git rev-parse --show-toplevel 2>/dev/null)" || { echo "Not inside a git checkout." >&2; exit 2; }
cd "$root" || exit 2
git rev-parse --verify --quiet "refs/heads/$branch" >/dev/null || { echo "No local branch named $branch." >&2; exit 2; }
git rev-parse --verify --quiet refs/heads/main >/dev/null || { echo "No local main." >&2; exit 2; }
[ "$branch" != main ] || { echo "Give the branch to merge, not main." >&2; exit 2; }

base="$(git merge-base main "$branch")"
if [ "$(git rev-parse "$branch")" = "$base" ]; then
  echo "$branch has no commits that main lacks: nothing to merge." >&2; exit 2
fi

echo "== $branch -> main ($civ)"
git --no-pager log --oneline "main..$branch"
echo
git --no-pager diff --stat "main...$branch"
echo

# ---- Step 2: what needs a second look -------------------------------------------------------------
flags=()
while IFS= read -r f; do
  [ -n "$f" ] && flags+=("deleted: $f")
done < <(git diff --name-only --diff-filter=D "main...$branch")

# A file the branch changes back to a version main had before (an older blob from main's history, not the one at
# the merge-base): the CIV-3783 kind of stale-file revert. Checks the last 200 commits that touched each file.
while IFS= read -r f; do
  [ -n "$f" ] || continue
  new="$(git rev-parse --quiet --verify "$branch:$f" 2>/dev/null)" || continue
  at_base="$(git rev-parse --quiet --verify "$base:$f" 2>/dev/null || true)"
  [ "$new" = "$at_base" ] && continue
  while IFS= read -r c; do
    old="$(git rev-parse --quiet --verify "$c^:$f" 2>/dev/null)" || continue
    if [ "$old" = "$new" ]; then
      flags+=("restored an older version: $f (as before $(git rev-parse --short "$c"))")
      break
    fi
  done < <(git rev-list -n 200 "$base" -- "$f")
done < <(git diff --name-only --diff-filter=AMR "main...$branch")

if [ -n "$area" ]; then
  while IFS= read -r f; do
    [ -n "$f" ] || continue
    inside=0
    for a in $area; do
      case "$f" in "${a%/}"|"${a%/}/"*) inside=1 ;; esac
    done
    [ "$inside" = 1 ] || flags+=("outside --area: $f")
  done < <(git diff --name-only "main...$branch")
fi

if [ ${#flags[@]} -gt 0 ]; then
  echo "Needs a second look (${#flags[@]}):"
  printf '  - %s\n' "${flags[@]}"
  if [ "$yes" != 1 ]; then
    echo
    echo "Stopped before merging. Read the list; if every one is meant, rerun with --yes. Otherwise send the branch back."
    exit 3
  fi
  echo "--yes given: going ahead."
else
  echo "Nothing deleted, restored or out of area."
fi
[ "$check_only" = 1 ] && { echo "--check-only: stopping before the merge."; exit 0; }

# ---- Step 3: merge -------------------------------------------------------------------------------
[ "$(git symbolic-ref --quiet --short HEAD)" = main ] || { echo "Run this from the checkout that has main checked out." >&2; exit 2; }
if [ -n "$(git status --porcelain --untracked-files=no)" ]; then
  echo "main has uncommitted changes; commit or set them aside first." >&2; exit 2
fi
before="$(git rev-parse HEAD)"
msg="Merge $branch ($civ${summary:+: $summary})"
if [ -z "$validated" ] && git log --format=%B "main..$branch" | grep -qiE '^Validated:'; then
  validated="n/a - merge of $branch; its commits carry the validation"
fi
[ -n "$validated" ] && msg="$msg

Validated: $validated"
# CIV-4404: merge and check on a detached HEAD at main's tip. refs/heads/main stays where it was until every check passes,
# so a chat branching from main meanwhile never picks up an unchecked merge.
git switch --quiet --detach || { echo "Could not detach HEAD to check the merge. main is unchanged." >&2; exit 2; }
detached=1
if ! git merge --no-ff --no-edit -m "$msg" "$branch"; then
  conflicts="$(git diff --name-only --diff-filter=U)"
  git merge --abort 2>/dev/null
  git switch --quiet main; detached=0
  if [ -n "$conflicts" ]; then
    echo "Merge conflict in: $conflicts. main is unchanged. Send $branch back to be rebased on main." >&2
  else
    echo "The merge commit was refused (see the hook message above; the pipeline gate wants --validated). main is unchanged." >&2
  fi
  exit 4
fi
sha="$(git rev-parse --short=7 HEAD)"
echo "Merged as $sha (checked before main moves to it)."

# ---- Step 4: checks ------------------------------------------------------------------------------
tools="${ATLAS_TOOLS_DIR:-$root/../Atlas-worktrees/_tools}"
[ -x "$tools/run-checks.sh" ] || tools="$root/../_tools"
checks="$tools/run-checks.sh"; heavy="$tools/run-heavy.sh"
undo() {
  echo "FAILED: $1. Undoing the merge: main stays at $(git rev-parse --short "$before"), where it was." >&2
  if git switch --quiet main; then detached=0; else echo "Could not switch back to main (HEAD is detached at $sha with the failed merge; main itself never moved). Fix by hand: git switch main" >&2; fi
  exit 5
}
if [ ! -x "$checks" ] || [ ! -x "$heavy" ]; then
  undo "run-checks.sh / run-heavy.sh not found in $tools (set ATLAS_TOOLS_DIR)"
fi

changed=()
while IFS= read -r f; do [ -n "$f" ] && [ -e "$f" ] && changed+=("$f"); done < <(git diff --name-only "$before" HEAD)

run() { echo; echo "-- $*"; "$@" || undo "$*"; }
run "$heavy" npm run -s typecheck
run "$heavy" npm run typecheck:workers
run "$heavy" npm run check:unused
run "$heavy" npm run check:agency-index
run "$heavy" npm run check:agency-exceptions
run "$heavy" npm run check:line-counts
run "$heavy" node scripts/audit/check-duplicates.mjs
if printf '%s\n' ${changed[@]+"${changed[@]}"} | grep -q '^src/'; then
  run "$checks" vitest run src/components/ui/__tests__ src/content/__tests__
fi
# Source-reading guard tests (CIV-4361): they read files as text, so `vitest related` never finds them. Any change
# under workers/ or shared/ runs every test file named as a guard (…Guard, …guard, rulesBoundary, …Parity, …Copies).
if printf '%s\n' ${changed[@]+"${changed[@]}"} | grep -qE '^(workers|shared)/'; then
  guards=()
  while IFS= read -r f; do guards+=("$f"); done \
    < <(git ls-files | grep -E '(^|/)[^/]*([Gg]uards?|rulesBoundary|[Pp]arity|Copies)[^/]*\.test\.tsx?$')
  if [ ${#guards[@]} -gt 0 ]; then
    run "$checks" vitest run "${guards[@]}"
  fi
fi
code=()
for f in ${changed[@]+"${changed[@]}"}; do
  case "$f" in *.ts|*.tsx|*.js|*.mjs|*.cjs|*.jsx) code+=("$f") ;; esac
done
if [ ${#code[@]} -gt 0 ]; then
  echo; echo "-- vitest related (${#code[@]} files)"
  out="$(mktemp -t merge-ready)"
  "$checks" vitest related "${code[@]}" --run 2>&1 | tee "$out"
  rc=${PIPESTATUS[0]}
  if [ "$rc" != 0 ]; then
    # run-checks.sh fails a run that found no test files; for related tests that only means none cover these files.
    if grep -q "found no test files" "$out" && ! grep -qE "^ *Test Files " "$out"; then
      echo "No tests cover the branch's code files: nothing related to run."
    else
      rm -f "$out"; undo "the tests related to $branch"
    fi
  fi
  rm -f "$out"
else
  echo; echo "-- no code files changed: no related tests to run"
fi

# Every check passed: main moves to the merge now, and only if nothing else moved it meanwhile (compare-and-swap).
merged="$(git rev-parse HEAD)"
if git update-ref -m "merge-ready: $branch ($civ)" refs/heads/main "$merged" "$before"; then
  git switch --quiet main; detached=0
  echo "main moved to $sha."
else
  echo "main moved while the checks ran (now $(git rev-parse --short main)): it is left as it is, without $sha. Rerun merge-ready for $branch." >&2
  exit 7
fi

# ---- Step 5: delete the branch -------------------------------------------------------------------
# Chat homes are never removed (CIV-4362): every worktree named in the chat list (chats-linear.md, "worktree `name`"),
# plus this built-in list in case the file is missing or a name is added there later than here.
chats_file="${ATLAS_CHATS_FILE:-$HOME/Developer/Agents/on-demand/atlas/chats-linear.md}"
homes=" live live2 history studio data data2 ux admin mcp bundle "
if [ -r "$chats_file" ]; then
  while IFS= read -r h; do homes+="$h "; done \
    < <(grep -oE 'worktree `[A-Za-z0-9._-]+`' "$chats_file" | sed -E 's/^worktree `(.*)`$/\1/')
fi
wt="$(git worktree list --porcelain | awk -v b="refs/heads/$branch" '/^worktree /{p=substr($0,10)} $0=="branch "b{print p}')"
if [ -n "$wt" ]; then
  name="$(basename "$wt")"
  if [[ "$homes" == *" $name "* ]]; then
    echo "Branch is checked out in chat home $name: that chat switches to a fresh branch, then: git branch -d $branch"
    wt_left="$name"
  elif git worktree remove "$wt"; then
    echo "Removed short-lived worktree $wt."
  else
    echo "Worktree $wt has changes; left in place (the branch stays too)."
    wt_left="$name"
  fi
fi
if [ -z "${wt_left:-}" ]; then
  git branch -d "$branch" && echo "Deleted branch $branch."
fi

# ---- Step 6: the review bundle ---------------------------------------------------------------------
bundle="$root/../Atlas-worktrees/bundle"
[ -d "$bundle" ] || bundle="$root/../bundle"
if [ -d "$bundle" ]; then
  if [ -n "$(git -C "$bundle" status --porcelain --untracked-files=no)" ]; then
    echo "Bundle has uncommitted changes: not updated. Bring it up to main by hand."
  elif git -C "$bundle" merge --no-edit main >/dev/null; then
    echo "Bundle ($(git -C "$bundle" symbolic-ref --quiet --short HEAD)) is up to main."
  else
    git -C "$bundle" merge --abort 2>/dev/null
    echo "Bundle merge of main conflicted: left as it was. Bring it up to main by hand."
  fi
else
  echo "No bundle worktree found: skipped."
fi

# ---- Step 7: report ------------------------------------------------------------------------------
echo
echo "Done: $branch merged into local main as $sha. Not pushed."
echo "Linear ($civ): Ready to Ship, merged $sha."

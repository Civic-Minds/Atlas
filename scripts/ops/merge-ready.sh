#!/usr/bin/env bash
# Merge finished branches into local main, the manager's way, in one command (CIV-3950, CIV-3948 d; batches CIV-4423).
#
#   scripts/ops/merge-ready.sh <branch> <CIV-ID> [--summary "what it does"] [--area "path/ other/path"]
#                            [--validated "TTC, Rennes"] [--yes] [--check-only]
#   scripts/ops/merge-ready.sh --batch <file> [--yes] [--check-only]
#
# A batch file has one branch per line: branch|CIV-ID|summary|area|validated (the last three may be empty; blank lines
# and lines starting with # are skipped). Run it from the main checkout (on main, nothing uncommitted). In order:
#   1. Shows `git diff --stat main...<branch>` for each branch.
#   2. Flags what needs a second look (MANAGER.md §5, CIV-3783): files a branch deletes, files it puts back to an
#      older version from main's history (a stale-file revert), and, with an area, files outside those paths.
#      Any flag stops here with the list; rerun with --yes once you've read them.
#   3. Merges each branch in order with --no-ff ("Merge <branch> (<CIV-ID>: <summary>)"). The commit-msg hook's pipeline
#      gate wants a "Validated:" line: the validated field gives it; without it, a branch whose own commits carry one gets
#      "Validated: n/a - merge of <branch>; its commits carry the validation". A conflict stops before any check and
#      names the two branches (or main) that clash.
#   4. Runs the MANAGER.md §5 merge checks once on the whole batch: the UI guard suites when it touches src/, the
#      source-reading guard tests (names with Guard, rulesBoundary, Parity or Copies) when it touches workers/ or shared/,
#      and the tests related to its files, through run-checks.sh / run-heavy.sh (vitest runs with CI=true there, so a
#      missing snapshot fails). Merges and checks run on a detached HEAD: main moves only once all pass (CIV-4404), with
#      a compare-and-swap. If a batch fails, it bisects for the first branch that makes it fail, leaves that one out,
#      and checks the rest again; main gets every branch that passes, and the failing ones are named (exit 5).
#   5. Deletes each merged branch (and a short-lived worktree holding it; chat homes stay and are named).
#   6. Brings the review bundle (worktree `bundle`) up to main.
#   7. Prints each merge SHA and the Linear line to post (Ready to Ship). Linear stays out of the script.
# It never pushes. --check-only stops after step 2.
set -uo pipefail

usage() { sed -n '2,28p' "$0" | sed 's/^# \{0,1\}//'; exit 2; }

branch="" civ="" summary="" area="" validated="" yes=0 check_only=0 batch_file=""
while [ $# -gt 0 ]; do
  case "$1" in
    --summary) summary="${2:-}"; shift 2 ;;
    --area) area="${2:-}"; shift 2 ;;
    --validated) validated="${2:-}"; shift 2 ;;
    --batch) batch_file="${2:-}"; shift 2 ;;
    --yes) yes=1; shift ;;
    --check-only) check_only=1; shift ;;
    -h|--help) usage ;;
    -*) echo "Unknown option: $1" >&2; usage ;;
    *) if [ -z "$branch" ]; then branch="$1"; elif [ -z "$civ" ]; then civ="$1"; else echo "Too many arguments: $1" >&2; usage; fi; shift ;;
  esac
done

# Every run is a list of branches (a single branch is a batch of one).
B=() C=() S=() A=() V=()
if [ -n "$batch_file" ]; then
  [ -z "$branch" ] || { echo "Give either --batch or a branch, not both." >&2; exit 2; }
  [ -r "$batch_file" ] || { echo "Cannot read batch file: $batch_file" >&2; exit 2; }
  while IFS='|' read -r b c s a v || [ -n "${b:-}" ]; do
    b="$(echo "${b:-}" | xargs)"
    [ -n "$b" ] && [ "${b#\#}" = "$b" ] || continue
    B+=("$b"); C+=("$(echo "${c:-}" | xargs)"); S+=("${s:-}"); A+=("${a:-}"); V+=("${v:-}")
  done < "$batch_file"
  [ ${#B[@]} -gt 0 ] || { echo "The batch file lists no branches." >&2; exit 2; }
else
  [ -n "$branch" ] && [ -n "$civ" ] || usage
  B=("$branch"); C=("$civ"); S=("$summary"); A=("$area"); V=("$validated")
fi
n=${#B[@]}
for i in "${!B[@]}"; do
  [[ "${C[$i]}" =~ ^CIV-[0-9]+$ ]] || { echo "Each branch needs a Linear ID like CIV-1234; ${B[$i]} has: ${C[$i]}" >&2; exit 2; }
  for j in "${!B[@]}"; do
    [ "$j" -lt "$i" ] && [ "${B[$j]}" = "${B[$i]}" ] && { echo "${B[$i]} is listed twice." >&2; exit 2; }
  done
done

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
what=""; for i in "${!B[@]}"; do what+="${what:+, }${B[$i]} (${C[$i]})"; done
echo "$what$([ "$check_only" = 1 ] && echo ', --check-only')" > "$MERGE_LOCK/what"
# CIV-4404: merges are checked on a detached HEAD; a run stopped part-way goes back to main, which never moved.
detached=0
cleanup() { [ "$detached" = 1 ] && { git merge --abort 2>/dev/null; git switch --quiet main 2>/dev/null; }; rm -rf "$MERGE_LOCK"; }
trap cleanup EXIT
trap 'exit 130' INT TERM

root="$(git rev-parse --show-toplevel 2>/dev/null)" || { echo "Not inside a git checkout." >&2; exit 2; }
cd "$root" || exit 2
git rev-parse --verify --quiet refs/heads/main >/dev/null || { echo "No local main." >&2; exit 2; }
for b in "${B[@]}"; do
  [ "$b" != main ] || { echo "Give the branches to merge, not main." >&2; exit 2; }
  git rev-parse --verify --quiet "refs/heads/$b" >/dev/null || { echo "No local branch named $b." >&2; exit 2; }
  if [ "$(git rev-parse "$b")" = "$(git merge-base main "$b")" ]; then
    echo "$b has no commits that main lacks: nothing to merge." >&2; exit 2
  fi
done

# ---- Steps 1-2: each branch's diffstat and what needs a second look ---------------------------------
flags=()
for i in "${!B[@]}"; do
  b="${B[$i]}"; base="$(git merge-base main "$b")"
  echo "== $b -> main (${C[$i]})"
  git --no-pager log --oneline "main..$b"
  echo
  git --no-pager diff --stat "main...$b"
  echo
  tag=""; [ "$n" -gt 1 ] && tag="$b: "
  while IFS= read -r f; do
    [ -n "$f" ] && flags+=("${tag}deleted: $f")
  done < <(git diff --name-only --diff-filter=D "main...$b")
  # A file the branch changes back to a version main had before (an older blob from main's history, not the one at
  # the merge-base): the CIV-3783 kind of stale-file revert. Checks the last 200 commits that touched each file.
  while IFS= read -r f; do
    [ -n "$f" ] || continue
    new="$(git rev-parse --quiet --verify "$b:$f" 2>/dev/null)" || continue
    at_base="$(git rev-parse --quiet --verify "$base:$f" 2>/dev/null || true)"
    [ "$new" = "$at_base" ] && continue
    while IFS= read -r c; do
      old="$(git rev-parse --quiet --verify "$c^:$f" 2>/dev/null)" || continue
      if [ "$old" = "$new" ]; then
        flags+=("${tag}restored an older version: $f (as before $(git rev-parse --short "$c"))")
        break
      fi
    done < <(git rev-list -n 200 "$base" -- "$f")
  done < <(git diff --name-only --diff-filter=AMR "main...$b")
  if [ -n "${A[$i]}" ]; then
    while IFS= read -r f; do
      [ -n "$f" ] || continue
      inside=0
      for a in ${A[$i]}; do
        case "$f" in "${a%/}"|"${a%/}/"*) inside=1 ;; esac
      done
      [ "$inside" = 1 ] || flags+=("${tag}outside --area: $f")
    done < <(git diff --name-only "main...$b")
  fi
done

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
msg_of() {
  local i=$1 v="${V[$1]}" m="Merge ${B[$1]} (${C[$1]}${S[$1]:+: ${S[$1]}})"
  if [ -z "$v" ] && git log --format=%B "main..${B[$i]}" | grep -qiE '^Validated:'; then
    v="n/a - merge of ${B[$i]}; its commits carry the validation"
  fi
  [ -n "$v" ] && m="$m

Validated: $v"
  printf '%s' "$m"
}
back_to_main() { git switch --quiet main && detached=0; }

# build <index>...: merge those branches, in order, onto a detached HEAD at main's starting point. On a conflict, names
# the clash (another branch in this build that touches the same files, or main itself), goes back to main, and returns 4;
# a refused merge commit (the pipeline gate) returns 4 too. SHA[i] is each merge's short SHA.
SHA=()
build() {
  git switch --quiet --detach "$before" || { echo "Could not detach HEAD to check the merge. main is unchanged." >&2; return 2; }
  detached=1
  local done_=() i
  for i in "$@"; do
    if ! git merge --no-ff --no-edit -m "$(msg_of "$i")" "${B[$i]}"; then
      local conflicts; conflicts="$(git diff --name-only --diff-filter=U)"
      git merge --abort 2>/dev/null; back_to_main
      if [ -z "$conflicts" ]; then
        echo "The merge commit for ${B[$i]} was refused (see the hook message above; the pipeline gate wants a validated field). main is unchanged." >&2
        return 4
      fi
      local other="" j f
      for j in ${done_[@]+"${done_[@]}"}; do
        for f in $conflicts; do
          git diff --name-only "$before...${B[$j]}" | grep -qxF "$f" && { other="${B[$j]}"; break 2; }
        done
      done
      if [ -n "$other" ]; then
        echo "Merge conflict between ${B[$i]} and $other in: $conflicts. main is unchanged; nothing was checked. Send one back to be rebased on the other, or merge them in separate batches." >&2
      else
        echo "Merge conflict in: $conflicts. main is unchanged. Send ${B[$i]} back to be rebased on main." >&2
      fi
      return 4
    fi
    # CIV-4424: the union driver keeps both branches' decision entries in branch order; put the month logs back newest first.
    if [ -f scripts/docs/sortDecisions.mjs ] && ! node scripts/docs/sortDecisions.mjs --check >/dev/null 2>&1; then
      node scripts/docs/sortDecisions.mjs >/dev/null && git add -- 'docs/product/decisions/[0-9][0-9][0-9][0-9]-[0-9][0-9].md' && git commit --quiet --amend --no-edit
    fi
    SHA[$i]="$(git rev-parse --short=7 HEAD)"
    done_+=("$i")
  done
  return 0
}

# ---- Step 4: checks ------------------------------------------------------------------------------
tools="${ATLAS_TOOLS_DIR:-$root/../Atlas-worktrees/_tools}"
[ -x "$tools/run-checks.sh" ] || tools="$root/../_tools"
checks="$tools/run-checks.sh"; heavy="$tools/run-heavy.sh"
if [ ! -x "$checks" ] || [ ! -x "$heavy" ]; then
  echo "FAILED: run-checks.sh / run-heavy.sh not found in $tools (set ATLAS_TOOLS_DIR). main is unchanged." >&2; exit 5
fi

# check_head: every check on HEAD's changes since main's starting point. Returns 1 at the first failure (named in FAILED).
FAILED=""
run() { echo; echo "-- $*"; "$@" || { FAILED="$*"; return 1; }; }
check_head() {
  local changed=() code=() guards=() f out rc
  while IFS= read -r f; do [ -n "$f" ] && [ -e "$f" ] && changed+=("$f"); done < <(git diff --name-only "$before" HEAD)
  run "$heavy" npm run -s typecheck || return 1
  run "$heavy" npm run typecheck:workers || return 1
  run "$heavy" npm run check:unused || return 1
  run "$heavy" npm run check:agency-index || return 1
  run "$heavy" npm run check:agency-exceptions || return 1
  run "$heavy" npm run check:line-counts || return 1
  run "$heavy" node scripts/audit/check-duplicates.mjs || return 1
  if printf '%s\n' ${changed[@]+"${changed[@]}"} | grep -q '^src/'; then
    run "$checks" vitest run src/components/ui/__tests__ src/content/__tests__ || return 1
  fi
  # Source-reading guard tests (CIV-4361): they read files as text, so `vitest related` never finds them. Any change
  # under workers/ or shared/ runs every test file named as a guard (…Guard, …guard, rulesBoundary, …Parity, …Copies).
  if printf '%s\n' ${changed[@]+"${changed[@]}"} | grep -qE '^(workers|shared)/'; then
    while IFS= read -r f; do guards+=("$f"); done \
      < <(git ls-files | grep -E '(^|/)[^/]*([Gg]uards?|rulesBoundary|[Pp]arity|Copies)[^/]*\.test\.tsx?$')
    if [ ${#guards[@]} -gt 0 ]; then run "$checks" vitest run "${guards[@]}" || return 1; fi
  fi
  for f in ${changed[@]+"${changed[@]}"}; do
    case "$f" in *.ts|*.tsx|*.js|*.mjs|*.cjs|*.jsx) code+=("$f") ;; esac
  done
  if [ ${#code[@]} -eq 0 ]; then echo; echo "-- no code files changed: no related tests to run"; return 0; fi
  echo; echo "-- vitest related (${#code[@]} files)"
  out="$(mktemp -t merge-ready)"
  "$checks" vitest related "${code[@]}" --run 2>&1 | tee "$out"
  rc=${PIPESTATUS[0]}
  # run-checks.sh fails a run that found no test files; for related tests that only means none cover these files.
  if [ "$rc" != 0 ] && grep -q "found no test files" "$out" && ! grep -qE "^ *Test Files " "$out"; then
    echo "No tests cover the merged code files: nothing related to run."; rc=0
  fi
  rm -f "$out"
  [ "$rc" = 0 ] || { FAILED="the related tests"; return 1; }
}

# build_and_check <index>...: returns 0 (all pass, HEAD holds the merges), 1 (a check failed) or 4 (conflict, on main).
build_and_check() {
  build "$@"; local rc=$?
  [ "$rc" = 0 ] || return "$rc"
  echo "Merged $(for i in "$@"; do printf '%s ' "${B[$i]}"; done)as $(git rev-parse --short=7 HEAD) (checked before main moves to it)."
  check_head && return 0
  echo "FAILED: $FAILED." >&2
  back_to_main
  return 1
}

todo=(); for i in "${!B[@]}"; do todo+=("$i"); done
bad=()
while :; do
  build_and_check "${todo[@]}"; rc=$?
  [ "$rc" = 4 ] && exit 4
  [ "$rc" = 2 ] && exit 2
  [ "$rc" = 0 ] && break
  if [ ${#todo[@]} -eq 1 ]; then
    bad+=("${todo[0]}"); todo=()
    break
  fi
  # Bisect: the shortest leading run of the batch that fails ends with the culprit (the run before it passed).
  echo; echo "== The batch failed: bisecting for the branch that breaks it."
  lo=0 hi=$(( ${#todo[@]} - 1 ))   # todo[0..hi] fails; find the smallest k with todo[0..k] failing
  while [ "$lo" -lt "$hi" ]; do
    mid=$(( (lo + hi) / 2 ))
    build_and_check "${todo[@]:0:$((mid + 1))}"; rc=$?
    [ "$rc" = 4 ] && exit 4
    [ "$rc" = 2 ] && exit 2
    if [ "$rc" = 0 ]; then back_to_main; lo=$((mid + 1)); else hi=$mid; fi
  done
  echo "== ${B[${todo[$lo]}]} (${C[${todo[$lo]}]}) breaks the batch: leaving it out and checking the rest."
  bad+=("${todo[$lo]}")
  todo=("${todo[@]:0:$lo}" "${todo[@]:$((lo + 1))}")
  [ ${#todo[@]} -gt 0 ] || break
done

if [ ${#todo[@]} -eq 0 ]; then
  for i in "${bad[@]}"; do echo "FAILED: ${B[$i]} (${C[$i]}) does not pass the checks." >&2; done
  echo "Undoing the merge: main stays at $(git rev-parse --short "$before"), where it was." >&2
  exit 5
fi

# Every check passed: main moves to the merge now, and only if nothing else moved it meanwhile (compare-and-swap).
merged="$(git rev-parse HEAD)"
sha="$(git rev-parse --short=7 HEAD)"
if git update-ref -m "merge-ready: $what" refs/heads/main "$merged" "$before"; then
  back_to_main
  echo "main moved to $sha."
else
  back_to_main
  echo "main moved while the checks ran (now $(git rev-parse --short main)): it is left as it is, without $sha. Rerun merge-ready." >&2
  exit 7
fi

# ---- Step 5: delete the branches -----------------------------------------------------------------
# Chat homes are never removed (CIV-4362): every worktree named in the chat list (chats-linear.md, "worktree `name`"),
# plus this built-in list in case the file is missing or a name is added there later than here. CIV-4568: and a worktree
# is removed only when it was made for the branch (named after it, or carrying its item number, as admin2-2121 for
# fix/gh-2121-... or rev4165 for review/civ-4165-...); any other worktree is a home (admin2, admin-b, ux-new ...)
# whatever the list says, and a clean home is switched to a fresh branch from main so the merged branch can go.
chats_file="${ATLAS_CHATS_FILE:-$HOME/Developer/Agents/on-demand/atlas/chats-linear.md}"
homes=" live live2 history studio data data2 ux admin mcp bundle "
if [ -r "$chats_file" ]; then
  while IFS= read -r h; do homes+="$h "; done \
    < <(grep -oE 'worktree `[A-Za-z0-9._-]+`' "$chats_file" | sed -E 's/^worktree `(.*)`$/\1/')
fi
# CIV-4568: a worktree made for this branch: its name is the branch's last part or the branch with / as -, or it
# carries one of the branch's item numbers (3+ digits).
made_for_branch() {
  local name="$1" b="$2" n
  [ "$name" = "${b##*/}" ] || [ "$name" = "${b//\//-}" ] && return 0
  for n in $(grep -oE '[0-9]{3,}' <<<"$b"); do [[ "$name" == *"$n"* ]] && return 0; done
  return 1
}
for i in "${todo[@]}"; do
  b="${B[$i]}"; wt_left=""
  wt="$(git worktree list --porcelain | awk -v b="refs/heads/$b" '/^worktree /{p=substr($0,10)} $0=="branch "b{print p}')"
  if [ -n "$wt" ]; then
    name="$(basename "$wt")"
    if [[ "$homes" == *" $name "* ]] || ! made_for_branch "$name" "$b"; then
      fresh="$name/next-$(git rev-parse --short main)"
      if [ -z "$(git -C "$wt" status --porcelain)" ] && ! git show-ref -q --verify "refs/heads/$fresh" \
        && git -C "$wt" switch -q -c "$fresh" main; then
        echo "Chat home $name had $b checked out: switched it to $fresh (from main)."
      else
        echo "Branch $b is checked out in chat home $name: that chat switches to a fresh branch, then: git branch -d $b"
        wt_left="$name"
      fi
    elif git worktree remove "$wt"; then
      echo "Removed short-lived worktree $wt."
    else
      echo "Worktree $wt has changes; left in place (the branch $b stays too)."
      wt_left="$name"
    fi
  fi
  if [ -z "$wt_left" ]; then
    git branch -d "$b" && echo "Deleted branch $b."
  fi
done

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
echo "Done: merged into local main as $sha. Not pushed."
for i in "${todo[@]}"; do echo "Linear (${C[$i]}): Ready to Ship, merged ${SHA[$i]}."; done
if [ ${#bad[@]} -gt 0 ]; then
  for i in "${bad[@]}"; do echo "FAILED: ${B[$i]} (${C[$i]}) does not pass the checks: left out, branch kept. Send it back." >&2; done
  exit 5
fi

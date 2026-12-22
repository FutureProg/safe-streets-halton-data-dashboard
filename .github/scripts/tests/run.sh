#!/usr/bin/env bash
# Table tests for the software factory's shell scripts. Run: .github/scripts/tests/run.sh
# Needs bash and jq only, and calls no network.
set -uo pipefail
cd "$(dirname "$0")/.."

fails=0
check() { # check <name> <expected substring> <actual>
  if [[ "$3" == *"$2"* ]]; then
    echo "ok   $1"
  else
    echo "FAIL $1"
    echo "     expected to contain: $2"
    echo "     got: $3"
    fails=$((fails + 1))
  fi
}
refute() { # refute <name> <unexpected substring> <actual>
  if [[ "$3" == *"$2"* ]]; then
    echo "FAIL $1"
    echo "     should not contain: $2"
    echo "     got: $3"
    fails=$((fails + 1))
  else
    echo "ok   $1"
  fi
}

# --- dependabot-lane-rules.sh ---------------------------------------------
lane() { printf '%s' "$1" | CHANGED_FILES="$2" ./dependabot-lane-rules.sh; }
dep() { printf '{"dependencyName":"%s","dependencyType":"%s","updateType":"version-update:semver-%s"}' "$1" "$2" "$3"; }
lock=$'package.json\npnpm-lock.yaml'

check "dev patch auto-merges" "lane=auto-merge" \
  "$(lane "[$(dep vitest direct:development patch)]" "$lock")"
check "two dev patches auto-merge" "lane=auto-merge" \
  "$(lane "[$(dep a direct:development patch),$(dep b direct:development patch)]" "$lock")"
check "package-lock.json counts as a lockfile" "lane=auto-merge" \
  "$(lane "[$(dep a direct:development patch)]" $'package.json\npackage-lock.json')"
check "dev minor is deep review" "lane=deep-review" \
  "$(lane "[$(dep a direct:development minor)]" "$lock")"
check "dev major is deep review" "lane=deep-review" \
  "$(lane "[$(dep a direct:development major)]" "$lock")"
check "app patch is deep review" "lane=deep-review" \
  "$(lane "[$(dep next direct:production patch)]" "$lock")"
check "sub-dependency is deep review" "lane=deep-review" \
  "$(lane "[$(dep hono indirect patch)]" 'pnpm-lock.yaml')"
check "one risky update in a group is deep review" "lane=deep-review" \
  "$(lane "[$(dep a direct:development patch),$(dep next direct:production patch)]" "$lock")"
check "extra file is deep review" "lane=deep-review" \
  "$(lane "[$(dep a direct:development patch)]" $'package.json\npnpm-workspace.yaml')"
check "workflow change is deep review" "lane=deep-review" \
  "$(lane "[$(dep actions/checkout direct:production major)]" '.github/workflows/ci.yml')"
check "empty dependency list is deep review" "lane=deep-review" "$(lane '[]' "$lock")"
check "empty file list is deep review" "lane=deep-review" \
  "$(lane "[$(dep a direct:development patch)]" '')"
sdep() { printf '{"dependencyName":"%s","dependencyType":"%s","updateType":"version-update:semver-%s","fixesAdvisory":true}' "$1" "$2" "$3"; }
check "security patch to an app dependency auto-merges" "lane=auto-merge" \
  "$(lane "[$(sdep next direct:production patch)]" "$lock")"
check "security patch to a sub-dependency auto-merges" "lane=auto-merge" \
  "$(lane "[$(sdep hono indirect patch)]" 'pnpm-lock.yaml')"
check "security patch says so" "1 of them fix a security advisory" \
  "$(lane "[$(sdep next direct:production patch)]" "$lock")"
check "security minor is deep review" "lane=deep-review" \
  "$(lane "[$(sdep next direct:production minor)]" "$lock")"
check "security patch grouped with a plain app patch is deep review" "lane=deep-review" \
  "$(lane "[$(sdep next direct:production patch),$(dep hono direct:production patch)]" "$lock")"
check "security patch with an extra file is deep review" "lane=deep-review" \
  "$(lane "[$(sdep next direct:production patch)]" $'package.json\npnpm-workspace.yaml')"

# --- dependabot-advisories.sh ---------------------------------------------
advfix=$(mktemp)
echo '{"next@16.4.1":["GHSA-a","GHSA-b"],"next@16.4.5":[],"hono@4.1.0":["GHSA-c"],"hono@4.1.1":["GHSA-c"]}' > "$advfix"
adv() { printf '%s' "$1" | ADVISORIES_FIXTURE="$advfix" ./dependabot-advisories.sh; }
vdep() { printf '{"dependencyName":"%s","prevVersion":"%s","newVersion":"%s"}' "$1" "$2" "$3"; }
check "an update that clears advisories is marked" '"fixesAdvisory":true' \
  "$(adv "[$(vdep next 16.4.1 16.4.5)]")"
check "an update that leaves the advisory open is not marked" '"fixesAdvisory":false' \
  "$(adv "[$(vdep hono 4.1.0 4.1.1)]")"
check "a package with no advisories is not marked" '"fixesAdvisory":false' \
  "$(adv "[$(vdep vitest 1.0.0 1.0.1)]")"
check "a missing old version is not marked" '"fixesAdvisory":false' \
  "$(adv '[{"dependencyName":"next","newVersion":"16.4.5"}]')"
check "each dependency is checked on its own" '"dependencyName":"hono","prevVersion":"4.1.0","newVersion":"4.1.1","fixesAdvisory":false' \
  "$(adv "[$(vdep next 16.4.1 16.4.5),$(vdep hono 4.1.0 4.1.1)]")"
check "a failed lookup is not marked" '"fixesAdvisory":false' \
  "$(printf '%s' "[$(vdep next 16.4.1 16.4.5)]" | ADVISORIES_FIXTURE=/nonexistent ./dependabot-advisories.sh 2>/dev/null)"
rm -f "$advfix"

# --- blockers-state.sh and last-factory-marker.sh ---------------------------
blk() { printf '%s' "$1" | ./blockers-state.sh | tr '\n' ' '; }
check "no blockers is clear" "clear" "$(blk '[]')"
check "completed blockers are clear" "clear" \
  "$(blk '[{"number":1,"state":"closed","state_reason":"completed"}]')"
check "a closed blocker with no reason is clear" "clear" "$(blk '[{"number":1,"state":"closed"}]')"
check "an open blocker waits" "waiting #2" \
  "$(blk '[{"number":1,"state":"closed","state_reason":"completed"},{"number":2,"state":"open"}]')"
check "an open blocker beats a not-planned one" "waiting #2" \
  "$(blk '[{"number":1,"state":"closed","state_reason":"not_planned"},{"number":2,"state":"open"}]')"
check "a not-planned blocker is stuck" "stuck #3" \
  "$(blk '[{"number":3,"state":"closed","state_reason":"not_planned"}]')"
check "a duplicate blocker is stuck" "stuck #4" \
  "$(blk '[{"number":4,"state":"closed","state_reason":"duplicate"}]')"

mark() { printf '%s' "$1" | ./last-factory-marker.sh; }
bot='"user":{"login":"github-actions[bot]"}'
check "newest bot marker wins" "released" \
  "$(mark "[{$bot,\"body\":\"<!-- factory:held-waiting -->\\nhi\"},{$bot,\"body\":\"<!-- factory:released -->\"}]")"
check "a marker from someone else is ignored" "held-waiting" \
  "$(mark "[{$bot,\"body\":\"<!-- factory:held-waiting -->\"},{\"user\":{\"login\":\"stranger\"},\"body\":\"<!-- factory:released -->\"}]")"
none=$(mark "[{$bot,\"body\":\"just a note\"}]")
check "a comment without a marker is ignored" "none" "${none:-none}"
none=$(mark '[]')
check "no comments gives nothing" "none" "${none:-none}"

echo
if [ "$fails" -gt 0 ]; then
  echo "$fails failed"
  exit 1
fi
echo "All passed"

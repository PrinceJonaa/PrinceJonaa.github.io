#!/usr/bin/env bash
# Publish only complete, verified assets. Never replace an existing published release.
set -euo pipefail
dir="${1:?download directory required}"
target="${2:?target commit required}"
export GH_REPO="${GITHUB_REPOSITORY:?GitHub repository required}"
cd "$dir"
sha="$(node -p 'require("./release.json").commit')"
version="$(node -p 'require("./release.json").version')"
[[ "$sha" =~ ^[a-f0-9]{40}$ && "$target" =~ ^[a-f0-9]{40}$ && "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+([-+][A-Za-z0-9.-]+)?$ ]]
tag="web-v${version}-${sha}"
archive="rhythmcut-web-${version}-${sha}.zip"
sha256sum -c SHA256SUMS.txt
if ! gh release view "$tag" --json isDraft > /tmp/rhythmcut-release-state.json; then
  gh release create "$tag" --target "$target" --draft --prerelease --title "RhythmCut web $version (${sha:0:12})" --notes "Static web build for source commit $sha. Extract to /rhythmcut/ on an HTTPS host or localhost; optional server features may require the hosted API. See SHA256SUMS.txt. This is a commit-specific prerelease, not a new semantic version."
  gh release view "$tag" --json isDraft > /tmp/rhythmcut-release-state.json
fi
if [[ "$(node -p 'require("/tmp/rhythmcut-release-state.json").isDraft')" == true ]]; then
  gh release upload "$tag" "$archive" SHA256SUMS.txt release.json release-info.json --clobber
fi
check="$(mktemp -d)"
trap 'rm -rf "$check"' EXIT
gh release download "$tag" --dir "$check" --pattern "$archive" --pattern SHA256SUMS.txt --pattern release.json --pattern release-info.json
(cd "$check"; sha256sum -c SHA256SUMS.txt; test "$(node -p 'require("./release.json").commit')" = "$sha"; test "$(node -p 'require("./release.json").version')" = "$version")
if [[ "$(node -p 'require("/tmp/rhythmcut-release-state.json").isDraft')" == true ]]; then
  gh release edit "$tag" --draft=false --prerelease
fi
echo "Verified release: $tag"

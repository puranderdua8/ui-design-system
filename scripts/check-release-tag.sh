#!/usr/bin/env bash
# Fails unless the release tag matches the version in a package.json:
#   @puranderdua/ui        v<version>
#   @puranderdua/tokens    tokens-v<version>
#   @puranderdua/elements  elements-v<version>
# Usage: scripts/check-release-tag.sh <tag> <path/to/package.json>
set -euo pipefail

TAG="${1:?usage: check-release-tag.sh <tag> <package.json>}"
PKG="${2:?usage: check-release-tag.sh <tag> <package.json>}"

NAME="$(node -p "require('./$PKG').name")"
VERSION="$(node -p "require('./$PKG').version")"

case "$NAME" in
  @puranderdua/ui) EXPECTED="v$VERSION" ;;
  @puranderdua/tokens) EXPECTED="tokens-v$VERSION" ;;
  @puranderdua/elements) EXPECTED="elements-v$VERSION" ;;
  *)
    echo "::error::No release tag is defined for $NAME. Nothing was published."
    exit 1
    ;;
esac

if [ "$TAG" != "$EXPECTED" ]; then
  echo "::error::Tag $TAG does not match $NAME version $VERSION (expected $EXPECTED). Nothing was published."
  exit 1
fi

echo "Tag $TAG matches $NAME version $VERSION."

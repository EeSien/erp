#!/bin/sh
set -eu

if ! git rev-parse --show-toplevel >/dev/null 2>&1; then
  printf '%s\n' 'Initialize or clone a Git repository first, then rerun this script.' >&2
  exit 1
fi

git config core.hooksPath .githooks
printf '%s\n' 'Git hooks enabled from .githooks.'
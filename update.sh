#!/usr/bin/env bash
# No automatic git pull or upstream binary download in this fork.
set -euo pipefail
cd "$(dirname "$0")"
echo 'Rebuilding the currently checked-out source. Back up the database before upgrades.'
exec bash ./install.sh

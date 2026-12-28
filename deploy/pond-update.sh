#!/bin/sh
# Pulls new commits and restarts the site. Runs as root from a systemd timer.
# The installed copy lives in /usr/local/sbin, so a push cannot change what runs as root.
set -eu
cd "${APP_DIR:-/opt/pond}"

git fetch --quiet origin main
new=$(git rev-parse origin/main)
[ "$(git rev-parse HEAD)" = "$new" ] && exit 0

# reset, not merge: this also follows a rewritten history. Ignored files (.env, .data) stay.
git reset --quiet --hard origin/main
systemctl restart pond
echo "updated to $new"

#!/bin/sh
# One-time setup, from /opt/pond: sudo bash deploy/install-autoupdate.sh
set -eu
cd "$(dirname "$0")"

install -m 755 pond-update.sh /usr/local/sbin/pond-update
install -m 644 pond-update.service pond-update.timer /etc/systemd/system/
systemctl daemon-reload
systemctl enable --now pond-update.timer
systemctl restart pond
systemctl start pond-update.service
echo "auto-update is on"

#!/usr/bin/env bash
# Restores the UFW config captured by harden-public-ports.sh and empties the DOCKER-USER allowlist.
# Usage: sudo bash rollback-public-ports.sh /root/firewall-backup-<stamp>
set -euo pipefail
[[ $EUID -eq 0 ]] || { echo "Run with sudo." >&2; exit 1; }
BACKUP=${1:?backup directory from harden-public-ports.sh}
[[ -d "$BACKUP/ufw" ]] || { echo "No ufw backup in $BACKUP" >&2; exit 1; }

rm -rf /etc/ufw
cp -a "$BACKUP/ufw" /etc/ufw
iptables -F DOCKER-USER 2>/dev/null || true
iptables -A DOCKER-USER -j RETURN 2>/dev/null || true
if grep -q "Status: active" "$BACKUP/ufw-status-before.txt" 2>/dev/null; then ufw reload; else ufw --force disable; fi
echo "Firewall restored from $BACKUP at $(date)"
ufw status verbose || true

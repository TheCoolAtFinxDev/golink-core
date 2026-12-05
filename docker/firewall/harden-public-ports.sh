#!/usr/bin/env bash
# Lock the server down so only these are reachable from the internet (public interface ens18):
#   22/tcp  SSH / SFTP
#   80/tcp  portals (Nginx Proxy Manager → HTTP→HTTPS)
#   443/tcp portals (Nginx Proxy Manager)
# Everything else — Postgres 5432 (pg) and 5437 (odoo-dtb), MariaDB 3309 (npm-db), the NPM admin UI 81,
# and host apps 3000/4003/4203/4301/8000 — stays reachable only locally and from Docker networks
# (NPM proxies to some host apps via the public IP / 172.18.0.1, which arrives on a Docker bridge,
# not ens18, so those sites keep working).
#
# Two layers are needed: UFW covers host processes, but Docker-published ports bypass UFW (they are
# DNAT'ed into FORWARD), so a DOCKER-USER allowlist is added to /etc/ufw/after.rules.
#
# Safety net: unless you run `sudo touch /run/golink-firewall-confirmed` within 5 minutes (after
# checking SSH + the portals still work from outside), the change rolls itself back.
#
# Usage: sudo bash harden-public-ports.sh
set -euo pipefail

PUB_IF=ens18
DOCKER_NETS=172.16.0.0/12
INTERNAL_TCP_PORTS=(81 3000 3309 4001 4002 4003 4011 4200 4203 4211 4301 5432 5437 8000)
CONFIRM_FILE=/run/golink-firewall-confirmed
ROLLBACK_AFTER=300

[[ $EUID -eq 0 ]] || { echo "Run with sudo." >&2; exit 1; }
ip link show "$PUB_IF" >/dev/null

STAMP=$(date +%Y%m%d-%H%M%S)
BACKUP=/root/firewall-backup-$STAMP
mkdir -p "$BACKUP"
cp -a /etc/ufw "$BACKUP/ufw"
iptables-save > "$BACKUP/iptables.v4"
ufw status verbose > "$BACKUP/ufw-status-before.txt" 2>&1 || true
rm -f "$CONFIRM_FILE"
echo "Backup: $BACKUP"

# --- Layer 1: UFW for host processes ---------------------------------------------------------
ufw default deny incoming
ufw default allow outgoing
ufw allow in on "$PUB_IF" to any port 22 proto tcp comment 'SSH/SFTP'
ufw allow in on "$PUB_IF" to any port 80,443 proto tcp comment 'portals via NPM'
ufw allow from "$DOCKER_NETS" comment 'Docker networks → host apps (NPM upstreams)'
# Explicit denies first in the list, so any older "allow" for these ports can't win.
ports_csv=$(IFS=,; echo "${INTERNAL_TCP_PORTS[*]}")
ufw insert 1 deny in on "$PUB_IF" to any port "$ports_csv" proto tcp comment 'internal-only services'

# --- Layer 2: DOCKER-USER allowlist for Docker-published ports --------------------------------
AFTER=/etc/ufw/after.rules
sed -i '/^# BEGIN GOLINK DOCKER-USER$/,/^# END GOLINK DOCKER-USER$/d' "$AFTER"
cat >> "$AFTER" <<EOF
# BEGIN GOLINK DOCKER-USER
*filter
:DOCKER-USER - [0:0]
-A DOCKER-USER -i $PUB_IF -m conntrack --ctstate RELATED,ESTABLISHED -j RETURN
-A DOCKER-USER -i $PUB_IF -p tcp -m conntrack --ctorigdstport 80 --ctdir ORIGINAL -j RETURN
-A DOCKER-USER -i $PUB_IF -p tcp -m conntrack --ctorigdstport 443 --ctdir ORIGINAL -j RETURN
-A DOCKER-USER -i $PUB_IF -j DROP
-A DOCKER-USER -j RETURN
COMMIT
# END GOLINK DOCKER-USER
EOF

if ufw status | grep -q "Status: active"; then ufw reload; else ufw --force enable; fi

echo
ufw status numbered
echo
iptables -S DOCKER-USER

# --- Auto-rollback unless confirmed ------------------------------------------------------------
ROLLBACK_SCRIPT="$(cd "$(dirname "$0")" && pwd)/rollback-public-ports.sh"
nohup bash -c "sleep $ROLLBACK_AFTER; if [ ! -f $CONFIRM_FILE ]; then bash '$ROLLBACK_SCRIPT' '$BACKUP' >> $BACKUP/auto-rollback.log 2>&1; fi" >/dev/null 2>&1 &

cat <<EOF

Applied. From OUTSIDE the server (e.g. your laptop), within $((ROLLBACK_AFTER / 60)) minutes:
  ssh still works:            ssh <you>@102.209.117.154
  portals still work:         https://transact.golink.co.ls  https://sandbox.transact.golink.co.ls  https://vetx.golink.co.ls  https://collect.golink.co.ls
  internal ports are closed:  nc -vz -w3 102.209.117.154 5432   (and 5437 3309 81 3000 8000 4301 4203 — all should time out)
Then keep it:                 sudo touch $CONFIRM_FILE
Otherwise it reverts automatically (or run: sudo bash $ROLLBACK_SCRIPT $BACKUP)
EOF

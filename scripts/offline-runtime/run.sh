#!/bin/sh
# HEAVEN-GeoIntel offline launcher for Linux and macOS.
#
# Runs the app entirely from this folder using the Node runtime bundled under
# runtime/. Nothing is installed and nothing is downloaded: the machine needs
# no internet and no system Node. All of the real logic lives in start.cjs, so
# this file only locates the bundled node and hands the script to it.
#
#   ./run.sh            start on port 3000 (or the next free port)
#   ./run.sh 8080       start on port 8080
#   PORT=8080 ./run.sh  same, via environment
#   HOSTNAME=127.0.0.1 ./run.sh   bind to loopback only (no LAN access)

set -e

DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
NODE="$DIR/runtime/bin/node"

if [ ! -x "$NODE" ]; then
  echo "[x] Bundled Node runtime not found at runtime/bin/node."
  echo "    This bundle is for a different OS/CPU, or it did not extract fully."
  exit 1
fi

exec "$NODE" "$DIR/start.cjs" "$@"

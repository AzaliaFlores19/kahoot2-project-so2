#!/usr/bin/env bash
set -euo pipefail

OUT="/tmp/evidencia_$(date +%F_%H%M).log"
echo "Guardando metricas en $OUT"

for _ in $(seq 1 60); do
  {
    echo "=== $(date -Is)"
    uptime
    free -h
    df -h /
    echo -n "conexiones TLS: "
    ss -tn state established '( sport = :443 )' | wc -l
    ps -eo pid,pcpu,pmem,comm --sort=-pcpu | head -8
  } >> "$OUT"
  sleep 5
done

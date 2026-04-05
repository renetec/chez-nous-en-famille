#!/usr/bin/env bash
set -euo pipefail

PORT="${1:-8082}"

cd "$(dirname "$0")"
echo "Chez Nous en Famille disponible sur http://127.0.0.1:${PORT}"
python3 -m http.server "${PORT}"

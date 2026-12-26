#!/usr/bin/env bash
# photos/images/** 를 Cloudflare R2 버킷(laja-photos)에 올립니다.
# 사용: CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=... ./scripts/upload-photos.sh [--local]
# --local: 로컬(wrangler dev)용 R2 저장소에 올립니다.
set -euo pipefail
cd "$(dirname "$0")/.."
MODE="--remote"; [ "${1:-}" = "--local" ] && MODE="--local"
find photos/images -type f | sort | while read -r f; do
  key="${f#photos/}"
  case "${f##*.}" in
    jpg|jpeg) ct=image/jpeg ;; png) ct=image/png ;; webp) ct=image/webp ;; svg) ct=image/svg+xml ;; *) continue ;;
  esac
  npx wrangler r2 object put "laja-photos/${key}" --file "$f" --content-type "$ct" $MODE >/dev/null
  echo "올림: ${key}"
done

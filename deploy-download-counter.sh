#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail

# Deploys the download counter Worker through Cloudflare's REST API.
# Termux cannot run wrangler because workerd has no android/arm64 build.
# Put credentials in ~/.config/zyvo/secrets/cloudflare.env (mode 600):
#   CLOUDFLARE_API_TOKEN=...
#   CLOUDFLARE_ACCOUNT_ID=...
# Optional:
#   DOWNLOAD_COUNTS_NAMESPACE_ID=...
#   CLOUDFLARE_WORKERS_SUBDOMAIN=...

ROOT="$(cd "$(dirname "$0")" && pwd)"
SCRIPT_NAME="elyasyy-download-counter"
SECRETS="${HOME}/.config/zyvo/secrets/cloudflare.env"
CACHE="${HOME}/.config/zyvo/secrets/cloudflare-download-counter.env"
if [ -f "$SECRETS" ]; then
  # shellcheck disable=SC1090
  . "$SECRETS"
fi
if [ -f "$CACHE" ]; then
  # shellcheck disable=SC1090
  . "$CACHE"
fi

: "${CLOUDFLARE_API_TOKEN:?Set CLOUDFLARE_API_TOKEN in $SECRETS}"
: "${CLOUDFLARE_ACCOUNT_ID:?Set CLOUDFLARE_ACCOUNT_ID in $SECRETS}"

api() {
  curl -sS --max-time 60 \
    -H "Authorization: Bearer ${CLOUDFLARE_API_TOKEN}" \
    "$@"
}

json_ok() {
  python3 -c 'import json,sys; d=json.load(sys.stdin); raise SystemExit(0 if d.get("success") else 1)' "$@"
}

if [ -z "${DOWNLOAD_COUNTS_NAMESPACE_ID:-}" ]; then
  echo "Creating KV namespace DOWNLOAD_COUNTS ..."
  ns_json="$(api -X POST "https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/storage/kv/namespaces" \
    -H "Content-Type: application/json" \
    --data '{"title":"DOWNLOAD_COUNTS"}')"
  DOWNLOAD_COUNTS_NAMESPACE_ID="$(printf '%s' "$ns_json" | python3 -c 'import json,sys; print(json.load(sys.stdin)["result"]["id"])')"
  mkdir -p "$(dirname "$CACHE")"
  printf 'DOWNLOAD_COUNTS_NAMESPACE_ID=%s\n' "$DOWNLOAD_COUNTS_NAMESPACE_ID" > "$CACHE"
  chmod 600 "$CACHE"
fi
echo "KV namespace: ${DOWNLOAD_COUNTS_NAMESPACE_ID}"

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
python3 - "$tmp/meta.json" "$DOWNLOAD_COUNTS_NAMESPACE_ID" <<'PY'
import json,sys
path,ns=sys.argv[1],sys.argv[2]
json.dump({
  "main_module": "download-counter-worker.js",
  "compatibility_date": "2026-05-01",
  "bindings": [{"type":"kv_namespace","name":"DOWNLOAD_COUNTS","namespace_id":ns}]
}, open(path,"w"))
PY

echo "Uploading Worker module ..."
up_json="$(api -X PUT "https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/workers/scripts/${SCRIPT_NAME}" \
  -F "metadata=@${tmp}/meta.json;type=application/json" \
  -F "download-counter-worker.js=@${ROOT}/download-counter-worker.js;type=application/javascript+module")"
printf '%s' "$up_json" | json_ok || { printf '%s\n' "$up_json"; exit 1; }

echo "Enabling workers.dev subdomain for ${SCRIPT_NAME} ..."
sub_json="$(api -X POST "https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/workers/scripts/${SCRIPT_NAME}/subdomain" \
  -H "Content-Type: application/json" \
  --data '{"enabled":true}')"
printf '%s' "$sub_json" | json_ok || { printf '%s\n' "$sub_json"; exit 1; }

if [ -n "${CLOUDFLARE_WORKERS_SUBDOMAIN:-}" ]; then
  SUB="$CLOUDFLARE_WORKERS_SUBDOMAIN"
else
  SUB="$(api "https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/workers/subdomain" | python3 -c 'import json,sys; d=json.load(sys.stdin); print(d.get("result",{}).get("subdomain") or "")')"
fi
if [ -z "$SUB" ]; then
  echo "Worker uploaded, but no workers.dev subdomain is set on the Cloudflare account."
  echo "Set CLOUDFLARE_WORKERS_SUBDOMAIN in $SECRETS and rerun."
  exit 2
fi

URL="https://${SCRIPT_NAME}.${SUB}.workers.dev"
echo "Worker URL: ${URL}"
if [ "${WIRE:-1}" = "1" ]; then
  python3 - "$ROOT/assets/download-stats.js" "$URL" <<'PY'
import sys
path,url=sys.argv[1],sys.argv[2]
s=open(path,encoding="utf-8").read()
import re
s2=re.sub(r"((?:const|var) COUNTER_API = ')[^']*(';)", r"\g<1>"+url+r"\g<2>", s, count=1)
if s2 == s:
    raise SystemExit("COUNTER_API pattern not found")
open(path,"w",encoding="utf-8").write(s2)
print("Wired", path)
PY
fi

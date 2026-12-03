# Download counter (staging)

## What this is
Real download-start counter for the 4 hub apps. GitHub Pages APK mirrors do **not** increment GitHub Release `download_count`, so counting is done by a small Worker endpoint that records a deduped start and redirects to the original APK URL.

## Files
- `download-counter-worker.js` - Cloudflare Worker. KV binding `DOWNLOAD_COUNTS`.
- `download-counter-worker.wrangler.toml` - Wrangler config template.
- `assets/download-stats.js` - frontend counter display + click routing.
- `index.html` / detail pages - counter UI + `data-app`/`data-apk` attributes.

## Deploy
### Termux / Android
`wrangler` cannot run here: `workerd` has no android/arm64 build and exits with `Unsupported platform: android arm64 LE`. Use the REST API script instead:

1. Create `~/.config/zyvo/secrets/cloudflare.env` (mode 600) with:
   ```
   CLOUDFLARE_API_TOKEN=...
   CLOUDFLARE_ACCOUNT_ID=...
   ```
2. Run `bash deploy-download-counter.sh`.
3. The script creates KV `DOWNLOAD_COUNTS`, uploads the Worker with the KV binding, enables workers.dev, and wires `assets/download-stats.js`.

### Wrangler (x64 Linux/macOS/Windows)
1. `npm i -g wrangler`
2. `wrangler login`
3. `wrangler kv namespace create DOWNLOAD_COUNTS` and put the id in `download-counter-worker.wrangler.toml`.
4. `wrangler deploy download-counter-worker.js --config download-counter-worker.wrangler.toml`
5. Set `COUNTER_API` in `assets/download-stats.js` to the deployed worker URL.

## Metric
- **Primary displayed metric:** `download_starts` - counted when `/d/:app` is hit with a valid random token and allowed target.
- **Optional:** `/complete/:app` accepts a completion signal (deduped separately), but the site intentionally does not send it: a click is not proof of a finished download. Only starts are shown.

## Privacy / safety
- No IP, device id, UA, or personal data stored. KV stores only numeric counters and short-lived dedupe keys (`seen:<kind>:<app>:<day>:<hash>`).
- Token is random client-local value; only a non-reversible hash is used in dedupe keys.
- Target redirect is allowlisted to `https://elyasyy23-lgtm.github.io` and `.apk` paths.
- No GitHub credentials in frontend.

## Limitations
- Counts download starts, not guaranteed completed downloads. Network interruption can still increment starts.
- Dedup is per token+app+day; clearing localStorage or new browser/device can count again.
- Adblock/privacy tools may block counter fetch; APK download link still works when `COUNTER_API` is placeholder/unconfigured.
- Existing `assets/apk-links.js` cache-busting (`?v=<tag>`) remains intact because the click handler uses the current `href`.

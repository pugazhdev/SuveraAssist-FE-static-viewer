# SuveraAssist — Share Viewer

Public, no-backend viewer for shared SuveraAssist meetings. Reads a meeting bundle directly from the owner's Google Drive at runtime (in the user's browser) and renders the full meeting view — summary, action items, transcript with Roman/Original toggle, audio playback.

```
share.suvera.app/?m=<drive_file_id>
```

The `<drive_file_id>` is the Drive id of the share-bundle JSON the SuveraAssist backend writes to the owner's Drive when sharing is enabled. Drive file ids are opaque ~30-char random strings, so URLs are non-enumerable.

## Architecture

```
Visitor's browser  ──fetch──►  google Drive (public file)
        │                            │
        └────── static HTML/JS ──────┘
                served by
              Cloudflare Pages
```

No backend, no database, no auth. Drive itself is the source of truth and the access-control gate — if the meeting owner disables sharing, Drive returns 403 to the visitor's fetch and the page shows "this share is currently disabled."

## One-time setup

### 1. Create a Google Cloud API key

1. Go to https://console.cloud.google.com → APIs & Services → Credentials → Create Credentials → API key
2. Click the new key → Restrict key
3. **Application restrictions:** HTTP referrers — add `https://suveraassist-share.pages.dev/*` (or your custom domain)
4. **API restrictions:** Restrict key → select **Google Drive API**
5. Save. Copy the API key value.

The Drive API itself needs to be enabled too: APIs & Services → Library → Google Drive API → Enable.

This API key can only fetch files that are explicitly marked "anyone with link can view" — safe to embed in client-side code.

### 2. Deploy to Cloudflare Pages

1. Push this `frontend-viewer/` directory to a GitHub repo (or use the Cloudflare CLI to deploy directly)
2. In the Cloudflare dashboard → Pages → Create a project → Connect Git
3. Build settings:
   - **Framework preset:** Next.js (Static HTML Export)
   - **Build command:** `npm run build`
   - **Build output directory:** `out`
   - **Root directory:** `frontend-viewer` (if this is a subdirectory of a monorepo)
4. Environment variables (in the Pages dashboard):
   - `NEXT_PUBLIC_DRIVE_API_KEY` = the key from step 1
5. Deploy. Your URL will be `https://<project-name>.pages.dev` — stable, never changes across redeploys.

### 3. Point the backend at this URL

In the SuveraAssist backend `.env`:

```
SHARE_VIEWER_BASE_URL=https://suveraassist-share.pages.dev
```

(If you set a custom domain, use that instead. The backend reads this value to construct the share URL it returns from `POST /meeting/{id}/share`.)

### 4. (Optional) Custom domain

In Cloudflare Pages → Custom domains → Set up. Add a CNAME on your domain pointing to the Pages project. Free TLS, free routing. Update `SHARE_VIEWER_BASE_URL` on the backend afterward.

## Local development

```bash
cd frontend-viewer
echo "NEXT_PUBLIC_DRIVE_API_KEY=your_key_here" > .env.local
npm install
npm run dev
```

Then open `http://localhost:3010/?m=<some_public_drive_file_id>`.

## Notes

- **Audio streams direct from Drive** — the `<audio src>` URL hits Drive's API endpoint with the API key. Drive serves the bytes with proper Content-Type + Range support for seeking.
- **Bundle parsing is forgiving** — the viewer copes with missing optional fields (no calendar event, no audio segments, etc.) by hiding the corresponding sections.
- **Revoked / disabled shares** produce a clean "This shared meeting is currently disabled" message rather than a generic error, because Drive returns 403 when a previously-public file has its public permission revoked.

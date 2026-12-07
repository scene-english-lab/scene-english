# Static Deployment

**Date:** 2026-12-07  
**Mode:** `output: "export"` — the app builds to plain HTML/CSS/JS in `out/`

## What changed

- `next.config.ts` now sets `output: "export"` and `trailingSlash: true`.
- `cacheComponents` / `partialPrefetching` were removed: Next 16 rejects PPR in
  export mode (`Invariant: PPR cannot be enabled in export mode`).
- The roleplay route handler was removed from the build. Its source is preserved
  at `docs/deploy-disabled/roleplay-route.ts.txt`. Roleplay was already out of the
  session plan; listening, shadowing, SRS, and word banks are unaffected.
- Both dynamic routes already had `generateStaticParams`, so all 137 scene pages and
  30 word-bank pages are emitted as static HTML.
- Progress still lives in the browser's `localStorage`; TTS still uses the phone's
  built-in `speechSynthesis`. There is no server, database, or external API at runtime.

## Build and preview locally

```bash
npm ci
npm run build
# out/ now contains index.html, 404.html, session/<id>/index.html, vocab/<id>/index.html
```

Windows Git Bash preview:

```bash
python -m http.server 8123 --directory out
```

Open `http://127.0.0.1:8123/`; deep links must include the trailing slash
(`/session/airport/`). Every static host below supports this automatically.

## Option A: Render Static Site (fastest free deploy)

1. Push the repository to GitHub (make sure the scene JSON files are committed).
2. In Render: **New → Static Site**, connect the repo.
3. Settings:
   - Build command: `npm ci && npm run build`
   - Publish directory: `out`
   - Environment: `NODE_VERSION=22`
4. Deploy. Render gives a free `https://<name>.onrender.com` URL.
   Static sites do not sleep; the free plan has a monthly bandwidth cap.
5. Open the URL on a phone. No domain or server purchase is needed.

## Option B: Tencent EdgeOne Pages (mainland-friendly)

1. Push the repository to GitHub/Gitee.
2. In the EdgeOne Pages console: **Create project → Import Git repository**.
3. Framework preset: Next.js (static export) or "Other".
   - Build command: `npm ci && npm run build`
   - Output directory: `out`
4. Deploy and use the free assigned subdomain.
   Verify the current free quota and mainland availability in the console.
5. If Git integration is unavailable, upload the local `out/` directory directly.

## Option C: GitHub Pages

Technically supported: the repository already includes
`.github/workflows/deploy-github-pages.yml` and `public/.nojekyll`.

**Caveat:** `*.github.io` is often slow or unreachable on mainland China mobile
networks. Use GitHub Pages only if the audience has reliable international access;
otherwise prefer Render or EdgeOne.

1. Make the repository public (free GitHub accounts can only publish Pages from
   public repositories).
2. Repository **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Push to `main` or `master`, or run the workflow manually. The workflow:
   - installs Node 22 and runs `npm ci`
   - computes `BASE_PATH` automatically
   - runs `npm run build`
   - uploads `out/` and deploys it
4. URLs:
   - Project site: `https://<user>.github.io/<repo>/`
   - User site repo `<user>.github.io`: `https://<user>.github.io/`
5. The workflow sets `BASE_PATH=/<repo>` for project sites and leaves it empty for
   `<user>.github.io`. Local builds default to the root path.
6. Free Pages limits are roughly 1 GB site size and 100 GB/month soft bandwidth;
   this export is about 16 MB.


## Notes

- Do not commit `.env.local`. No environment variables are required for the static app.
- `out/` is generated output; do not hand-edit it.
- To restore server-side roleplay later, remove `output: "export"`, restore
  `docs/deploy-disabled/roleplay-route.ts.txt` to `src/app/api/roleplay/route.ts`,
  and deploy to a Node host instead of a static host.
- Other static hosts (Netlify, Cloudflare Pages, GitHub Pages) accept the same
  `out/` directory, but their mainland accessibility is less reliable.

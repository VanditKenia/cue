# 07 — Deploy to Vercel (Windows) and check the live AI call

The app works with **no key at all** (cached AI text plus templates). The key only enables live Gemini text for moments the cache doesn't cover.

## Environment variables

| Name | Where | Required | What it does |
|---|---|---|---|
| `GEMINI_API_KEY` | Production and Preview | For live AI text | Server-side only, read in `api/narrate.ts`. Never prefix it with `VITE_` (that would put it in the browser bundle). |
| `SITE_URL` | Production and Preview | Recommended | Absolute site URL, e.g. `https://cue-yourname.vercel.app`. Used for the `og:image` link so WhatsApp and LinkedIn previews work. No trailing slash. If unset, the build uses Vercel's own production host. |
| `GEMINI_MODEL` | Production and Preview | No | Overrides the default model `gemini-3.5-flash-lite`. |
| `NARRATE_TIMEOUT_MS` | any | No | Server timeout for the Gemini call. Default 8000. |

## Steps (dashboard)

1. Get a key: open https://aistudio.google.com, choose **Get API key**, create one. Keep it private.
2. Push the repo to GitHub (`git push origin main`).
3. On https://vercel.com choose **Add New, Project**, import the repo. Vercel detects Vite. Keep **Build Command** `npm run build` and **Output Directory** `dist`.
4. Before the first deploy (or after, then redeploy), open the project, **Settings, Environment Variables**, and add:
   - `GEMINI_API_KEY` with your key. Tick **Production** and **Preview**. Leave Development unticked.
   - `SITE_URL` with your final URL. Tick **Production** and **Preview**.
5. Click **Deploy**. Environment variables only apply to **new** deployments, so if you added them afterwards open **Deployments**, the three dots on the latest one, **Redeploy**.

## Steps (CLI, PowerShell)

```
npm i -g vercel
vercel login
vercel link
vercel env add GEMINI_API_KEY production
vercel env add GEMINI_API_KEY preview
vercel env add SITE_URL production
vercel env add SITE_URL preview
vercel --prod
```

## Check the live call after deploying

0. Quick check first: open `https://YOUR-APP.vercel.app/api/health`. It should return `{"status":"ok","liveAI":true,"model":"gemini-3.5-flash-lite"}`. `liveAI:false` means `GEMINI_API_KEY` is not set for this environment (or you haven't redeployed). It never shows the key.

1. Call the function directly (PowerShell). Replace the URL:

   ```
   curl.exe -X POST https://YOUR-APP.vercel.app/api/narrate -H "content-type: application/json" -d "{\"task\":\"stakes\",\"level\":\"casual\",\"state\":{\"score\":141},\"facts\":[\"9 needed off 6 balls\"]}"
   ```

   | You see | Meaning |
   |---|---|
   | `{"text":"..."}` | Working. |
   | `{"error":"no_key"}` | `GEMINI_API_KEY` is not set for this environment, or you didn't redeploy. |
   | `{"error":"rate_limited"}` | Free quota or the per-IP limit (20 per minute). The app keeps working from cache and templates. |
   | `{"error":"timeout"}` | Gemini took longer than 8 s. The app falls back silently. |
   | `{"error":"upstream_error"}` | Gemini rejected the call (wrong model name or key). Check Vercel **Logs** for the short tag. |
   | HTML or 404 | The `api/` folder wasn't deployed. Check the project root is the repo root. |

2. Check the app uses it: open the site, press **Nerd**, scrub to an early chase ball that is **not** in the cache (for example over 3 of the chase), and watch **DevTools, Network** for a `narrate` request. A fresh sentence with the "✦ AI" tag means the live call worked.
3. Check the fallback: temporarily remove `GEMINI_API_KEY`, redeploy, and reload. The app should look the same, with no red errors in the Console. The catch-up summary may show a small "offline summary" label.
4. Check the OG image: paste the URL into WhatsApp. WhatsApp caches previews, so test a new URL (add `?v=2`).

## Test the function locally (optional)

`npm run dev` has no `/api` route, which is fine: the app uses the cache and templates. To run the real function locally:

```
vercel env pull .env.local
vercel dev
```

`.env.local` is ignored by git. Never commit it.

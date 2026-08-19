# InstaUpdate

A **completely free** Instagram metadata API. No accounts, no API keys, no paid plan.

Paste a public Instagram URL (or any public page). Get likes, comments, images, and Open Graph JSON.

```bash
curl "http://localhost:4321/api/v1/extract?url=https://www.instagram.com/p/SHORTCODE/"
```

## What you get

- Public `GET /api/v1/extract?url=` endpoint with CORS open
- Playground UI for preview cards + raw JSON
- Docs page with curl, JavaScript, and Python examples
- 60 requests / hour / IP on a public instance (fair use, not a paywall)
- 5-minute response cache
- SSRF guards (no localhost / private IPs)

This is **not** the official Instagram Graph API. It reads public Open Graph metadata.

The site is an [Astro](https://astro.build) app with React islands. The API is Astro server routes, so it deploys to Vercel as functions or self-hosts as a Node server.

## Run locally (free)

Needs **Node.js 24.x** (Vercel’s current default; Astro requires `>=22.12.0`).

```bash
npm install
npm run dev
```

Open [http://localhost:4321](http://localhost:4321).

```bash
npm run build
npm start
```

Production listens on `PORT` (default `4321`, Docker uses `3000`).

## API

| Method | Path | Auth |
| --- | --- | --- |
| `GET` | `/api/v1/extract?url={url}` | None |
| `GET` | `/api/v1/health` | None |

Successful extract:

```json
{
  "success": true,
  "data": {
    "url": "https://www.instagram.com/p/…",
    "title": "Name (@user) • Instagram",
    "username": "user",
    "likes": "163",
    "comments": "7",
    "image": "https://…",
    "description": "163 likes, 7 comments - user on…"
  },
  "meta": { "cached": false, "source": "direct" }
}
```

Rate-limit headers: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`.

Optional env:

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `4321` (prod) / `3000` (Docker) | Server port |
| `PUBLIC_SITE_URL` | `http://localhost:4321` | Canonical site URL |
| `RATE_LIMIT_PER_HOUR` | `60` | Fair-use cap |
| `MICROLINK_API_KEY` | unset | Optional fallback provider key |
| `META_ACCESS_TOKEN` | unset | Optional Meta app token for official Instagram oEmbed |

Instagram often serves a login wall instead of public Open Graph tags. When that happens the API returns `422` rather than fake homepage metadata. Other sites that publish OG tags work without extra config.

## Deploy

### Vercel (free)

Import the GitHub repo. Framework is Astro; Node is pinned to **24.x** via `package.json` `engines` (Vercel’s latest available runtime).

```json
"engines": { "node": "24.x" }
```

### Docker / any Node host

```bash
docker build -t instaupdate .
docker run -p 3000:3000 instaupdate
```

There is no Stripe, no auth provider, and no database.

## Python helper

```bash
python instagram_extractor.py
```

Points at the local API by default (`http://localhost:4321/api/v1/extract`).

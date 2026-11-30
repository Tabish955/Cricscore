# Cricline

**Cricket scores, clearly.** A responsive matchday desk built with Next.js, React and TypeScript.

[Website](https://cricline.vercel.app) · [API repository](https://github.com/Tabish955/CricketAPI) · [Security](SECURITY.md)

Follow live matches, browse results and fixtures, explore scorecards and player profiles, and keep favorite teams close—without creating an account.

## What’s inside

- **Match centre:** scorecards, commentary, squads and analytics when published by the provider.
- **Player profiles:** biography, career statistics and published team associations; undated associations do not imply current membership.
- **Competition archives:** season navigation, standings and explicitly attributed historical snapshots where available.
- **Personal matchday desk:** search, competition/format filters, compact view and browser-local favorites.
- **Resilient refresh:** bounded retries, background polling disabled, offline indicators and last-good data during transient failures.
- **Accessible foundations:** keyboard-operated tabs, skip navigation, visible focus, reduced-motion support and locally hosted fonts.

Coverage varies by competition, season and supplier. Missing data stays unavailable; it is never invented. Cricbuzz, ESPN/Cricinfo and CREX identities remain separate.

## Run locally

Use **Node.js 22.x** and npm. The committed lockfile is the reproducible dependency source.

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`. No API key is needed for the default public backend.

For a self-hosted compatible API, copy `.env.example` to `.env.local`:

```dotenv
CRICKET_API_BASE=https://cricketapi-beryl.vercel.app
```

This variable is server-only. Never put credentials in a `NEXT_PUBLIC_` variable or commit real `.env` files.

## Architecture

```text
Browser
  ├─ /api/cricket/* → validated GET-only proxy → CricketAPI
  ├─ /api/team-logo/feed?u=… → fixed HTTPS CDN allowlist
  └─ localStorage → favorites, saved team assets and display preferences
```

The browser uses relative same-origin routes. Cricket responses are `no-store`, with a 45-second upstream deadline and a 3 MiB body cap. The asset proxy rejects redirects, credentials, custom ports and unknown hosts; image bodies are capped at 200 KiB. Feed-supplied asset URLs are preserved, not guessed. React Query handles refresh/retry behavior; Zod validates API payloads before normalization.

| Location | Responsibility |
| --- | --- |
| `src/app` | Pages, layout and server proxy routes |
| `src/components` | Scoreboards, profiles, tables and interaction controls |
| `src/lib/api` | Allowlist, validation, normalization and API client |
| `tests` | Route, identity, parsing and UI regression tests |
| `public` | Approved local assets |
| `DESIGN.md` | Visual system and interaction guardrails |

## Quality gates

```sh
npm run typecheck
npm test
npm run build
npm audit
npm run design:audit
```

Tests use controlled responses/sample fixtures, not a claim of universal live coverage. Before release, verify a real live match, scorecard, player, historical season and missing-data state on desktop and mobile.

## Deploy to Vercel

1. Import this repository with the **Next.js** preset.
2. Select **Node.js 22.x**, matching `engines.node` and `.nvmrc`.
3. Use `npm ci` for installation and `npm run build` for the build. Leave the output directory at its framework default.
4. Set `CRICKET_API_BASE` only if replacing the default compatible API; redeploy after environment changes.
5. Check the preview before promoting, and retain the previous deployment for rollback.

### npm install-script policy

`allowScripts` explicitly approves the reviewed, locked `esbuild@0.28.2` binary setup script. The optional macOS-only `fsevents` install script is explicitly denied; the project does not require its native watcher for production. Reassess this choice if macOS development needs native file watching. Newer npm versions enforce this policy; older npm versions may not. Never enable every dependency’s scripts just to hide a warning. Review approvals whenever the lockfile changes.

### “Unknown env config cache-dir”

There is no repository `cache-dir` npm setting. If the warning persists, remove an injected `npm_config_cache_dir` / `NPM_CONFIG_CACHE_DIR` from Vercel Project Settings → Environment Variables (check each environment). Use npm’s supported `npm_config_cache` if a custom cache is genuinely needed. If Vercel itself injects it, contact Vercel support. A source change cannot remove a warning emitted by npm before the project’s install scripts run.

## Privacy and security

No application login, payments or analytics SDK is included. Favorites and preferences stay in the current browser; clearing site storage removes them. Hosting and upstream services still process requests. See [Privacy](https://cricline.vercel.app/privacy), [Terms](https://cricline.vercel.app/terms) and [SECURITY.md](SECURITY.md). Production firewall/rate limits, account security and hosting log retention require owner review; source checks do not certify the deployment.

## Contributing

Keep changes focused, include regression tests, and run the quality gates. Preserve provider namespaces, nullable fields, truthful coverage and the GET/no-store contract. Do not replace unavailable flags or crests with a different team’s asset. Report security issues privately rather than posting exploit details in public issues.

## Usage and rights

Educational, noncommercial project. Commercial use is prohibited. No general open-source license is granted merely because the repository is public; obtain the owner’s permission before reuse. Cricket data, player photographs, team marks and third-party dependencies remain subject to their respective owners’ rights and licenses. Cricline claims no affiliation with data providers or cricket organizations. Design-tool credits and licenses are retained in `.agents/skills`.

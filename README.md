<div align="center">

<img src="docs/media/cricline-wordmark.svg" alt="Cricline — Cricket scores, clearly." width="660" />

### The score. The session. The next ball.

A cricket matchday desk for following play, exploring the innings,<br />
and keeping your teams close—on desktop or mobile.

**[Open Cricline](https://cricline.vercel.app)** &nbsp; / &nbsp; [Explore the API](https://github.com/Tabish955/CricketAPI) &nbsp; / &nbsp; [Report a security issue](SECURITY.md)

![Next.js](https://img.shields.io/badge/Next.js-15-12263f?style=flat-square&logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-12263f?style=flat-square&logo=react&logoColor=61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-12263f?style=flat-square&logo=typescript)
![Node.js](https://img.shields.io/badge/Node.js-22.x-12263f?style=flat-square&logo=nodedotjs)

</div>

---

<img src="docs/media/matchday-desktop.png" alt="Cricline desktop matchday desk with match tabs, filters, featured scoreboard and competition navigation. Screenshot uses clearly labelled fictional sample data." width="1440" />

> **Historical interface preview:** these screenshots were recorded with fictional test fixtures. Demo mode has since been removed from the website; the current website requests real provider data only. The images are not current fixtures or live results.

## One desk. Every stage of the match.

| Follow play | Go deeper | Make it yours |
| :--- | :--- | :--- |
| Live scores, recent results and upcoming fixtures | Scorecards, ball-by-ball commentary and squads | Favorite matches and teams without an account |
| Featured live scoreboard and competition navigation | Match analytics and statistics where available | Search and filter by team, series, venue or format |
| Automatic refresh with visible freshness status | Player biographies, career stats and published team associations | Optional compact board and local timezone display |
| Last-good scores during transient network failures | Competition archives, season tables and rankings | Responsive layout, keyboard navigation and reduced-motion support |

**Coverage is explicit.** Available sections depend on the match and provider. Missing records remain unavailable rather than becoming invented zeroes. Cricbuzz, ESPN/Cricinfo and CREX identifiers stay separate; undated player team associations are not presented as verified current contracts. Historical snapshot tables retain their attribution.

## See the desk in motion

<img src="docs/media/matchday-tour.gif" alt="Recorded interface tour: switching from Live now to Results and Fixtures, then enabling Compact view. All screens use fictional sample data." width="896" />

*An actual four-state interface capture—not a simulation of live score updates. If the animation does not play, use the [desktop screenshot](docs/media/matchday-desktop.png).*

<details>
<summary><strong>View the mobile interface</strong></summary>
<br />
<img src="docs/media/matchday-mobile.png" alt="Cricline at a 390-pixel mobile viewport, with scrollable navigation, full-width match tabs, filters and the featured scoreboard. Sample mode is labelled at the top." width="390" />

Browser layout checks found no horizontal page overflow at 320, 390, 768 and 1440 pixels in the captured sample-mode matchboard state. This is not a claim that every page has been tested on every device.

</details>

## Built for the way cricket is followed

- **Scores first.** The featured match anchors the page; navigation and filters stay close to the board.
- **Freshness you can inspect.** Refresh status is visible, retries are bounded, and background tabs do not continue interval polling.
- **A useful failure state.** A failed refresh keeps the last successful data visible instead of replacing the whole desk with an error.
- **Local by default.** Favorites, cached team assets and display preferences use browser storage—not an account database.
- **Identity before decoration.** Feed-supplied marks are preserved; unavailable crests and flags are not replaced with another team’s identity.

## Run it locally

**Requirements:** Node.js **22.x**, npm and a compatible cricket API. The default backend needs no API key.

```sh
git clone https://github.com/Tabish955/Cricscore.git
cd Cricscore
npm ci
npm run dev
```

Open **http://localhost:3000**.

<details>
<summary><strong>Use a different API backend</strong></summary>

Copy `.env.example` to `.env.local`, then set the server-only origin:

```dotenv
CRICKET_API_BASE=https://cricketapi-beryl.vercel.app
```

Use a compatible CricketAPI deployment. Never put credentials in `NEXT_PUBLIC_` variables or commit real environment files. Production should use HTTPS; local development can target a local compatible server.

</details>

## Under the scoreboard

```text
Browser · React + TypeScript
    │
    ├── /api/cricket/* ─────── validated GET-only proxy ── CricketAPI
    │                                                      ├─ Cricbuzz
    │                                                      ├─ ESPN / Cricinfo
    │                                                      └─ CREX
    ├── /api/team-logo/feed ── fixed HTTPS image-host allowlist
    │
    └── browser storage ───── favorites · assets · preferences
```

| Layer | Implementation |
| :--- | :--- |
| Application | Next.js App Router, React 19, strict TypeScript |
| Server state | TanStack React Query; controlled refresh and retry behavior |
| Data boundary | Zod validation, provider-aware normalization and route/query allowlists |
| Visual system | Tailwind CSS, self-hosted Archivo and Barlow Condensed |
| Verification | Vitest, Testing Library, TypeScript and production builds |

Cricket responses use `no-store`, a **45-second upstream deadline** and a **3 MiB response cap**. The asset proxy uses a fixed HTTPS CDN allowlist, rejects redirects and credentials, and caps image responses at **200 KiB**. These controls are not substitutes for shared edge rate limits.

<details>
<summary><strong>Repository map</strong></summary>

```text
src/app/          Pages, layout and server proxy routes
src/components/   Matchboards, profiles, tables and interaction controls
src/lib/api/      API client, validation, allowlists and normalization
tests/            Route, identity, parsing and component regressions
public/           Approved local assets
docs/media/       README branding, screenshots and recorded interface tour
DESIGN.md         Visual direction and interaction guardrails
SECURITY.md       Responsible reporting and operational checklist
```

</details>

## Verify before shipping

```sh
npm run typecheck
npm test
npm run build
npm audit
```

`npm run design:audit` adds advisory design checks from the included local tooling. Automated hints do not replace checking the rendered interface.

Before release, inspect a real match, scorecard, player profile, archived season and missing-data state. Fixture tests and sample-mode screenshots do not prove universal live-provider coverage.

## Deploy

1. Import the repository into **Vercel** using the **Next.js** preset.
2. Select **Node.js 22.x** to match `package.json` and `.nvmrc`.
3. Install with `npm ci`; build with `npm run build`. Keep the framework’s default output directory.
4. Set `CRICKET_API_BASE` only when using another compatible backend.
5. Verify the preview before promotion. Retain the previous deployment for rollback.

<details>
<summary><strong>Install-script approvals and Vercel warnings</strong></summary>

The committed `allowScripts` policy approves the reviewed, locked `esbuild@0.28.2` binary setup script. The optional macOS-only `fsevents` native install script is denied. Reassess approvals when the lockfile changes; older npm versions may not enforce the newer policy. Do not approve every dependency just to hide a warning.

There is no repository `cache-dir` npm setting. If npm reports **“Unknown env config cache-dir”**, inspect Vercel environment settings for `npm_config_cache_dir` / `NPM_CONFIG_CACHE_DIR`. The supported custom-cache setting is `npm_config_cache`. If the platform injects the unsupported variable, contact Vercel support: project install scripts cannot prevent a warning emitted before they run.

</details>

## Contribute without breaking the score

Keep pull requests focused and include regression tests. Preserve provider namespaces, nullable fields, truthful coverage and the GET/no-store API contract. Never infer a club’s nationality or replace an unavailable asset with a different team’s mark. Run the verification commands before opening a pull request.

For vulnerabilities, follow [SECURITY.md](SECURITY.md) rather than publishing exploit details in public issues.

---

<div align="center">

<img src="docs/media/cricline-icon.svg" alt="Cricline cricket-ball icon" width="40" />

**[cricline.vercel.app](https://cricline.vercel.app)**

[Privacy](https://cricline.vercel.app/privacy) · [Terms](https://cricline.vercel.app/terms) · [Security](SECURITY.md)

</div>

Cricket data, player photographs and team marks belong to their respective owners. No affiliation or endorsement is claimed. Public repository access does not grant rights to third-party data or artwork; see the applicable terms and dependency licenses. Design-tool credits and licenses remain in `.agents/skills`.

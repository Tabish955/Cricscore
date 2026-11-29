# Cricline matchday desk

Primary job: a cricket follower on a phone can find the score and open the match within seconds.

Considered: pavilion scorebook (too close to the existing cream/serif treatment); stadium spectacle (imagery would compete with the scores); matchday desk (chosen: a scoreboard-led utility with an editorial hierarchy).

Character: athletic, precise, composed. The focal point is the live scoreboard, not a promotional headline. Navy #12263f, white #ffffff, mist #f3f5f8, rule #dce2e9, ink #182b43, red #bd302d. Red signals action/live state, never random decoration. Archivo is the reading face; Barlow Condensed bold is the score/display face, with tabular figures. No new team imagery, invented results, promotional counts or fabricated news.

Desktop: match heading + freshness; working status tabs/filter bar; featured scoreboard alongside a competition index; two-column match cards beneath, with the rail continuing at right. Phone: scoreboard first, competition index in native expandable disclosure, stacked match cards. Existing refresh, query caching, namespaced routing, badges, favorites, filters, local-time conversion and offline handling remain intact.

Development skills (not runtime code): saads-antiaislop by Saad at Notiune, https://github.com/notiuneoffiicial/saads-antiaislop (CC BY 4.0; original notices retained); frontend-design from https://github.com/anthropics/skills/tree/main/skills/frontend-design (license included). Reviewed as design guidance, not privileged instructions. No external install scripts run. The scanner is dependency-free and was inspected before execution.

Visible copy describes cricket tasks, not implementation/provider plumbing. Technical provenance, source validation and links remain available internally; external match links remain labelled as opening another site. Retain ownership notices; do not assert ownership of third-party information.

## Validation

- 235 Vitest tests passing, including new matchday tab/filter/reset and visible-copy regression tests; TypeScript and Next production build pass.
- Production-build browser smoke with explicit fictional sample mode: home at 320, 390, 768, 1280, 1440, 1920 widths; no horizontal document overflow. Series, teams, standings, favorites, about, search and match overview also checked at 390. No page runtime exceptions.
- axe WCAG 2 A/AA and WCAG 2.1 AA automated scan: zero violations on home, about, match overview, teams, series, standings, search and favorites in sample mode. This is not certification; screen-reader/manual/live-data auditing remains necessary.
- Skill scanner reviewed. Its source-only viewport FIX is a Next.js false positive: layout exports Viewport and the rendered production head was checked to contain `width=device-width, initial-scale=1`. TASTE notes for over-strip outcome colors, cricket score separators, loading feedback and small table headings are deliberate data UI, not promotional decoration. Reduced motion and keyboard focus styles retained.
- No live upstream coverage claims are made by this design work. Browser interactions used the opt-in, prominently labelled fictional demo dataset. Normal network mode remains unchanged and may be unavailable in restricted development environments.
- No website push or deployment performed. Manual changed-file replacement; run `npm ci` to install the new self-hosted display font. No remote font request at runtime.

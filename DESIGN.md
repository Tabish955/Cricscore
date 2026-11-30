# Cricline design direction

## Job
Help a cricket fan on a phone find the score, open the correct match and follow the next ball without losing context.

## Direction
Scoreboard precision, not a marketing landing page. Navy ink `#12263f`, cool paper `#f3f5f8`, white surfaces, slate borders `#dce2e9` and cricket-ball red `#bd302d`. Red signals live play, selection and deliberate actions; it is not a decorative wash. Barlow Condensed carries the scoreboard voice; self-hosted Archivo carries controls and prose. Numbers use tabular figures.

The featured live match is the anchor. The rest of the board is quieter, with competition navigation alongside on desktop and below on phones. Compact view is optional and stored locally; it reduces spacing, never coverage. Mobile navigation scrolls without widening the page. Matchday tabs keep full touch targets and keyboard navigation. Focus remains visible and motion respects reduced-motion preferences.

## Alternatives considered
- A photographic stadium hero: rejected because it pushes real scores below the fold.
- A dense financial-terminal grid: rejected as too cramped for mobile and long team names.
- A scoreboard-led matchday desk: retained because it supports the primary task and the existing brand.

## Design references and tooling
Local guidance: `frontend-design` and `saads-antiaislop` in `.agents/skills`, including their licenses and credits. The latter credits Unslop (https://github.com/heydamir/unslop) and Hallmark (https://github.com/nutlope/hallmark). These are advisory design references, not runtime dependencies or security guarantees. Run `npm run design:audit` for automated hints; manually assess contrast, keyboard flow and real mobile screenshots before release.

## Guardrails
No fake live counts, fabricated records, stock crests, generic hero gradients or new external scripts. Provider IDs stay namespaced. A missing value is unavailable, not zero. An undated player team list is history/association, not a verified current contract. Keep flags compact and rectangular.

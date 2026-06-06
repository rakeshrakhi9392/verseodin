# Verseodin Trial — Submission

## Setup

```bash
git clone <repo-url>
cd verseodin-trial-2026
nvm use          # Node 22 per .nvmrc
npm install
npm run seed     # generates public/visits.json + public/monitoring-events.json
npm run dev      # http://localhost:3000
```

Both seed files are `.gitignore`'d — regenerate with `npm run seed` on a fresh clone. The seed is deterministic (fixed RNG seed, fixed end date `2026-06-03`).

---

## What I built

### Feature 1 — AI Traffic Dashboard (`/traffic`)

A single-page dashboard showing which AI bots visited the site over the last 90 days, rendered from ~100,000 seeded visit records. The page loads `/visits.json`, runs a single O(n) aggregation pass to build a `day × bot` count matrix, and stores that struct in state — nothing is recomputed on render or legend toggle. The stacked bar chart renders 90 bars (one per day) with a custom tooltip showing per-bot counts and a bold total. Clicking a legend pill toggles that bot's series by rebuilding a pre-aggregated day × bot matrix (~90 days × 7 bots = ~630 cells). The toggle path never reprocesses the original ~100k visit records and remains independent of dataset size. Top Pages and Top Crawlers panels each show 8 rows with background-fill bars. All four states are handled: loading skeleton (shape-matched to prevent layout jump), error with Retry, empty, and "all bots hidden" inline message. Color map is defined once in `lib/traffic/constants.ts` and consumed identically by chart, legend, tooltip, and crawler avatars.

What's not included: the optional date-range filter (7d/30d/90d) and the optional Web Worker — both carry zero penalty per the spec and were cut to stay in the time budget.

### Feature 2 — Action Centre (`/actions`)

A triage queue built on top of ~200 raw `MonitoringEvent` records. A pure `deriveActions()` function turns the raw events into 15–30 `Action` cards using a rules-table pattern — adding a fifth event type is a one-row config change, not a refactor. Severity thresholds are documented below. Cards are displayed in a responsive grid with Severity and Action-type filters that compose in real time. Accept/Dismiss moves cards between Active and Dismissed tabs with live counter updates. State persists to `localStorage` under `actionCentre.v1`; on reload, derived actions are merged with persisted statuses so accepted/dismissed cards survive. A brief skeleton gates the card list until hydration completes — no flash of empty or wrong state. Fetch failures show an explicit error with Retry instead of the empty-state message.

#### Action derivation rules

Each handler lives in `lib/actions/derive.ts`. Action ids are a djb2 hash of the sorted `source_event_ids`, so the same input events always produce the same ids. After all handlers run, actions are sorted by severity (high → low) then `created_at` desc, and capped at 30 cards total.

**`reddit_competitor_mention` → `reddit`:** Events are grouped by `thread_url` (the seed repeats threads). Per thread, severity uses `max(upvotes) + max(comment_count)`: ≥ 200 → high, ≥ 50 → medium, else low. The title comes from the thread with the highest combined engagement signal. Only the top 8 threads by severity/recency are kept — Reddit is high-signal but noisy, so capping prevents it from crowding out other action types.

**`citation_missed` → `content`:** Events are clustered by normalized prompt (`trim` + `toLowerCase`) so whitespace/case variants roll up together; the display title uses the first event's original prompt string. Severity is driven by cluster size: ≥ 5 events → high, ≥ 3 → medium, else low. All clusters are kept (frequency is the signal) and compete for slots in the global 30-card cap. Rationale: repeated misses on the same prompt are a content-gap pattern worth one consolidated action.

**`article_published_with_competitors` → `outreach`:** Events are grouped by `article_url`; the representative event per URL is the one with the highest `estimated_monthly_traffic`. Groups are ranked by that traffic figure before building actions, so the top-5 slice is a true reach ranking. Severity: ≥ 50,000 monthly readers → high, ≥ 8,000 → medium, else low. Outreach is justified because a high-traffic article mentioning competitors but not you is a direct pitch opportunity.

**`competitor_cited_instead` → `reddit` / `outreach` / `content`:** Events are grouped by `competitor_brand`; the most prominent event per brand is the one with the lowest citation `position`. Severity: position 1 → high, ≤ 3 → medium, else low. Action type follows `source_type`: `article` → outreach, `reddit` → reddit, `youtube` → content. Top 4 brands by severity/position are kept. The action verb in the description changes per type (pitch the author, engage with the thread, or create competing content).

---

## What I cut and why

| Cut | Reason |
|---|---|
| Date-range filter (7d / 30d / 90d) on `/traffic` | Explicitly optional per spec ("Zero penalty for skipping"). Cutting it freed time for cleaner core implementation and the README. |
| Web Worker for aggregation | Optional per spec. The single-pass aggregation already comfortably hits the <500ms budget on the main thread. |
| Mobile polish below 640px | Spec says "wrap chart in overflow-x: auto, call it done." Done. |
| Undo on Accept/Dismiss | Optional stretch feature. Card movement + counter update is sufficient feedback per spec. |
| Bulk dismiss low-severity | Optional stretch feature. |
| Animations | Spec explicitly disallows animation libraries and says to keep CSS transitions minimal. `isAnimationActive={false}` on all chart bars prevents jank on legend toggle. |

---

## AI tool usage

**Tool used:** Cursor (with Claude) — as a code-writing assistant only.

**What I owned end-to-end:** Every product decision, architectural choice, and tradeoff in this submission was made by me. That includes how to structure the aggregation pipeline, the rules-table pattern for `deriveActions()`, severity heuristics and per-type caps, the localStorage merge strategy, what to cut from scope, and how each feature should behave against the spec. Cursor did not drive those discussions — I did.

**What Cursor did:** Translate my decisions into code. I directed each task explicitly — file layout, data shapes, component boundaries, perf constraints — and Cursor generated the initial implementation. Its role was limited to typing: scaffolding files, writing Recharts boilerplate, producing first drafts of components and handlers.

**My review process:** I read and reviewed every block of generated code before accepting it. Nothing went in unchecked. Where Cursor's output didn't match my intent or the spec, I rewrote or corrected it myself. Examples:

- **`aggregateVisits()`** — I designed the single-pass O(n) approach and the `day × bot` matrix; I verified the loop logic, the `timestamp.slice(0, 10)` optimization, and `botsOrdered` sort order after Cursor wrote the draft.
- **`allHidden` guard** — Cursor's first version used `BOT_NAMES.length`; I caught that and fixed it to `activeBots.length === 0`.
- **`deriveActions()`** — I decided the grouping keys, severity thresholds, and per-type caps; I reviewed the clustering logic against the seed data to confirm 15–30 cards.
- **localStorage merge** — I designed the merge-on-load flow; I traced the hydration path manually to confirm no flash of wrong state.
- **README and `PERFORMANCE.md`** — I wrote the substance; Cursor helped format and draft prose that I edited to match my voice and decisions.

**What I spot-checked and kept as-is:** Tailwind utility classes, Recharts prop names, and TypeScript types on the custom tooltip — low-risk boilerplate where the generated output matched standard patterns.

**Bottom line:** Cursor accelerated implementation, while architectural decisions, tradeoffs, validation, and final code review remained my responsibility. The architecture, the judgments, and the final code are mine.

---

## What I'd do in week 2

- **Date-range filter** — the `dailyMatrix` is already keyed by `YYYY-MM-DD`; slicing the `days` array to the last 7/30/90 entries is a one-line change that would unlock the full filter UX.
- **Web Worker aggregation** — move `aggregateVisits()` into a Worker so the 100k-row JSON parse + loop doesn't block the main thread at all, improving TTI on slower machines.
- **Per-bot sparklines** — a small 30-day sparkline inside each Top Crawlers row would let the user see trend direction at a glance without toggling the chart.
- **robots.txt recommendations** — if a bot shows a spike or a new bot appears, surface an inline recommendation ("consider adding Perplexity-User to robots.txt if you want to block training crawls").
- **Persist filter state** across reloads on the Action Centre, and add undo (5-second window) on Accept/Dismiss.

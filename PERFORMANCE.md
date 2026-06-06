# Performance Notes — AI Traffic Dashboard

## Budget targets

| Metric | Budget | Approach |
|---|---|---|
| Initial aggregation | < 500 ms | Single O(n) pass over 100k rows |
| Legend toggle re-render | < 150 ms | O(days × bots) = 630 ops, not O(numVisits) |
| Time-to-interactive | < 2 s (dev, cold) | No blocking work on main thread before first paint |

## How we hit the budgets

### Aggregate once, read many times

`aggregateVisits()` in `lib/traffic/aggregate.ts` makes a **single `for` loop** over the 100,000 `AiVisit` rows. In that loop it simultaneously builds three structures:

- **`dailyMatrix`** — a `Map<YYYY-MM-DD, Record<BotName, number>>` (90 entries × 7 bots). This is the chart's data source.
- **`botTotals`** — a flat `Record<BotName, number>` for the legend order and Top Crawlers panel.
- **`pageMap`** — a `Map<path, number>` for the Top Pages panel.

After the single pass the function sorts the day keys, derives `botsOrdered` (bots by total desc), and sorts the page map. The resulting `TrafficData` struct is stored in component state once and never re-computed.

### Legend toggle is O(days × bots), not O(visits)

When a user clicks a legend pill, React's `useState` updates `disabledBots: Set<BotName>`. The `useMemo` in `TrafficChart` rebuilds `chartData[]` by mapping over the 90 pre-aggregated day rows and the 7 bots — **630 iterations total**. At no point is the original 100k-row array touched again. 


### No `new Date()` in the hot loop

Extracting the date key uses `timestamp.slice(0, 10)` rather than constructing a `Date` object per row, avoiding 100k object allocations in the aggregation pass.

### `isAnimationActive={false}` on Recharts `Bar`

Recharts ships with enter animations enabled by default. Disabling them (`isAnimationActive={false}`) prevents a full SVG repaint on every legend toggle, keeping re-renders fast and jank-free.

### Skeleton prevents layout jump

`TrafficSkeleton` mirrors the exact dimensions of the loaded layout (chart `min-h-[380px]`, 7 legend pills, 8 panel rows). When data arrives the DOM swaps in-place with no height shift.

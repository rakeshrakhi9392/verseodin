import type { AiVisit, BotName } from "@/lib/types";
import { BOT_NAMES } from "@/lib/types";
import { classifyBot } from "@/lib/traffic/classify";

export interface TrafficData {
  /** YYYY-MM-DD → per-bot visit counts for that day */
  dailyMatrix: Map<string, Record<BotName, number>>;
  /** Sorted date strings for x-axis (ascending) */
  days: string[];
  /** Per-bot totals across the full range */
  botTotals: Record<BotName, number>;
  /** Bot names sorted descending by total — stable legend/stack order */
  botsOrdered: BotName[];
  /** Top pages sorted descending by total visit count */
  pageTotals: [string, number][];
  totalVisits: number;
  pageCount: number;
}

/**
 * Single O(n) pass over 100k AiVisit rows.
 * Builds dailyMatrix, botTotals, and pageTotals in one loop.
 * Never called again after initial load — all UI reads from this struct.
 */
export function aggregateVisits(visits: AiVisit[]): TrafficData {
  const dailyMatrix = new Map<string, Record<BotName, number>>();
  const botTotals = Object.fromEntries(BOT_NAMES.map((b) => [b, 0])) as Record<
    BotName,
    number
  >;
  const pageMap = new Map<string, number>();
  let totalVisits = 0;

  for (const visit of visits) {
    const bot = classifyBot(visit.user_agent);
    if (!bot) continue;

    totalVisits++;
    // slice(0,10) avoids constructing a Date object per row
    const day = visit.timestamp.slice(0, 10);

    // Daily matrix
    let dayRow = dailyMatrix.get(day);
    if (!dayRow) {
      dayRow = Object.fromEntries(BOT_NAMES.map((b) => [b, 0])) as Record<
        BotName,
        number
      >;
      dailyMatrix.set(day, dayRow);
    }
    dayRow[bot]++;

    // Bot totals
    botTotals[bot]++;

    // Page totals
    pageMap.set(visit.page_path, (pageMap.get(visit.page_path) ?? 0) + 1);
  }

  const days = [...dailyMatrix.keys()].sort();

  const botsOrdered = [...BOT_NAMES].sort(
    (a, b) => botTotals[b] - botTotals[a],
  );

  const pageTotals = [...pageMap.entries()].sort((a, b) => b[1] - a[1]);

  return {
    dailyMatrix,
    days,
    botTotals,
    botsOrdered,
    pageTotals,
    totalVisits,
    pageCount: pageMap.size,
  };
}

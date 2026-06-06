import type { BotName } from "@/lib/types";
import { BOT_COLORS, BOT_META } from "@/lib/traffic/constants";
import { PanelCard } from "./PanelCard";
import { RankedBarRow } from "./RankedBarRow";

const TOP_N = 8;

interface TopCrawlersProps {
  botTotals: Record<BotName, number>;
  botsOrdered: BotName[];
  empty?: boolean;
}

export function TopCrawlers({ botTotals, botsOrdered, empty }: TopCrawlersProps) {
  const rows = botsOrdered.filter((b) => botTotals[b] > 0).slice(0, TOP_N);
  const maxCount = rows[0] ? botTotals[rows[0]] : 1;

  return (
    <PanelCard title="Top Crawlers">
      {empty || rows.length === 0 ? (
        <p className="py-2 text-sm text-gray-500">No crawlers to show.</p>
      ) : (
        <div className="flex flex-col">
          {rows.map((bot) => {
            const count = botTotals[bot];
            const widthPct = (count / maxCount) * 100;
            const { display, parent, initial } = BOT_META[bot];
            const color = BOT_COLORS[bot];
            return (
              <RankedBarRow
                key={bot}
                fillWidthPct={widthPct}
                fillColor={`${color}26`}
                left={
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full text-[9px] font-bold leading-none text-white"
                      style={{ backgroundColor: color }}
                      aria-hidden="true"
                    >
                      {initial}
                    </span>
                    <span className="min-w-0 truncate text-xs leading-5 text-gray-800">
                      <span className="font-medium">{display}</span>{" "}
                      <span className="text-gray-500">({parent})</span>
                    </span>
                  </div>
                }
                right={count.toLocaleString()}
              />
            );
          })}
        </div>
      )}
    </PanelCard>
  );
}

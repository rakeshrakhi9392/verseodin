import { PanelCard } from "./PanelCard";
import { RankedBarRow } from "./RankedBarRow";

const TOP_N = 8;

interface TopPagesProps {
  pageTotals: [string, number][];
  empty?: boolean;
}

export function TopPages({ pageTotals, empty }: TopPagesProps) {
  const rows = pageTotals.slice(0, TOP_N);
  const maxCount = rows[0]?.[1] ?? 1;

  return (
    <PanelCard title="Top Pages">
      {empty || rows.length === 0 ? (
        <p className="py-2 text-sm text-gray-500">No pages to show.</p>
      ) : (
        <div className="flex flex-col">
          {rows.map(([path, count]) => {
            const widthPct = (count / maxCount) * 100;
            return (
              <RankedBarRow
                key={path}
                fillWidthPct={widthPct}
                left={
                  <span className="block truncate font-mono text-xs leading-5 text-gray-800">
                    {path}
                  </span>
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

"use client";

import { useMemo, useLayoutEffect, useRef, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { BotName } from "@/lib/types";
import { BOT_COLORS, BOT_META } from "@/lib/traffic/constants";
import type { TrafficData } from "@/lib/traffic/aggregate";

interface TrafficChartProps {
  data: Pick<TrafficData, "dailyMatrix" | "days" | "botsOrdered">;
  disabledBots: Set<BotName>;
}

// Tick interval: label every N days where N = floor(barCount / 12)
function buildTickInterval(dayCount: number): number {
  return Math.max(1, Math.floor(dayCount / 12));
}

function formatAxisDate(dateStr: string): string {
  // dateStr = "YYYY-MM-DD"
  const [, month, day] = dateStr.split("-");
  const monthNames = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  return `${parseInt(day)} ${monthNames[parseInt(month) - 1]}`;
}

function formatTooltipDate(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00Z");
  const weekday = date.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });
  const day = date.toLocaleDateString("en-US", { day: "numeric", timeZone: "UTC" });
  const month = date.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
  const year = date.toLocaleDateString("en-US", { year: "numeric", timeZone: "UTC" });
  return `${weekday}, ${day} ${month} ${year}`;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: { dataKey: string; value: number }[];
  label?: string;
  botsOrdered: BotName[];
  disabledBots: Set<BotName>;
}

function CustomTooltip({
  active,
  payload,
  label,
  botsOrdered,
  disabledBots,
}: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  const valueByBot = new Map(
    payload.map((p) => [p.dataKey as BotName, p.value]),
  );

  // Stable global legend order: smallest total at top, largest at bottom.
  const entries = [...botsOrdered]
    .reverse()
    .filter((bot) => !disabledBots.has(bot))
    .map((bot) => ({ bot, value: valueByBot.get(bot) ?? 0 }))
    .filter((e) => e.value > 0);

  const total = entries.reduce((s, e) => s + e.value, 0);

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-lg">
      <p className="mb-2 text-xs font-semibold text-gray-700">
        {formatTooltipDate(label as string)}
      </p>
      <div className="space-y-1">
        {entries.map(({ bot, value }) => (
          <div key={bot} className="flex items-center gap-2 text-xs">
            <span
              className="inline-block h-2 w-2 flex-shrink-0 rounded-full"
              style={{ backgroundColor: BOT_COLORS[bot] }}
            />
            <span className="text-gray-600">{BOT_META[bot].display}</span>
            <span className="ml-auto pl-3 font-medium text-gray-900">
              {value.toLocaleString()}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-2 border-t border-gray-100 pt-2 text-xs font-bold text-gray-900">
        Total: {total.toLocaleString()}
      </div>
    </div>
  );
}

export function TrafficChart({ data, disabledBots }: TrafficChartProps) {
  const { dailyMatrix, days, botsOrdered } = data;
  const activeBots = botsOrdered.filter((b) => !disabledBots.has(b));
  const allHidden = activeBots.length === 0;
  const containerRef = useRef<HTMLDivElement>(null);
  const [chartSize, setChartSize] = useState<{ width: number; height: number } | null>(
    null,
  );

  // O(days × bots) — 90 × 7 = 630 ops, not O(numVisits)
  const chartData = useMemo(() => {
    return days.map((day) => {
      const row = dailyMatrix.get(day);
      const entry: Record<string, number | string> = { date: day };
      for (const bot of botsOrdered) {
        entry[bot] = disabledBots.has(bot) ? 0 : (row?.[bot] ?? 0);
      }
      return entry;
    });
  }, [days, dailyMatrix, botsOrdered, disabledBots]);

  const tickInterval = buildTickInterval(days.length);

  // Measure container before mounting ResponsiveContainer (avoids width/height -1 warning).
  useLayoutEffect(() => {
    if (allHidden) {
      setChartSize(null);
      return;
    }

    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const { width, height } = el.getBoundingClientRect();
      if (width > 0 && height > 0) {
        setChartSize({ width, height });
      }
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [allHidden]);

  return (
    <div
      ref={containerRef}
      className="relative min-h-[380px] max-h-[600px] w-full"
      style={{ height: "45vh", minHeight: 380, maxHeight: 600 }}
    >
      {allHidden ? (
        <div className="flex h-full min-h-[380px] items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50">
          <p className="text-sm text-gray-500">
            All bots hidden.{" "}
            <span className="font-medium">
              Click a legend item to show data.
            </span>
          </p>
        </div>
      ) : chartSize ? (
        <ResponsiveContainer
          width={chartSize.width}
          height={chartSize.height}
          minWidth={0}
        >
          <BarChart
            data={chartData}
            margin={{ top: 8, right: 12, left: 4, bottom: 4 }}
            barCategoryGap="15%"
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#e5e7eb"
            />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11, fill: "#6b7280" }}
              tickLine={false}
              axisLine={{ stroke: "#e5e7eb" }}
              interval={tickInterval - 1}
              tickFormatter={formatAxisDate}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "#6b7280" }}
              tickLine={false}
              axisLine={false}
              width={48}
              tickFormatter={(v: number) =>
                v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v)
              }
            />
            <Tooltip
              content={
                <CustomTooltip
                  botsOrdered={botsOrdered}
                  disabledBots={disabledBots}
                />
              }
            />
            {/* Always mount all bars in botsOrdered to keep stack order stable on toggle */}
            {botsOrdered.map((bot) => (
              <Bar
                key={bot}
                dataKey={bot}
                stackId="stack"
                fill={BOT_COLORS[bot]}
                isAnimationActive={false}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      ) : null}
    </div>
  );
}

"use client";

import { useState } from "react";
import type { BotName } from "@/lib/types";
import type { TrafficData } from "@/lib/traffic/aggregate";
import { LegendStrip } from "./LegendStrip";
import { TrafficChart } from "./TrafficChart";
import { TopPages } from "./TopPages";
import { TopCrawlers } from "./TopCrawlers";

interface TrafficDashboardProps {
  data: TrafficData;
}

const DAYS_IN_RANGE = 90;

export function TrafficDashboard({ data }: TrafficDashboardProps) {
  const { dailyMatrix, days, botTotals, botsOrdered, pageTotals, totalVisits, pageCount } = data;
  const [disabledBots, setDisabledBots] = useState<Set<BotName>>(new Set());

  function handleToggle(bot: BotName) {
    setDisabledBots((prev) => {
      const next = new Set(prev);
      if (next.has(bot)) {
        next.delete(bot);
      } else {
        next.add(bot);
      }
      return next;
    });
  }

  const activeBotCount = botsOrdered.filter((b) => botTotals[b] > 0).length;

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-5 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-4">
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
          AI Traffic
        </h1>
        <p className="mt-0.5 text-sm text-gray-500">
          {totalVisits.toLocaleString()} visits from {activeBotCount} bot
          {activeBotCount !== 1 ? "s" : ""} across {pageCount} page
          {pageCount !== 1 ? "s" : ""}, last {DAYS_IN_RANGE} days
        </p>
      </div>

      {/* Legend + Chart */}
      <section className="mb-5 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-100 px-4 py-3">
          <LegendStrip
            botsOrdered={botsOrdered}
            disabledBots={disabledBots}
            onToggle={handleToggle}
          />
        </div>
        {/* <640px: allow horizontal scroll on chart */}
        <div className="overflow-x-auto px-2 pb-3 pt-1 sm:overflow-visible sm:px-4 sm:pb-4">
          <div className="min-w-[480px] sm:min-w-0">
            <TrafficChart
              data={{ dailyMatrix, days, botsOrdered }}
              disabledBots={disabledBots}
            />
          </div>
        </div>
      </section>

      {/* Bottom panels */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <TopPages pageTotals={pageTotals} />
        <TopCrawlers botTotals={botTotals} botsOrdered={botsOrdered} />
      </div>
    </div>
  );
}

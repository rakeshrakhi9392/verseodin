"use client";

import { useEffect, useState, useCallback } from "react";
import type { AiVisit } from "@/lib/types";
import { aggregateVisits, type TrafficData } from "@/lib/traffic/aggregate";
import { TrafficDashboard } from "@/components/traffic/TrafficDashboard";
import { TrafficEmpty } from "@/components/traffic/TrafficEmpty";
import { TrafficSkeleton } from "@/components/traffic/TrafficSkeleton";

type PageState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "empty" }
  | { status: "loaded"; data: TrafficData };

export default function TrafficPage() {
  const [state, setState] = useState<PageState>({ status: "loading" });

  const load = useCallback(async () => {
    setState({ status: "loading" });
    try {
      const res = await fetch("/visits.json");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const visits: AiVisit[] = await res.json();
      // Aggregate once — never re-run on toggle or render.
      // classifyBot() runs inside aggregateVisits; unmatched UAs are dropped.
      const data = aggregateVisits(visits);
      if (data.totalVisits === 0) {
        setState({ status: "empty" });
        return;
      }
      setState({ status: "loaded", data });
    } catch {
      setState({ status: "error" });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (state.status === "loading") {
    return <TrafficSkeleton />;
  }

  if (state.status === "error") {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center">
        <p className="text-base font-medium text-gray-800">
          Couldn&apos;t load traffic data.
        </p>
        <p className="text-sm text-gray-500">Try refreshing the page.</p>
        <button
          type="button"
          onClick={load}
          className="mt-2 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
        >
          Retry
        </button>
      </div>
    );
  }

  if (state.status === "empty") {
    return <TrafficEmpty />;
  }

  return <TrafficDashboard data={state.data} />;
}

"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import type { Action, ActionType, Severity, MonitoringEvent } from "@/lib/types";
import { deriveActions } from "@/lib/actions/derive";
import { mergeWithStorage, saveActions } from "@/lib/actions/storage";
import { ActionCard } from "./ActionCard";
import { ActionsSkeleton } from "./ActionsSkeleton";

// ─── plan banner ──────────────────────────────────────────────────────

function PlanBanner() {
  return (
    <div className="border-b border-amber-200 bg-amber-50 px-4 py-2.5 sm:px-6">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4">
        <p className="text-xs text-amber-800">
          You&apos;re on the Explore plan — tracking 10 prompts with ChatGPT only
        </p>
        <button
          type="button"
          onClick={(e) => e.preventDefault()}
          className="flex-shrink-0 rounded-md border border-amber-300 bg-white px-3 py-1 text-xs font-medium text-amber-800 transition-colors hover:bg-amber-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-500"
        >
          See plans
        </button>
      </div>
    </div>
  );
}

// ─── constants ────────────────────────────────────────────────────────

const SEVERITY_OPTIONS: { value: Severity | "all"; label: string }[] = [
  { value: "all", label: "All severities" },
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
];

const ALL_TYPE_OPTIONS: Record<ActionType, string> = {
  reddit: "Reddit",
  outreach: "Outreach",
  content: "Content",
};

// ─── main component ───────────────────────────────────────────────────

type LoadState = "loading" | "error" | "ready";

export function ActionCentre() {
  // ── state ────────────────────────────────────────────────────────
  const [actions, setActions] = useState<Action[]>([]);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [severityFilter, setSeverityFilter] = useState<Severity | "all">("all");
  const [typeFilter, setTypeFilter] = useState<ActionType | "all">("all");
  const [activeTab, setActiveTab] = useState<"active" | "dismissed">("active");
  const [storageUnavailable, setStorageUnavailable] = useState(false);

  // ── boot: fetch → derive → merge with localStorage ───────────────
  const load = useCallback(async () => {
    setLoadState("loading");
    try {
      const res = await fetch("/monitoring-events.json");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const events: MonitoringEvent[] = await res.json();
      const derived = deriveActions(events);
      const { actions: merged, storageError } = mergeWithStorage(derived);
      setActions(merged);
      setStorageUnavailable(storageError);
      setLoadState("ready");
    } catch {
      setActions([]);
      setLoadState("error");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // ── accept / dismiss ─────────────────────────────────────────────
  const updateStatus = useCallback(
    (id: string, status: "accepted" | "dismissed") => {
      setActions((prev) => {
        const next = prev.map((a) => (a.id === id ? { ...a, status } : a));
        if (!saveActions(next)) {
          setStorageUnavailable(true);
        }
        return next;
      });
    },
    [],
  );

  const handleAccept = useCallback(
    (id: string) => updateStatus(id, "accepted"),
    [updateStatus],
  );
  const handleDismiss = useCallback(
    (id: string) => updateStatus(id, "dismissed"),
    [updateStatus],
  );

  // ── type options derived from loaded actions ─────────────────────
  const typeOptions = useMemo(() => {
    const presentTypes = [...new Set(actions.map((a) => a.type))].sort() as ActionType[];
    return presentTypes.map((t) => ({ value: t, label: ALL_TYPE_OPTIONS[t] ?? t }));
  }, [actions]);

  // ── derived lists (single source of truth) ───────────────────────
  const filteredActions = useMemo(
    () =>
      actions.filter(
        (a) =>
          (severityFilter === "all" || a.severity === severityFilter) &&
          (typeFilter === "all" || a.type === typeFilter),
      ),
    [actions, severityFilter, typeFilter],
  );

  const activeFiltered = useMemo(
    () => filteredActions.filter((a) => a.status === "active"),
    [filteredActions],
  );
  const dismissedFiltered = useMemo(
    () => filteredActions.filter((a) => a.status !== "active"),
    [filteredActions],
  );

  const activeCount = activeFiltered.length;
  const dismissedCount = dismissedFiltered.length;

  // ── filter reset ─────────────────────────────────────────────────
  function clearFilters() {
    setSeverityFilter("all");
    setTypeFilter("all");
  }

  const hasFilters = severityFilter !== "all" || typeFilter !== "all";

  // ── "all dismissed" vs "filtered out" distinction ────────────────
  // We need to know if there are active items at all (ignoring filters)
  // to show the right empty state copy.
  const totalActive = useMemo(
    () => actions.filter((a) => a.status === "active").length,
    [actions],
  );

  // ── render ───────────────────────────────────────────────────────
  if (loadState === "loading") {
    return <ActionsSkeleton />;
  }

  if (loadState === "error") {
    return (
      <div className="min-h-screen bg-gray-50">
        <PlanBanner />
        <div className="mx-auto flex min-h-[60vh] max-w-[1280px] flex-col items-center justify-center gap-3 px-4 py-16 text-center sm:px-6">
          <p className="text-base font-medium text-gray-800">
            Couldn&apos;t load monitoring data.
          </p>
          <p className="text-sm text-gray-500">Try refreshing the page.</p>
          <button
            type="button"
            onClick={load}
            className="mt-2 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-gray-900"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const visibleCards =
    activeTab === "active" ? activeFiltered : dismissedFiltered;

  const actionCountLabel =
    activeCount === 1 ? "1 new action" : `${activeCount} new actions`;

  return (
    <div className="min-h-screen bg-gray-50">
      <PlanBanner />

      <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6">
        {/* Storage-unavailable notice */}
        {storageUnavailable && (
          <div className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-800">
            Couldn&apos;t save your changes — they won&apos;t persist if you reload.
          </div>
        )}

        {/* Page title + subtitle */}
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-gray-900">Actions</h1>
          <p className="mt-1 text-sm text-gray-500">
            Prioritized recommendations to improve AI visibility, performance, and coverage.
          </p>
        </div>

        {/* Filter row — right-aligned, wraps on narrow viewports */}
        <div className="mb-6 flex flex-wrap items-center justify-end gap-3">
          <div className="flex items-center gap-2">
            <label
              htmlFor="severity-filter"
              className="text-xs font-medium text-gray-500"
            >
              Severity
            </label>
            <select
              id="severity-filter"
              value={severityFilter}
              onChange={(e) =>
                setSeverityFilter(e.target.value as Severity | "all")
              }
              className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-400"
            >
              {SEVERITY_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="type-filter"
              className="text-xs font-medium text-gray-500"
            >
              Action type
            </label>
            <select
              id="type-filter"
              value={typeFilter}
              onChange={(e) =>
                setTypeFilter(e.target.value as ActionType | "all")
              }
              className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-400"
            >
              <option value="all">All types</option>
              {typeOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* AI Suggestions section header */}
        <div className="mb-4">
          <h2 className="text-base font-semibold text-gray-900">
            AI Suggestions
          </h2>
          <p className="mt-0.5 text-sm text-gray-500">
            Promptwatch detected {actionCountLabel} from your recent monitoring data.
          </p>
        </div>

        {/* Tab strip */}
        <div className="mb-6 border-b border-gray-200">
          <nav className="-mb-px flex gap-6" role="tablist" aria-label="Action status">
            {(["active", "dismissed"] as const).map((tab) => {
              const count = tab === "active" ? activeCount : dismissedCount;
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab)}
                  className={`border-b-2 pb-3 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-400 ${
                    isActive
                      ? "border-gray-900 text-gray-900"
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                >
                  {tab === "active" ? "Active" : "Dismissed"}{" "}
                  <span
                    className={`ml-1 rounded-full px-1.5 py-0.5 text-xs font-semibold ${
                      isActive
                        ? "bg-gray-900 text-white"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Card list or empty state */}
        <div role="tabpanel" aria-label={activeTab === "active" ? "Active actions" : "Dismissed actions"}>
        {visibleCards.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleCards.map((action) => (
              <ActionCard
                key={action.id}
                action={action}
                onAccept={handleAccept}
                onDismiss={handleDismiss}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            tab={activeTab}
            hasFilters={hasFilters}
            totalActive={totalActive}
            onClearFilters={clearFilters}
          />
        )}
        </div>
      </div>
    </div>
  );
}

// ─── empty state ──────────────────────────────────────────────────────

interface EmptyStateProps {
  tab: "active" | "dismissed";
  hasFilters: boolean;
  totalActive: number;
  onClearFilters: () => void;
}

function EmptyState({
  tab,
  hasFilters,
  totalActive,
  onClearFilters,
}: EmptyStateProps) {
  if (tab === "dismissed") {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 bg-white py-16 text-center">
        <p className="text-sm text-gray-500">Nothing here yet.</p>
      </div>
    );
  }

  // Active tab — distinguish "filtered out" vs "genuinely empty"
  if (hasFilters && totalActive > 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 bg-white py-16 text-center">
        <p className="text-sm font-medium text-gray-700">
          No actions match these filters
        </p>
        <button
          type="button"
          onClick={onClearFilters}
          className="mt-3 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-gray-400"
        >
          Clear filters
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-dashed border-gray-300 bg-white py-16 text-center">
      <p className="text-sm text-gray-500">All caught up — no active actions.</p>
    </div>
  );
}

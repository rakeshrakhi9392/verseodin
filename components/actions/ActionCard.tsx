import { MessageSquare, Send, FileText } from "lucide-react";
import type { Action, ActionType, Severity } from "@/lib/types";

interface ActionCardProps {
  action: Action;
  onAccept: (id: string) => void;
  onDismiss: (id: string) => void;
}

// ─── helpers ─────────────────────────────────────────────────────────

function relativeDate(iso: string): string {
  const now = Date.now();
  const then = new Date(iso).getTime();
  const hours = (now - then) / (1000 * 60 * 60);
  if (hours < 24) return "today";
  if (hours < 48) return "yesterday";
  return `${Math.floor(hours / 24)}d ago`;
}

// ─── sub-components ───────────────────────────────────────────────────

const TYPE_CONFIG: Record<
  ActionType,
  { label: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  reddit: { label: "Reddit", Icon: MessageSquare },
  outreach: { label: "Outreach", Icon: Send },
  content: { label: "Content", Icon: FileText },
};

function TypeChip({ type }: { type: ActionType }) {
  const { label, Icon } = TYPE_CONFIG[type];
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs font-medium text-gray-600">
      <Icon className="h-3 w-3 flex-shrink-0" />
      {label}
    </span>
  );
}

const SEVERITY_CONFIG: Record<
  Severity,
  { label: string; className: string }
> = {
  high: { label: "High", className: "bg-red-100 text-red-700" },
  medium: { label: "Medium", className: "bg-amber-100 text-amber-700" },
  low: { label: "Low", className: "bg-gray-100 text-gray-600" },
};

function SeverityBadge({ severity }: { severity: Severity }) {
  const { label, className } = SEVERITY_CONFIG[severity];
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${className}`}
    >
      {label}
    </span>
  );
}

// ─── main component ───────────────────────────────────────────────────

export function ActionCard({ action, onAccept, onDismiss }: ActionCardProps) {
  const isDismissed = action.status !== "active";

  return (
    <div className="flex min-h-[220px] flex-col rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-opacity">
      {/* Top row: type chip + severity badge */}
      <div className="mb-3 flex items-start justify-between gap-2">
        <TypeChip type={action.type} />
        <SeverityBadge severity={action.severity} />
      </div>

      {/* Title */}
      <p className="mb-1.5 line-clamp-3 text-sm font-semibold text-gray-900">
        {action.title}
      </p>

      {/* Description */}
      <p className="line-clamp-3 flex-1 text-xs leading-relaxed text-gray-500">
        {action.description}
      </p>

      {/* Bottom row */}
      <div className="mt-4 flex items-center justify-between gap-2">
        <span className="flex-shrink-0 text-xs text-gray-400">
          {relativeDate(action.created_at)}
        </span>

        {isDismissed ? (
          // Status pill for dismissed cards (read-only)
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
              action.status === "accepted"
                ? "bg-green-50 text-green-700"
                : "bg-gray-100 text-gray-500"
            }`}
          >
            {action.status === "accepted" ? "✓ Accepted" : "✕ Dismissed"}
          </span>
        ) : (
          // Accept + Dismiss buttons for active cards
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onAccept(action.id)}
              className="rounded-md bg-gray-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-gray-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-gray-900"
            >
              Accept
            </button>
            <button
              type="button"
              onClick={() => onDismiss(action.id)}
              className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-gray-400"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

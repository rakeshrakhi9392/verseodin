// Loading skeleton — dimensions match the loaded state to prevent layout jump.
export function TrafficSkeleton() {
  return (
    <div className="mx-auto max-w-[1400px] px-4 py-5 sm:px-6 lg:px-8">
      {/* Header skeleton */}
      <div className="mb-4">
        <div className="h-7 w-32 animate-pulse rounded bg-gray-200" />
        <div className="mt-2 h-4 w-80 animate-pulse rounded bg-gray-200" />
      </div>

      {/* Chart card skeleton */}
      <div className="mb-5 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 7 }).map((_, i) => (
              <div
                key={i}
                className="h-8 w-28 animate-pulse rounded-full bg-gray-100"
              />
            ))}
          </div>
        </div>
        <div className="px-4 pb-4 pt-1">
          <div className="min-h-[380px] animate-pulse rounded-lg bg-gray-100" />
        </div>
      </div>

      {/* Bottom panels skeleton */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <PanelSkeleton />
        <PanelSkeleton />
      </div>
    </div>
  );
}

function PanelSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="border-b border-gray-100 px-3 py-2.5 sm:px-4">
        <div className="h-4 w-24 animate-pulse rounded bg-gray-200" />
      </div>
      <div className="space-y-0 px-1 py-1 sm:px-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex items-center justify-between gap-3 px-2 py-2.5">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <div className="h-5 w-5 flex-shrink-0 animate-pulse rounded-full bg-gray-100" />
              <div className="h-3.5 flex-1 animate-pulse rounded bg-gray-100" />
            </div>
            <div className="h-3.5 w-12 flex-shrink-0 animate-pulse rounded bg-gray-100" />
          </div>
        ))}
      </div>
    </div>
  );
}

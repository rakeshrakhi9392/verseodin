// Loading skeleton — dimensions match the loaded state to prevent layout jump.
export function ActionsSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Plan banner skeleton */}
      <div className="border-b border-gray-200 bg-white px-4 py-2.5 sm:px-6">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between">
          <div className="h-4 w-72 animate-pulse rounded bg-gray-200" />
          <div className="h-7 w-20 animate-pulse rounded-md bg-gray-200" />
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6">
        {/* Title skeleton */}
        <div className="mb-6">
          <div className="h-8 w-28 animate-pulse rounded bg-gray-300" />
          <div className="mt-2 h-4 w-96 animate-pulse rounded bg-gray-200" />
        </div>

        {/* Filter row skeleton */}
        <div className="mb-6 flex justify-end gap-3">
          <div className="h-9 w-32 animate-pulse rounded-md bg-gray-200" />
          <div className="h-9 w-36 animate-pulse rounded-md bg-gray-200" />
        </div>

        {/* Section header skeleton */}
        <div className="mb-4">
          <div className="h-5 w-32 animate-pulse rounded bg-gray-200" />
          <div className="mt-1 h-4 w-64 animate-pulse rounded bg-gray-200" />
        </div>

        {/* Tab strip skeleton */}
        <div className="mb-6 flex gap-6 border-b border-gray-200">
          <div className="h-9 w-24 animate-pulse rounded-t bg-gray-200" />
          <div className="h-9 w-28 animate-pulse rounded-t bg-gray-100" />
        </div>

        {/* Card grid skeleton — 6 cards matching min-h-[220px] */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}

function CardSkeleton() {
  return (
    <div className="flex min-h-[220px] flex-col rounded-xl border border-gray-200 bg-white p-4">
      {/* Top row: type chip + severity badge */}
      <div className="mb-3 flex items-center justify-between">
        <div className="h-6 w-24 animate-pulse rounded-full bg-gray-100" />
        <div className="h-6 w-16 animate-pulse rounded-full bg-gray-100" />
      </div>
      {/* Title */}
      <div className="mb-2 space-y-1.5">
        <div className="h-4 w-full animate-pulse rounded bg-gray-200" />
        <div className="h-4 w-4/5 animate-pulse rounded bg-gray-200" />
      </div>
      {/* Description */}
      <div className="mt-1 space-y-1.5">
        <div className="h-3 w-full animate-pulse rounded bg-gray-100" />
        <div className="h-3 w-full animate-pulse rounded bg-gray-100" />
        <div className="h-3 w-3/4 animate-pulse rounded bg-gray-100" />
      </div>
      {/* Bottom row */}
      <div className="mt-auto flex items-center justify-between pt-4">
        <div className="h-3 w-14 animate-pulse rounded bg-gray-100" />
        <div className="flex gap-2">
          <div className="h-7 w-16 animate-pulse rounded-md bg-gray-200" />
          <div className="h-7 w-16 animate-pulse rounded-md bg-gray-100" />
        </div>
      </div>
    </div>
  );
}

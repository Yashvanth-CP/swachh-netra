export function StatSkeleton({ count = 4 }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="animate-pulse rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm"
        >
          <div className="h-3 w-24 rounded bg-[#E2E8F0]" />
          <div className="mt-3 h-7 w-16 rounded bg-[#E2E8F0]" />
        </div>
      ))}
    </div>
  )
}

export function CardListSkeleton({ count = 3 }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="flex animate-pulse flex-col overflow-hidden rounded-lg border border-[#E2E8F0] bg-white shadow-sm sm:flex-row"
        >
          <div className="h-40 w-full bg-[#E2E8F0] sm:h-32 sm:w-44" />
          <div className="flex-1 space-y-3 p-4">
            <div className="h-3 w-20 rounded bg-[#E2E8F0]" />
            <div className="h-5 w-3/4 rounded bg-[#E2E8F0]" />
            <div className="h-3 w-1/2 rounded bg-[#E2E8F0]" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function TableSkeleton({ rows = 6 }) {
  return (
    <div className="animate-pulse overflow-hidden rounded-lg border border-[#E2E8F0] bg-white shadow-sm">
      <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] p-4">
        <div className="h-4 w-48 rounded bg-[#E2E8F0]" />
      </div>
      <div className="divide-y divide-[#E2E8F0]">
        {Array.from({ length: rows }).map((_, idx) => (
          <div key={idx} className="flex items-center gap-4 p-4">
            <div className="h-4 w-20 rounded bg-[#E2E8F0]" />
            <div className="h-4 flex-1 rounded bg-[#E2E8F0]" />
            <div className="h-5 w-24 rounded-full bg-[#E2E8F0]" />
          </div>
        ))}
      </div>
    </div>
  )
}

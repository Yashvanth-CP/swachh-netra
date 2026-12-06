import { ChevronLeft, ChevronRight } from 'lucide-react'

function Pagination({ page, pages, total, limit, onPageChange }) {
  if (!total || pages <= 1) return null

  const start = (page - 1) * limit + 1
  const end = Math.min(total, page * limit)

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-white px-4 py-3 text-sm shadow-sm">
      <p className="text-xs text-[#64748B]">
        Showing <span className="font-semibold text-[#1E293B]">{start}</span>–
        <span className="font-semibold text-[#1E293B]">{end}</span> of{' '}
        <span className="font-semibold text-[#1E293B]">{total}</span>
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex items-center gap-1 rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#1E293B] transition duration-150 hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Previous
        </button>

        <span className="text-xs font-medium text-[#64748B]">
          Page {page} of {pages}
        </span>

        <button
          type="button"
          disabled={page >= pages}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex items-center gap-1 rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#1E293B] transition duration-150 hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}

export default Pagination

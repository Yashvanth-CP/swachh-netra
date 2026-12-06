function StatCard({ label, value, icon: Icon, hint, tone = 'green' }) {
  const toneClasses = {
    green: 'bg-[#F0FDF4] text-[#15803D]',
    red: 'bg-[#FEE2E2] text-[#B91C1C]',
    amber: 'bg-[#FEF9C3] text-[#A16207]',
    blue: 'bg-[#EFF6FF] text-[#2563EB]',
    slate: 'bg-[#F1F5F9] text-[#475569]',
  }

  return (
    <div className="rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-[#64748B]">
            {label}
          </p>
          <p className="mt-2 text-2xl font-bold text-[#1E293B]">{value}</p>
          {hint && <p className="mt-1 text-xs text-[#64748B]">{hint}</p>}
        </div>
        {Icon && (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
              toneClasses[tone] || toneClasses.green
            }`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  )
}

export default StatCard

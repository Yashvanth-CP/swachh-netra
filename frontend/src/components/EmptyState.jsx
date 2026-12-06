function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-[#E2E8F0] bg-white px-6 py-12 text-center shadow-sm">
      {Icon && (
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#F0FDF4] text-[#15803D]">
          <Icon className="h-6 w-6" />
        </div>
      )}
      <h3 className="text-base font-semibold text-[#1E293B]">{title}</h3>
      {description && (
        <p className="mt-1 max-w-md text-sm text-[#64748B]">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export default EmptyState

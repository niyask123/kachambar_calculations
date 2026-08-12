export default function FlexRowTabLabel({ icon: Icon, label, shortLabel = label }) {
  return (
    <span className="flex flex-col items-center justify-center gap-1 sm:flex-row sm:gap-2">
      <Icon size={18} className="shrink-0 sm:w-4 sm:h-4" aria-hidden />
      <span className="tab-label-short text-[11px] leading-tight sm:hidden">{shortLabel}</span>
      <span className="tab-label-long hidden sm:inline truncate">{label}</span>
    </span>
  )
}

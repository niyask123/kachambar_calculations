export default function PageHeader({ title, subtitle, children }) {
  return (
    <div className="flex flex-col gap-4 min-w-0">
      <div className="min-w-0">
        <h2 className="mobile-page-title sm:text-2xl font-bold text-slate-900">{title}</h2>
        {subtitle && (
          <p className="text-xs sm:text-sm text-slate-500 mt-1 break-words">{subtitle}</p>
        )}
      </div>
      {children && (
        <div className="flex flex-col sm:flex-row flex-wrap gap-3 w-full min-w-0">
          {children}
        </div>
      )}
    </div>
  )
}

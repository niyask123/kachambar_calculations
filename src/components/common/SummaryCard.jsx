import { motion } from 'framer-motion'
import { formatCurrency, formatPercent } from '../../utils/formatters'

const colorMap = {
  brand: 'from-brand-500 to-brand-600',
  green: 'from-emerald-500 to-emerald-600',
  red: 'from-red-500 to-red-600',
  blue: 'from-blue-500 to-blue-600',
  purple: 'from-purple-500 to-purple-600',
  amber: 'from-amber-500 to-amber-600',
  slate: 'from-slate-600 to-slate-700',
}

export default function SummaryCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color = 'brand',
  isCurrency = true,
  isPercent = false,
  delay = 0,
  highlight = false,
}) {
  const displayValue = isPercent
    ? formatPercent(value)
    : isCurrency
      ? formatCurrency(value)
      : value

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className={`relative overflow-hidden rounded-2xl bg-white p-4 sm:p-5 shadow-sm border ${
        highlight
          ? 'border-brand-300 ring-2 ring-brand-100'
          : 'border-slate-100'
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
            {title}
          </p>
          <p className="mt-1 text-lg sm:text-2xl font-bold text-slate-900 truncate">
            {displayValue}
          </p>
          {subtitle && (
            <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${colorMap[color]} text-white shadow-lg`}
          >
            <Icon size={20} />
          </div>
        )}
      </div>
    </motion.div>
  )
}

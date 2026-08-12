import { motion } from 'framer-motion'
import { formatCurrency, formatPercent } from '../../utils/formatters'

export default function StatusBanner({ calc }) {
  const isProfit = calc.isProfit

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`rounded-2xl p-4 sm:p-6 text-white shadow-lg ${
        isProfit
          ? 'bg-gradient-to-r from-emerald-500 to-emerald-600'
          : 'bg-gradient-to-r from-red-500 to-red-600'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-sm font-medium opacity-90">Today's Status</p>
          <p className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
            {isProfit ? 'PROFIT' : 'LOSS'}
          </p>
          <p className="text-sm opacity-80 mt-1">
            {isProfit
              ? `Net profit of ${formatCurrency(calc.netProfit)}`
              : `Loss of ${formatCurrency(calc.lossAmount)}`}
          </p>
        </div>
        <div className="flex flex-wrap gap-4 sm:gap-6">
          <div className="text-center">
            <p className="text-xs opacity-80 uppercase tracking-wide">
              {isProfit ? 'Profit Margin' : 'Loss Margin'}
            </p>
            <p className="text-2xl font-bold">
              {formatPercent(isProfit ? calc.profitMargin : calc.lossMargin)}
            </p>
          </div>
          <div className="text-center">
            <p className="text-xs opacity-80 uppercase tracking-wide">
              Food Cost %
            </p>
            <p className="text-2xl font-bold">
              {formatPercent(calc.foodCostPercent)}
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

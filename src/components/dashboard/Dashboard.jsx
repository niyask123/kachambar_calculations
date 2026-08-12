import {
  IndianRupee,
  TrendingDown,
  TrendingUp,
  ShoppingBag,
  Utensils,
  Wallet,
  Percent,
  AlertTriangle,
  Users,
  Target,
  Trash2,
  Banknote,
  Scale,
} from 'lucide-react'
import SummaryCard from '../common/SummaryCard'
import StatusBanner from '../common/StatusBanner'
import SectionCard from '../common/SectionCard'
import AlertsPanel from '../common/AlertsPanel'
import ExportButtons from '../common/ExportButtons'
import HeroDatePicker from '../common/HeroDatePicker'
import HeroSelect, { getReportDateOptions } from '../common/HeroSelect'
import { useMemo } from 'react'
import { useReports } from '../../context/ReportContext'
import { getTargetAchievement } from '../../utils/calculations'
import { formatDate, formatCurrency, formatPercent } from '../../utils/formatters'

export default function Dashboard() {
  const { dashboardReport, selectedDate, setSelectedDate, reports, activeAlerts, settings } =
    useReports()
  const { calc, report } = dashboardReport
  const hasData = reports.some((r) => r.date === selectedDate)
  const dateOptions = useMemo(() => getReportDateOptions(reports), [reports])

  const salesTarget = getTargetAchievement(calc.netSales, settings.targets.dailySalesTarget)
  const profitTarget = getTargetAchievement(calc.netProfit, settings.targets.dailyProfitTarget)

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 no-print">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Dashboard</h2>
          <p className="text-sm text-slate-500 mt-1">
            {hasData ? 'Saved report' : 'Live preview'} for{' '}
            {formatDate(selectedDate)}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-end gap-3">
          <HeroDatePicker
            label="Dashboard Date"
            value={selectedDate}
            onChange={setSelectedDate}
            className="w-full sm:w-56"
            ariaLabel="Select dashboard date"
          />
          {reports.length > 0 && (
            <HeroSelect
              label="Saved Reports"
              value={selectedDate}
              onChange={setSelectedDate}
              options={dateOptions}
              placeholder="All saved dates"
              className="w-full sm:w-56"
            />
          )}
          {hasData && <ExportButtons report={report} size="sm" />}
        </div>
      </div>

      <StatusBanner calc={calc} />
      <AlertsPanel alerts={activeAlerts} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        <SummaryCard
          title="Total Sales"
          value={calc.totalSales}
          icon={IndianRupee}
          color="brand"
          delay={0.05}
        />
        <SummaryCard
          title="Net Sales"
          value={calc.netSales}
          icon={TrendingUp}
          color="blue"
          delay={0.1}
        />
        <SummaryCard
          title="Total Expenses"
          value={calc.totalExpenses}
          icon={Wallet}
          color="red"
          delay={0.15}
        />
        <SummaryCard
          title="Food Cost"
          value={calc.foodCost}
          icon={Utensils}
          color="amber"
          delay={0.2}
        />
        <SummaryCard
          title="Gross Profit"
          value={calc.grossProfit}
          icon={TrendingUp}
          color="green"
          delay={0.25}
        />
        <SummaryCard
          title="Net Profit"
          value={calc.netProfit}
          icon={calc.isProfit ? TrendingUp : TrendingDown}
          color={calc.isProfit ? 'green' : 'red'}
          delay={0.3}
          highlight
        />
        <SummaryCard
          title="Profit Margin"
          value={calc.profitMargin}
          icon={Percent}
          color="purple"
          isPercent
          isCurrency={false}
          delay={0.35}
        />
        <SummaryCard
          title="Food Cost %"
          value={calc.foodCostPercent}
          icon={Percent}
          color="amber"
          isPercent
          isCurrency={false}
          delay={0.4}
        />
        <SummaryCard
          title="Labour Cost %"
          value={calc.labourCostPercent}
          icon={Users}
          color="purple"
          isPercent
          isCurrency={false}
          delay={0.42}
        />
        <SummaryCard
          title="Total Expense %"
          value={calc.expensePercent}
          icon={Percent}
          color="red"
          isPercent
          isCurrency={false}
          delay={0.44}
        />
        <SummaryCard
          title="Avg Order Value"
          value={calc.averageOrderValue}
          icon={ShoppingBag}
          color="blue"
          delay={0.46}
        />
        <SummaryCard
          title="Break-Even Sales"
          value={calc.breakEvenSales}
          icon={Scale}
          color="slate"
          delay={0.48}
        />
        <SummaryCard
          title="Sales Target"
          value={salesTarget.achievement}
          icon={Target}
          color={salesTarget.achievement >= 100 ? 'green' : 'amber'}
          isPercent
          isCurrency={false}
          delay={0.5}
        />
        <SummaryCard
          title="Wastage"
          value={calc.totalWastageCost}
          icon={Trash2}
          color="red"
          delay={0.52}
        />
        <SummaryCard
          title="Cash Difference"
          value={calc.cashDifference}
          icon={Banknote}
          color={calc.cashMatched ? 'green' : 'red'}
          delay={0.54}
        />
        {!calc.isProfit && (
          <>
            <SummaryCard
              title="Loss Amount"
              value={calc.lossAmount}
              icon={AlertTriangle}
              color="red"
              delay={0.56}
            />
            <SummaryCard
              title="Loss Margin"
              value={calc.lossMargin}
              icon={Percent}
              color="red"
              isPercent
              isCurrency={false}
              delay={0.58}
            />
          </>
        )}
        <SummaryCard
          title="Orders"
          value={calc.numberOfOrders}
          icon={ShoppingBag}
          color="slate"
          isCurrency={false}
          delay={0.6}
        />
      </div>

      <SectionCard title="Quick Summary" subtitle="Key metrics at a glance">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          {[
            { label: 'Operating Expenses', value: calc.operatingCost, isCurrency: true },
            { label: 'Labour Cost', value: calc.labourCost, isCurrency: true },
            { label: 'Net Profit/Loss', value: calc.netProfit, isCurrency: true },
            { label: 'Profit Target %', value: profitTarget.achievement, isPercent: true },
            { label: 'Online Revenue', value: calc.netOnlineRevenue, isCurrency: true },
            { label: 'Offline Sales', value: calc.offlineSales, isCurrency: true },
            { label: 'Contribution Margin', value: calc.contributionMargin, isCurrency: true },
            {
              label: 'Break-Even Orders',
              value: Math.ceil(calc.breakEvenOrders),
              isCurrency: false,
            },
          ].map(({ label, value, isCurrency, isPercent }) => (
            <div
              key={label}
              className="rounded-xl bg-slate-50 p-4 border border-slate-100"
            >
              <p className="text-xs text-slate-500 font-medium">{label}</p>
              <p className="text-lg font-bold text-slate-900 mt-1">
                {isPercent
                  ? formatPercent(value)
                  : isCurrency
                    ? formatCurrency(value)
                    : value}
              </p>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  )
}

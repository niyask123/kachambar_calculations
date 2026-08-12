import SummaryCard from '../common/SummaryCard'
import SectionCard from '../common/SectionCard'
import PageHeader from '../common/PageHeader'
import ExportButtons from '../common/ExportButtons'
import HeroSelect, { getMonthOptions } from '../common/HeroSelect'
import { useMemo } from 'react'
import {
  IndianRupee,
  TrendingUp,
  Wallet,
  Utensils,
  ShoppingBag,
  Percent,
  BarChart3,
} from 'lucide-react'
import { useReports } from '../../context/ReportContext'
import { formatMonthYear, formatCurrency, formatPercent, formatDate } from '../../utils/formatters'
import { calculateReport } from '../../utils/calculations'

function MobileDayCard({ report, settings }) {
  const c = calculateReport(report, settings)
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold text-slate-900">{formatDate(report.date)}</span>
        <span
          className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${
            c.isProfit ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
          }`}
        >
          {c.isProfit ? 'PROFIT' : 'LOSS'}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2 text-sm">
        <div>
          <p className="text-xs text-slate-500">Net Sales</p>
          <p className="font-medium">{formatCurrency(c.netSales)}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Net Profit</p>
          <p className={`font-semibold ${c.isProfit ? 'text-emerald-600' : 'text-red-500'}`}>
            {formatCurrency(c.netProfit)}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Food Cost</p>
          <p className="font-medium">{formatCurrency(c.foodCost)}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Expenses</p>
          <p className="font-medium">{formatCurrency(c.totalExpenses)}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Margin</p>
          <p className="font-medium">{formatPercent(c.profitMargin)}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Orders</p>
          <p className="font-medium">{c.numberOfOrders}</p>
        </div>
      </div>
    </div>
  )
}

export default function MonthlyReport() {
  const { selectedMonth, setSelectedMonth, monthlySummary, monthlyReports, reports, settings } =
    useReports()
  const s = monthlySummary
  const monthOptions = useMemo(() => getMonthOptions(reports), [reports])

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      <PageHeader
        title="Monthly Report"
        subtitle={`Aggregated performance for ${formatMonthYear(selectedMonth)}`}
      >
        <HeroSelect
          label="Select Month"
          value={selectedMonth}
          onChange={setSelectedMonth}
          options={monthOptions}
          placeholder="Choose month"
          className="w-full sm:w-56"
        />
        {monthlyReports.length > 0 && (
          <ExportButtons reports={reports} monthStr={selectedMonth} size="sm" />
        )}
      </PageHeader>

      {monthlyReports.length === 0 ? (
        <SectionCard>
          <div className="text-center py-10 sm:py-12">
            <BarChart3 size={40} className="mx-auto text-slate-300 sm:w-12 sm:h-12" />
            <p className="mt-4 text-sm text-slate-500">
              No reports for {formatMonthYear(selectedMonth)}
            </p>
          </div>
        </SectionCard>
      ) : (
        <>
          <div className="mobile-summary-grid">
            <SummaryCard title="Monthly Total Sales" value={s.totalSales} icon={IndianRupee} color="brand" />
            <SummaryCard title="Monthly Net Sales" value={s.netSales} icon={TrendingUp} color="blue" />
            <SummaryCard title="Monthly Food Cost" value={s.foodCost} icon={Utensils} color="amber" />
            <SummaryCard title="Operating Expenses" value={s.operatingCost} icon={Wallet} color="slate" />
            <SummaryCard title="Total Expenses" value={s.totalExpenses} icon={Wallet} color="red" />
            <SummaryCard title="Gross Profit" value={s.grossProfit} icon={TrendingUp} color="green" />
            <SummaryCard
              title="Net Profit"
              value={s.netProfit}
              icon={TrendingUp}
              color={s.netProfit >= 0 ? 'green' : 'red'}
              highlight
            />
            <SummaryCard title="Profit Margin" value={s.profitMargin} icon={Percent} color="purple" isPercent isCurrency={false} />
            <SummaryCard title="Food Cost %" value={s.foodCostPercent} icon={Percent} color="amber" isPercent isCurrency={false} />
            <SummaryCard title="Total Orders" value={s.numberOfOrders} icon={ShoppingBag} color="blue" isCurrency={false} />
            <SummaryCard title="Avg Daily Sales" value={s.avgDailySales} icon={IndianRupee} color="brand" />
            <SummaryCard
              title="Avg Daily Profit"
              value={s.avgDailyProfit}
              icon={TrendingUp}
              color={s.avgDailyProfit >= 0 ? 'green' : 'red'}
            />
          </div>

          <SectionCard title="Daily Breakdown" subtitle={`${s.daysCount} days recorded`}>
            <div className="md:hidden space-y-3">
              {monthlyReports.map((report) => (
                <MobileDayCard key={report.id} report={report} settings={settings} />
              ))}
            </div>

            <div className="hidden md:block overflow-x-auto -mx-4 sm:mx-0 px-4 sm:px-0">
              <table className="w-full text-sm min-w-[720px]">
                <thead>
                  <tr className="border-b border-slate-200 text-left">
                    {['Date', 'Net Sales', 'Food Cost', 'Total Expenses', 'Net Profit', 'Margin %', 'Orders', 'Status'].map((h) => (
                      <th key={h} className="py-3 pr-4 text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {monthlyReports.map((report) => {
                    const c = calculateReport(report, settings)
                    return (
                      <tr key={report.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                        <td className="py-3 pr-4 font-medium whitespace-nowrap">{formatDate(report.date)}</td>
                        <td className="py-3 pr-4 whitespace-nowrap">{formatCurrency(c.netSales)}</td>
                        <td className="py-3 pr-4 whitespace-nowrap">{formatCurrency(c.foodCost)}</td>
                        <td className="py-3 pr-4 whitespace-nowrap">{formatCurrency(c.totalExpenses)}</td>
                        <td className={`py-3 pr-4 font-semibold whitespace-nowrap ${c.isProfit ? 'text-emerald-600' : 'text-red-500'}`}>
                          {formatCurrency(c.netProfit)}
                        </td>
                        <td className="py-3 pr-4 whitespace-nowrap">{formatPercent(c.profitMargin)}</td>
                        <td className="py-3 pr-4 whitespace-nowrap">{c.numberOfOrders}</td>
                        <td className="py-3 whitespace-nowrap">
                          <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${c.isProfit ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                            {c.isProfit ? 'PROFIT' : 'LOSS'}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </>
      )}
    </div>
  )
}

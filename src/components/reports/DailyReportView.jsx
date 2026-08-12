import { useState } from 'react'
import { Search, Trash2, Edit, X, CalendarDays, Lock } from 'lucide-react'
import SectionCard from '../common/SectionCard'
import StatusBanner from '../common/StatusBanner'
import ExportButtons from '../common/ExportButtons'
import HeroDatePicker from '../common/HeroDatePicker'
import HeroDateRangePicker from '../common/HeroDateRangePicker'
import HeroSelect, { SORT_OPTIONS, STATUS_OPTIONS } from '../common/HeroSelect'
import { useReports } from '../../context/ReportContext'
import { useToast } from '../../context/ToastContext'
import { calculateReport } from '../../utils/calculations'
import { getReportByDate } from '../../utils/storage'
import {
  formatCurrency,
  formatPercent,
  formatDate,
} from '../../utils/formatters'

export default function DailyReportView() {
  const {
    reports,
    deleteReport,
    setActiveTab,
    setDraftDate,
    dateRange,
    setDateRange,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    sortOrder,
    setSortOrder,
    filteredReports,
    closeDayForDate,
    settings,
  } = useReports()
  const { showToast } = useToast()

  const [viewDate, setViewDate] = useState(
    () => new Date().toISOString().split('T')[0]
  )
  const report = getReportByDate(reports, viewDate)
  const calc = report ? calculateReport(report, settings) : null

  const handleEdit = () => {
    setDraftDate(viewDate)
    setActiveTab('entry')
  }

  const handleCloseDay = () => {
    if (!report) return
    if (confirm(`Close day for ${formatDate(viewDate)}? This marks the report as finalized.`)) {
      const ok = closeDayForDate(viewDate)
      showToast(ok ? 'Day closed successfully!' : 'Could not close day.', ok ? 'success' : 'error')
    }
  }

  const closingRows = calc
    ? [
        ['Sales (Gross)', formatCurrency(calc.grossSales)],
        ['Discounts & Refunds', formatCurrency(calc.grossSales - calc.netSales)],
        ['Net Sales', formatCurrency(calc.netSales)],
        ['Food Cost', formatCurrency(calc.foodCost)],
        ['Labour Cost', formatCurrency(calc.labourCost)],
        ['Other Expenses', formatCurrency(calc.operatingCost - (Number(report.operatingExpenses?.staffSalary) || 0))],
        ['Online Commission', formatCurrency(calc.totalOnlineCharges)],
        ['Wastage', formatCurrency(calc.totalWastageCost)],
        ['Total Expenses', formatCurrency(calc.totalExpenses)],
        ['Gross Profit', formatCurrency(calc.grossProfit)],
        ['Net Profit/Loss', formatCurrency(calc.netProfit)],
        ['Profit Margin', formatPercent(calc.profitMargin)],
        ...(calc.isProfit
          ? []
          : [
              ['Loss Amount', formatCurrency(calc.lossAmount)],
              ['Loss Margin', formatPercent(calc.lossMargin)],
            ]),
        ['Orders', calc.numberOfOrders],
        ['Average Order Value', formatCurrency(calc.averageOrderValue)],
        ['Expected Closing Cash', formatCurrency(calc.expectedClosingCash)],
        ['Actual Closing Cash', formatCurrency(report.cashRegister?.actualClosingCash || 0)],
        ['Cash Difference', formatCurrency(calc.cashDifference)],
        ['Cash Status', calc.cashMatched ? '✅ Cash Matched' : calc.cashDifference < 0 ? '⚠️ Cash Shortage' : '⚠️ Cash Excess'],
        ['Day Status', report.dayStatus?.isClosed ? '🔒 Closed' : 'Open'],
      ]
    : []

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Daily Report</h2>
        <p className="text-sm text-slate-500 mt-1">
          View, search, and manage daily reports
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <SectionCard title="Select Date" className="lg:col-span-1">
          <div className="space-y-4">
            <HeroDatePicker
              label="View Date"
              value={viewDate}
              onChange={setViewDate}
              ariaLabel="View report date"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <HeroSelect
                label="Status"
                value={statusFilter}
                onChange={setStatusFilter}
                options={STATUS_OPTIONS}
                placeholder="All"
              />
              <HeroSelect
                label="Sort By"
                value={sortOrder}
                onChange={setSortOrder}
                options={SORT_OPTIONS}
                placeholder="Newest First"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-600 flex items-center gap-1 mb-1">
                <Search size={14} /> Search by Date
              </label>
              <input
                type="text"
                placeholder="YYYY-MM-DD"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>

            <div>
              <HeroDateRangePicker
                label="Filter Date Range"
                start={dateRange.start}
                end={dateRange.end}
                onChange={setDateRange}
                description="Select start and end dates to filter reports"
                ariaLabel="Filter reports by date range"
              />
              {(dateRange.start || dateRange.end) && (
                <button
                  type="button"
                  onClick={() => setDateRange({ start: '', end: '' })}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700"
                >
                  <X size={12} /> Clear range filter
                </button>
              )}
            </div>
          </div>

          <div className="mt-4 max-h-64 overflow-y-auto space-y-1">
            {filteredReports.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-4">
                No reports found
              </p>
            ) : (
              filteredReports.map((r) => {
                const c = calculateReport(r, settings)
                return (
                  <button
                    key={r.id}
                    onClick={() => setViewDate(r.date)}
                    className={`w-full text-left rounded-lg px-3 py-2.5 text-sm transition ${
                      viewDate === r.date
                        ? 'bg-brand-50 text-brand-700 border border-brand-200'
                        : 'hover:bg-slate-50 border border-transparent'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-medium">{formatDate(r.date)}</span>
                      <span className="flex items-center gap-1">
                        {r.dayStatus?.isClosed && <Lock size={12} className="text-emerald-600" />}
                        <span
                          className={`text-xs font-semibold ${
                            c.isProfit ? 'text-emerald-600' : 'text-red-500'
                          }`}
                        >
                          {c.isProfit ? 'PROFIT' : 'LOSS'}
                        </span>
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {formatCurrency(c.netSales)} sales
                    </p>
                  </button>
                )
              })
            )}
          </div>
        </SectionCard>

        <div className="lg:col-span-2 space-y-4">
          {!report ? (
            <SectionCard>
              <div className="text-center py-12">
                <CalendarDays size={48} className="mx-auto text-slate-300" />
                <p className="mt-4 text-slate-500">
                  No report found for {formatDate(viewDate)}
                </p>
                <button
                  onClick={() => {
                    setDraftDate(viewDate)
                    setActiveTab('entry')
                  }}
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-700 transition"
                >
                  Create Report
                </button>
              </div>
            </SectionCard>
          ) : (
            <>
              <div className="flex flex-wrap gap-2 no-print">
                <button
                  onClick={handleEdit}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
                >
                  <Edit size={16} /> Edit
                </button>
                {!report.dayStatus?.isClosed && (
                  <button
                    onClick={handleCloseDay}
                    className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-100 transition"
                  >
                    <Lock size={16} /> Close Day
                  </button>
                )}
                <button
                  onClick={() => {
                    if (confirm('Delete this report?')) deleteReport(viewDate)
                  }}
                  className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 transition"
                >
                  <Trash2 size={16} /> Delete
                </button>
                <ExportButtons report={report} size="sm" />
              </div>

              <StatusBanner calc={calc} />

              <SectionCard
                title={`Daily Closing Report — ${formatDate(viewDate)}`}
                subtitle={`${calc.numberOfOrders} orders · ${report.dayStatus?.isClosed ? 'Day closed' : 'Day open'}`}
              >
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <tbody>
                      {closingRows.map(([label, value]) => (
                        <tr key={label} className="border-b border-slate-50">
                          <td className="py-3 text-slate-500 font-medium">{label}</td>
                          <td className="py-3 text-right font-semibold text-slate-900">{value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </SectionCard>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

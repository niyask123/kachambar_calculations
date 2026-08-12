import { useMemo, useState } from 'react'
import { Tabs } from '@heroui/react'
import {
  Utensils,
  Users,
  Trash2,
  ChefHat,
  Banknote,
  Truck,
  Globe,
  Scale,
  Target,
} from 'lucide-react'
import SectionCard from '../common/SectionCard'
import PageHeader from '../common/PageHeader'
import FlexRowTabLabel from '../common/FlexRowTabLabel'
import ResponsiveDataTable from '../common/ResponsiveDataTable'
import HeroSelect, { getMonthOptions } from '../common/HeroSelect'
import HeroDateRangePicker from '../common/HeroDateRangePicker'
import { useReports } from '../../context/ReportContext'
import { calculateReport, aggregateReports, getSupplierSummary } from '../../utils/calculations'
import { getMenuInsights } from '../../utils/alerts'
import { formatCurrency, formatPercent, formatDate, formatMonthYear } from '../../utils/formatters'

const reportTabs = [
  { id: 'food', label: 'Food Cost', shortLabel: 'Food', icon: Utensils },
  { id: 'labour', label: 'Labour', shortLabel: 'Labour', icon: Users },
  { id: 'wastage', label: 'Wastage', shortLabel: 'Waste', icon: Trash2 },
  { id: 'menu', label: 'Menu', shortLabel: 'Menu', icon: ChefHat },
  { id: 'cash', label: 'Cash', shortLabel: 'Cash', icon: Banknote },
  { id: 'supplier', label: 'Supplier', shortLabel: 'Supplier', icon: Truck },
  { id: 'online', label: 'Online', shortLabel: 'Online', icon: Globe },
  { id: 'breakeven', label: 'Break-Even', shortLabel: 'B/E', icon: Scale },
  { id: 'target', label: 'Target', shortLabel: 'Target', icon: Target },
]

export default function AdvancedReports() {
  const { reports, selectedMonth, setSelectedMonth, dateRange, setDateRange, settings } = useReports()
  const [period, setPeriod] = useState('monthly')
  const monthOptions = useMemo(() => getMonthOptions(reports), [reports])

  const periodReports = useMemo(() => {
    let list = [...reports]
    if (period === 'monthly') list = list.filter((r) => r.date.startsWith(selectedMonth))
    if (period === 'daily' && dateRange.start && dateRange.end) {
      list = list.filter((r) => r.date >= dateRange.start && r.date <= dateRange.end)
    }
    return list.sort((a, b) => a.date.localeCompare(b.date))
  }, [reports, selectedMonth, period, dateRange])

  const yearlyReports = useMemo(() => {
    const year = selectedMonth.slice(0, 4)
    return reports.filter((r) => r.date.startsWith(year)).sort((a, b) => a.date.localeCompare(b.date))
  }, [reports, selectedMonth])

  const displayReports = period === 'yearly' ? yearlyReports : periodReports
  const displaySummary = useMemo(() => aggregateReports(displayReports), [displayReports])
  const allPurchases = displayReports.flatMap((r) => r.purchases || [])
  const supplierSummary = getSupplierSummary(allPurchases)
  const allMenu = displayReports.flatMap((r) => r.menuItems || [])
  const menuInsights = getMenuInsights(allMenu)
  const allWastage = displayReports.flatMap((r) => r.wastageItems || [])

  const periodOptions = [
    { id: 'daily', label: 'Daily / Range' },
    { id: 'monthly', label: 'Monthly' },
    { id: 'yearly', label: 'Yearly' },
  ]

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      <PageHeader title="Advanced Reports" subtitle="Detailed financial reports & analysis">
        <div className="responsive-filter-grid w-full">
          <HeroSelect label="Period" value={period} onChange={setPeriod} options={periodOptions} className="w-full" />
          {(period === 'monthly' || period === 'yearly') && (
            <HeroSelect label="Month/Year" value={selectedMonth} onChange={setSelectedMonth} options={monthOptions} className="w-full" />
          )}
          {period === 'daily' && (
            <HeroDateRangePicker label="Date Range" start={dateRange.start} end={dateRange.end} onChange={setDateRange} className="w-full" />
          )}
        </div>
      </PageHeader>

      <p className="swipe-hint px-0.5">Swipe tabs to see all reports →</p>

      <Tabs defaultSelectedKey="food" className="flex-row-tabs w-full min-w-0">
        <Tabs.List aria-label="Advanced reports" className="flex flex-row flex-nowrap">
          {reportTabs.map(({ id, label, shortLabel, icon }) => (
            <Tabs.Tab key={id} id={id}>
              <FlexRowTabLabel icon={icon} label={label} shortLabel={shortLabel} />
              <Tabs.Indicator />
            </Tabs.Tab>
          ))}
        </Tabs.List>

        <Tabs.Panel id="food" className="pt-4 sm:pt-6">
          <SectionCard title="Food Cost Report" subtitle={formatMonthYear(selectedMonth)}>
            <ResponsiveDataTable
              headers={['Date', 'Food Cost', 'COGS', 'Food Cost %', 'Wastage']}
              rows={displayReports.map((r) => {
                const c = calculateReport(r, settings)
                return [formatDate(r.date), formatCurrency(c.foodCost), formatCurrency(c.cogsBase), formatPercent(c.foodCostPercent), formatCurrency(c.totalWastageCost)]
              })}
              emptyMessage="No food cost data for this period"
            />
            <p className="mt-4 text-sm sm:text-base font-semibold break-words">
              Total Food Cost: {formatCurrency(displaySummary.foodCost)} ({formatPercent(displaySummary.foodCostPercent)})
            </p>
          </SectionCard>
        </Tabs.Panel>

        <Tabs.Panel id="labour" className="pt-4 sm:pt-6">
          <SectionCard title="Labour Cost Report">
            <ResponsiveDataTable
              headers={['Date', 'Labour Cost', 'Labour %', 'Daily Labour', 'Sales/Employee']}
              rows={displayReports.map((r) => {
                const c = calculateReport(r, settings)
                return [formatDate(r.date), formatCurrency(c.labourCost), formatPercent(c.labourCostPercent), formatCurrency(c.dailyLabourCost), formatCurrency(c.salesPerEmployee)]
              })}
            />
            <p className="mt-4 text-sm sm:text-base font-semibold">
              Total Labour: {formatCurrency(displaySummary.labourCost)} ({formatPercent(displaySummary.labourCostPercent)})
            </p>
          </SectionCard>
        </Tabs.Panel>

        <Tabs.Panel id="wastage" className="pt-4 sm:pt-6">
          <SectionCard title="Wastage Report">
            <ResponsiveDataTable
              headers={['Date', 'Item', 'Qty', 'Cost', 'Reason']}
              rows={allWastage.map((w) => [w.date || '—', w.item, w.quantity, formatCurrency(w.cost), w.reason])}
              emptyMessage="No wastage entries for this period"
            />
            <p className="mt-4 text-sm sm:text-base font-semibold">
              Total Wastage: {formatCurrency(displaySummary.totalWastageCost)} ({formatPercent(displaySummary.wastagePercent)})
            </p>
          </SectionCard>
        </Tabs.Panel>

        <Tabs.Panel id="menu" className="pt-4 sm:pt-6">
          <SectionCard title="Menu Profitability Report">
            {menuInsights ? (
              <>
                <ResponsiveDataTable
                  headers={['Item', 'Price', 'Cost', 'FC%', 'Sold', 'Revenue', 'Profit']}
                  rows={menuInsights.enriched.map((m) => [
                    m.name, formatCurrency(m.sellingPrice), formatCurrency(m.ingredientCost),
                    formatPercent(m.foodCostPercent), m.numberSold, formatCurrency(m.totalRevenue), formatCurrency(m.totalProfit),
                  ])}
                />
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-sm">
                  <p className="break-words">Best Seller: <strong>{menuInsights.bestSelling?.name || '—'}</strong></p>
                  <p className="break-words">Highest Profit: <strong>{menuInsights.highestProfit?.name || '—'}</strong></p>
                  <p className="break-words">Highest FC: <strong>{menuInsights.highestFoodCost?.name || '—'}</strong></p>
                  <p className="break-words">Lowest Profit: <strong>{menuInsights.lowestProfit?.name || '—'}</strong></p>
                </div>
              </>
            ) : (
              <p className="text-slate-500 text-sm">No menu items recorded for this period</p>
            )}
          </SectionCard>
        </Tabs.Panel>

        <Tabs.Panel id="cash" className="pt-4 sm:pt-6">
          <SectionCard title="Cash Closing Report">
            <ResponsiveDataTable
              headers={['Date', 'Expected', 'Actual', 'Difference', 'Status']}
              rows={displayReports.map((r) => {
                const c = calculateReport(r, settings)
                return [formatDate(r.date), formatCurrency(c.expectedClosingCash), formatCurrency(r.cashRegister?.actualClosingCash || 0), formatCurrency(c.cashDifference), c.cashMatched ? '✅ Matched' : '⚠️ Mismatch']
              })}
            />
          </SectionCard>
        </Tabs.Panel>

        <Tabs.Panel id="supplier" className="pt-4 sm:pt-6">
          <SectionCard title="Supplier Outstanding Report">
            <ResponsiveDataTable
              headers={['Supplier', 'Total Purchase', 'Paid', 'Pending']}
              rows={supplierSummary.map((s) => [s.supplier, formatCurrency(s.total), formatCurrency(s.paid), formatCurrency(s.pending)])}
              emptyMessage="No supplier purchases for this period"
            />
          </SectionCard>
        </Tabs.Panel>

        <Tabs.Panel id="online" className="pt-4 sm:pt-6">
          <SectionCard title="Online Commission Report">
            <ResponsiveDataTable
              headers={['Date', 'Gross Online', 'Charges', 'Net Online', 'Commission %']}
              rows={displayReports.map((r) => {
                const c = calculateReport(r, settings)
                return [formatDate(r.date), formatCurrency(c.grossOnlineSales), formatCurrency(c.totalOnlineCharges), formatCurrency(c.netOnlineRevenue), formatPercent(c.onlineCommissionPercent)]
              })}
            />
          </SectionCard>
        </Tabs.Panel>

        <Tabs.Panel id="breakeven" className="pt-4 sm:pt-6">
          <SectionCard title="Break-Even Report">
            <ResponsiveDataTable
              headers={['Date', 'Net Sales', 'Fixed Cost', 'Break-Even Sales', 'BE Orders']}
              rows={displayReports.map((r) => {
                const c = calculateReport(r, settings)
                return [formatDate(r.date), formatCurrency(c.netSales), formatCurrency(c.fixedExpenses), formatCurrency(c.breakEvenSales), Math.ceil(c.breakEvenOrders)]
              })}
            />
          </SectionCard>
        </Tabs.Panel>

        <Tabs.Panel id="target" className="pt-4 sm:pt-6">
          <SectionCard title="Target vs Actual Report">
            <ResponsiveDataTable
              headers={['Date', 'Net Sales', 'Net Profit', 'Food Cost %', 'Status']}
              rows={displayReports.map((r) => {
                const c = calculateReport(r, settings)
                return [formatDate(r.date), formatCurrency(c.netSales), formatCurrency(c.netProfit), formatPercent(c.foodCostPercent), c.isProfit ? 'PROFIT' : 'LOSS']
              })}
            />
            <p className="mt-4 text-xs sm:text-sm text-slate-600 break-words">
              Period totals — Sales: {formatCurrency(displaySummary.netSales)} | Profit: {formatCurrency(displaySummary.netProfit)} | Margin: {formatPercent(displaySummary.profitMargin)}
            </p>
          </SectionCard>
        </Tabs.Panel>
      </Tabs>
    </div>
  )
}

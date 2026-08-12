import { motion } from 'framer-motion'
import { Save, RotateCcw, Copy, Lock, IndianRupee, Building2, Utensils, Receipt, Banknote, Layers, BarChart3 } from 'lucide-react'
import { Tabs } from '@heroui/react'
import SalesForm from '../forms/SalesForm'
import FoodExpensesForm from '../forms/FoodExpensesForm'
import FixedExpensesForm from '../forms/FixedExpensesForm'
import VariableExpensesForm from '../forms/VariableExpensesForm'
import { CashRegisterForm } from '../forms/advanced/AdvancedForms'
import AdvancedEntrySection from './AdvancedEntrySection'
import StatusBanner from '../common/StatusBanner'
import SectionCard from '../common/SectionCard'
import FlexRowTabLabel from '../common/FlexRowTabLabel'
import ExportButtons from '../common/ExportButtons'
import { useReports } from '../../context/ReportContext'
import { useToast } from '../../context/ToastContext'
import { formatCurrency, formatPercent } from '../../utils/formatters'

const entryTabs = [
  { id: 'sales', label: 'Sales', shortLabel: 'Sales', icon: IndianRupee },
  { id: 'fixed', label: 'Fixed Expenses', shortLabel: 'Fixed', icon: Building2 },
  { id: 'food', label: 'Food Cost', shortLabel: 'Food', icon: Utensils },
  { id: 'variable', label: 'Variable', shortLabel: 'Variable', icon: Receipt },
  { id: 'cash', label: 'Cash', shortLabel: 'Cash', icon: Banknote },
  { id: 'advanced', label: 'Advanced', shortLabel: 'More', icon: Layers },
  { id: 'summary', label: 'Summary', shortLabel: 'Summary', icon: BarChart3 },
]

const actionBtn =
  'inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition min-h-[44px]'

export default function DailyEntry() {
  const {
    draftReport,
    currentCalculations,
    saveDailyReport,
    resetForm,
    isEditing,
    copyFromPreviousDay,
    closeDay,
  } = useReports()
  const { showToast } = useToast()

  const handleSave = () => {
    saveDailyReport()
    showToast('Daily report saved successfully!', 'success')
  }

  const handleCloseDay = () => {
    closeDay()
    saveDailyReport()
    showToast('Day closed successfully!', 'success')
  }

  const handleReset = () => {
    if (confirm('Reset all fields for this date?')) {
      resetForm()
      showToast('Form reset.', 'info')
    }
  }

  const handleCopy = () => {
    const ok = copyFromPreviousDay()
    showToast(
      ok ? 'Expenses copied from previous day!' : 'No previous day report found.',
      ok ? 'success' : 'info'
    )
  }

  const calc = currentCalculations
  const isClosed = draftReport.dayStatus?.isClosed

  const summaryItems = [
    { label: 'Net Sales', value: formatCurrency(calc.netSales) },
    { label: 'Fixed Expenses', value: formatCurrency(calc.dailyFixedFromEntry) },
    { label: 'Food Cost', value: formatCurrency(calc.foodCost) },
    { label: 'Variable Expenses', value: formatCurrency(calc.dailyVariableFromEntry) },
    { label: 'Total Expenses', value: formatCurrency(calc.totalExpenses) },
    { label: 'Net Profit / Loss', value: formatCurrency(calc.netProfit), highlight: true },
    { label: 'Profit Margin', value: formatPercent(calc.profitMargin) },
    { label: 'Food Cost %', value: formatPercent(calc.foodCostPercent) },
    { label: 'Labour Cost %', value: formatPercent(calc.labourCostPercent) },
    { label: 'Avg Order Value', value: formatCurrency(calc.averageOrderValue) },
  ]

  const SummaryGrid = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
      {summaryItems.map(({ label, value, highlight }) => (
        <motion.div
          key={label}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={`rounded-xl p-3 sm:p-4 border ${
            highlight ? 'bg-brand-50 border-brand-200' : 'bg-slate-50 border-slate-100'
          }`}
        >
          <p className="text-xs text-slate-500 font-medium">{label}</p>
          <p className={`text-base sm:text-lg font-bold mt-1 break-words ${highlight ? 'text-brand-800' : 'text-slate-900'}`}>
            {value}
          </p>
        </motion.div>
      ))}
    </div>
  )

  return (
    <div className="space-y-4 sm:space-y-6 page-with-mobile-sticky">
      <div className="flex flex-col gap-4 no-print">
        <div className="min-w-0">
          <h2 className="mobile-page-title sm:text-2xl font-bold text-slate-900">Daily Entry</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 break-words">
            {isEditing ? 'Editing' : 'New report'} — {draftReport.date}
            {isClosed && (
              <span className="ml-1 inline-flex items-center gap-1 text-emerald-600 font-medium">
                <Lock size={14} /> Closed
              </span>
            )}
          </p>
        </div>

        <div className="hidden sm:flex sm:flex-wrap gap-2">
          <button onClick={handleCopy} className={`${actionBtn} border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-50`}>
            <Copy size={16} /> Copy Prev. Day
          </button>
          <button onClick={handleReset} className={`${actionBtn} border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-50`}>
            <RotateCcw size={16} /> Reset
          </button>
          {!isClosed && (
            <button onClick={handleCloseDay} className={`${actionBtn} border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100`}>
              <Lock size={16} /> Close Day
            </button>
          )}
          <button onClick={handleSave} className={`${actionBtn} bg-brand-600 text-white shadow-sm hover:bg-brand-700`}>
            <Save size={16} /> Save
          </button>
          <ExportButtons report={draftReport} />
        </div>

        <div className="mobile-action-grid sm:hidden">
          <button onClick={handleCopy} className={`${actionBtn} border border-slate-200 bg-white text-slate-700 text-xs`}>
            <Copy size={16} /> Copy
          </button>
          <button onClick={handleReset} className={`${actionBtn} border border-slate-200 bg-white text-slate-700 text-xs`}>
            <RotateCcw size={16} /> Reset
          </button>
          {!isClosed && (
            <button onClick={handleCloseDay} className={`${actionBtn} border border-emerald-200 bg-emerald-50 text-emerald-700 text-xs`}>
              <Lock size={16} /> Close
            </button>
          )}
          <ExportButtons report={draftReport} />
        </div>
      </div>

      <StatusBanner calc={calc} />

      <p className="swipe-hint px-0.5">Swipe tabs to see all sections →</p>

      <Tabs defaultSelectedKey="sales" className="flex-row-tabs w-full min-w-0">
        <Tabs.List aria-label="Daily entry sections" className="flex flex-row flex-nowrap">
          {entryTabs.map(({ id, label, shortLabel, icon }) => (
            <Tabs.Tab key={id} id={id}>
              <FlexRowTabLabel icon={icon} label={label} shortLabel={shortLabel} />
              <Tabs.Indicator />
            </Tabs.Tab>
          ))}
        </Tabs.List>

        <Tabs.Panel id="sales" className="pt-4 sm:pt-6">
          <SalesForm />
        </Tabs.Panel>
        <Tabs.Panel id="fixed" className="pt-4 sm:pt-6">
          <FixedExpensesForm />
        </Tabs.Panel>
        <Tabs.Panel id="food" className="pt-4 sm:pt-6">
          <FoodExpensesForm />
        </Tabs.Panel>
        <Tabs.Panel id="variable" className="pt-4 sm:pt-6">
          <VariableExpensesForm />
        </Tabs.Panel>
        <Tabs.Panel id="cash" className="pt-4 sm:pt-6">
          <CashRegisterForm />
        </Tabs.Panel>
        <Tabs.Panel id="advanced" className="pt-4 sm:pt-6">
          <AdvancedEntrySection />
        </Tabs.Panel>
        <Tabs.Panel id="summary" className="pt-4 sm:pt-6">
          <SectionCard title="Today's Summary" subtitle="Auto-calculated from all entries">
            <SummaryGrid />
          </SectionCard>
        </Tabs.Panel>
      </Tabs>

      <SectionCard title="Quick Summary" subtitle="Live totals" className="no-print hidden md:block">
        <SummaryGrid />
      </SectionCard>

      <div className="mobile-sticky-actions no-print">
        {!isClosed && (
          <button
            onClick={handleCloseDay}
            className={`${actionBtn} border border-emerald-200 bg-emerald-50 text-emerald-700 text-sm`}
          >
            <Lock size={16} /> Close
          </button>
        )}
        <button
          onClick={handleSave}
          className={`btn-save-primary ${actionBtn} bg-brand-600 text-white shadow-sm hover:bg-brand-700 text-sm font-semibold`}
        >
          <Save size={16} /> Save Report
        </button>
      </div>
    </div>
  )
}

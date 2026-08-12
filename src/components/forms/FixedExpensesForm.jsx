import InputField from '../common/InputField'
import SectionCard from '../common/SectionCard'
import { useReports } from '../../context/ReportContext'
import { formatCurrency } from '../../utils/formatters'
import { FIXED_OPERATING_KEYS, FIXED_OPERATING_LABELS } from '../../utils/calculations'

export default function FixedExpensesForm() {
  const { draftReport, updateDraft, currentCalculations } = useReports()
  const { operatingExpenses, staffCost } = draftReport

  const handleOperatingChange = (field) => (e) => {
    updateDraft('operatingExpenses', field, Number(e.target.value) || 0)
  }

  const handleStaffChange = (field) => (e) => {
    updateDraft('staffCost', field, Number(e.target.value) || 0)
  }

  return (
    <SectionCard
      title="Fixed Expenses"
      subtitle="Rent, staff wages & other fixed daily costs"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {FIXED_OPERATING_KEYS.map((key) => (
          <InputField
            key={key}
            label={FIXED_OPERATING_LABELS[key]}
            name={key}
            value={operatingExpenses[key]}
            onChange={handleOperatingChange(key)}
            prefix="₹"
          />
        ))}
        <InputField
          label="Staff Overtime"
          name="overtime"
          value={staffCost?.overtime || 0}
          onChange={handleStaffChange('overtime')}
          prefix="₹"
        />
        <InputField
          label="Staff Bonus"
          name="bonus"
          value={staffCost?.bonus || 0}
          onChange={handleStaffChange('bonus')}
          prefix="₹"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-xl bg-purple-50 border border-purple-200 p-4">
          <p className="text-xs font-medium text-purple-600 uppercase">
            Total Fixed Expenses (Auto)
          </p>
          <p className="text-2xl font-bold text-purple-900 mt-1">
            {formatCurrency(currentCalculations.dailyFixedFromEntry)}
          </p>
        </div>
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
          <p className="text-xs font-medium text-slate-500 uppercase">
            Labour Cost (Salary + OT + Bonus)
          </p>
          <p className="text-2xl font-bold text-slate-800 mt-1">
            {formatCurrency(currentCalculations.labourCost)}
          </p>
        </div>
      </div>
    </SectionCard>
  )
}

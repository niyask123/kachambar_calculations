import InputField from '../common/InputField'
import SectionCard from '../common/SectionCard'
import { useReports } from '../../context/ReportContext'
import { formatCurrency } from '../../utils/formatters'
import { VARIABLE_OPERATING_KEYS, VARIABLE_OPERATING_LABELS } from '../../utils/calculations'

export default function VariableExpensesForm() {
  const { draftReport, updateDraft, currentCalculations } = useReports()
  const { operatingExpenses } = draftReport

  const handleChange = (field) => (e) => {
    updateDraft('operatingExpenses', field, Number(e.target.value) || 0)
  }

  return (
    <SectionCard
      title="Variable Expenses"
      subtitle="Packaging, marketing, delivery & other day-to-day costs"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {VARIABLE_OPERATING_KEYS.map((key) => (
          <InputField
            key={key}
            label={VARIABLE_OPERATING_LABELS[key]}
            name={key}
            value={operatingExpenses[key]}
            onChange={handleChange(key)}
            prefix="₹"
          />
        ))}
      </div>

      <div className="mt-6 rounded-xl bg-slate-50 border border-slate-200 p-4">
        <p className="text-xs font-medium text-slate-600 uppercase">
          Total Variable Expenses (Auto)
        </p>
        <p className="text-2xl font-bold text-slate-800 mt-1">
          {formatCurrency(currentCalculations.dailyVariableFromEntry)}
        </p>
      </div>
    </SectionCard>
  )
}

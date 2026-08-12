import InputField from '../common/InputField'
import SectionCard from '../common/SectionCard'
import { useReports } from '../../context/ReportContext'
import { formatCurrency } from '../../utils/formatters'

const operatingFields = [
  { key: 'staffSalary', label: 'Staff Salary' },
  { key: 'rent', label: 'Rent' },
  { key: 'electricity', label: 'Electricity' },
  { key: 'gas', label: 'Gas' },
  { key: 'water', label: 'Water' },
  { key: 'packaging', label: 'Packaging' },
  { key: 'cleaningMaterials', label: 'Cleaning Materials' },
  { key: 'transportation', label: 'Transportation' },
  { key: 'maintenance', label: 'Maintenance' },
  { key: 'marketing', label: 'Marketing' },
  { key: 'deliveryCharges', label: 'Delivery Charges' },
  { key: 'internetPhone', label: 'Internet / Phone' },
  { key: 'otherExpenses', label: 'Other Expenses' },
]

export default function OperatingExpensesForm() {
  const { draftReport, updateDraft, currentCalculations } = useReports()
  const { operatingExpenses } = draftReport

  const handleChange = (field) => (e) => {
    updateDraft('operatingExpenses', field, Number(e.target.value) || 0)
  }

  return (
    <SectionCard
      title="Other Daily Expenses"
      subtitle="Operating and overhead expenses"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {operatingFields.map(({ key, label }) => (
          <InputField
            key={key}
            label={label}
            name={key}
            value={operatingExpenses[key]}
            onChange={handleChange(key)}
            prefix="₹"
          />
        ))}
      </div>

      <div className="mt-6 rounded-xl bg-slate-50 border border-slate-200 p-4">
        <p className="text-xs font-medium text-slate-600 uppercase">
          Total Operating Expenses (Auto)
        </p>
        <p className="text-2xl font-bold text-slate-800 mt-1">
          {formatCurrency(currentCalculations.operatingCost)}
        </p>
      </div>
    </SectionCard>
  )
}

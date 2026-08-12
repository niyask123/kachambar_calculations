import InputField from '../common/InputField'
import SectionCard from '../common/SectionCard'
import { useReports } from '../../context/ReportContext'

const fields = [
  ['advance', 'Salary Advance', true],
  ['workingDays', 'Working Days', false],
  ['workingHours', 'Working Hours', false],
  ['employeeCount', 'Employee Count', false],
]

export default function StaffExtrasForm() {
  const { draftReport, updateDraft, currentCalculations } = useReports()
  const sc = draftReport.staffCost || {}

  return (
    <SectionCard title="Staff Details" subtitle="Optional — for labour analysis (wages are in Fixed Expenses)">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {fields.map(([key, label, isCurrency]) => (
          <InputField
            key={key}
            label={label}
            name={key}
            value={sc[key] || 0}
            onChange={(e) => updateDraft('staffCost', key, Number(e.target.value) || 0)}
            prefix={isCurrency ? '₹' : undefined}
          />
        ))}
      </div>
      <p className="mt-3 text-xs text-slate-500">
        Total labour cost today: salary + overtime + bonus from Fixed Expenses section.
        Labour cost %: {currentCalculations.labourCostPercent.toFixed(1)}%
      </p>
    </SectionCard>
  )
}

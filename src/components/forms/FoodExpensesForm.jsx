import InputField from '../common/InputField'
import SectionCard from '../common/SectionCard'
import { useReports } from '../../context/ReportContext'
import { formatCurrency } from '../../utils/formatters'

const foodFields = [
  { key: 'chicken', label: 'Chicken' },
  { key: 'beef', label: 'Beef' },
  { key: 'fish', label: 'Fish' },
  { key: 'rice', label: 'Rice' },
  { key: 'vegetables', label: 'Vegetables' },
  { key: 'fruits', label: 'Fruits' },
  { key: 'groceries', label: 'Groceries' },
  { key: 'cookingOil', label: 'Cooking Oil' },
  { key: 'spices', label: 'Spices' },
  { key: 'dairyProducts', label: 'Dairy Products' },
  { key: 'beverages', label: 'Beverages' },
  { key: 'bakeryItems', label: 'Bakery Items' },
  { key: 'otherFoodExpenses', label: 'Other Food Expenses' },
]

export default function FoodExpensesForm() {
  const { draftReport, updateDraft, currentCalculations } = useReports()
  const { foodExpenses } = draftReport

  const handleChange = (field) => (e) => {
    updateDraft('foodExpenses', field, Number(e.target.value) || 0)
  }

  return (
    <SectionCard
      title="Food / Raw Material Expenses"
      subtitle="Enter daily food and ingredient costs"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {foodFields.map(({ key, label }) => (
          <InputField
            key={key}
            label={label}
            name={key}
            value={foodExpenses[key]}
            onChange={handleChange(key)}
            prefix="₹"
          />
        ))}
      </div>

      <div className="mt-6 rounded-xl bg-amber-50 border border-amber-200 p-4">
        <p className="text-xs font-medium text-amber-600 uppercase">
          Total Food Cost (Auto)
        </p>
        <p className="text-2xl font-bold text-amber-800 mt-1">
          {formatCurrency(currentCalculations.foodCost)}
        </p>
      </div>
    </SectionCard>
  )
}

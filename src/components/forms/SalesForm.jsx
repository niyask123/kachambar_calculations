import InputField from '../common/InputField'
import SectionCard from '../common/SectionCard'
import HeroDatePicker from '../common/HeroDatePicker'
import { useReports } from '../../context/ReportContext'
import { formatCurrency } from '../../utils/formatters'

const salesFields = [
  { key: 'cashSales', label: 'Cash Sales' },
  { key: 'upiSales', label: 'UPI Sales' },
  { key: 'cardSales', label: 'Card Sales' },
  { key: 'swiggySales', label: 'Swiggy Sales' },
  { key: 'zomatoSales', label: 'Zomato Sales' },
  { key: 'otherOnlineSales', label: 'Other Online Sales' },
  { key: 'discountAmount', label: 'Discount Amount' },
  { key: 'refundAmount', label: 'Refund Amount' },
  { key: 'numberOfOrders', label: 'Number of Orders' },
]

export default function SalesForm() {
  const { draftReport, updateDraft, setDraftDate, currentCalculations } = useReports()
  const { sales } = draftReport

  const handleChange = (field) => (e) => {
    const val = e.target.type === 'number' ? Number(e.target.value) || 0 : e.target.value
    updateDraft('sales', field, val)
  }

  return (
    <SectionCard
      title="Daily Sales"
      subtitle="Enter sales breakdown by payment channel"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <HeroDatePicker
          label="Date"
          value={draftReport.date}
          onChange={setDraftDate}
          isRequired
          ariaLabel="Report date"
        />
        {salesFields.map(({ key, label }) => (
          <InputField
            key={key}
            label={label}
            name={key}
            value={sales[key]}
            onChange={handleChange(key)}
            prefix={key !== 'numberOfOrders' ? '₹' : undefined}
          />
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-xl bg-brand-50 border border-brand-200 p-4">
          <p className="text-xs font-medium text-brand-600 uppercase">
            Total Sales (Auto)
          </p>
          <p className="text-2xl font-bold text-brand-800 mt-1">
            {formatCurrency(currentCalculations.totalSales)}
          </p>
        </div>
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4">
          <p className="text-xs font-medium text-emerald-600 uppercase">
            Net Sales (Auto)
          </p>
          <p className="text-2xl font-bold text-emerald-800 mt-1">
            {formatCurrency(currentCalculations.netSales)}
          </p>
        </div>
      </div>
    </SectionCard>
  )
}

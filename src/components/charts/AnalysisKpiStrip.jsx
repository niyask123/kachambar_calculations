import { Card, Chip } from '@heroui/react'
import { formatCurrency, formatPercent } from '../../utils/formatters'

export default function AnalysisKpiStrip({ summary }) {
  const items = [
    {
      label: 'Net Sales',
      value: formatCurrency(summary.netSales),
      chip: 'Sales',
      color: 'success',
    },
    {
      label: 'Total Expenses',
      value: formatCurrency(summary.totalExpenses),
      chip: 'Expenses',
      color: 'danger',
    },
    {
      label: 'Net Profit',
      value: formatCurrency(summary.netProfit),
      chip: summary.netProfit >= 0 ? 'Profit' : 'Loss',
      color: summary.netProfit >= 0 ? 'success' : 'danger',
    },
    {
      label: 'Food Cost %',
      value: formatPercent(summary.foodCostPercent),
      chip: 'Food',
      color: 'warning',
    },
  ]

  return (
    <div className="mobile-kpi-grid">
      {items.map(({ label, value, chip, color }) => (
        <Card key={label} variant="secondary" className="border border-default-200">
          <Card.Content className="py-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-default-500 uppercase tracking-wide">
                  {label}
                </p>
                <p className="text-xl sm:text-2xl font-bold mt-1">{value}</p>
              </div>
              <Chip color={color} size="sm" variant="soft">
                <Chip.Label>{chip}</Chip.Label>
              </Chip>
            </div>
          </Card.Content>
        </Card>
      ))}
    </div>
  )
}

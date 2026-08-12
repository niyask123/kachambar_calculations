import { Card } from '@heroui/react'
import { formatCurrency } from '../../utils/formatters'

export function HeroChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null

  return (
    <Card className="shadow-lg border border-default-200 min-w-[160px]">
      <Card.Content className="py-3 px-4">
        <p className="text-xs font-semibold text-default-600 mb-2">{label}</p>
        <div className="space-y-1">
          {payload.map((entry) => (
            <div key={entry.name} className="flex items-center justify-between gap-4 text-sm">
              <span className="flex items-center gap-2">
                <span
                  className="inline-block w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: entry.color || entry.fill }}
                />
                <span className="text-default-600">{entry.name}</span>
              </span>
              <span className="font-semibold">{formatCurrency(entry.value)}</span>
            </div>
          ))}
        </div>
      </Card.Content>
    </Card>
  )
}

export function PieTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const item = payload[0]
  return (
    <Card className="shadow-lg border border-default-200">
      <Card.Content className="py-2 px-3">
        <p className="text-sm font-semibold">{item.name}</p>
        <p className="text-sm text-default-600">{formatCurrency(item.value)}</p>
      </Card.Content>
    </Card>
  )
}

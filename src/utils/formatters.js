export function formatCurrency(value) {
  const num = Number(value) || 0
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num)
}

export function formatPercent(value) {
  const num = Number(value) || 0
  if (!isFinite(num)) return '0%'
  return `${num.toFixed(1)}%`
}

export function formatNumber(value) {
  const num = Number(value) || 0
  return new Intl.NumberFormat('en-IN').format(num)
}

export function formatDate(dateStr) {
  if (!dateStr) return '—'
  const date = new Date(dateStr + 'T00:00:00')
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatMonthYear(monthStr) {
  if (!monthStr) return '—'
  const [year, month] = monthStr.split('-')
  const date = new Date(Number(year), Number(month) - 1, 1)
  return date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
}

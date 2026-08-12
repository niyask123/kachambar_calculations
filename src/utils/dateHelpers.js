import { parseDate } from '@internationalized/date'

export function toDateString(dateValue) {
  if (!dateValue) return ''
  const m = String(dateValue.month).padStart(2, '0')
  const d = String(dateValue.day).padStart(2, '0')
  return `${dateValue.year}-${m}-${d}`
}

export function fromDateString(str) {
  if (!str) return null
  try {
    return parseDate(str)
  } catch {
    return null
  }
}

export function toMonthString(dateValue) {
  if (!dateValue) return ''
  return `${dateValue.year}-${String(dateValue.month).padStart(2, '0')}`
}

export function fromMonthString(str) {
  if (!str) return null
  try {
    const [year, month] = str.split('-').map(Number)
    return parseDate(`${year}-${String(month).padStart(2, '0')}-01`)
  } catch {
    return null
  }
}

export function rangeToStrings(range) {
  if (!range?.start || !range?.end) return { start: '', end: '' }
  return {
    start: toDateString(range.start),
    end: toDateString(range.end),
  }
}

export function stringsToRange(start, end) {
  const startDate = fromDateString(start)
  const endDate = fromDateString(end)
  if (!startDate || !endDate) return null
  return { start: startDate, end: endDate }
}

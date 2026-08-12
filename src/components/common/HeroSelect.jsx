import { Description, Label, ListBox, Select } from '@heroui/react'
import { formatMonthYear } from '../../utils/formatters'

/**
 * Reusable HeroUI Select dropdown.
 * @param {Object} props
 * @param {string} props.label
 * @param {string} [props.description]
 * @param {string} props.value - selected option id
 * @param {(value: string) => void} props.onChange
 * @param {{ id: string, label: string }[]} props.options
 * @param {string} [props.placeholder]
 * @param {string} [props.className]
 * @param {boolean} [props.fullWidth]
 */
export default function HeroSelect({
  label,
  description,
  value,
  onChange,
  options,
  placeholder = 'Select option',
  className = 'w-full',
  fullWidth = true,
}) {
  return (
    <Select
      className={className}
      fullWidth={fullWidth}
      placeholder={placeholder}
      selectedKey={value || null}
      onSelectionChange={(key) => {
        if (key != null) onChange(String(key))
      }}
    >
      {label && <Label>{label}</Label>}
      <Select.Trigger>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      {description && <Description>{description}</Description>}
      <Select.Popover>
        <ListBox>
          {options.map(({ id, label: optionLabel }) => (
            <ListBox.Item key={id} id={id} textValue={optionLabel}>
              {optionLabel}
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ))}
        </ListBox>
      </Select.Popover>
    </Select>
  )
}

/** Common "All" option — prepend to any filter list */
export const ALL_OPTION = { id: 'all', label: 'All' }

export const STATUS_OPTIONS = [
  ALL_OPTION,
  { id: 'profit', label: 'Profit Only' },
  { id: 'loss', label: 'Loss Only' },
]

export const SORT_OPTIONS = [
  { id: 'desc', label: 'Newest First' },
  { id: 'asc', label: 'Oldest First' },
]

export const EXPENSE_CATEGORY_OPTIONS = [
  ALL_OPTION,
  { id: 'staff', label: 'Staff Salary' },
  { id: 'rent', label: 'Rent' },
  { id: 'electric', label: 'Electricity' },
  { id: 'gas', label: 'Gas' },
  { id: 'water', label: 'Water' },
  { id: 'packaging', label: 'Packaging' },
  { id: 'marketing', label: 'Marketing' },
  { id: 'delivery', label: 'Delivery Charges' },
  { id: 'maintenance', label: 'Maintenance' },
  { id: 'transport', label: 'Transportation' },
  { id: 'other', label: 'Other Expenses' },
]

/** Build month dropdown options from saved reports */
export function getMonthOptions(reports) {
  const months = [...new Set(reports.map((r) => r.date.slice(0, 7)))].sort().reverse()
  if (months.length === 0) {
    const now = new Date()
    const current = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    return [{ id: current, label: formatMonthYear(current) }]
  }
  return months.map((m) => ({ id: m, label: formatMonthYear(m) }))
}

/** Build date dropdown from saved reports */
export function getReportDateOptions(reports) {
  return [...reports]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((r) => ({ id: r.date, label: r.date }))
}

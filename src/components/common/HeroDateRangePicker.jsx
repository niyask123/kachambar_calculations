import {
  DateField,
  DateRangePicker,
  Label,
} from '@heroui/react'
import { DateRangePickerBody } from './heroCalendarParts'
import { fromDateString, toDateString, stringsToRange } from '../../utils/dateHelpers'

export default function HeroDateRangePicker({
  label,
  start = '',
  end = '',
  onChange,
  className = 'w-full',
  description,
  isRequired = false,
  ariaLabel = 'Select date range',
}) {
  const value = stringsToRange(start, end)

  const handleChange = (range) => {
    if (!onChange) return
    if (!range) {
      onChange({ start: '', end: '' })
      return
    }
    onChange({
      start: toDateString(range.start),
      end: toDateString(range.end),
    })
  }

  return (
    <DateRangePicker
      className={className}
      startName="startDate"
      endName="endDate"
      value={value}
      onChange={handleChange}
      isRequired={isRequired}
    >
      {label && <Label>{label}</Label>}
      <DateRangePickerBody ariaLabel={ariaLabel} />
      {description && (
        <p className="text-xs text-slate-500 mt-1">{description}</p>
      )}
    </DateRangePicker>
  )
}

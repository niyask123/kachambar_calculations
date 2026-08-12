import HeroDatePicker from './HeroDatePicker'
import { fromMonthString, toMonthString, toDateString } from '../../utils/dateHelpers'

export default function HeroMonthPicker({
  label = 'Select Month',
  value = '',
  onChange,
  className = 'w-full',
}) {
  const monthDate = fromMonthString(value)
  const pickerValue = monthDate ? toDateString(monthDate) : ''

  return (
    <HeroDatePicker
      label={label}
      className={className}
      value={pickerValue}
      ariaLabel="Select month"
      onChange={(dateStr) => {
        if (!dateStr) {
          onChange?.('')
          return
        }
        onChange?.(dateStr.slice(0, 7))
      }}
    />
  )
}

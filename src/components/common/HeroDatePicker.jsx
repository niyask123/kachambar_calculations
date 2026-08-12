import {
  DateField,
  DatePicker,
  Label,
  Calendar,
} from '@heroui/react'
import { fromDateString, toDateString } from '../../utils/dateHelpers'

function CalendarContent({ ariaLabel = 'Select date' }) {
  return (
    <Calendar aria-label={ariaLabel}>
      <Calendar.Header>
        <Calendar.YearPickerTrigger>
          <Calendar.YearPickerTriggerHeading />
          <Calendar.YearPickerTriggerIndicator />
        </Calendar.YearPickerTrigger>
        <Calendar.NavButton slot="previous" />
        <Calendar.NavButton slot="next" />
      </Calendar.Header>
      <Calendar.Grid>
        <Calendar.GridHeader>
          {(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}
        </Calendar.GridHeader>
        <Calendar.GridBody>
          {(date) => <Calendar.Cell date={date} />}
        </Calendar.GridBody>
      </Calendar.Grid>
      <Calendar.YearPickerGrid>
        <Calendar.YearPickerGridBody>
          {({ year }) => <Calendar.YearPickerCell year={year} />}
        </Calendar.YearPickerGridBody>
      </Calendar.YearPickerGrid>
    </Calendar>
  )
}

export default function HeroDatePicker({
  label,
  value = '',
  onChange,
  className = 'w-full',
  isRequired = false,
  ariaLabel = 'Select date',
  minValue,
  maxValue,
}) {
  const dateValue = fromDateString(value)

  return (
    <DatePicker
      className={className}
      name="date"
      value={dateValue}
      onChange={(d) => onChange?.(d ? toDateString(d) : '')}
      isRequired={isRequired}
      minValue={minValue}
      maxValue={maxValue}
    >
      {label && <Label>{label}</Label>}
      <DateField.Group fullWidth>
        <DateField.Input>
          {(segment) => <DateField.Segment segment={segment} />}
        </DateField.Input>
        <DateField.Suffix>
          <DatePicker.Trigger>
            <DatePicker.TriggerIndicator />
          </DatePicker.Trigger>
        </DateField.Suffix>
      </DateField.Group>
      <DatePicker.Popover>
        <CalendarContent ariaLabel={ariaLabel} />
      </DatePicker.Popover>
    </DatePicker>
  )
}

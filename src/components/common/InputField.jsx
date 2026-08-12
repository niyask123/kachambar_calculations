export default function InputField({
  label,
  name,
  value,
  onChange,
  type = 'number',
  placeholder = '0',
  prefix,
  required = false,
  min = 0,
  step = type === 'number' ? '1' : undefined,
  className = '',
}) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <label htmlFor={name} className="text-xs font-medium text-slate-600">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      <div className="relative">
        {prefix && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
            {prefix}
          </span>
        )}
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          min={type === 'number' ? min : undefined}
          step={step}
          required={required}
          className={`w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 min-h-[44px] text-base sm:text-sm text-slate-800 shadow-sm transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 ${prefix ? 'pl-8' : ''}`}
        />
      </div>
    </div>
  )
}

import { motion } from 'framer-motion'

export default function SectionCard({ title, subtitle, children, className = '', id }) {
  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className={`rounded-2xl bg-white border border-slate-100 shadow-sm ${className}`}
    >
      {(title || subtitle) && (
        <div className="border-b border-slate-100 px-4 py-3 sm:px-6 sm:py-4">
          {title && (
            <h2 className="text-base sm:text-lg font-semibold text-slate-900">{title}</h2>
          )}
          {subtitle && (
            <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>
          )}
        </div>
      )}
      <div className="p-4 sm:p-6">{children}</div>
    </motion.section>
  )
}

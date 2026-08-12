import { AlertTriangle, Info, CheckCircle } from 'lucide-react'
import SectionCard from './SectionCard'

const icons = { error: AlertTriangle, warning: AlertTriangle, info: Info, success: CheckCircle }
const styles = {
  error: 'bg-red-50 border-red-200 text-red-800',
  warning: 'bg-amber-50 border-amber-200 text-amber-800',
  info: 'bg-blue-50 border-blue-200 text-blue-800',
  success: 'bg-emerald-50 border-emerald-200 text-emerald-800',
}

export default function AlertsPanel({ alerts, title = 'Smart Alerts' }) {
  if (!alerts?.length) {
    return (
      <SectionCard title={title}>
        <div className="flex items-center gap-2 text-sm text-emerald-600">
          <CheckCircle size={18} />
          All clear — no alerts for today
        </div>
      </SectionCard>
    )
  }
  return (
    <SectionCard title={title} subtitle={`${alerts.length} alert(s)`}>
      <div className="space-y-2">
        {alerts.map((a, i) => {
          const Icon = icons[a.type] || Info
          return (
            <div key={i} className={`flex items-start gap-3 rounded-xl border p-3 text-sm ${styles[a.type] || styles.info}`}>
              <Icon size={18} className="shrink-0 mt-0.5" />
              <p>{a.message}</p>
            </div>
          )
        })}
      </div>
    </SectionCard>
  )
}

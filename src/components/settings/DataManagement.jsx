import { useRef } from 'react'
import {
  Database,
  Download,
  Upload,
  Trash2,
  Sparkles,
  HardDrive,
  Copy,
} from 'lucide-react'
import SectionCard from '../common/SectionCard'
import ExportButtons from '../common/ExportButtons'
import { useReports } from '../../context/ReportContext'
import { useToast } from '../../context/ToastContext'
import { formatCurrency } from '../../utils/formatters'
import { calculateReport } from '../../utils/calculations'
import { getStorageStats } from '../../utils/storage'

export default function DataManagement() {
  const {
    reports,
    loadSampleData,
    backupData,
    restoreData,
    clearData,
    copyFromPreviousDay,
    draftReport,
  } = useReports()
  const { showToast } = useToast()
  const fileRef = useRef(null)
  const stats = getStorageStats(reports)

  const handleRestore = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      await restoreData(file)
      showToast('Backup restored successfully!', 'success')
    } catch {
      showToast('Invalid backup file. Please try again.', 'error')
    }
    e.target.value = ''
  }

  const formatBytes = (bytes) => {
    if (bytes < 1024) return `${bytes} B`
    return `${(bytes / 1024).toFixed(1)} KB`
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Data Management</h2>
        <p className="text-sm text-slate-500 mt-1">
          Backup, restore, and manage your restaurant data
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Reports', value: stats.totalReports, icon: Database },
          {
            label: 'Storage Used',
            value: formatBytes(stats.storageSize),
            icon: HardDrive,
          },
          { label: 'Oldest Report', value: stats.oldestDate || '—', icon: Database },
          { label: 'Latest Report', value: stats.newestDate || '—', icon: Database },
        ].map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-2xl bg-white border border-slate-100 p-5 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <Icon size={18} />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">{label}</p>
                <p className="text-lg font-bold text-slate-900">{value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {reports.length > 0 && (
        <SectionCard title="Export All Data" subtitle="Download all reports at once">
          <ExportButtons
            reports={reports}
            showPrint={false}
            showAllPdf
          />
        </SectionCard>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SectionCard
          title="Sample Data"
          subtitle="Load demo data to explore the dashboard"
        >
          <p className="text-sm text-slate-600 mb-4">
            Loads 7 days of realistic restaurant data including sales, food costs,
            and operating expenses. Existing dates will be updated; new dates will
            be added.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => {
                loadSampleData(false)
                showToast('Sample data loaded!', 'success')
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-700 transition"
            >
              <Sparkles size={16} />
              Load Sample Data
            </button>
            <button
              onClick={() => {
                if (confirm('Replace all data with sample data?')) {
                  loadSampleData(true)
                  showToast('Data replaced with sample!', 'info')
                }
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
            >
              Replace All with Sample
            </button>
          </div>
        </SectionCard>

        <SectionCard
          title="Quick Actions"
          subtitle="Speed up daily data entry"
        >
          <p className="text-sm text-slate-600 mb-4">
            Copy expenses from the most recent previous day's report into today's
            entry form. Sales will not be copied.
          </p>
          <button
            onClick={() => {
              const ok = copyFromPreviousDay()
              showToast(
                ok
                  ? 'Copied expenses from previous day!'
                  : 'No previous day report found.',
                ok ? 'success' : 'info'
              )
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
          >
            <Copy size={16} />
            Copy Expenses from Previous Day
          </button>
          <p className="text-xs text-slate-400 mt-2">
            Current entry date: {draftReport.date}
          </p>
        </SectionCard>

        <SectionCard
          title="Backup & Restore"
          subtitle="Export or import your data as JSON"
        >
          <p className="text-sm text-slate-600 mb-4">
            Create a backup file to save on your computer, or restore from a
            previous backup. Useful when switching devices or before clearing data.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => {
                backupData()
                showToast('Backup downloaded!', 'success')
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 transition"
            >
              <Download size={16} />
              Download Backup
            </button>
            <button
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
            >
              <Upload size={16} />
              Restore Backup
            </button>
            <input
              ref={fileRef}
              type="file"
              accept=".json"
              onChange={handleRestore}
              className="hidden"
            />
          </div>
        </SectionCard>

        <SectionCard
          title="Clear Data"
          subtitle="Remove all stored reports"
        >
          <p className="text-sm text-slate-600 mb-4">
            Permanently delete all {stats.totalReports} saved reports from
            localStorage. Download a backup first if you need to keep the data.
          </p>
          <button
            onClick={() => {
              if (
                confirm(
                  'Delete ALL reports? This cannot be undone. Download a backup first!'
                )
              ) {
                clearData()
                showToast('All data cleared.', 'info')
              }
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-100 transition"
          >
            <Trash2 size={16} />
            Clear All Data
          </button>
        </SectionCard>
      </div>

      {reports.length > 0 && (
        <SectionCard title="Storage Preview" subtitle="Recent saved reports">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left">
                  {['Date', 'Net Sales', 'Expenses', 'Profit', 'Status'].map(
                    (h) => (
                      <th
                        key={h}
                        className="py-2 pr-4 text-xs font-semibold text-slate-500 uppercase"
                      >
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody>
                {reports
                  .sort((a, b) => b.date.localeCompare(a.date))
                  .slice(0, 10)
                  .map((r) => {
                    const c = calculateReport(r)
                    return (
                      <tr key={r.id} className="border-b border-slate-50">
                        <td className="py-2 pr-4 font-medium">{r.date}</td>
                        <td className="py-2 pr-4">{formatCurrency(c.netSales)}</td>
                        <td className="py-2 pr-4">
                          {formatCurrency(c.totalExpenses)}
                        </td>
                        <td
                          className={`py-2 pr-4 font-semibold ${c.isProfit ? 'text-emerald-600' : 'text-red-500'}`}
                        >
                          {formatCurrency(c.netProfit)}
                        </td>
                        <td className="py-2">
                          <span
                            className={`text-xs font-semibold px-2 py-0.5 rounded-full ${c.isProfit ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}
                          >
                            {c.isProfit ? 'PROFIT' : 'LOSS'}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}
    </div>
  )
}

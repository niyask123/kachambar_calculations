import {
  Printer,
  FileSpreadsheet,
  FileDown,
  Download,
} from 'lucide-react'
import {
  exportToExcel,
  exportDailyPDF,
  exportMonthlyPDF,
  exportAllPDF,
  printReport,
} from '../../utils/export'

export default function ExportButtons({
  reports,
  report,
  monthStr,
  filename,
  showPrint = true,
  showExcel = true,
  showPdf = true,
  showAllPdf = false,
  size = 'default',
  className = '',
}) {
  const btnClass =
    size === 'sm'
      ? 'inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50 transition'
      : 'inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 transition'

  const handleExcel = () => {
    if (monthStr) exportToExcel(reports, filename || `kachambar-${monthStr}`)
    else if (report) exportToExcel([report], filename || `kachambar-${report.date}`)
    else exportToExcel(reports, filename || 'kachambar-reports')
  }

  const handlePdf = () => {
    if (monthStr) exportMonthlyPDF(reports, monthStr, filename)
    else if (report) exportDailyPDF(report, filename || `kachambar-${report.date}`)
    else exportAllPDF(reports, filename)
  }

  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {showPrint && (
        <button onClick={printReport} className={btnClass}>
          <Printer size={size === 'sm' ? 14 : 16} />
          Print
        </button>
      )}
      {showExcel && (
        <button onClick={handleExcel} className={btnClass}>
          <FileSpreadsheet size={size === 'sm' ? 14 : 16} />
          Excel
        </button>
      )}
      {showPdf && (
        <button onClick={handlePdf} className={btnClass}>
          <FileDown size={size === 'sm' ? 14 : 16} />
          PDF
        </button>
      )}
      {showAllPdf && reports?.length > 0 && (
        <button
          onClick={() => exportAllPDF(reports)}
          className={btnClass}
        >
          <Download size={size === 'sm' ? 14 : 16} />
          All PDF
        </button>
      )}
    </div>
  )
}

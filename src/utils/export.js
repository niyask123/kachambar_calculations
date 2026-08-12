import * as XLSX from 'xlsx'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { calculateReport, aggregateReports } from './calculations'
import { formatCurrency, formatPercent, formatDate, formatMonthYear } from './formatters'

const SALES_LABELS = {
  cashSales: 'Cash Sales',
  upiSales: 'UPI Sales',
  cardSales: 'Card Sales',
  swiggySales: 'Swiggy Sales',
  zomatoSales: 'Zomato Sales',
  otherOnlineSales: 'Other Online Sales',
  discountAmount: 'Discount',
  refundAmount: 'Refund',
  numberOfOrders: 'Orders',
}

const FOOD_LABELS = {
  chicken: 'Chicken',
  beef: 'Beef',
  fish: 'Fish',
  rice: 'Rice',
  vegetables: 'Vegetables',
  fruits: 'Fruits',
  groceries: 'Groceries',
  cookingOil: 'Cooking Oil',
  spices: 'Spices',
  dairyProducts: 'Dairy Products',
  beverages: 'Beverages',
  bakeryItems: 'Bakery Items',
  otherFoodExpenses: 'Other Food',
}

const OP_LABELS = {
  staffSalary: 'Staff Salary',
  rent: 'Rent',
  electricity: 'Electricity',
  gas: 'Gas',
  water: 'Water',
  packaging: 'Packaging',
  cleaningMaterials: 'Cleaning Materials',
  transportation: 'Transportation',
  maintenance: 'Maintenance',
  marketing: 'Marketing',
  deliveryCharges: 'Delivery Charges',
  internetPhone: 'Internet/Phone',
  otherExpenses: 'Other Expenses',
}

function buildSummaryRows(reports) {
  return reports.map((report) => {
    const c = calculateReport(report)
    return {
      Date: report.date,
      'Total Sales': c.totalSales,
      'Net Sales': c.netSales,
      'Food Cost': c.foodCost,
      'Operating Expenses': c.operatingCost,
      'Total Expenses': c.totalExpenses,
      'Gross Profit': c.grossProfit,
      'Net Profit/Loss': c.netProfit,
      'Profit Margin %': Number(c.profitMargin.toFixed(1)),
      'Food Cost %': Number(c.foodCostPercent.toFixed(1)),
      'Loss Amount': c.lossAmount,
      'Loss Margin %': Number(c.lossMargin.toFixed(1)),
      Orders: c.numberOfOrders,
      Status: c.isProfit ? 'PROFIT' : 'LOSS',
    }
  })
}

function buildDetailRows(reports, section, labels) {
  return reports.map((report) => {
    const row = { Date: report.date }
    Object.entries(labels).forEach(([key, label]) => {
      row[label] = Number(report[section]?.[key]) || 0
    })
    return row
  })
}

export function exportToExcel(reports, filename = 'kachambar-reports') {
  const wb = XLSX.utils.book_new()

  const summary = buildSummaryRows(reports)
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(summary), 'P&L Summary')

  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(buildDetailRows(reports, 'sales', SALES_LABELS)),
    'Sales Detail'
  )

  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(buildDetailRows(reports, 'foodExpenses', FOOD_LABELS)),
    'Food Expenses'
  )

  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(
      buildDetailRows(reports, 'operatingExpenses', OP_LABELS)
    ),
    'Operating Expenses'
  )

  if (reports.length > 0) {
    const months = {}
    reports.forEach((r) => {
      const m = r.date.slice(0, 7)
      if (!months[m]) months[m] = []
      months[m].push(r)
    })
    const monthlyRows = Object.entries(months)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, reps]) => {
        const s = aggregateReports(reps)
        return {
          Month: formatMonthYear(month),
          'Total Sales': s.totalSales,
          'Net Sales': s.netSales,
          'Food Cost': s.foodCost,
          'Operating Expenses': s.operatingCost,
          'Total Expenses': s.totalExpenses,
          'Gross Profit': s.grossProfit,
          'Net Profit': s.netProfit,
          'Profit Margin %': Number(s.profitMargin.toFixed(1)),
          'Food Cost %': Number(s.foodCostPercent.toFixed(1)),
          'Total Orders': s.numberOfOrders,
          'Days Recorded': s.daysCount,
          'Avg Daily Sales': Math.round(s.avgDailySales),
          'Avg Daily Profit': Math.round(s.avgDailyProfit),
        }
      })
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(monthlyRows),
      'Monthly Summary'
    )
  }

  XLSX.writeFile(wb, `${filename}.xlsx`)
}

export function exportMonthlyExcel(reports, monthStr, filename) {
  const monthReports = reports.filter((r) => r.date.startsWith(monthStr))
  exportToExcel(monthReports, filename || `kachambar-${monthStr}`)
}

export function exportDailyPDF(report, filename) {
  const calc = calculateReport(report)
  const doc = new jsPDF('p', 'mm', 'a4')
  const pageWidth = doc.internal.pageSize.getWidth()

  doc.setFillColor(234, 88, 12)
  doc.rect(0, 0, pageWidth, 28, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(20)
  doc.setFont('helvetica', 'bold')
  doc.text('Kachambar Restaurant', 14, 14)
  doc.setFontSize(11)
  doc.setFont('helvetica', 'normal')
  doc.text('Daily Profit & Loss Report', 14, 22)

  doc.setTextColor(100, 116, 139)
  doc.setFontSize(10)
  doc.text(formatDate(report.date), pageWidth - 14, 14, { align: 'right' })
  doc.text(
    calc.isProfit ? 'STATUS: PROFIT' : 'STATUS: LOSS',
    pageWidth - 14,
    22,
    { align: 'right' }
  )

  let y = 36

  autoTable(doc, {
    startY: y,
    head: [['Metric', 'Amount']],
    body: [
      ['Total Sales', formatCurrency(calc.totalSales)],
      ['Net Sales', formatCurrency(calc.netSales)],
      ['Food Cost', formatCurrency(calc.foodCost)],
      ['Operating Expenses', formatCurrency(calc.operatingCost)],
      ['Total Expenses', formatCurrency(calc.totalExpenses)],
      ['Gross Profit', formatCurrency(calc.grossProfit)],
      ['Net Profit / Loss', formatCurrency(calc.netProfit)],
      ['Profit Margin', formatPercent(calc.profitMargin)],
      ['Food Cost %', formatPercent(calc.foodCostPercent)],
      ['Number of Orders', String(calc.numberOfOrders)],
    ],
    theme: 'striped',
    headStyles: { fillColor: [234, 88, 12] },
    margin: { left: 14, right: 14 },
  })

  y = doc.lastAutoTable.finalY + 10

  autoTable(doc, {
    startY: y,
    head: [['Sales Breakdown', 'Amount']],
    body: Object.entries(SALES_LABELS).map(([key, label]) => [
      label,
      key === 'numberOfOrders'
        ? String(report.sales[key] || 0)
        : formatCurrency(report.sales[key]),
    ]),
    theme: 'grid',
    headStyles: { fillColor: [16, 185, 129] },
    margin: { left: 14, right: 14 },
  })

  y = doc.lastAutoTable.finalY + 10

  if (y > 240) {
    doc.addPage()
    y = 20
  }

  autoTable(doc, {
    startY: y,
    head: [['Food Expenses', 'Amount']],
    body: Object.entries(FOOD_LABELS)
      .filter(([key]) => Number(report.foodExpenses[key]) > 0)
      .map(([key, label]) => [label, formatCurrency(report.foodExpenses[key])]),
    theme: 'grid',
    headStyles: { fillColor: [245, 158, 11] },
    margin: { left: 14, right: 14 },
  })

  y = doc.lastAutoTable.finalY + 10

  if (y > 240) {
    doc.addPage()
    y = 20
  }

  autoTable(doc, {
    startY: y,
    head: [['Operating Expenses', 'Amount']],
    body: Object.entries(OP_LABELS)
      .filter(([key]) => Number(report.operatingExpenses[key]) > 0)
      .map(([key, label]) => [
        label,
        formatCurrency(report.operatingExpenses[key]),
      ]),
    theme: 'grid',
    headStyles: { fillColor: [59, 130, 246] },
    margin: { left: 14, right: 14 },
  })

  const pageCount = doc.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(148, 163, 184)
    doc.text(
      `Generated on ${new Date().toLocaleString('en-IN')} | Page ${i} of ${pageCount}`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 8,
      { align: 'center' }
    )
  }

  doc.save(filename || `kachambar-${report.date}.pdf`)
}

export function exportMonthlyPDF(reports, monthStr, filename) {
  const monthReports = reports.filter((r) => r.date.startsWith(monthStr))
  const summary = aggregateReports(monthReports)
  const doc = new jsPDF('p', 'mm', 'a4')
  const pageWidth = doc.internal.pageSize.getWidth()

  doc.setFillColor(234, 88, 12)
  doc.rect(0, 0, pageWidth, 28, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(20)
  doc.setFont('helvetica', 'bold')
  doc.text('Kachambar Restaurant', 14, 14)
  doc.setFontSize(11)
  doc.text(`Monthly Report — ${formatMonthYear(monthStr)}`, 14, 22)

  autoTable(doc, {
    startY: 36,
    head: [['Monthly Summary', 'Value']],
    body: [
      ['Total Sales', formatCurrency(summary.totalSales)],
      ['Net Sales', formatCurrency(summary.netSales)],
      ['Food Cost', formatCurrency(summary.foodCost)],
      ['Operating Expenses', formatCurrency(summary.operatingCost)],
      ['Total Expenses', formatCurrency(summary.totalExpenses)],
      ['Gross Profit', formatCurrency(summary.grossProfit)],
      ['Net Profit', formatCurrency(summary.netProfit)],
      ['Profit Margin', formatPercent(summary.profitMargin)],
      ['Food Cost %', formatPercent(summary.foodCostPercent)],
      ['Total Orders', String(summary.numberOfOrders)],
      ['Days Recorded', String(summary.daysCount)],
      ['Avg Daily Sales', formatCurrency(summary.avgDailySales)],
      ['Avg Daily Profit', formatCurrency(summary.avgDailyProfit)],
    ],
    theme: 'striped',
    headStyles: { fillColor: [234, 88, 12] },
    margin: { left: 14, right: 14 },
  })

  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 10,
    head: [['Date', 'Net Sales', 'Expenses', 'Net Profit', 'Orders', 'Status']],
    body: monthReports
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((r) => {
        const c = calculateReport(r)
        return [
          formatDate(r.date),
          formatCurrency(c.netSales),
          formatCurrency(c.totalExpenses),
          formatCurrency(c.netProfit),
          String(c.numberOfOrders),
          c.isProfit ? 'PROFIT' : 'LOSS',
        ]
      }),
    theme: 'grid',
    headStyles: { fillColor: [59, 130, 246] },
    margin: { left: 14, right: 14 },
    styles: { fontSize: 8 },
  })

  doc.save(filename || `kachambar-monthly-${monthStr}.pdf`)
}

export function exportAllPDF(reports, filename = 'kachambar-all-reports') {
  const doc = new jsPDF('l', 'mm', 'a4')
  const pageWidth = doc.internal.pageSize.getWidth()

  doc.setFillColor(234, 88, 12)
  doc.rect(0, 0, pageWidth, 22, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  doc.text('Kachambar Restaurant — All Reports', 14, 14)

  autoTable(doc, {
    startY: 28,
    head: [
      [
        'Date',
        'Net Sales',
        'Food Cost',
        'Op. Expenses',
        'Total Exp.',
        'Net Profit',
        'Margin %',
        'Orders',
        'Status',
      ],
    ],
    body: reports
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((r) => {
        const c = calculateReport(r)
        return [
          r.date,
          formatCurrency(c.netSales),
          formatCurrency(c.foodCost),
          formatCurrency(c.operatingCost),
          formatCurrency(c.totalExpenses),
          formatCurrency(c.netProfit),
          formatPercent(c.profitMargin),
          String(c.numberOfOrders),
          c.isProfit ? 'PROFIT' : 'LOSS',
        ]
      }),
    theme: 'striped',
    headStyles: { fillColor: [234, 88, 12] },
    margin: { left: 10, right: 10 },
    styles: { fontSize: 7 },
  })

  doc.save(`${filename}.pdf`)
}

export function printReport() {
  window.print()
}

import { formatCurrency, formatPercent } from './formatters'

export function evaluateAlerts(calc, settings, report, monthlyWastage = 0) {
  if (!settings?.alerts?.enabled) return []
  const alerts = []
  const t = settings.targets
  const a = settings.alerts

  if (calc.netSales < t.dailySalesTarget) {
    alerts.push({
      type: 'warning',
      message: `Daily sales ${formatCurrency(calc.netSales)} is below target ${formatCurrency(t.dailySalesTarget)}`,
    })
  }
  if (!calc.isProfit) {
    alerts.push({
      type: 'error',
      message: `Running at a loss of ${formatCurrency(calc.lossAmount)} today`,
    })
  }
  if (calc.foodCostPercent > (a.foodCostThreshold || t.maxFoodCostPercent)) {
    alerts.push({
      type: 'warning',
      message: `Food cost ${formatPercent(calc.foodCostPercent)} exceeds limit ${formatPercent(a.foodCostThreshold || t.maxFoodCostPercent)}`,
    })
  }
  if (calc.labourCostPercent > (a.labourCostThreshold || t.maxLabourCostPercent)) {
    alerts.push({
      type: 'warning',
      message: `Labour cost ${formatPercent(calc.labourCostPercent)} is too high`,
    })
  }
  if (calc.wastagePercent > (a.wastageThreshold || t.maxWastagePercent)) {
    alerts.push({
      type: 'warning',
      message: `Wastage ${formatPercent(calc.wastagePercent)} exceeds ${formatPercent(a.wastageThreshold || t.maxWastagePercent)} limit`,
    })
  }
  if (calc.cashDifference !== 0 && Math.abs(calc.cashDifference) > (a.cashMismatchThreshold || 0)) {
    alerts.push({
      type: calc.cashDifference < 0 ? 'error' : 'warning',
      message: calc.cashDifference < 0
        ? `Cash shortage of ${formatCurrency(Math.abs(calc.cashDifference))}`
        : `Cash excess of ${formatCurrency(calc.cashDifference)}`,
    })
  }

  const purchases = report?.purchases || []
  purchases.forEach((p) => {
    const pending = (Number(p.totalAmount) || 0) - (Number(p.paidAmount) || 0)
    if (pending > 0 && p.dueDate && p.dueDate <= new Date().toISOString().split('T')[0]) {
      alerts.push({
        type: 'error',
        message: `Supplier payment due: ${p.supplier} — ${formatCurrency(pending)} pending`,
      })
    }
  })

  const inventory = report?.inventory || []
  inventory.forEach((item) => {
    const closing = Number(item.closingStock) || 0
    const min = Number(item.minStockLevel) || 0
    if (min > 0 && closing <= min * 0.5) {
      alerts.push({ type: 'error', message: `Critical stock: ${item.item}` })
    } else if (min > 0 && closing <= min) {
      alerts.push({ type: 'warning', message: `Low stock: ${item.item}` })
    }
  })

  if (monthlyWastage > 0 && calc.netSales > 0) {
    const wp = (monthlyWastage / calc.netSales) * 100
    if (wp > (a.wastageThreshold || 3)) {
      alerts.push({ type: 'info', message: `Monthly wastage at ${formatPercent(wp)}` })
    }
  }

  return alerts
}

export function getMenuInsights(menuItems = []) {
  if (!menuItems.length) return null
  const enriched = menuItems.map((item) => {
    const price = Number(item.sellingPrice) || 0
    const ingredient = Number(item.ingredientCost) || 0
    const sold = Number(item.numberSold) || 0
    const profitPerItem = price - ingredient
    return {
      ...item,
      foodCostPercent: price > 0 ? (ingredient / price) * 100 : 0,
      profitPerItem,
      totalRevenue: price * sold,
      totalProfit: profitPerItem * sold,
    }
  })
  const bestSelling = [...enriched].sort((a, b) => b.numberSold - a.numberSold)[0]
  const highestProfit = [...enriched].sort((a, b) => b.totalProfit - a.totalProfit)[0]
  const highestFoodCost = [...enriched].sort((a, b) => b.foodCostPercent - a.foodCostPercent)[0]
  const lowestProfit = [...enriched].sort((a, b) => a.totalProfit - b.totalProfit)[0]
  return { enriched, bestSelling, highestProfit, highestFoodCost, lowestProfit }
}

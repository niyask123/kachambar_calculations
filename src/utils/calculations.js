export const STORAGE_KEY = 'kachambar_daily_reports'

export const WASTAGE_REASONS = [
  'Spoilage',
  'Expired',
  'Overproduction',
  'Burnt Food',
  'Customer Return',
  'Kitchen Error',
  'Other',
]

export const FIXED_OPERATING_KEYS = [
  'staffSalary',
  'rent',
  'electricity',
  'gas',
  'water',
  'internetPhone',
  'maintenance',
]

export const VARIABLE_OPERATING_KEYS = [
  'packaging',
  'cleaningMaterials',
  'transportation',
  'marketing',
  'deliveryCharges',
  'otherExpenses',
]

export const FIXED_OPERATING_LABELS = {
  staffSalary: 'Staff Wages / Salary',
  rent: 'Rent',
  electricity: 'Electricity',
  gas: 'Gas',
  water: 'Water',
  internetPhone: 'Internet / Phone',
  maintenance: 'Maintenance',
}

export const VARIABLE_OPERATING_LABELS = {
  packaging: 'Packaging',
  cleaningMaterials: 'Cleaning Materials',
  transportation: 'Transportation',
  marketing: 'Marketing',
  deliveryCharges: 'Delivery Charges',
  otherExpenses: 'Other Variable Expenses',
}

export function sumDailyFixedFromReport(report) {
  const r = migrateReport(report)
  const op = r.operatingExpenses || {}
  const sc = r.staffCost || {}
  const fromOperating = FIXED_OPERATING_KEYS.reduce(
    (sum, key) => sum + (Number(op[key]) || 0),
    0
  )
  return fromOperating + (Number(sc.overtime) || 0) + (Number(sc.bonus) || 0)
}

export function sumDailyVariableFromReport(report) {
  const r = migrateReport(report)
  const op = r.operatingExpenses || {}
  return VARIABLE_OPERATING_KEYS.reduce(
    (sum, key) => sum + (Number(op[key]) || 0),
    0
  )
}

export const emptySales = () => ({
  cashSales: 0,
  upiSales: 0,
  cardSales: 0,
  swiggySales: 0,
  zomatoSales: 0,
  otherOnlineSales: 0,
  discountAmount: 0,
  refundAmount: 0,
  numberOfOrders: 0,
})

export const emptyFoodExpenses = () => ({
  chicken: 0,
  beef: 0,
  fish: 0,
  rice: 0,
  vegetables: 0,
  fruits: 0,
  groceries: 0,
  cookingOil: 0,
  spices: 0,
  dairyProducts: 0,
  beverages: 0,
  bakeryItems: 0,
  otherFoodExpenses: 0,
})

export const emptyOperatingExpenses = () => ({
  staffSalary: 0,
  rent: 0,
  electricity: 0,
  gas: 0,
  water: 0,
  packaging: 0,
  cleaningMaterials: 0,
  transportation: 0,
  maintenance: 0,
  marketing: 0,
  deliveryCharges: 0,
  internetPhone: 0,
  otherExpenses: 0,
})

export const emptyCogs = () => ({
  openingStock: 0,
  purchases: 0,
  closingStock: 0,
  wastage: 0,
  spoilage: 0,
  staffMeals: 0,
  complimentaryFood: 0,
})

export const emptyCashRegister = () => ({
  openingCash: 0,
  cashExpenses: 0,
  cashWithdrawal: 0,
  cashDeposit: 0,
  actualClosingCash: 0,
})

export const emptyOnlinePlatform = () => ({
  swiggyCommission: 0,
  zomatoCommission: 0,
  paymentGatewayCharges: 0,
  platformDeliveryCharges: 0,
  onlineDiscounts: 0,
})

export const emptyStaffCost = () => ({
  overtime: 0,
  bonus: 0,
  advance: 0,
  workingDays: 0,
  workingHours: 0,
  employeeCount: 1,
})

export const emptyDayStatus = () => ({
  isClosed: false,
  closedAt: null,
})

export const emptyDailyReport = (date = new Date().toISOString().split('T')[0]) => ({
  id: crypto.randomUUID(),
  date,
  sales: emptySales(),
  foodExpenses: emptyFoodExpenses(),
  operatingExpenses: emptyOperatingExpenses(),
  cogs: emptyCogs(),
  cashRegister: emptyCashRegister(),
  onlinePlatform: emptyOnlinePlatform(),
  staffCost: emptyStaffCost(),
  menuItems: [],
  wastageItems: [],
  purchases: [],
  inventory: [],
  dayStatus: emptyDayStatus(),
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
})

/** Merge legacy reports with new schema defaults — backward compatible */
export function migrateReport(report) {
  if (!report) return emptyDailyReport()
  const base = emptyDailyReport(report.date)
  return {
    ...base,
    ...report,
    sales: { ...base.sales, ...report.sales },
    foodExpenses: { ...base.foodExpenses, ...report.foodExpenses },
    operatingExpenses: { ...base.operatingExpenses, ...report.operatingExpenses },
    cogs: { ...base.cogs, ...(report.cogs || {}) },
    cashRegister: { ...base.cashRegister, ...(report.cashRegister || {}) },
    onlinePlatform: { ...base.onlinePlatform, ...(report.onlinePlatform || {}) },
    staffCost: { ...base.staffCost, ...(report.staffCost || {}) },
    menuItems: Array.isArray(report.menuItems) ? report.menuItems : [],
    wastageItems: Array.isArray(report.wastageItems) ? report.wastageItems : [],
    purchases: Array.isArray(report.purchases) ? report.purchases : [],
    inventory: Array.isArray(report.inventory) ? report.inventory : [],
    dayStatus: { ...base.dayStatus, ...(report.dayStatus || {}) },
  }
}

export function migrateReports(reports) {
  return (reports || []).map(migrateReport)
}

export function sumValues(obj) {
  if (!obj || typeof obj !== 'object') return 0
  return Object.values(obj).reduce((sum, val) => sum + (Number(val) || 0), 0)
}

export function sumConfiguredFixedCosts(fixedCosts = {}) {
  return (
    (Number(fixedCosts.rent) || 0) +
    (Number(fixedCosts.staffWages) || 0) +
    (Number(fixedCosts.electricity) || 0) +
    (Number(fixedCosts.gas) || 0) +
    (Number(fixedCosts.water) || 0) +
    (Number(fixedCosts.internetPhone) || 0) +
    (Number(fixedCosts.maintenance) || 0) +
    (Number(fixedCosts.insurance) || 0) +
    (Number(fixedCosts.otherFixed) || 0)
  )
}

export function getConfiguredFixedCosts(fixedCosts = {}) {
  const monthly = sumConfiguredFixedCosts(fixedCosts)
  const workingDays = Number(fixedCosts.workingDaysPerMonth) || 26
  return {
    monthly,
    daily: safeDivide(monthly, workingDays),
    workingDays,
  }
}

export function safeDivide(numerator, denominator) {
  const num = Number(numerator) || 0
  const den = Number(denominator) || 0
  if (den === 0) return 0
  return num / den
}

function sumWastageItems(items = []) {
  return items.reduce((s, w) => s + (Number(w.cost) || 0), 0)
}

function sumMenuRevenue(items = []) {
  return items.reduce(
    (s, m) => s + (Number(m.sellingPrice) || 0) * (Number(m.numberSold) || 0),
    0
  )
}

export function calculateReport(report, settings = null) {
  const r = migrateReport(report)
  const { sales, foodExpenses, operatingExpenses, cogs, cashRegister, onlinePlatform, staffCost } = r

  const grossSales =
    (Number(sales.cashSales) || 0) +
    (Number(sales.upiSales) || 0) +
    (Number(sales.cardSales) || 0) +
    (Number(sales.swiggySales) || 0) +
    (Number(sales.zomatoSales) || 0) +
    (Number(sales.otherOnlineSales) || 0)

  const totalSales = grossSales

  const netSales =
    grossSales -
    (Number(sales.discountAmount) || 0) -
    (Number(sales.refundAmount) || 0)

  const categoryFoodCost = sumValues(foodExpenses)
  const cogsBase =
    (Number(cogs.openingStock) || 0) +
    (Number(cogs.purchases) || 0) -
    (Number(cogs.closingStock) || 0)
  const cogsValue = cogsBase > 0 ? cogsBase : categoryFoodCost
  const cogsAdjustments =
    (Number(cogs.wastage) || 0) +
    (Number(cogs.spoilage) || 0) +
    (Number(cogs.staffMeals) || 0) +
    (Number(cogs.complimentaryFood) || 0)
  const trackedWastage = sumWastageItems(r.wastageItems)
  const totalWastageCost = cogsAdjustments + trackedWastage
  const adjustedFoodCost = cogsValue + totalWastageCost
  const foodCost = adjustedFoodCost > 0 ? adjustedFoodCost : categoryFoodCost

  const labourCost =
    (Number(operatingExpenses.staffSalary) || 0) +
    (Number(staffCost.overtime) || 0) +
    (Number(staffCost.bonus) || 0)

  const grossOnlineSales =
    (Number(sales.swiggySales) || 0) +
    (Number(sales.zomatoSales) || 0) +
    (Number(sales.otherOnlineSales) || 0)
  const totalOnlineCharges =
    (Number(onlinePlatform.swiggyCommission) || 0) +
    (Number(onlinePlatform.zomatoCommission) || 0) +
    (Number(onlinePlatform.paymentGatewayCharges) || 0) +
    (Number(onlinePlatform.platformDeliveryCharges) || 0) +
    (Number(onlinePlatform.onlineDiscounts) || 0)
  const netOnlineRevenue = grossOnlineSales - totalOnlineCharges
  const offlineSales = netSales - grossOnlineSales + (Number(onlinePlatform.onlineDiscounts) || 0)

  const operatingCost = sumValues(operatingExpenses)
  const dailyFixedFromEntry = sumDailyFixedFromReport(r)
  const dailyVariableFromEntry = sumDailyVariableFromReport(r)
  const autoFixedExpenses = dailyFixedFromEntry

  const configured = settings?.fixedCosts?.useConfigured
    ? getConfiguredFixedCosts(settings.fixedCosts)
    : null
  const useConfiguredFixed = configured && configured.monthly > 0
  const fixedExpenses = useConfiguredFixed ? configured.daily : autoFixedExpenses
  const fixedCostsSource = useConfiguredFixed ? 'configured' : 'daily'
  const variableExpenses =
    foodCost +
    dailyVariableFromEntry +
    totalOnlineCharges

  const totalOperatingExpenses = operatingCost + totalOnlineCharges
  const totalExpenses = foodCost + totalOperatingExpenses
  const grossProfit = netSales - foodCost
  const netProfit = netSales - totalExpenses
  const profitMargin = safeDivide(netProfit, netSales) * 100
  const foodCostPercent = safeDivide(foodCost, netSales) * 100
  const labourCostPercent = safeDivide(labourCost, netSales) * 100
  const expensePercent = safeDivide(totalExpenses, netSales) * 100
  const wastagePercent = safeDivide(totalWastageCost, netSales) * 100
  const onlineCommissionPercent = safeDivide(totalOnlineCharges, grossOnlineSales) * 100
  const isProfit = netProfit >= 0
  const lossAmount = isProfit ? 0 : Math.abs(netProfit)
  const lossMargin = isProfit ? 0 : safeDivide(lossAmount, netSales) * 100
  const numberOfOrders = Number(sales.numberOfOrders) || 0
  const averageOrderValue = safeDivide(netSales, numberOfOrders)

  const expectedClosingCash =
    (Number(cashRegister.openingCash) || 0) +
    (Number(sales.cashSales) || 0) -
    (Number(cashRegister.cashExpenses) || 0) -
    (Number(cashRegister.cashWithdrawal) || 0) +
    (Number(cashRegister.cashDeposit) || 0)
  const cashDifference =
    (Number(cashRegister.actualClosingCash) || 0) - expectedClosingCash
  const cashMatched = Math.abs(cashDifference) < 1

  const contributionMargin = netSales - variableExpenses
  const contributionMarginPercent = safeDivide(contributionMargin, netSales) * 100
  const breakEvenSales = safeDivide(fixedExpenses, contributionMarginPercent / 100)
  const breakEvenOrders = safeDivide(breakEvenSales, averageOrderValue)

  const workingDays = Number(staffCost.workingDays) || 1
  const workingHours = Number(staffCost.workingHours) || 1
  const employeeCount = Number(staffCost.employeeCount) || 1
  const dailyLabourCost = safeDivide(labourCost, workingDays)
  const hourlyLabourCost = safeDivide(labourCost, workingHours)
  const salesPerEmployee = safeDivide(netSales, employeeCount)

  return {
    // Legacy fields (unchanged semantics)
    totalSales,
    netSales,
    foodCost,
    operatingCost,
    totalExpenses,
    grossProfit,
    netProfit,
    profitMargin,
    foodCostPercent,
    lossAmount,
    lossMargin,
    isProfit,
    numberOfOrders,
    // Advanced metrics
    grossSales,
    categoryFoodCost,
    cogsValue,
    cogsBase,
    adjustedFoodCost,
    totalWastageCost,
    wastagePercent,
    labourCost,
    labourCostPercent,
    fixedExpenses,
    autoFixedExpenses,
    dailyFixedFromEntry,
    dailyVariableFromEntry,
    fixedCostsSource,
    configuredFixedCostsMonthly: configured?.monthly ?? 0,
    configuredFixedCostsDaily: configured?.daily ?? 0,
    variableExpenses,
    totalOperatingExpenses,
    expensePercent,
    averageOrderValue,
    grossOnlineSales,
    totalOnlineCharges,
    netOnlineRevenue,
    offlineSales,
    onlineCommissionPercent,
    expectedClosingCash,
    cashDifference,
    cashMatched,
    contributionMargin,
    contributionMarginPercent,
    breakEvenSales,
    breakEvenOrders,
    dailyLabourCost,
    hourlyLabourCost,
    salesPerEmployee,
    menuRevenue: sumMenuRevenue(r.menuItems),
    isDayClosed: !!r.dayStatus?.isClosed,
  }
}

export function aggregateReports(reports) {
  const migrated = migrateReports(reports)
  const initial = {
    totalSales: 0,
    netSales: 0,
    grossSales: 0,
    foodCost: 0,
    operatingCost: 0,
    totalExpenses: 0,
    grossProfit: 0,
    netProfit: 0,
    labourCost: 0,
    totalWastageCost: 0,
    totalOnlineCharges: 0,
    numberOfOrders: 0,
    daysCount: 0,
  }

  const totals = migrated.reduce((acc, report) => {
    const calc = calculateReport(report)
    return {
      totalSales: acc.totalSales + calc.totalSales,
      netSales: acc.netSales + calc.netSales,
      grossSales: acc.grossSales + calc.grossSales,
      foodCost: acc.foodCost + calc.foodCost,
      operatingCost: acc.operatingCost + calc.operatingCost,
      totalExpenses: acc.totalExpenses + calc.totalExpenses,
      grossProfit: acc.grossProfit + calc.grossProfit,
      netProfit: acc.netProfit + calc.netProfit,
      labourCost: acc.labourCost + calc.labourCost,
      totalWastageCost: acc.totalWastageCost + calc.totalWastageCost,
      totalOnlineCharges: acc.totalOnlineCharges + calc.totalOnlineCharges,
      numberOfOrders: acc.numberOfOrders + calc.numberOfOrders,
      daysCount: acc.daysCount + 1,
    }
  }, initial)

  return {
    ...totals,
    profitMargin: safeDivide(totals.netProfit, totals.netSales) * 100,
    foodCostPercent: safeDivide(totals.foodCost, totals.netSales) * 100,
    labourCostPercent: safeDivide(totals.labourCost, totals.netSales) * 100,
    expensePercent: safeDivide(totals.totalExpenses, totals.netSales) * 100,
    wastagePercent: safeDivide(totals.totalWastageCost, totals.netSales) * 100,
    avgDailySales: safeDivide(totals.netSales, totals.daysCount),
    avgDailyProfit: safeDivide(totals.netProfit, totals.daysCount),
    averageOrderValue: safeDivide(totals.netSales, totals.numberOfOrders),
  }
}

export function simulateProfit({
  dailyOrders = 80,
  averageOrderValue = 300,
  foodCostPercent = 32,
  staffCost = 2500,
  otherExpenses = 5000,
  onlineCommissionPercent = 18,
  onlineSalesPercent = 40,
}) {
  const netSales = dailyOrders * averageOrderValue
  const foodCost = netSales * (foodCostPercent / 100)
  const onlineCharges = netSales * (onlineSalesPercent / 100) * (onlineCommissionPercent / 100)
  const totalExpenses = foodCost + staffCost + otherExpenses + onlineCharges
  const netProfit = netSales - totalExpenses
  return {
    expectedDailySales: netSales,
    expectedMonthlySales: netSales * 30,
    expectedExpenses: totalExpenses,
    expectedMonthlyProfit: netProfit * 30,
    expectedProfitMargin: safeDivide(netProfit, netSales) * 100,
    expectedDailyProfit: netProfit,
  }
}

export function getTargetAchievement(actual, target) {
  const diff = actual - target
  const achievement = safeDivide(actual, target) * 100
  return { actual, target, difference: diff, achievement }
}

export function getInventoryStatus(item) {
  const closing = Number(item.closingStock) || 0
  const min = Number(item.minStockLevel) || 0
  if (min <= 0) return 'normal'
  if (closing <= min * 0.5) return 'critical'
  if (closing <= min) return 'low'
  return 'normal'
}

export function getSupplierSummary(purchases = []) {
  const map = {}
  purchases.forEach((p) => {
    const key = p.supplier || 'Unknown'
    if (!map[key]) map[key] = { supplier: key, total: 0, paid: 0, pending: 0 }
    const total = Number(p.totalAmount) || (Number(p.quantity) || 0) * (Number(p.purchaseRate) || 0)
    const paid = Number(p.paidAmount) || 0
    map[key].total += total
    map[key].paid += paid
    map[key].pending += total - paid
  })
  return Object.values(map)
}

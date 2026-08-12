export const SETTINGS_KEY = 'kachambar_settings'

export const defaultSettings = () => ({
  targets: {
    dailySalesTarget: 25000,
    monthlySalesTarget: 750000,
    dailyProfitTarget: 8000,
    monthlyProfitTarget: 240000,
    targetProfitMargin: 30,
    maxFoodCostPercent: 35,
    maxLabourCostPercent: 25,
    maxWastagePercent: 3,
  },
  alerts: {
    enabled: true,
    foodCostThreshold: 35,
    labourCostThreshold: 25,
    wastageThreshold: 3,
    cashMismatchThreshold: 100,
  },
  fixedCosts: {
    useConfigured: true,
    workingDaysPerMonth: 26,
    rent: 0,
    staffWages: 0,
    electricity: 0,
    gas: 0,
    water: 0,
    internetPhone: 0,
    maintenance: 0,
    insurance: 0,
    otherFixed: 0,
  },
})

export const FIXED_COST_FIELDS = [
  { key: 'rent', label: 'Rent' },
  { key: 'staffWages', label: 'Staff Wages / Salary' },
  { key: 'electricity', label: 'Electricity' },
  { key: 'gas', label: 'Gas' },
  { key: 'water', label: 'Water' },
  { key: 'internetPhone', label: 'Internet / Phone' },
  { key: 'maintenance', label: 'Maintenance' },
  { key: 'insurance', label: 'Insurance' },
  { key: 'otherFixed', label: 'Other Fixed Costs' },
]

export function loadSettings() {
  try {
    const data = localStorage.getItem(SETTINGS_KEY)
    if (!data) return defaultSettings()
    const parsed = JSON.parse(data)
    const defaults = defaultSettings()
    return {
      ...defaults,
      ...parsed,
      targets: { ...defaults.targets, ...parsed.targets },
      alerts: { ...defaults.alerts, ...parsed.alerts },
      fixedCosts: { ...defaults.fixedCosts, ...parsed.fixedCosts },
    }
  } catch {
    return defaultSettings()
  }
}

export function saveSettings(settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
}

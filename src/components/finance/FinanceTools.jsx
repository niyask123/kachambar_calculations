import { useState, useMemo } from 'react'
import { Tabs, Card } from '@heroui/react'
import { Target, TrendingUp, Calculator, Building2 } from 'lucide-react'
import FlexRowTabLabel from '../common/FlexRowTabLabel'
import PageHeader from '../common/PageHeader'
import SectionCard from '../common/SectionCard'
import InputField from '../common/InputField'
import ProgressBar from '../common/ProgressBar'
import { useReports } from '../../context/ReportContext'
import {
  simulateProfit,
  getTargetAchievement,
  getConfiguredFixedCosts,
  sumConfiguredFixedCosts,
} from '../../utils/calculations'
import { FIXED_COST_FIELDS } from '../../utils/settings'
import { formatCurrency, formatPercent } from '../../utils/formatters'

export default function FinanceTools() {
  const { settings, updateSettings, dashboardReport, monthlySummary } = useReports()
  const calc = dashboardReport.calc
  const fixedCosts = settings.fixedCosts
  const configured = useMemo(() => getConfiguredFixedCosts(fixedCosts), [fixedCosts])

  const [sim, setSim] = useState({
    dailyOrders: 80,
    averageOrderValue: 300,
    foodCostPercent: 32,
    staffCost: 2500,
    otherExpenses: 5000,
    onlineCommissionPercent: 18,
    onlineSalesPercent: 40,
  })

  const simResult = useMemo(() => simulateProfit(sim), [sim])
  const targets = settings.targets

  const targetRows = [
    { label: 'Daily Sales', actual: calc.netSales, target: targets.dailySalesTarget },
    { label: 'Daily Profit', actual: calc.netProfit, target: targets.dailyProfitTarget },
    { label: 'Monthly Sales', actual: monthlySummary.netSales, target: targets.monthlySalesTarget },
    { label: 'Monthly Profit', actual: monthlySummary.netProfit, target: targets.monthlyProfitTarget },
    { label: 'Profit Margin', actual: calc.profitMargin, target: targets.targetProfitMargin, isPercent: true },
    { label: 'Food Cost %', actual: calc.foodCostPercent, target: targets.maxFoodCostPercent, isPercent: true, inverse: true },
  ]

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      <PageHeader
        title="Finance Tools"
        subtitle="Fixed costs, break-even, targets & profit simulator"
      />

      <p className="swipe-hint px-0.5">Swipe tabs to see all tools →</p>

      <Tabs defaultSelectedKey="fixed-costs" className="flex-row-tabs w-full min-w-0">
        <Tabs.List aria-label="Finance tools" className="flex flex-row flex-nowrap">
          <Tabs.Tab id="fixed-costs">
            <FlexRowTabLabel icon={Building2} label="Fixed Costs" shortLabel="Fixed" />
            <Tabs.Indicator />
          </Tabs.Tab>
          <Tabs.Tab id="breakeven">
            <FlexRowTabLabel icon={TrendingUp} label="Break-Even" shortLabel="Break-Even" />
            <Tabs.Indicator />
          </Tabs.Tab>
          <Tabs.Tab id="targets">
            <FlexRowTabLabel icon={Target} label="Targets" shortLabel="Targets" />
            <Tabs.Indicator />
          </Tabs.Tab>
          <Tabs.Tab id="simulator">
            <FlexRowTabLabel icon={Calculator} label="Simulator" shortLabel="Simulate" />
            <Tabs.Indicator />
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel id="fixed-costs" className="pt-4 sm:pt-6">
          <SectionCard
            title="Monthly Fixed Costs"
            subtitle="Set rent, staff wages & other fixed expenses once — used for break-even analysis"
          >
            <label className="flex items-center gap-3 mb-6 cursor-pointer">
              <input
                type="checkbox"
                checked={fixedCosts.useConfigured}
                onChange={(e) => updateSettings('fixedCosts', 'useConfigured', e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              <span className="text-sm font-medium text-slate-700">
                Use configured fixed costs for break-even (instead of daily entry values)
              </span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {FIXED_COST_FIELDS.map(({ key, label }) => (
                <InputField
                  key={key}
                  label={`${label} (Monthly)`}
                  value={fixedCosts[key] || 0}
                  onChange={(e) => updateSettings('fixedCosts', key, Number(e.target.value) || 0)}
                  prefix="₹"
                />
              ))}
              <InputField
                label="Working Days per Month"
                value={fixedCosts.workingDaysPerMonth || 26}
                onChange={(e) => updateSettings('fixedCosts', 'workingDaysPerMonth', Number(e.target.value) || 26)}
              />
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              <div className="rounded-xl bg-brand-50 border border-brand-200 p-4">
                <p className="text-xs text-brand-700 font-medium">Total Monthly Fixed Cost</p>
                <p className="text-2xl font-bold text-brand-900 mt-1">
                  {formatCurrency(sumConfiguredFixedCosts(fixedCosts))}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
                <p className="text-xs text-slate-500 font-medium">Daily Fixed Cost (Auto)</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">
                  {formatCurrency(configured.daily)}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  ÷ {configured.workingDays} working days
                </p>
              </div>
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4">
                <p className="text-xs text-emerald-700 font-medium">Currently Used For Break-Even</p>
                <p className="text-2xl font-bold text-emerald-900 mt-1">
                  {formatCurrency(calc.fixedExpenses)}
                </p>
                <p className="text-xs text-emerald-600 mt-1 capitalize">
                  Source: {calc.fixedCostsSource === 'configured' ? 'Your settings' : 'Daily entry'}
                </p>
              </div>
            </div>

            <p className="mt-4 text-xs text-slate-500">
              Tip: Enter monthly amounts here (rent, staff salary, etc.). Daily operating expenses in Daily Entry are still used for actual P&L. Break-even uses these fixed costs when enabled above.
            </p>
          </SectionCard>
        </Tabs.Panel>

        <Tabs.Panel id="breakeven" className="pt-4 sm:pt-6">
          <SectionCard title="Break-Even Analysis" subtitle="Based on today's data">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6">
              {[
                ['Fixed Cost (Daily)', calc.fixedExpenses],
                ['Variable Cost', calc.variableExpenses],
                ['Contribution Margin', calc.contributionMargin],
                ['Contribution %', `${calc.contributionMarginPercent.toFixed(1)}%`],
                ['Break-Even Sales', calc.breakEvenSales],
                ['Break-Even Orders', Math.ceil(calc.breakEvenOrders)],
                ['Required Daily Sales', calc.breakEvenSales],
                ['Avg Order Value', calc.averageOrderValue],
              ].map(([l, v]) => (
                <Card key={l} variant="secondary"><Card.Content className="py-3">
                  <p className="text-xs text-slate-500">{l}</p>
                  <p className="font-bold">{typeof v === 'number' ? formatCurrency(v) : v}</p>
                </Card.Content></Card>
              ))}
            </div>
            <div className="rounded-xl bg-brand-50 border border-brand-200 p-4 text-center">
              <p className="text-lg font-semibold text-brand-800">
                {formatCurrency(calc.breakEvenSales)} daily sales required to reach break-even
              </p>
              <p className="text-sm text-brand-600 mt-1">
                Approximately {Math.ceil(calc.breakEvenOrders)} orders needed at current AOV
              </p>
              {calc.fixedCostsSource === 'configured' && (
                <p className="text-xs text-brand-500 mt-2">
                  Using configured fixed cost of {formatCurrency(calc.configuredFixedCostsDaily)}/day
                  ({formatCurrency(calc.configuredFixedCostsMonthly)}/month)
                </p>
              )}
            </div>
          </SectionCard>
        </Tabs.Panel>

        <Tabs.Panel id="targets" className="pt-4 sm:pt-6">
          <SectionCard title="Target Settings" subtitle="Configure and track goals">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {Object.entries(targets).map(([key, val]) => (
                <InputField key={key} label={key.replace(/([A-Z])/g, ' $1')} value={val}
                  onChange={(e) => updateSettings('targets', key, Number(e.target.value) || 0)} />
              ))}
            </div>
            <h3 className="font-semibold mb-4">Target vs Actual</h3>
            <div className="space-y-4">
              {targetRows.map(({ label, actual, target, isPercent, inverse }) => {
                const ta = getTargetAchievement(actual, target)
                const achievement = inverse
                  ? actual <= target ? 100 : Math.max(0, 100 - (actual - target))
                  : ta.achievement
                return (
                  <div key={label} className="rounded-xl border border-slate-100 p-4">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="font-medium">{label}</span>
                      <span>
                        {isPercent ? formatPercent(actual) : formatCurrency(actual)} / {isPercent ? formatPercent(target) : formatCurrency(target)}
                      </span>
                    </div>
                    <ProgressBar value={achievement} label="Achievement" color={achievement >= 100 ? 'green' : achievement >= 70 ? 'brand' : 'red'} />
                    <p className="text-xs text-slate-500 mt-1">
                      Diff: {isPercent ? formatPercent(ta.difference) : formatCurrency(ta.difference)}
                    </p>
                  </div>
                )
              })}
            </div>
          </SectionCard>
        </Tabs.Panel>

        <Tabs.Panel id="simulator" className="pt-4 sm:pt-6">
          <SectionCard title="Profit Simulator" subtitle="What-if analysis — does not change actual data">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.entries(sim).map(([key, val]) => (
                <InputField key={key} label={key.replace(/([A-Z])/g, ' $1')} value={val}
                  onChange={(e) => setSim((s) => ({ ...s, [key]: Number(e.target.value) || 0 }))} />
              ))}
            </div>
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-4">
              {[
                ['Expected Daily Sales', simResult.expectedDailySales],
                ['Expected Monthly Sales', simResult.expectedMonthlySales],
                ['Expected Expenses', simResult.expectedExpenses],
                ['Expected Daily Profit', simResult.expectedDailyProfit],
                ['Expected Monthly Profit', simResult.expectedMonthlyProfit],
                ['Expected Margin', `${simResult.expectedProfitMargin.toFixed(1)}%`],
              ].map(([l, v]) => (
                <div key={l} className="rounded-xl bg-slate-50 border p-3">
                  <p className="text-xs text-slate-500">{l}</p>
                  <p className="font-bold">{typeof v === 'number' ? formatCurrency(v) : v}</p>
                </div>
              ))}
            </div>
          </SectionCard>
        </Tabs.Panel>
      </Tabs>
    </div>
  )
}

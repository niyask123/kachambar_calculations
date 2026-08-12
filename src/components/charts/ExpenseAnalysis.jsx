import { useMemo, useState } from 'react'
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { Card, Chip, EmptyState, Tabs } from '@heroui/react'
import { BarChart3, PieChart as PieIcon, TrendingUp, Utensils, Globe } from 'lucide-react'
import ChartCard from './ChartCard'
import AnalysisKpiStrip from './AnalysisKpiStrip'
import PageHeader from '../common/PageHeader'
import FlexRowTabLabel from '../common/FlexRowTabLabel'
import HeroSelect, { EXPENSE_CATEGORY_OPTIONS, getMonthOptions } from '../common/HeroSelect'
import { HeroChartTooltip, PieTooltip } from './chartTooltips'
import ExportButtons from '../common/ExportButtons'
import { useReports } from '../../context/ReportContext'
import { aggregateReports, calculateReport } from '../../utils/calculations'
import { formatCurrency, formatMonthYear } from '../../utils/formatters'

const CHART_COLORS = {
  sales: '#17c964',
  expenses: '#f31260',
  profit: '#f97316',
  food: '#f5a524',
  operating: '#006fee',
  trend: '#7828c8',
}

const PIE_COLORS = [
  '#f97316',
  '#17c964',
  '#006fee',
  '#7828c8',
  '#f31260',
  '#f5a524',
  '#06b6d4',
  '#ec4899',
  '#64748b',
  '#84cc16',
  '#a855f7',
  '#14b8a6',
  '#f43f5e',
]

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
  dairyProducts: 'Dairy',
  beverages: 'Beverages',
  bakeryItems: 'Bakery',
  otherFoodExpenses: 'Other Food',
}

const OP_LABELS = {
  staffSalary: 'Staff Salary',
  rent: 'Rent',
  electricity: 'Electricity',
  gas: 'Gas',
  water: 'Water',
  packaging: 'Packaging',
  cleaningMaterials: 'Cleaning',
  transportation: 'Transport',
  maintenance: 'Maintenance',
  marketing: 'Marketing',
  deliveryCharges: 'Delivery',
  internetPhone: 'Internet/Phone',
  otherExpenses: 'Other',
}

function ChartGradients() {
  return (
    <defs>
      <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#17c964" stopOpacity={0.95} />
        <stop offset="100%" stopColor="#17c964" stopOpacity={0.55} />
      </linearGradient>
      <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#f31260" stopOpacity={0.95} />
        <stop offset="100%" stopColor="#f31260" stopOpacity={0.55} />
      </linearGradient>
      <linearGradient id="profitArea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#f97316" stopOpacity={0.35} />
        <stop offset="100%" stopColor="#f97316" stopOpacity={0.02} />
      </linearGradient>
      <linearGradient id="operatingGradient" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#006fee" stopOpacity={0.85} />
        <stop offset="100%" stopColor="#006fee" stopOpacity={0.45} />
      </linearGradient>
      <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#7828c8" stopOpacity={0.95} />
        <stop offset="100%" stopColor="#7828c8" stopOpacity={0.45} />
      </linearGradient>
    </defs>
  )
}

function ChipLegend({ items }) {
  return (
    <div className="flex flex-wrap gap-2 mt-2">
      {items.map(({ name, value, color }, i) => (
        <Chip key={name} size="sm" variant="soft" className="gap-1">
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: color || PIE_COLORS[i % PIE_COLORS.length] }}
          />
          <Chip.Label>
            {name}: {formatCurrency(value)}
          </Chip.Label>
        </Chip>
      ))}
    </div>
  )
}

function NoData({ message }) {
  return (
    <EmptyState className="py-12">
      <BarChart3 className="mx-auto text-default-300 mb-3" size={40} />
      <p className="text-sm text-default-500">{message}</p>
    </EmptyState>
  )
}

export default function ExpenseAnalysis() {
  const { reports, selectedMonth, setSelectedMonth, settings } = useReports()
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [activeTab, setActiveTab] = useState('overview')

  const monthOptions = useMemo(() => getMonthOptions(reports), [reports])

  const monthReports = useMemo(
    () => reports.filter((r) => r.date.startsWith(selectedMonth)),
    [reports, selectedMonth]
  )

  const monthSummary = useMemo(
    () => aggregateReports(monthReports),
    [monthReports]
  )

  const dailyData = useMemo(
    () =>
      [...monthReports]
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((r) => {
          const c = calculateReport(r, settings)
          return {
            date: r.date.slice(8) + '/' + r.date.slice(5, 7),
            sales: c.netSales,
            expenses: c.totalExpenses,
            profit: c.netProfit,
            foodCost: c.foodCost,
            labourCost: c.labourCost,
            wastage: c.totalWastageCost,
            online: c.grossOnlineSales,
            offline: c.offlineSales,
            salesTarget: settings.targets.dailySalesTarget,
            profitTarget: settings.targets.dailyProfitTarget,
          }
        }),
    [monthReports, settings]
  )

  const foodBreakdown = useMemo(() => {
    const totals = {}
    monthReports.forEach((r) => {
      Object.entries(r.foodExpenses).forEach(([key, val]) => {
        totals[key] = (totals[key] || 0) + (Number(val) || 0)
      })
    })
    return Object.entries(totals)
      .filter(([, v]) => v > 0)
      .map(([key, value]) => ({ name: FOOD_LABELS[key] || key, value }))
      .sort((a, b) => b.value - a.value)
  }, [monthReports])

  const expenseBreakdown = useMemo(() => {
    const totals = {}
    monthReports.forEach((r) => {
      Object.entries(r.operatingExpenses).forEach(([key, val]) => {
        totals[key] = (totals[key] || 0) + (Number(val) || 0)
      })
    })
    let data = Object.entries(totals)
      .filter(([, v]) => v > 0)
      .map(([key, value]) => ({ name: OP_LABELS[key] || key, value }))
      .sort((a, b) => b.value - a.value)

    if (categoryFilter !== 'all') {
      data = data.filter((d) =>
        d.name.toLowerCase().includes(categoryFilter.toLowerCase())
      )
    }
    return data
  }, [monthReports, categoryFilter])

  const monthlyTrend = useMemo(() => {
    const months = {}
    reports.forEach((r) => {
      const month = r.date.slice(0, 7)
      if (!months[month]) months[month] = []
      months[month].push(r)
    })
    return Object.entries(months)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, reps]) => {
        const totalProfit = reps.reduce(
          (sum, r) => sum + calculateReport(r, settings).netProfit,
          0
        )
        return {
          month: formatMonthYear(month).split(' ')[0].slice(0, 3) + ' ' + month.slice(2, 4),
          profit: totalProfit,
        }
      })
  }, [reports, settings])

  const totalFoodCost = foodBreakdown.reduce((s, i) => s + i.value, 0)

  if (reports.length === 0) {
    return (
      <Card className="p-8">
        <NoData message="Add daily reports to see expense analysis charts" />
      </Card>
    )
  }

  const axisStyle = { fontSize: 11, fill: 'var(--color-default-500, #71717a)' }

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      <PageHeader
        title="Expense Analysis"
        subtitle={`Visual insights for ${formatMonthYear(selectedMonth)}`}
      >
        <HeroSelect
          label="Analysis Month"
          value={selectedMonth}
          onChange={setSelectedMonth}
          options={monthOptions}
          placeholder="Choose month"
          className="w-full sm:w-56"
        />
        <HeroSelect
          label="Expense Category"
          value={categoryFilter}
          onChange={setCategoryFilter}
          options={EXPENSE_CATEGORY_OPTIONS}
          placeholder="All Categories"
          className="w-full sm:w-52"
        />
        <ExportButtons reports={reports} monthStr={selectedMonth} size="sm" />
      </PageHeader>

      {monthReports.length > 0 && <AnalysisKpiStrip summary={monthSummary} />}

      <p className="swipe-hint px-0.5">Swipe tabs to see chart sections →</p>

      <Tabs
        selectedKey={activeTab}
        onSelectionChange={(key) => setActiveTab(String(key))}
        className="flex-row-tabs w-full min-w-0"
      >
        <Tabs.List aria-label="Chart sections" className="flex flex-row flex-nowrap">
          <Tabs.Tab id="overview">
            <FlexRowTabLabel icon={BarChart3} label="Overview" shortLabel="Overview" />
            <Tabs.Indicator />
          </Tabs.Tab>
          <Tabs.Tab id="food">
            <FlexRowTabLabel icon={Utensils} label="Food Cost" shortLabel="Food" />
            <Tabs.Indicator />
          </Tabs.Tab>
          <Tabs.Tab id="operating">
            <FlexRowTabLabel icon={PieIcon} label="Operating" shortLabel="Ops" />
            <Tabs.Indicator />
          </Tabs.Tab>
          <Tabs.Tab id="trends">
            <FlexRowTabLabel icon={TrendingUp} label="Trends" shortLabel="Trends" />
            <Tabs.Indicator />
          </Tabs.Tab>
          <Tabs.Tab id="advanced">
            <FlexRowTabLabel icon={Globe} label="Advanced" shortLabel="More" />
            <Tabs.Indicator />
          </Tabs.Tab>
        </Tabs.List>

        {/* Overview Tab */}
        <Tabs.Panel id="overview" className="pt-4 sm:pt-6">
          {monthReports.length === 0 ? (
            <NoData message={`No reports for ${formatMonthYear(selectedMonth)}`} />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              <ChartCard
                title="Daily Sales vs Expenses"
                description="Compare net sales against total daily expenses"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailyData} barGap={4}>
                    <ChartGradients />
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-default-200, #e4e4e7)" vertical={false} />
                    <XAxis dataKey="date" tick={axisStyle} axisLine={false} tickLine={false} />
                    <YAxis tick={axisStyle} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                    <Tooltip content={<HeroChartTooltip />} cursor={{ fill: 'rgba(0,0,0,0.04)' }} />
                    <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                    <Bar dataKey="sales" name="Net Sales" fill="url(#salesGradient)" radius={[6, 6, 0, 0]} maxBarSize={36} />
                    <Bar dataKey="expenses" name="Expenses" fill="url(#expenseGradient)" radius={[6, 6, 0, 0]} maxBarSize={36} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard
                title="Daily Profit Trend"
                description="Net profit movement across the month"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dailyData}>
                    <ChartGradients />
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-default-200, #e4e4e7)" vertical={false} />
                    <XAxis dataKey="date" tick={axisStyle} axisLine={false} tickLine={false} />
                    <YAxis tick={axisStyle} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                    <Tooltip content={<HeroChartTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="profit"
                      name="Net Profit"
                      stroke={CHART_COLORS.profit}
                      strokeWidth={2.5}
                      fill="url(#profitArea)"
                      dot={{ fill: CHART_COLORS.profit, r: 4, strokeWidth: 2, stroke: '#fff' }}
                      activeDot={{ r: 6 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </ChartCard>
            </div>
          )}
        </Tabs.Panel>

        {/* Food Tab */}
        <Tabs.Panel id="food" className="pt-4 sm:pt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            <ChartCard
              title="Food Cost Breakdown"
              description={`Total food cost: ${formatCurrency(totalFoodCost)}`}
              footer={
                foodBreakdown.length > 0 && (
                  <ChipLegend
                    items={foodBreakdown.slice(0, 6).map((item, i) => ({
                      ...item,
                      color: PIE_COLORS[i],
                    }))}
                  />
                )
              }
              height={340}
            >
              {foodBreakdown.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={foodBreakdown}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={2}
                      dataKey="value"
                      stroke="none"
                    >
                      {foodBreakdown.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<PieTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <NoData message="No food expense data for this month" />
              )}
            </ChartCard>

            <ChartCard
              title="Daily Food Cost"
              description="Food/raw material cost per day"
            >
              {dailyData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailyData}>
                    <ChartGradients />
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-default-200, #e4e4e7)" vertical={false} />
                    <XAxis dataKey="date" tick={axisStyle} axisLine={false} tickLine={false} />
                    <YAxis tick={axisStyle} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                    <Tooltip content={<HeroChartTooltip />} />
                    <Bar
                      dataKey="foodCost"
                      name="Food Cost"
                      fill={CHART_COLORS.food}
                      radius={[6, 6, 0, 0]}
                      maxBarSize={40}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <NoData message="No daily food cost data" />
              )}
            </ChartCard>
          </div>
        </Tabs.Panel>

        {/* Operating Tab */}
        <Tabs.Panel id="operating" className="pt-4 sm:pt-6">
          <ChartCard
            title="Operating Expense Breakdown"
            description="Overhead and operating costs by category"
            footer={
              expenseBreakdown.length > 0 && (
                <ChipLegend
                  items={expenseBreakdown.slice(0, 8).map((item, i) => ({
                    ...item,
                    color: PIE_COLORS[i],
                  }))}
                />
              )
            }
            height={380}
          >
            {expenseBreakdown.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={expenseBreakdown} layout="vertical" barSize={18}>
                  <ChartGradients />
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-default-200, #e4e4e7)" horizontal={false} />
                  <XAxis type="number" tick={axisStyle} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                  <YAxis type="category" dataKey="name" tick={{ ...axisStyle, fontSize: 10 }} width={72} axisLine={false} tickLine={false} />
                  <Tooltip content={<PieTooltip />} cursor={{ fill: 'rgba(0,0,0,0.04)' }} />
                  <Bar dataKey="value" name="Amount" fill="url(#operatingGradient)" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <NoData message="No operating expense data for selected filter" />
            )}
          </ChartCard>
        </Tabs.Panel>

        {/* Trends Tab */}
        <Tabs.Panel id="trends" className="pt-4 sm:pt-6">
          {monthlyTrend.length > 1 ? (
            <ChartCard
              title="Monthly Profit Trend"
              description="Net profit comparison across all recorded months"
              height={360}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyTrend}>
                  <ChartGradients />
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-default-200, #e4e4e7)" vertical={false} />
                  <XAxis dataKey="month" tick={axisStyle} axisLine={false} tickLine={false} />
                  <YAxis tick={axisStyle} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                  <Tooltip content={<HeroChartTooltip />} cursor={{ fill: 'rgba(0,0,0,0.04)' }} />
                  <Bar
                    dataKey="profit"
                    name="Net Profit"
                    fill="url(#trendGradient)"
                    radius={[8, 8, 0, 0]}
                    maxBarSize={48}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          ) : (
            <Card>
              <Card.Content>
                <NoData message="Add reports for multiple months to see profit trends" />
              </Card.Content>
            </Card>
          )}
        </Tabs.Panel>

        <Tabs.Panel id="advanced" className="pt-4 sm:pt-6">
          {monthReports.length === 0 ? (
            <NoData message={`No reports for ${formatMonthYear(selectedMonth)}`} />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              <ChartCard title="Labour Cost Trend" description="Daily labour cost for the month">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dailyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-default-200, #e4e4e7)" vertical={false} />
                    <XAxis dataKey="date" tick={axisStyle} axisLine={false} tickLine={false} />
                    <YAxis tick={axisStyle} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                    <Tooltip content={<HeroChartTooltip />} />
                    <Area type="monotone" dataKey="labourCost" name="Labour Cost" stroke="#7828c8" fill="#7828c8" fillOpacity={0.15} strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard title="Online vs Offline Sales" description="Channel split per day">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailyData} barGap={4}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-default-200, #e4e4e7)" vertical={false} />
                    <XAxis dataKey="date" tick={axisStyle} axisLine={false} tickLine={false} />
                    <YAxis tick={axisStyle} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                    <Tooltip content={<HeroChartTooltip />} />
                    <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                    <Bar dataKey="online" name="Online" fill="#006fee" radius={[6, 6, 0, 0]} maxBarSize={32} />
                    <Bar dataKey="offline" name="Offline" fill="#17c964" radius={[6, 6, 0, 0]} maxBarSize={32} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard title="Target vs Actual Sales" description="Daily sales against target">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailyData} barGap={4}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-default-200, #e4e4e7)" vertical={false} />
                    <XAxis dataKey="date" tick={axisStyle} axisLine={false} tickLine={false} />
                    <YAxis tick={axisStyle} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                    <Tooltip content={<HeroChartTooltip />} />
                    <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                    <Bar dataKey="sales" name="Actual Sales" fill="#17c964" radius={[6, 6, 0, 0]} maxBarSize={32} />
                    <Bar dataKey="salesTarget" name="Target" fill="#f5a524" radius={[6, 6, 0, 0]} maxBarSize={32} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard title="Wastage Trend" description="Daily wastage cost">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-default-200, #e4e4e7)" vertical={false} />
                    <XAxis dataKey="date" tick={axisStyle} axisLine={false} tickLine={false} />
                    <YAxis tick={axisStyle} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}`} />
                    <Tooltip content={<HeroChartTooltip />} />
                    <Bar dataKey="wastage" name="Wastage" fill="#f31260" radius={[6, 6, 0, 0]} maxBarSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>
            </div>
          )}
        </Tabs.Panel>
      </Tabs>
    </div>
  )
}

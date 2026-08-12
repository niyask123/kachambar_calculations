import InputField from '../../common/InputField'
import SectionCard from '../../common/SectionCard'
import HeroSelect from '../../common/HeroSelect'
import { useReports } from '../../../context/ReportContext'
import { formatCurrency } from '../../../utils/formatters'
import { WASTAGE_REASONS, getInventoryStatus } from '../../../utils/calculations'
import { getMenuInsights } from '../../../utils/alerts'
import { Plus, Trash2 } from 'lucide-react'

function useListHelpers(listName) {
  const { draftReport, updateDraftList, updateDraftArrayItem, addDraftListItem, removeDraftListItem } = useReports()
  const items = draftReport[listName] || []
  return { items, updateDraftList, updateDraftArrayItem, addDraftListItem, removeDraftListItem, listName }
}

export function CogsForm() {
  const { draftReport, updateDraft, currentCalculations } = useReports()
  const c = draftReport.cogs || {}
  const calc = currentCalculations
  const fields = [
    ['openingStock', 'Opening Stock Value'],
    ['purchases', 'Purchases'],
    ['closingStock', 'Closing Stock Value'],
    ['wastage', 'Wastage'],
    ['spoilage', 'Spoilage'],
    ['staffMeals', 'Staff Meals'],
    ['complimentaryFood', 'Complimentary Food'],
  ]
  return (
    <SectionCard title="COGS Calculation" subtitle="Cost of Goods Sold tracking">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {fields.map(([key, label]) => (
          <InputField key={key} label={label} name={key} value={c[key] || 0}
            onChange={(e) => updateDraft('cogs', key, Number(e.target.value) || 0)} prefix="₹" />
        ))}
      </div>
      <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          ['COGS', calc.cogsBase],
          ['Adjusted Food Cost', calc.adjustedFoodCost],
          ['Food Cost %', `${calc.foodCostPercent.toFixed(1)}%`],
          ['Wastage Cost', calc.totalWastageCost],
        ].map(([l, v]) => (
          <div key={l} className="rounded-xl bg-amber-50 border border-amber-200 p-3">
            <p className="text-xs text-amber-700">{l}</p>
            <p className="font-bold text-amber-900">{typeof v === 'number' ? formatCurrency(v) : v}</p>
          </div>
        ))}
      </div>
    </SectionCard>
  )
}

export function CashRegisterForm() {
  const { draftReport, updateDraft, currentCalculations } = useReports()
  const cr = draftReport.cashRegister || {}
  const calc = currentCalculations
  const fields = [
    ['openingCash', 'Opening Cash'],
    ['cashExpenses', 'Cash Expenses'],
    ['cashWithdrawal', 'Cash Withdrawal'],
    ['cashDeposit', 'Cash Deposit'],
    ['actualClosingCash', 'Actual Closing Cash'],
  ]
  return (
    <SectionCard title="Cash Register" subtitle="Daily cash closing & reconciliation">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {fields.map(([key, label]) => (
          <InputField key={key} label={label} name={key} value={cr[key] || 0}
            onChange={(e) => updateDraft('cashRegister', key, Number(e.target.value) || 0)} prefix="₹" />
        ))}
      </div>
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl bg-slate-50 border p-3">
          <p className="text-xs text-slate-500">Expected Closing</p>
          <p className="font-bold">{formatCurrency(calc.expectedClosingCash)}</p>
        </div>
        <div className={`rounded-xl border p-3 ${calc.cashMatched ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'}`}>
          <p className="text-xs">Cash Difference</p>
          <p className="font-bold">{formatCurrency(calc.cashDifference)}</p>
          <p className="text-sm mt-1">{calc.cashMatched ? '✅ Cash Matched' : calc.cashDifference < 0 ? '⚠️ Cash Shortage' : '⚠️ Cash Excess'}</p>
        </div>
        <div className="rounded-xl bg-slate-50 border p-3">
          <p className="text-xs text-slate-500">Cash Sales (from sales)</p>
          <p className="font-bold">{formatCurrency(draftReport.sales?.cashSales || 0)}</p>
        </div>
      </div>
    </SectionCard>
  )
}

export function OnlinePlatformForm() {
  const { draftReport, updateDraft, currentCalculations } = useReports()
  const op = draftReport.onlinePlatform || {}
  const calc = currentCalculations
  const fields = [
    ['swiggyCommission', 'Swiggy Commission'],
    ['zomatoCommission', 'Zomato Commission'],
    ['paymentGatewayCharges', 'Payment Gateway Charges'],
    ['platformDeliveryCharges', 'Platform Delivery Charges'],
    ['onlineDiscounts', 'Online Discounts'],
  ]
  return (
    <SectionCard title="Online Platform Costs" subtitle="Swiggy, Zomato & online charges">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {fields.map(([key, label]) => (
          <InputField key={key} label={label} name={key} value={op[key] || 0}
            onChange={(e) => updateDraft('onlinePlatform', key, Number(e.target.value) || 0)} prefix="₹" />
        ))}
      </div>
      <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          ['Gross Online Sales', calc.grossOnlineSales],
          ['Total Charges', calc.totalOnlineCharges],
          ['Net Online Revenue', calc.netOnlineRevenue],
          ['Commission %', `${calc.onlineCommissionPercent.toFixed(1)}%`],
        ].map(([l, v]) => (
          <div key={l} className="rounded-xl bg-blue-50 border border-blue-200 p-3">
            <p className="text-xs text-blue-700">{l}</p>
            <p className="font-bold">{typeof v === 'number' ? formatCurrency(v) : v}</p>
          </div>
        ))}
      </div>
    </SectionCard>
  )
}

export function StaffCostForm() {
  const { draftReport, updateDraft, currentCalculations } = useReports()
  const sc = draftReport.staffCost || {}
  const calc = currentCalculations
  const fields = [
    ['overtime', 'Overtime', true],
    ['bonus', 'Bonus', true],
    ['advance', 'Advance', true],
    ['workingDays', 'Working Days', false],
    ['workingHours', 'Working Hours', false],
    ['employeeCount', 'Employee Count', false],
  ]
  return (
    <SectionCard title="Staff Cost Analysis" subtitle="Labour cost extends staff salary in operating expenses">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {fields.map(([key, label, isCurrency]) => (
          <InputField key={key} label={label} name={key} value={sc[key] || 0}
            onChange={(e) => updateDraft('staffCost', key, Number(e.target.value) || 0)}
            prefix={isCurrency ? '₹' : undefined} />
        ))}
      </div>
      <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          ['Total Labour Cost', calc.labourCost],
          ['Labour Cost %', `${calc.labourCostPercent.toFixed(1)}%`],
          ['Daily Labour Cost', calc.dailyLabourCost],
          ['Sales / Employee', calc.salesPerEmployee],
        ].map(([l, v]) => (
          <div key={l} className="rounded-xl bg-purple-50 border border-purple-200 p-3">
            <p className="text-xs text-purple-700">{l}</p>
            <p className="font-bold">{typeof v === 'number' ? formatCurrency(v) : v}</p>
          </div>
        ))}
      </div>
    </SectionCard>
  )
}

export function WastageForm() {
  const { items, updateDraftArrayItem, addDraftListItem, removeDraftListItem, listName } = useListHelpers('wastageItems')
  const { currentCalculations } = useReports()
  const reasonOptions = WASTAGE_REASONS.map((r) => ({ id: r, label: r }))
  return (
    <SectionCard title="Wastage Tracking" subtitle="Track spoilage separately from daily expenses">
      <div className="space-y-4">
        {items.map((item, i) => (
          <div key={item.id || i} className="grid grid-cols-1 sm:grid-cols-6 gap-3 p-4 rounded-xl border border-slate-100 bg-slate-50">
            <InputField label="Item" value={item.item || ''} onChange={(e) => updateDraftArrayItem(listName, i, 'item', e.target.value)} type="text" placeholder="Item name" />
            <InputField label="Qty" value={item.quantity || 0} onChange={(e) => updateDraftArrayItem(listName, i, 'quantity', Number(e.target.value) || 0)} />
            <InputField label="Cost" value={item.cost || 0} onChange={(e) => updateDraftArrayItem(listName, i, 'cost', Number(e.target.value) || 0)} prefix="₹" />
            <HeroSelect label="Reason" value={item.reason || 'Other'} onChange={(v) => updateDraftArrayItem(listName, i, 'reason', v)} options={reasonOptions} className="w-full" />
            <InputField label="Date" type="date" value={item.date || ''} onChange={(e) => updateDraftArrayItem(listName, i, 'date', e.target.value)} />
            <button type="button" onClick={() => removeDraftListItem(listName, i)} className="self-end p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 size={18} /></button>
          </div>
        ))}
        <button type="button" onClick={() => addDraftListItem(listName, { item: '', quantity: 0, cost: 0, reason: 'Spoilage', date: new Date().toISOString().split('T')[0] })}
          className="inline-flex items-center gap-2 text-sm font-medium text-brand-600 hover:text-brand-700">
          <Plus size={16} /> Add Wastage Entry
        </button>
      </div>
      <div className="mt-4 rounded-xl bg-red-50 border border-red-200 p-3">
        <p className="text-xs text-red-700">Total Wastage Cost</p>
        <p className="font-bold text-red-900">{formatCurrency(currentCalculations.totalWastageCost)} ({currentCalculations.wastagePercent.toFixed(1)}%)</p>
      </div>
    </SectionCard>
  )
}

export function MenuItemsForm() {
  const { items, updateDraftArrayItem, addDraftListItem, removeDraftListItem, listName } = useListHelpers('menuItems')
  const { currentCalculations } = useReports()
  const insights = getMenuInsights(items)
  return (
    <SectionCard title="Menu Item Profitability" subtitle="Track item-level margins">
      <div className="space-y-4">
        {items.map((item, i) => {
          const price = Number(item.sellingPrice) || 0
          const ing = Number(item.ingredientCost) || 0
          const sold = Number(item.numberSold) || 0
          const fc = price > 0 ? ((ing / price) * 100).toFixed(1) : 0
          const profit = (price - ing) * sold
          return (
            <div key={item.id || i} className="p-4 rounded-xl border border-slate-100 bg-slate-50 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                <InputField label="Item Name" value={item.name || ''} onChange={(e) => updateDraftArrayItem(listName, i, 'name', e.target.value)} type="text" />
                <InputField label="Selling Price" value={item.sellingPrice || 0} onChange={(e) => updateDraftArrayItem(listName, i, 'sellingPrice', Number(e.target.value) || 0)} prefix="₹" />
                <InputField label="Ingredient Cost" value={item.ingredientCost || 0} onChange={(e) => updateDraftArrayItem(listName, i, 'ingredientCost', Number(e.target.value) || 0)} prefix="₹" />
                <InputField label="Qty Sold" value={item.numberSold || 0} onChange={(e) => updateDraftArrayItem(listName, i, 'numberSold', Number(e.target.value) || 0)} />
                <button type="button" onClick={() => removeDraftListItem(listName, i)} className="self-end p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 size={18} /></button>
              </div>
              <p className="text-xs text-slate-500">Food Cost: {fc}% | Profit: {formatCurrency(profit)}</p>
            </div>
          )
        })}
        <button type="button" onClick={() => addDraftListItem(listName, { name: '', sellingPrice: 0, ingredientCost: 0, numberSold: 0 })}
          className="inline-flex items-center gap-2 text-sm font-medium text-brand-600"><Plus size={16} /> Add Menu Item</button>
      </div>
      {insights && (
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          {[
            ['Best Seller', insights.bestSelling?.name],
            ['Highest Profit', insights.highestProfit?.name],
            ['Highest Food Cost', insights.highestFoodCost?.name],
            ['Lowest Profit', insights.lowestProfit?.name],
          ].map(([l, v]) => (
            <div key={l} className="rounded-lg bg-brand-50 border border-brand-200 p-2">
              <p className="text-brand-600">{l}</p>
              <p className="font-semibold truncate">{v || '—'}</p>
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  )
}

export function PurchasesForm() {
  const { items, updateDraftArrayItem, addDraftListItem, removeDraftListItem, listName } = useListHelpers('purchases')
  const statusOptions = [
    { id: 'paid', label: 'Paid' },
    { id: 'partial', label: 'Partial' },
    { id: 'pending', label: 'Pending' },
  ]
  return (
    <SectionCard title="Purchase & Supplier Tracking" subtitle="Supplier-wise purchase records">
      <div className="space-y-4">
        {items.map((item, i) => {
          const total = (Number(item.quantity) || 0) * (Number(item.purchaseRate) || 0)
          const pending = total - (Number(item.paidAmount) || 0)
          return (
            <div key={item.id || i} className="p-4 rounded-xl border border-slate-100 bg-slate-50 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <InputField label="Supplier" value={item.supplier || ''} onChange={(e) => updateDraftArrayItem(listName, i, 'supplier', e.target.value)} type="text" />
                <InputField label="Item" value={item.item || ''} onChange={(e) => updateDraftArrayItem(listName, i, 'item', e.target.value)} type="text" />
                <InputField label="Quantity" value={item.quantity || 0} onChange={(e) => updateDraftArrayItem(listName, i, 'quantity', Number(e.target.value) || 0)} />
                <InputField label="Rate" value={item.purchaseRate || 0} onChange={(e) => updateDraftArrayItem(listName, i, 'purchaseRate', Number(e.target.value) || 0)} prefix="₹" />
                <InputField label="Paid Amount" value={item.paidAmount || 0} onChange={(e) => updateDraftArrayItem(listName, i, 'paidAmount', Number(e.target.value) || 0)} prefix="₹" />
                <HeroSelect label="Status" value={item.paymentStatus || 'pending'} onChange={(v) => updateDraftArrayItem(listName, i, 'paymentStatus', v)} options={statusOptions} />
                <InputField label="Due Date" type="date" value={item.dueDate || ''} onChange={(e) => updateDraftArrayItem(listName, i, 'dueDate', e.target.value)} />
                <button type="button" onClick={() => removeDraftListItem(listName, i)} className="self-end p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 size={18} /></button>
              </div>
              <p className="text-xs text-slate-500">Total: {formatCurrency(total)} | Pending: {formatCurrency(pending)}</p>
            </div>
          )
        })}
        <button type="button" onClick={() => addDraftListItem(listName, { supplier: '', item: '', quantity: 0, purchaseRate: 0, paidAmount: 0, paymentStatus: 'pending', dueDate: '' })}
          className="inline-flex items-center gap-2 text-sm font-medium text-brand-600"><Plus size={16} /> Add Purchase</button>
      </div>
    </SectionCard>
  )
}

export function InventoryForm() {
  const { items, updateDraftArrayItem, addDraftListItem, removeDraftListItem, listName } = useListHelpers('inventory')
  const statusLabel = { normal: '🟢 Normal', low: '🟡 Low Stock', critical: '🔴 Critical' }
  return (
    <SectionCard title="Inventory Tracking" subtitle="Stock levels with min level alerts">
      <div className="space-y-4">
        {items.map((item, i) => {
          const closing = (Number(item.openingStock) || 0) + (Number(item.purchases) || 0) - (Number(item.consumption) || 0) - (Number(item.wastage) || 0)
          const stockValue = closing * (Number(item.unitCost) || 0)
          const status = getInventoryStatus({ ...item, closingStock: closing })
          return (
            <div key={item.id || i} className="p-4 rounded-xl border border-slate-100 bg-slate-50 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <InputField label="Item" value={item.item || ''} onChange={(e) => updateDraftArrayItem(listName, i, 'item', e.target.value)} type="text" />
                <InputField label="Opening Stock" value={item.openingStock || 0} onChange={(e) => updateDraftArrayItem(listName, i, 'openingStock', Number(e.target.value) || 0)} />
                <InputField label="Purchases" value={item.purchases || 0} onChange={(e) => updateDraftArrayItem(listName, i, 'purchases', Number(e.target.value) || 0)} />
                <InputField label="Consumption" value={item.consumption || 0} onChange={(e) => updateDraftArrayItem(listName, i, 'consumption', Number(e.target.value) || 0)} />
                <InputField label="Wastage" value={item.wastage || 0} onChange={(e) => updateDraftArrayItem(listName, i, 'wastage', Number(e.target.value) || 0)} />
                <InputField label="Min Stock Level" value={item.minStockLevel || 0} onChange={(e) => updateDraftArrayItem(listName, i, 'minStockLevel', Number(e.target.value) || 0)} />
                <InputField label="Unit Cost" value={item.unitCost || 0} onChange={(e) => updateDraftArrayItem(listName, i, 'unitCost', Number(e.target.value) || 0)} prefix="₹" />
                <button type="button" onClick={() => removeDraftListItem(listName, i)} className="self-end p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 size={18} /></button>
              </div>
              <p className="text-xs">Closing: {closing} | Value: {formatCurrency(stockValue)} | {statusLabel[status]}</p>
            </div>
          )
        })}
        <button type="button" onClick={() => addDraftListItem(listName, { item: '', openingStock: 0, purchases: 0, consumption: 0, wastage: 0, minStockLevel: 0, unitCost: 0 })}
          className="inline-flex items-center gap-2 text-sm font-medium text-brand-600"><Plus size={16} /> Add Inventory Item</button>
      </div>
    </SectionCard>
  )
}

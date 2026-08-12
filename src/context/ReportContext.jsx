import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react'
import {
  emptyDailyReport,
  calculateReport,
  aggregateReports,
  migrateReport,
  migrateReports,
} from '../utils/calculations'
import { defaultSettings, loadSettings, saveSettings } from '../utils/settings'
import { evaluateAlerts } from '../utils/alerts'
import {
  loadReports,
  saveReports,
  initializeStorage,
  getReportByDate,
  filterReportsByDateRange,
  filterReportsByMonth,
  sortReportsByDate,
  loadSampleData,
  exportBackup,
  importBackup,
  clearAllData,
  getPreviousDayReport,
} from '../utils/storage'

const ReportContext = createContext(null)

export function ReportProvider({ children }) {
  const [reports, setReports] = useState([])
  const [settings, setSettings] = useState(defaultSettings)
  const [selectedDate, setSelectedDate] = useState(
    () => new Date().toISOString().split('T')[0]
  )
  const [activeTab, setActiveTab] = useState('dashboard')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortOrder, setSortOrder] = useState('desc')
  const [dateRange, setDateRange] = useState({ start: '', end: '' })
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  })
  const [draftReport, setDraftReport] = useState(() => emptyDailyReport())
  const [isEditing, setIsEditing] = useState(false)

  useEffect(() => {
    const saved = migrateReports(initializeStorage())
    setReports(saved)
    setSettings(loadSettings())
    const today = new Date().toISOString().split('T')[0]
    const existing = getReportByDate(saved, today)
    if (existing) {
      setDraftReport(migrateReport(existing))
      setIsEditing(true)
    } else {
      setDraftReport(emptyDailyReport(today))
      setIsEditing(false)
    }
  }, [])

  const persist = useCallback((updated) => {
    const migrated = migrateReports(updated)
    setReports(migrated)
    saveReports(migrated)
  }, [])

  const updateSettings = useCallback((section, field, value) => {
    setSettings((prev) => {
      const next = {
        ...prev,
        [section]: { ...prev[section], [field]: value },
      }
      saveSettings(next)
      return next
    })
  }, [])

  const currentCalculations = useMemo(
    () => calculateReport(draftReport, settings),
    [draftReport, settings]
  )

  const activeAlerts = useMemo(() => {
    const report = getReportByDate(reports, selectedDate) || draftReport
    const calc = calculateReport(report, settings)
    return evaluateAlerts(calc, settings, report)
  }, [reports, selectedDate, draftReport, settings])

  const selectedReportCalculations = useMemo(() => {
    const report = getReportByDate(reports, selectedDate)
    return report ? calculateReport(report, settings) : null
  }, [reports, selectedDate, settings])

  const dashboardReport = useMemo(() => {
    const report = getReportByDate(reports, selectedDate)
    if (report) return { report: migrateReport(report), calc: calculateReport(report, settings) }
    return { report: draftReport, calc: currentCalculations }
  }, [reports, selectedDate, draftReport, currentCalculations, settings])

  const monthlyReports = useMemo(
    () => sortReportsByDate(filterReportsByMonth(reports, selectedMonth)),
    [reports, selectedMonth]
  )

  const monthlySummary = useMemo(
    () => aggregateReports(monthlyReports),
    [monthlyReports]
  )

  const filteredReports = useMemo(() => {
    let result = sortReportsByDate(reports, sortOrder)
    if (dateRange.start && dateRange.end) {
      result = filterReportsByDateRange(result, dateRange.start, dateRange.end)
    }
    if (searchQuery) {
      result = result.filter((r) => r.date.includes(searchQuery))
    }
    if (statusFilter === 'profit') {
      result = result.filter((r) => calculateReport(r, settings).isProfit)
    } else if (statusFilter === 'loss') {
      result = result.filter((r) => !calculateReport(r, settings).isProfit)
    }
    return result
  }, [reports, dateRange, searchQuery, statusFilter, sortOrder, settings])

  const loadDraftForDate = useCallback(
    (date) => {
      const existing = getReportByDate(reports, date)
      if (existing) {
        setDraftReport(migrateReport(existing))
        setIsEditing(true)
      } else {
        setDraftReport(emptyDailyReport(date))
        setIsEditing(false)
      }
    },
    [reports]
  )

  const updateDraft = useCallback((section, field, value) => {
    setDraftReport((prev) => ({
      ...migrateReport(prev),
      [section]: { ...(prev[section] || {}), [field]: value },
      updatedAt: new Date().toISOString(),
    }))
  }, [])

  const updateDraftList = useCallback((listName, items) => {
    setDraftReport((prev) => ({
      ...migrateReport(prev),
      [listName]: items,
      updatedAt: new Date().toISOString(),
    }))
  }, [])

  const updateDraftArrayItem = useCallback((listName, index, field, value) => {
    setDraftReport((prev) => {
      const list = [...(prev[listName] || [])]
      list[index] = { ...list[index], [field]: value }
      return { ...migrateReport(prev), [listName]: list, updatedAt: new Date().toISOString() }
    })
  }, [])

  const addDraftListItem = useCallback((listName, template) => {
    setDraftReport((prev) => ({
      ...migrateReport(prev),
      [listName]: [...(prev[listName] || []), { id: crypto.randomUUID(), ...template }],
      updatedAt: new Date().toISOString(),
    }))
  }, [])

  const removeDraftListItem = useCallback((listName, index) => {
    setDraftReport((prev) => ({
      ...migrateReport(prev),
      [listName]: (prev[listName] || []).filter((_, i) => i !== index),
      updatedAt: new Date().toISOString(),
    }))
  }, [])

  const setDraftDate = useCallback(
    (date) => {
      loadDraftForDate(date)
      setSelectedDate(date)
    },
    [loadDraftForDate]
  )

  const saveDailyReport = useCallback(() => {
    const updated = migrateReport({ ...draftReport, updatedAt: new Date().toISOString() })
    const existingIndex = reports.findIndex((r) => r.date === updated.date)
    let newReports
    if (existingIndex >= 0) {
      newReports = reports.map((r, i) => (i === existingIndex ? updated : r))
    } else {
      newReports = [...reports, updated]
    }
    persist(newReports)
    setIsEditing(true)
    return true
  }, [draftReport, reports, persist])

  const closeDay = useCallback(() => {
    setDraftReport((prev) => ({
      ...migrateReport(prev),
      dayStatus: { isClosed: true, closedAt: new Date().toISOString() },
      updatedAt: new Date().toISOString(),
    }))
  }, [])

  const closeDayForDate = useCallback(
    (date) => {
      const existing = getReportByDate(reports, date)
      if (!existing) return false
      const updated = {
        ...migrateReport(existing),
        dayStatus: { isClosed: true, closedAt: new Date().toISOString() },
        updatedAt: new Date().toISOString(),
      }
      const newReports = reports.map((r) => (r.date === date ? updated : r))
      persist(newReports)
      if (draftReport.date === date) {
        setDraftReport(updated)
        setIsEditing(true)
      }
      return true
    },
    [reports, draftReport.date, persist]
  )

  const deleteReport = useCallback(
    (date) => {
      const newReports = reports.filter((r) => r.date !== date)
      persist(newReports)
      if (draftReport.date === date) {
        setDraftReport(emptyDailyReport(date))
        setIsEditing(false)
      }
    },
    [reports, draftReport, persist]
  )

  const resetForm = useCallback(() => {
    setDraftReport(emptyDailyReport(draftReport.date))
    setIsEditing(false)
  }, [draftReport.date])

  const handleLoadSample = useCallback((replace = false) => {
    const updated = migrateReports(loadSampleData(replace))
    setReports(updated)
    const today = new Date().toISOString().split('T')[0]
    const existing = getReportByDate(updated, today)
    if (existing) {
      setDraftReport(migrateReport(existing))
      setIsEditing(true)
    }
  }, [])

  const backupData = useCallback(() => exportBackup(reports), [reports])

  const restoreData = useCallback(async (file) => {
    const updated = migrateReports(await importBackup(file))
    setReports(updated)
    const today = new Date().toISOString().split('T')[0]
    const existing = getReportByDate(updated, today)
    if (existing) {
      setDraftReport(migrateReport(existing))
      setIsEditing(true)
    } else {
      setDraftReport(emptyDailyReport(today))
      setIsEditing(false)
    }
    return updated
  }, [])

  const clearData = useCallback(() => {
    clearAllData()
    setReports([])
    const today = new Date().toISOString().split('T')[0]
    setDraftReport(emptyDailyReport(today))
    setIsEditing(false)
  }, [])

  const copyFromPreviousDay = useCallback(() => {
    const prev = getPreviousDayReport(reports, draftReport.date)
    if (!prev) return false
    setDraftReport((current) => ({
      ...migrateReport(current),
      foodExpenses: { ...prev.foodExpenses },
      operatingExpenses: { ...prev.operatingExpenses },
      updatedAt: new Date().toISOString(),
    }))
    return true
  }, [reports, draftReport.date])

  const value = {
    reports,
    settings,
    updateSettings,
    activeAlerts,
    selectedDate,
    setSelectedDate,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    sortOrder,
    setSortOrder,
    dateRange,
    setDateRange,
    selectedMonth,
    setSelectedMonth,
    draftReport,
    isEditing,
    currentCalculations,
    selectedReportCalculations,
    dashboardReport,
    monthlyReports,
    monthlySummary,
    filteredReports,
    loadDraftForDate,
    updateDraft,
    updateDraftList,
    updateDraftArrayItem,
    addDraftListItem,
    removeDraftListItem,
    setDraftDate,
    saveDailyReport,
    closeDay,
    closeDayForDate,
    deleteReport,
    resetForm,
    loadSampleData: handleLoadSample,
    backupData,
    restoreData,
    clearData,
    copyFromPreviousDay,
  }

  return (
    <ReportContext.Provider value={value}>{children}</ReportContext.Provider>
  )
}

export function useReports() {
  const ctx = useContext(ReportContext)
  if (!ctx) throw new Error('useReports must be used within ReportProvider')
  return ctx
}

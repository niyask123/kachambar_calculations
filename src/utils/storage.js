import { STORAGE_KEY, migrateReports } from './calculations'
import { generateSampleReports, SEED_FLAG_KEY } from './seedData'

export const BACKUP_VERSION = 1

export function loadReports() {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    if (!data) return []
    const parsed = JSON.parse(data)
    return Array.isArray(parsed) ? migrateReports(parsed) : []
  } catch {
    return []
  }
}

export function saveReports(reports) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(migrateReports(reports)))
}

export function initializeStorage() {
  const existing = loadReports()
  if (existing.length > 0) return existing

  const seeded = localStorage.getItem(SEED_FLAG_KEY)
  if (seeded === 'true') return []

  const sample = generateSampleReports()
  saveReports(sample)
  localStorage.setItem(SEED_FLAG_KEY, 'true')
  return sample
}

export function loadSampleData(replace = false) {
  const sample = generateSampleReports()
  if (replace) {
    saveReports(sample)
    localStorage.setItem(SEED_FLAG_KEY, 'true')
    return sample
  }

  const existing = loadReports()
  const merged = [...existing]
  sample.forEach((s) => {
    const idx = merged.findIndex((r) => r.date === s.date)
    if (idx >= 0) merged[idx] = s
    else merged.push(s)
  })
  saveReports(merged)
  localStorage.setItem(SEED_FLAG_KEY, 'true')
  return merged
}

export function clearAllData() {
  localStorage.removeItem(STORAGE_KEY)
  localStorage.setItem(SEED_FLAG_KEY, 'true')
}

export function exportBackup(reports) {
  const backup = {
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    restaurant: 'Kachambar Restaurant',
    reports,
  }
  const blob = new Blob([JSON.stringify(backup, null, 2)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `kachambar-backup-${new Date().toISOString().split('T')[0]}.json`
  a.click()
  URL.revokeObjectURL(url)
}

export function importBackup(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result)
        const reports = data.reports || data
        if (!Array.isArray(reports)) throw new Error('Invalid backup format')
        saveReports(reports)
        localStorage.setItem(SEED_FLAG_KEY, 'true')
        resolve(reports)
      } catch (err) {
        reject(err)
      }
    }
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsText(file)
  })
}

export function getReportByDate(reports, date) {
  return reports.find((r) => r.date === date) || null
}

export function filterReportsByDateRange(reports, startDate, endDate) {
  return reports.filter((r) => r.date >= startDate && r.date <= endDate)
}

export function filterReportsByMonth(reports, monthStr) {
  return reports.filter((r) => r.date.startsWith(monthStr))
}

export function sortReportsByDate(reports, order = 'desc') {
  return [...reports].sort((a, b) =>
    order === 'desc' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)
  )
}

export function getPreviousDayReport(reports, date) {
  const sorted = sortReportsByDate(reports, 'desc').filter((r) => r.date < date)
  return sorted[0] || null
}

export function getStorageStats(reports) {
  return {
    totalReports: reports.length,
    oldestDate: reports.length
      ? sortReportsByDate(reports, 'asc')[0]?.date
      : null,
    newestDate: reports.length
      ? sortReportsByDate(reports, 'desc')[0]?.date
      : null,
    storageSize: new Blob([JSON.stringify(reports)]).size,
  }
}

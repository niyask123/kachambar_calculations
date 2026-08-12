import { ReportProvider } from './context/ReportContext'
import { ToastProvider } from './context/ToastContext'
import Layout from './components/layout/Layout'
import Dashboard from './components/dashboard/Dashboard'
import DailyEntry from './components/entry/DailyEntry'
import DailyReportView from './components/reports/DailyReportView'
import MonthlyReport from './components/reports/MonthlyReport'
import ExpenseAnalysis from './components/charts/ExpenseAnalysis'
import FinanceTools from './components/finance/FinanceTools'
import AdvancedReports from './components/reports/AdvancedReports'
import DataManagement from './components/settings/DataManagement'
import { useReports } from './context/ReportContext'

function AppContent() {
  const { activeTab, setActiveTab } = useReports()

  const renderTab = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />
      case 'entry':
        return <DailyEntry />
      case 'daily':
        return <DailyReportView />
      case 'monthly':
        return <MonthlyReport />
      case 'analysis':
        return <ExpenseAnalysis />
      case 'finance':
        return <FinanceTools />
      case 'advanced-reports':
        return <AdvancedReports />
      case 'data':
        return <DataManagement />
      default:
        return <Dashboard />
    }
  }

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderTab()}
    </Layout>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <ReportProvider>
        <AppContent />
      </ReportProvider>
    </ToastProvider>
  )
}

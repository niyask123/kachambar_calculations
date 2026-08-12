import {
  LayoutDashboard,
  Receipt,
  BarChart3,
  CalendarDays,
  TrendingUp,
  UtensilsCrossed,
  Menu,
  X,
  Database,
  Calculator,
  FileBarChart,
} from 'lucide-react'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'entry', label: 'Daily Entry', icon: Receipt },
  { id: 'daily', label: 'Daily Report', icon: CalendarDays },
  { id: 'monthly', label: 'Monthly Report', icon: TrendingUp },
  { id: 'analysis', label: 'Analysis', icon: BarChart3 },
  { id: 'finance', label: 'Finance', icon: Calculator },
  { id: 'advanced-reports', label: 'Adv. Reports', icon: FileBarChart },
  { id: 'data', label: 'Data', icon: Database },
]

export default function Layout({ children, activeTab, setActiveTab }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const NavContent = () => (
    <>
      <div className="flex items-center gap-3 px-4 py-6 border-b border-slate-100">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg">
          <UtensilsCrossed size={20} />
        </div>
        <div>
          <h1 className="text-lg font-bold text-slate-900 leading-tight">
            Kachambar
          </h1>
          <p className="text-xs text-slate-500">Restaurant P&L Manager</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => {
              setActiveTab(id)
              setMobileOpen(false)
            }}
            className={`w-full flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
              activeTab === id
                ? 'bg-brand-50 text-brand-700 shadow-sm'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Icon size={18} />
            {label}
          </button>
        ))}
      </nav>

      <div className="px-4 py-4 border-t border-slate-100">
        <p className="text-xs text-slate-400 text-center">
          © 2026 Kachambar Restaurant
        </p>
      </div>
    </>
  )

  return (
    <div className="min-h-screen flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col bg-white border-r border-slate-200 fixed inset-y-0 left-0 z-30">
        <NavContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 z-40 lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25 }}
              className="fixed inset-y-0 left-0 w-72 bg-white z-50 flex flex-col shadow-2xl lg:hidden"
            >
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute top-4 right-4 p-2 rounded-lg hover:bg-slate-100"
              >
                <X size={20} />
              </button>
              <NavContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 lg:ml-64">
        <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 py-4 no-print">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-slate-100"
            >
              <Menu size={22} />
            </button>
            <div className="flex-1 lg:flex-none">
              <h2 className="text-lg font-semibold text-slate-900 capitalize">
                {navItems.find((n) => n.id === activeTab)?.label || 'Dashboard'}
              </h2>
            </div>
          </div>
        </header>

        <main className="p-3 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full min-w-0 overflow-x-hidden">{children}</main>
      </div>
    </div>
  )
}

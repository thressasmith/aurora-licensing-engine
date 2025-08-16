import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { BarChart3, TrendingUp, Users, Settings, Menu, X } from 'lucide-react'
import ExecutiveKPIRow from './components/ExecutiveKPIRow'
import PipelineKanban from './components/PipelineKanban'
import RevenueForecasting from './components/RevenueForecasting'
import TenantAnalytics from './components/TenantAnalytics'
import FilterControls from './components/FilterControls'
import ExportManager from './components/ExportManager'
import DrillDownModal from './components/DrillDownModal'
import { DashboardProvider } from './context/DashboardContext'

const App: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')
  const [showDrillDown, setShowDrillDown] = useState(false)
  const [drillDownData, setDrillDownData] = useState<any>(null)

  const navigation = [
    { name: 'Overview', id: 'overview', icon: BarChart3 },
    { name: 'Pipeline', id: 'pipeline', icon: TrendingUp },
    { name: 'Revenue', id: 'revenue', icon: TrendingUp },
    { name: 'Partners', id: 'partners', icon: Users },
    { name: 'Settings', id: 'settings', icon: Settings },
  ]

  const handleDrillDown = (data: any) => {
    setDrillDownData(data)
    setShowDrillDown(true)
  }

  return (
    <DashboardProvider>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center">
                <button
                  type="button"
                  className="lg:hidden p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
                  onClick={() => setSidebarOpen(true)}
                >
                  <Menu className="h-6 w-6" />
                </button>
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <h1 className="text-2xl font-bold text-gradient">Aurora Analytics</h1>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 text-sm text-gray-500">
                  <div className="w-2 h-2 bg-success-500 rounded-full animate-pulse"></div>
                  <span>Live Data</span>
                </div>
                <button className="btn-primary">
                  Export Report
                </button>
              </div>
            </div>
          </div>
        </header>

        <div className="flex">
          {/* Sidebar */}
          <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } lg:translate-x-0 lg:static lg:inset-0 transition-transform duration-300 ease-in-out`}>
            <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Navigation</h2>
              <button
                className="lg:hidden p-2 rounded-md text-gray-400 hover:text-gray-500"
                onClick={() => setSidebarOpen(false)}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <nav className="mt-8 px-4">
              <ul className="space-y-2">
                {navigation.map((item) => {
                  const Icon = item.icon
                  return (
                    <li key={item.id}>
                      <button
                        onClick={() => setActiveTab(item.id)}
                        className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${
                          activeTab === item.id
                            ? 'bg-primary-100 text-primary-700'
                            : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                        }`}
                      >
                        <Icon className="mr-3 h-5 w-5" />
                        {item.name}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </nav>
          </div>

          {/* Main content */}
          <div className="flex-1 lg:ml-0">
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              {/* Filter Controls */}
              <FilterControls />
              
              {/* Executive KPI Row */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="mb-8"
              >
                <ExecutiveKPIRow onDrillDown={handleDrillDown} />
              </motion.div>

              {/* Tab Content */}
              <div className="space-y-8">
                {activeTab === 'overview' && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5 }}
                    className="grid grid-cols-1 lg:grid-cols-2 gap-8"
                  >
                    <div className="card">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Pipeline Health</h3>
                      <PipelineKanban onDrillDown={handleDrillDown} />
                    </div>
                    
                    <div className="card">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue Forecast</h3>
                      <RevenueForecasting onDrillDown={handleDrillDown} />
                    </div>
                  </motion.div>
                )}

                {activeTab === 'pipeline' && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5 }}
                    className="card"
                  >
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Pipeline Management</h3>
                    <PipelineKanban onDrillDown={handleDrillDown} />
                  </motion.div>
                )}

                {activeTab === 'revenue' && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5 }}
                    className="card"
                  >
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue Analytics</h3>
                    <RevenueForecasting onDrillDown={handleDrillDown} />
                  </motion.div>
                )}

                {activeTab === 'partners' && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5 }}
                    className="card"
                  >
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Partner Analytics</h3>
                    <TenantAnalytics onDrillDown={handleDrillDown} />
                  </motion.div>
                )}

                {activeTab === 'settings' && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5 }}
                    className="card"
                  >
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Dashboard Settings</h3>
                    <ExportManager />
                  </motion.div>
                )}
              </div>
            </main>
          </div>
        </div>

        {/* Drill Down Modal */}
        {showDrillDown && (
          <DrillDownModal
            data={drillDownData}
            onClose={() => setShowDrillDown(false)}
          />
        )}
      </div>
    </DashboardProvider>
  )
}

export default App

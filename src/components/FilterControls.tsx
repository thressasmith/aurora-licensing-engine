import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Filter, Save, X, Calendar, MapPin, Building, DollarSign, Download, Upload } from 'lucide-react'
import { useDashboard } from '../context/DashboardContext'

export const FilterControls: React.FC = () => {
  const { filters, setFilters } = useDashboard()
  const [isExpanded, setIsExpanded] = useState(false)
  const [showSavedFilters, setShowSavedFilters] = useState(false)
  const [filterName, setFilterName] = useState('')

  const dateRangeOptions = [
    { value: 'last7', label: 'Last 7 days' },
    { value: 'last30', label: 'Last 30 days' },
    { value: 'last90', label: 'Last 90 days' },
    { value: 'thisQuarter', label: 'This Quarter' },
    { value: 'lastQuarter', label: 'Last Quarter' },
    { value: 'thisYear', label: 'This Year' },
    { value: 'lastYear', label: 'Last Year' },
    { value: 'custom', label: 'Custom Range' }
  ]

  const industryOptions = [
    'Healthcare',
    'Financial Services',
    'Technology',
    'Manufacturing',
    'Retail',
    'Education',
    'Real Estate',
    'Consulting',
    'Marketing',
    'Legal'
  ]

  const dealSizeOptions = [
    'Under $25K',
    '$25K - $50K',
    '$50K - $100K',
    '$100K - $250K',
    '$250K - $500K',
    'Over $500K'
  ]

  const regionOptions = [
    'North America',
    'Europe',
    'Asia Pacific',
    'Latin America',
    'Middle East & Africa'
  ]

  // Mock saved filters
  const savedFilters = [
    { name: 'Healthcare Focus', filters: { industry: ['Healthcare'], dateRange: 'last90' } },
    { name: 'High-Value Deals', filters: { dealSize: ['$100K - $250K', '$250K - $500K', 'Over $500K'] } },
    { name: 'Q4 Analysis', filters: { dateRange: 'lastQuarter' } },
    { name: 'North America', filters: { region: ['North America'] } }
  ]

  const handleFilterChange = (key: keyof typeof filters, value: any) => {
    setFilters({ ...filters, [key]: value })
  }

  const handleDateRangeChange = (value: string) => {
    if (value === 'custom') {
      // Show custom date picker
      setIsExpanded(true)
    } else {
      handleFilterChange('dateRange', value)
      handleFilterChange('customStartDate', undefined)
      handleFilterChange('customEndDate', undefined)
    }
  }

  const handleSaveFilter = () => {
    if (filterName.trim()) {
      // In production, this would save to backend
      console.log('Saving filter:', filterName, filters)
      setFilterName('')
      setShowSavedFilters(false)
    }
  }

  const loadSavedFilter = (savedFilter: any) => {
    setFilters({ ...filters, ...savedFilter.filters })
    setShowSavedFilters(false)
  }

  const clearAllFilters = () => {
    setFilters({
      dateRange: 'last30',
      industry: [],
      tenant: [],
      dealSize: [],
      region: []
    })
  }

  const activeFilterCount = [
    filters.industry.length,
    filters.tenant.length,
    filters.dealSize.length,
    filters.region.length
  ].reduce((sum, count) => sum + count, 0)

  return (
    <div className="mb-6">
      {/* Filter Bar */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Filter className="h-5 w-5 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">Filters</span>
              {activeFilterCount > 0 && (
                <span className="px-2 py-1 bg-primary-100 text-primary-800 text-xs font-medium rounded-full">
                  {activeFilterCount} active
                </span>
              )}
            </div>

            {/* Date Range */}
            <select
              value={filters.dateRange}
              onChange={(e) => handleDateRangeChange(e.target.value)}
              className="input-field w-auto text-sm"
            >
              {dateRangeOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            {/* Custom Date Range */}
            {filters.dateRange === 'custom' && (
              <div className="flex items-center space-x-2">
                <input
                  type="date"
                  value={filters.customStartDate || ''}
                  onChange={(e) => handleFilterChange('customStartDate', e.target.value)}
                  className="input-field w-auto text-sm"
                />
                <span className="text-gray-500">to</span>
                <input
                  type="date"
                  value={filters.customEndDate || ''}
                  onChange={(e) => handleFilterChange('customEndDate', e.target.value)}
                  className="input-field w-auto text-sm"
                />
              </div>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowSavedFilters(!showSavedFilters)}
              className="btn-secondary text-sm"
            >
              <Save className="h-4 w-4 mr-1" />
              Saved
            </button>
            
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="btn-secondary text-sm"
            >
              {isExpanded ? 'Hide' : 'Advanced'} Filters
            </button>

            {activeFilterCount > 0 && (
              <button
                onClick={clearAllFilters}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Clear All
              </button>
            )}
          </div>
        </div>

        {/* Advanced Filters */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="mt-4 pt-4 border-t border-gray-200"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Industry Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Building className="h-4 w-4 inline mr-1" />
                    Industry
                  </label>
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {industryOptions.map(industry => (
                      <label key={industry} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={filters.industry.includes(industry)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              handleFilterChange('industry', [...filters.industry, industry])
                            } else {
                              handleFilterChange('industry', filters.industry.filter(i => i !== industry))
                            }
                          }}
                          className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                        />
                        <span className="text-sm text-gray-700">{industry}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Deal Size Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <DollarSign className="h-4 w-4 inline mr-1" />
                    Deal Size
                  </label>
                  <div className="space-y-2">
                    {dealSizeOptions.map(size => (
                      <label key={size} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={filters.dealSize.includes(size)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              handleFilterChange('dealSize', [...filters.dealSize, size])
                            } else {
                              handleFilterChange('dealSize', filters.dealSize.filter(s => s !== size))
                            }
                          }}
                          className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                        />
                        <span className="text-sm text-gray-700">{size}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Region Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <MapPin className="h-4 w-4 inline mr-1" />
                    Region
                  </label>
                  <div className="space-y-2">
                    {regionOptions.map(region => (
                      <label key={region} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={filters.region.includes(region)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              handleFilterChange('region', [...filters.region, region])
                            } else {
                              handleFilterChange('region', filters.region.filter(r => r !== region))
                            }
                          }}
                          className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                        />
                        <span className="text-sm text-gray-700">{region}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Tenant Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Building className="h-4 w-4 inline mr-1" />
                    Tenant
                  </label>
                  <div className="space-y-2">
                    <input
                      type="text"
                      placeholder="Search tenants..."
                      className="input-field text-sm"
                      onChange={(e) => {
                        // In production, this would filter tenant options
                        console.log('Searching tenants:', e.target.value)
                      }}
                    />
                    <div className="text-xs text-gray-500">
                      {filters.tenant.length} selected
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Saved Filters Modal */}
      <AnimatePresence>
        {showSavedFilters && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
            onClick={() => setShowSavedFilters(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-lg p-6 w-full max-w-md mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Saved Filters</h3>
                <button
                  onClick={() => setShowSavedFilters(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-3 mb-4">
                {savedFilters.map((filter, index) => (
                  <div
                    key={index}
                    className="p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
                    onClick={() => loadSavedFilter(filter)}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-gray-900">{filter.name}</span>
                      <button className="text-primary-600 hover:text-primary-700 text-sm">
                        Load
                      </button>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {Object.entries(filter.filters).map(([key, value]) => (
                        <span key={key} className="mr-2">
                          {key}: {Array.isArray(value) ? value.join(', ') : value}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Save Current Filter */}
              <div className="border-t border-gray-200 pt-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Save Current Filter</h4>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    placeholder="Filter name..."
                    value={filterName}
                    onChange={(e) => setFilterName(e.target.value)}
                    className="input-field flex-1 text-sm"
                  />
                  <button
                    onClick={handleSaveFilter}
                    disabled={!filterName.trim()}
                    className="btn-primary text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Save
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

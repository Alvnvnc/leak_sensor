'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Activity, AlertTriangle, CheckCircle2, XCircle, TrendingUp, BarChart3, Zap, Database } from 'lucide-react'
import CurrentGauge from './CurrentGauge'
import DataTable from './DataTable'
import MainChart from './MainChart'

interface SensorData {
  id: number
  current: number
  status: string
  timestamp: number
  createdAt: string
}

interface ApiResponse {
  success: boolean
  data: SensorData[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
  latestStatus: {
    status: string
    current: number
    createdAt: string
  } | null
}

export default function SensorDashboard() {
  const [data, setData] = useState<SensorData[]>([])
  const [loading, setLoading] = useState(true)
  const [timeFilter, setTimeFilter] = useState<string>('Semua Data')
  const [latestStatus, setLatestStatus] = useState<{
    status: string
    current: number
    createdAt: string
  } | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const [isRefreshing, setIsRefreshing] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsRefreshing(true)
        const response = await fetch('/api/sensor-data?limit=100')
        const result: ApiResponse = await response.json()

        if (result.success) {
          setData(result.data)
          setLatestStatus(result.latestStatus)
          setLastUpdated(new Date())
        }
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setLoading(false)
        setTimeout(() => setIsRefreshing(false), 300)
      }
    }

    fetchData()
    const interval = setInterval(fetchData, 5000) // Refresh every 5 seconds
    return () => clearInterval(interval)
  }, [])

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'NORMAL':
        return {
          badge: 'bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium',
          icon: CheckCircle2,
        }
      case 'WARNING':
        return {
          badge: 'bg-amber-50 text-amber-700 border border-amber-200 font-medium',
          icon: AlertTriangle,
        }
      case 'DANGER':
        return {
          badge: 'bg-red-50 text-red-700 border border-red-200 font-medium',
          icon: XCircle,
        }
      default:
        return {
          badge: 'bg-slate-50 text-slate-700 border border-slate-200 font-medium',
          icon: Activity,
        }
    }
  }

  // Filter data berdasarkan waktu yang dipilih
  const getFilteredData = () => {
    if (timeFilter === 'Semua Data') {
      return data
    }

    const now = new Date()
    let filterDate = new Date()

    switch (timeFilter) {
      case '1 Jam Terakhir':
        filterDate.setHours(now.getHours() - 1)
        break
      case '24 Jam Terakhir':
        filterDate.setHours(now.getHours() - 24)
        break
      case '1 Minggu':
        filterDate.setDate(now.getDate() - 7)
        break
      default:
        return data
    }

    return data.filter((item) => {
      const itemDate = new Date(item.createdAt)
      return itemDate >= filterDate
    })
  }

  const filteredData = getFilteredData()

  // Generate data untuk main chart - menggunakan filtered data
  const chartData = [...filteredData].reverse().map((item) => ({
    time: new Date(item.createdAt).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }),
    current: item.current,
  }))

  // Calculate statistics berdasarkan filtered data
  const avgCurrent = filteredData.length > 0
    ? (filteredData.reduce((sum, d) => sum + d.current, 0) / filteredData.length).toFixed(3)
    : '0.000'

  const maxCurrent = filteredData.length > 0
    ? Math.max(...filteredData.map(d => d.current)).toFixed(3)
    : '0.000'

  const minCurrent = filteredData.length > 0
    ? Math.min(...filteredData.map(d => d.current)).toFixed(3)
    : '0.000'

  if (loading && data.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-700 font-medium text-lg">Loading data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Modern Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-[1600px] mx-auto px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Leak Sensor Monitor</h1>
                <p className="text-sm text-slate-500 font-medium mt-0.5">Real-time IoT monitoring system</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {lastUpdated && (
                <div className="text-sm text-slate-500">
                  Terakhir diperbarui: {lastUpdated.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </div>
              )}
              <Link
                href="/database"
                className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors shadow-sm"
              >
                <Database className="w-4 h-4" />
                Database
              </Link>
              <div className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-all duration-300 ${isRefreshing ? 'bg-blue-50 border-blue-200' : 'bg-emerald-50 border-emerald-200'}`}>
                <div className={`h-2 w-2 rounded-full animate-pulse ${isRefreshing ? 'bg-blue-500' : 'bg-emerald-500'}`}></div>
                <span className={`text-sm font-semibold ${isRefreshing ? 'text-blue-700' : 'text-emerald-700'}`}>
                  {isRefreshing ? 'Updating...' : 'Live'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-8 py-8">
        {/* Main Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">

          {/* Left Section - Current Gauge (4 columns) */}
          <div className="lg:col-span-4">
            <div className="bg-white rounded-2xl p-8 card-shadow border border-slate-100 h-full">
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900">Pembacaan Saat Ini</h3>
                <p className="text-sm text-slate-500 mt-1">Arus aktual real-time</p>
              </div>
              <CurrentGauge
                current={latestStatus?.current || 0}
                status={latestStatus?.status || 'N/A'}
                maxValue={0.06}
              />
            </div>
          </div>

          {/* Right Section - Chart (8 columns) */}
          <div className="lg:col-span-8">
            <div className="bg-white rounded-2xl p-8 card-shadow border border-slate-100 h-full">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Grafik Historis Arus</h3>
                  <p className="text-sm text-slate-500 mt-1">Monitoring data dalam rentang waktu ({filteredData.length} data points)</p>
                </div>
                <select
                  value={timeFilter}
                  onChange={(e) => setTimeFilter(e.target.value)}
                  className="bg-slate-50 text-slate-700 text-sm font-medium px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer"
                >
                  <option>Semua Data</option>
                  <option>1 Jam Terakhir</option>
                  <option>24 Jam Terakhir</option>
                  <option>1 Minggu</option>
                </select>
              </div>
              <MainChart data={chartData} title="" />
            </div>
          </div>
        </div>

        {/* Stats Cards Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Average Card */}
          <div className="bg-white rounded-2xl p-6 card-shadow hover:card-shadow-hover transition-all duration-300 border border-slate-100">
            <div className="flex items-start justify-between mb-4">
              <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-blue-600" />
              </div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Rata-rata</span>
            </div>
            <div>
              <p className="text-3xl font-bold text-slate-900 mb-1">{avgCurrent}</p>
              <p className="text-sm text-slate-500 font-medium">Ampere</p>
            </div>
          </div>

          {/* Maximum Card */}
          <div className="bg-white rounded-2xl p-6 card-shadow hover:card-shadow-hover transition-all duration-300 border border-slate-100">
            <div className="flex items-start justify-between mb-4">
              <div className="w-10 h-10 bg-rose-50 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-rose-600" />
              </div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Maksimum</span>
            </div>
            <div>
              <p className="text-3xl font-bold text-slate-900 mb-1">{maxCurrent}</p>
              <p className="text-sm text-slate-500 font-medium">Ampere</p>
            </div>
          </div>

          {/* Minimum Card */}
          <div className="bg-white rounded-2xl p-6 card-shadow hover:card-shadow-hover transition-all duration-300 border border-slate-100">
            <div className="flex items-start justify-between mb-4">
              <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center">
                <Zap className="w-5 h-5 text-purple-600" />
              </div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Minimum</span>
            </div>
            <div>
              <p className="text-3xl font-bold text-slate-900 mb-1">{minCurrent}</p>
              <p className="text-sm text-slate-500 font-medium">Ampere</p>
            </div>
          </div>
        </div>

        {/* Data Table Section */}
        <div className="mb-8">
          <DataTable data={data} getStatusConfig={getStatusConfig} />
        </div>
      </main>
    </div>
  )
}

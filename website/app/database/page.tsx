'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import {
    Database,
    ArrowLeft,
    Download,
    Search,
    ChevronLeft,
    ChevronRight,
    ChevronUp,
    ChevronDown,
    Filter,
    Calendar,
    Clock,
    Zap,
    CheckCircle2,
    AlertTriangle,
    XCircle,
    Activity,
    RefreshCw
} from 'lucide-react'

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
}

type SortField = 'id' | 'current' | 'status' | 'createdAt'
type SortOrder = 'asc' | 'desc'

export default function DatabasePage() {
    const [data, setData] = useState<SensorData[]>([])
    const [loading, setLoading] = useState(true)
    const [isRefreshing, setIsRefreshing] = useState(false)

    // Pagination
    const [currentPage, setCurrentPage] = useState(1)
    const [itemsPerPage, setItemsPerPage] = useState(25)
    const [totalItems, setTotalItems] = useState(0)
    const [totalPages, setTotalPages] = useState(0)

    // Filters
    const [statusFilter, setStatusFilter] = useState<string>('all')
    const [startDate, setStartDate] = useState<string>('')
    const [endDate, setEndDate] = useState<string>('')
    const [searchId, setSearchId] = useState<string>('')

    // Sorting
    const [sortField, setSortField] = useState<SortField>('id')
    const [sortOrder, setSortOrder] = useState<SortOrder>('desc')

    // Export
    const [isExporting, setIsExporting] = useState(false)

    const fetchData = useCallback(async () => {
        setIsRefreshing(true)
        try {
            let url = `/api/sensor-data?page=${currentPage}&limit=${itemsPerPage}`

            if (statusFilter !== 'all') {
                url += `&status=${statusFilter}`
            }

            if (startDate) {
                url += `&startDate=${startDate}`
            }

            if (endDate) {
                url += `&endDate=${endDate}`
            }

            const response = await fetch(url)
            const result: ApiResponse = await response.json()

            if (result.success) {
                let sortedData = [...result.data]

                // Client-side sorting
                sortedData.sort((a, b) => {
                    let comparison = 0
                    switch (sortField) {
                        case 'id':
                            comparison = a.id - b.id
                            break
                        case 'current':
                            comparison = a.current - b.current
                            break
                        case 'status':
                            comparison = a.status.localeCompare(b.status)
                            break
                        case 'createdAt':
                            comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
                            break
                    }
                    return sortOrder === 'asc' ? comparison : -comparison
                })

                // Client-side search by ID
                if (searchId) {
                    sortedData = sortedData.filter(item =>
                        item.id.toString().includes(searchId)
                    )
                }

                setData(sortedData)
                setTotalItems(result.pagination.total)
                setTotalPages(result.pagination.totalPages)
            }
        } catch (error) {
            console.error('Error fetching data:', error)
        } finally {
            setLoading(false)
            setIsRefreshing(false)
        }
    }, [currentPage, itemsPerPage, statusFilter, startDate, endDate, sortField, sortOrder, searchId])

    useEffect(() => {
        fetchData()
    }, [fetchData])

    // Reset to page 1 when filters change
    useEffect(() => {
        setCurrentPage(1)
    }, [statusFilter, startDate, endDate, itemsPerPage])

    const handleSort = (field: SortField) => {
        if (sortField === field) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
        } else {
            setSortField(field)
            setSortOrder('desc')
        }
    }

    const handleExport = async () => {
        setIsExporting(true)
        try {
            let url = '/api/sensor-data/export?'
            const params = new URLSearchParams()

            if (statusFilter !== 'all') {
                params.append('status', statusFilter)
            }
            if (startDate) {
                params.append('startDate', startDate)
            }
            if (endDate) {
                params.append('endDate', endDate)
            }

            const response = await fetch(url + params.toString())
            if (!response.ok) throw new Error('Export failed')

            const blob = await response.blob()
            const downloadUrl = window.URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = downloadUrl
            a.download = `sensor_data_${new Date().toISOString().split('T')[0]}.csv`
            document.body.appendChild(a)
            a.click()
            document.body.removeChild(a)
            window.URL.revokeObjectURL(downloadUrl)
        } catch (error) {
            console.error('Export error:', error)
            alert('Gagal mengexport data. Silakan coba lagi.')
        } finally {
            setIsExporting(false)
        }
    }

    const clearFilters = () => {
        setStatusFilter('all')
        setStartDate('')
        setEndDate('')
        setSearchId('')
        setCurrentPage(1)
    }

    const getStatusConfig = (status: string) => {
        switch (status) {
            case 'NORMAL':
                return {
                    badge: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
                    icon: CheckCircle2,
                }
            case 'WARNING':
                return {
                    badge: 'bg-amber-50 text-amber-700 border border-amber-200',
                    icon: AlertTriangle,
                }
            case 'DANGER':
                return {
                    badge: 'bg-red-50 text-red-700 border border-red-200',
                    icon: XCircle,
                }
            default:
                return {
                    badge: 'bg-slate-50 text-slate-700 border border-slate-200',
                    icon: Activity,
                }
        }
    }

    const SortIcon = ({ field }: { field: SortField }) => {
        if (sortField !== field) return <ChevronDown className="w-4 h-4 text-slate-300" />
        return sortOrder === 'asc'
            ? <ChevronUp className="w-4 h-4 text-blue-600" />
            : <ChevronDown className="w-4 h-4 text-blue-600" />
    }

    const goToPage = (page: number) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page)
        }
    }

    const getPageNumbers = () => {
        const pages: (number | string)[] = []
        const maxVisible = 5

        if (totalPages <= maxVisible) {
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i)
            }
        } else {
            pages.push(1)
            if (currentPage > 3) pages.push('...')

            const start = Math.max(2, currentPage - 1)
            const end = Math.min(totalPages - 1, currentPage + 1)

            for (let i = start; i <= end; i++) {
                pages.push(i)
            }

            if (currentPage < totalPages - 2) pages.push('...')
            pages.push(totalPages)
        }

        return pages
    }

    if (loading) {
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
            {/* Header */}
            <header className="bg-white shadow-sm border-b border-slate-200">
                <div className="max-w-[1800px] mx-auto px-8 py-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Link
                                href="/"
                                className="w-10 h-10 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center justify-center transition-colors"
                            >
                                <ArrowLeft className="w-5 h-5 text-slate-600" />
                            </Link>
                            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                                <Database className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Database Sensor</h1>
                                <p className="text-sm text-slate-500 font-medium mt-0.5">Lihat semua data sensor</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => fetchData()}
                                disabled={isRefreshing}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${isRefreshing
                                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                    }`}
                            >
                                <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                                Refresh
                            </button>
                            <button
                                onClick={handleExport}
                                disabled={isExporting}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${isExporting
                                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                    : 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm'
                                    }`}
                            >
                                <Download className="w-4 h-4" />
                                {isExporting ? 'Exporting...' : 'Export CSV'}
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-[1800px] mx-auto px-8 py-8">
                {/* Filters */}
                <div className="bg-white rounded-2xl p-6 card-shadow border border-slate-100 mb-6">
                    <div className="flex items-center gap-2 mb-4">
                        <Filter className="w-5 h-5 text-slate-500" />
                        <h3 className="font-semibold text-slate-900">Filter & Pencarian</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                        {/* Search by ID */}
                        <div>
                            <label className="block text-sm font-medium text-slate-600 mb-2">Cari ID</label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="text"
                                    value={searchId}
                                    onChange={(e) => setSearchId(e.target.value)}
                                    placeholder="Masukkan ID..."
                                    className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>
                        </div>

                        {/* Status Filter */}
                        <div>
                            <label className="block text-sm font-medium text-slate-600 mb-2">Status</label>
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer"
                            >
                                <option value="all">Semua Status</option>
                                <option value="NORMAL">NORMAL</option>
                                <option value="WARNING">WARNING</option>
                                <option value="DANGER">DANGER</option>
                            </select>
                        </div>

                        {/* Start Date */}
                        <div>
                            <label className="block text-sm font-medium text-slate-600 mb-2">Dari Tanggal</label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>
                        </div>

                        {/* End Date */}
                        <div>
                            <label className="block text-sm font-medium text-slate-600 mb-2">Sampai Tanggal</label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>
                        </div>

                        {/* Items per page & Clear */}
                        <div>
                            <label className="block text-sm font-medium text-slate-600 mb-2">Per Halaman</label>
                            <div className="flex gap-2">
                                <select
                                    value={itemsPerPage}
                                    onChange={(e) => setItemsPerPage(Number(e.target.value))}
                                    className="flex-1 px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer"
                                >
                                    <option value={10}>10</option>
                                    <option value={25}>25</option>
                                    <option value={50}>50</option>
                                    <option value={100}>100</option>
                                </select>
                                <button
                                    onClick={clearFilters}
                                    className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg text-sm font-medium hover:bg-slate-200 transition-colors"
                                >
                                    Reset
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Data Table */}
                <div className="bg-white rounded-2xl card-shadow border border-slate-100 overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                        <div>
                            <span className="text-sm text-slate-600">
                                Menampilkan <span className="font-semibold text-slate-900">{data.length}</span> dari{' '}
                                <span className="font-semibold text-slate-900">{totalItems}</span> data
                            </span>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full">
                            <thead>
                                <tr className="bg-slate-50">
                                    <th
                                        onClick={() => handleSort('id')}
                                        className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider cursor-pointer hover:bg-slate-100 transition-colors"
                                    >
                                        <div className="flex items-center gap-2">
                                            ID
                                            <SortIcon field="id" />
                                        </div>
                                    </th>
                                    <th
                                        onClick={() => handleSort('createdAt')}
                                        className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider cursor-pointer hover:bg-slate-100 transition-colors"
                                    >
                                        <div className="flex items-center gap-2">
                                            Waktu Server
                                            <SortIcon field="createdAt" />
                                        </div>
                                    </th>
                                    <th
                                        onClick={() => handleSort('current')}
                                        className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider cursor-pointer hover:bg-slate-100 transition-colors"
                                    >
                                        <div className="flex items-center gap-2">
                                            Arus (A)
                                            <SortIcon field="current" />
                                        </div>
                                    </th>
                                    <th
                                        onClick={() => handleSort('status')}
                                        className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider cursor-pointer hover:bg-slate-100 transition-colors"
                                    >
                                        <div className="flex items-center gap-2">
                                            Status
                                            <SortIcon field="status" />
                                        </div>
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                        Timestamp ESP32
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-100">
                                {data.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                                            Tidak ada data yang ditemukan
                                        </td>
                                    </tr>
                                ) : (
                                    data.map((item) => {
                                        const statusConfig = getStatusConfig(item.status)
                                        const StatusIcon = statusConfig.icon

                                        return (
                                            <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className="text-sm font-semibold text-slate-700">#{item.id}</span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center gap-2 text-sm text-slate-600">
                                                        <Clock className="w-4 h-4 text-slate-400" />
                                                        {new Date(item.createdAt).toLocaleString('id-ID', {
                                                            day: '2-digit',
                                                            month: 'short',
                                                            year: 'numeric',
                                                            hour: '2-digit',
                                                            minute: '2-digit',
                                                            second: '2-digit',
                                                        })}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center gap-2">
                                                        <Zap className="w-4 h-4 text-blue-500" />
                                                        <span className="text-sm font-semibold text-slate-900">
                                                            {item.current.toFixed(3)} A
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`px-3 py-1.5 rounded-full text-xs font-medium inline-flex items-center gap-1.5 ${statusConfig.badge}`}>
                                                        <StatusIcon className="w-3.5 h-3.5" />
                                                        {item.status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className="text-sm text-slate-500 font-mono">
                                                        {item.timestamp}
                                                    </span>
                                                </td>
                                            </tr>
                                        )
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="px-6 py-4 border-t border-slate-100">
                            <div className="flex items-center justify-between">
                                <div className="text-sm text-slate-600">
                                    Halaman <span className="font-semibold text-slate-900">{currentPage}</span> dari{' '}
                                    <span className="font-semibold text-slate-900">{totalPages}</span>
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => goToPage(currentPage - 1)}
                                        disabled={currentPage === 1}
                                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${currentPage === 1
                                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                            : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200'
                                            }`}
                                    >
                                        <ChevronLeft className="w-4 h-4" />
                                    </button>

                                    <div className="flex items-center gap-1">
                                        {getPageNumbers().map((page, index) => {
                                            if (page === '...') {
                                                return (
                                                    <span key={`ellipsis-${index}`} className="px-2 text-slate-400">
                                                        ...
                                                    </span>
                                                )
                                            }

                                            const pageNum = page as number
                                            return (
                                                <button
                                                    key={pageNum}
                                                    onClick={() => goToPage(pageNum)}
                                                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${currentPage === pageNum
                                                        ? 'bg-blue-600 text-white shadow-sm'
                                                        : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200'
                                                        }`}
                                                >
                                                    {pageNum}
                                                </button>
                                            )
                                        })}
                                    </div>

                                    <button
                                        onClick={() => goToPage(currentPage + 1)}
                                        disabled={currentPage === totalPages}
                                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${currentPage === totalPages
                                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                            : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200'
                                            }`}
                                    >
                                        <ChevronRight className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    )
}

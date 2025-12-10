import { Clock, Zap } from 'lucide-react'

interface SensorData {
  id: number
  current: number
  status: string
  createdAt: string
}

interface DataTableProps {
  data: SensorData[]
  getStatusConfig: (status: string) => any
}

export default function DataTable({ data, getStatusConfig }: DataTableProps) {
  return (
    <div className="bg-white rounded-2xl card-shadow border border-slate-100 overflow-hidden">
      <div className="px-8 py-6 border-b border-slate-100">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Riwayat Pembacaan Sensor</h3>
            <p className="text-sm text-slate-500 mt-1">Data terbaru dari sensor monitoring</p>
          </div>
          <div className="text-sm text-slate-500 font-medium">
            {data.length} entries
          </div>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead>
            <tr className="bg-slate-50">
              <th className="px-8 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                ID
              </th>
              <th className="px-8 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                Waktu
              </th>
              <th className="px-8 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                Arus (A)
              </th>
              <th className="px-8 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-100">
            {data.slice(0, 10).map((item) => {
              const statusConfig = getStatusConfig(item.status)
              const StatusIcon = statusConfig.icon
              
              return (
                <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-8 py-4 whitespace-nowrap">
                    <span className="text-sm font-semibold text-slate-700">#{item.id}</span>
                  </td>
                  <td className="px-8 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2 text-sm text-slate-600 font-medium">
                      <Clock className="w-4 h-4 text-slate-400" />
                      {new Date(item.createdAt).toLocaleString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </td>
                  <td className="px-8 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-blue-500" />
                      <span className="text-sm font-semibold text-slate-900">
                        {item.current.toFixed(4)} A
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-4 whitespace-nowrap">
                    <span className={`px-3 py-1.5 rounded-full text-xs inline-flex items-center gap-1.5 ${statusConfig.badge}`}>
                      <StatusIcon className="w-3.5 h-3.5" />
                      {item.status}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

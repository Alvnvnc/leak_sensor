import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

interface ChartData {
  time: string
  current: number
}

interface MainChartProps {
  data: ChartData[]
  title: string
}

export default function MainChart({ data, title }: MainChartProps) {
  return (
    <div className="w-full" style={{ minHeight: '320px', minWidth: '0' }}>
      {title && <h3 className="text-slate-900 font-semibold mb-4">{title}</h3>}
      
      <div style={{ width: '100%', height: '320px', minHeight: '320px' }}>
        <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorCurrent" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.05}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis 
            dataKey="time" 
            stroke="#94a3b8"
            style={{ fontSize: '13px', fontWeight: '500' }}
            tick={{ fill: '#64748b' }}
            tickLine={{ stroke: '#e2e8f0' }}
            axisLine={{ stroke: '#e2e8f0' }}
          />
          <YAxis 
            stroke="#94a3b8"
            style={{ fontSize: '13px', fontWeight: '500' }}
            tick={{ fill: '#64748b' }}
            tickLine={{ stroke: '#e2e8f0' }}
            axisLine={{ stroke: '#e2e8f0' }}
            width={60}
          />
          <Tooltip 
            contentStyle={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
              padding: '12px'
            }}
            labelStyle={{ 
              color: '#475569', 
              fontWeight: '600',
              marginBottom: '4px'
            }}
            itemStyle={{
              color: '#1e293b',
              fontWeight: '500',
              fontSize: '13px'
            }}
          />
          <Legend 
            wrapperStyle={{ 
              paddingTop: '20px',
              fontSize: '13px',
              fontWeight: '500'
            }}
            iconType="line"
          />
          <Area
            type="monotone"
            dataKey="current"
            stroke="#3b82f6"
            strokeWidth={2.5}
            fillOpacity={1}
            fill="url(#colorCurrent)"
            name="Arus Sekarang"
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
      </div>
    </div>
  )
}

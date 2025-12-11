import { AreaChart, Area, ResponsiveContainer } from 'recharts'

interface MiniChartProps {
  data: number[]
  color: string
}

export default function MiniChart({ data, color }: MiniChartProps) {
  const chartData = data.map((value, index) => ({ value, index }))

  return (
    <div style={{ width: '100%', height: '60px', minHeight: '60px', minWidth: '0' }}>
      <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={chartData}>
        <defs>
          <linearGradient id={`gradient-${color}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
            <stop offset="95%" stopColor={color} stopOpacity={0}/>
          </linearGradient>
        </defs>
        <Area 
          type="monotone" 
          dataKey="value" 
          stroke={color} 
          strokeWidth={2}
          fill={`url(#gradient-${color})`}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
    </div>
  )
}

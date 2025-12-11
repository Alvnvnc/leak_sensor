import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'

interface CurrentGaugeProps {
  current: number
  status: string
  maxValue?: number
}

export default function CurrentGauge({ current, status, maxValue = 0.06 }: CurrentGaugeProps) {
  // Calculate percentage based on max value
  const percentage = Math.min((current / maxValue) * 100, 100)
  
  // Determine color based on status
  const getColor = () => {
    switch (status) {
      case 'NORMAL':
        return {
          primary: '#10b981',
          light: '#d1fae5',
        }
      case 'WARNING':
        return {
          primary: '#f59e0b',
          light: '#fef3c7',
        }
      case 'DANGER':
        return {
          primary: '#ef4444',
          light: '#fee2e2',
        }
      default:
        return {
          primary: '#64748b',
          light: '#f1f5f9',
        }
    }
  }

  const colors = getColor()
  
  const data = [
    { name: 'current', value: percentage },
    { name: 'remaining', value: 100 - percentage },
  ]

  return (
    <div className="flex flex-col items-center justify-center py-4">
      <div className="relative w-full h-64" style={{ minHeight: '256px', minWidth: '0' }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="75%"
              startAngle={180}
              endAngle={0}
              innerRadius={80}
              outerRadius={120}
              paddingAngle={0}
              dataKey="value"
            >
              <Cell fill={colors.primary} stroke="none" />
              <Cell fill={colors.light} stroke="none" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        
        {/* Center Value */}
        <div className="absolute inset-0 flex items-end justify-center pb-8">
          <div className="text-center">
            <p className="text-6xl font-bold text-slate-900 mb-2">
              {current.toFixed(4)}
            </p>
            <p className="text-lg text-slate-500 font-semibold">Ampere</p>
          </div>
        </div>
        
        {/* Scale Labels */}
        <div className="absolute bottom-0 left-8 text-slate-400 text-sm font-medium">
          0 A
        </div>
        <div className="absolute bottom-0 right-8 text-slate-400 text-sm font-medium">
          {maxValue.toFixed(2)} A
        </div>
      </div>
      
      {/* Status Badge */}
      <div className="mt-4">
        <div 
          className="px-6 py-3 rounded-full text-sm font-semibold"
          style={{
            backgroundColor: colors.light,
            color: colors.primary,
          }}
        >
          {status}
        </div>
      </div>
    </div>
  )
}

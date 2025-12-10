import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'

interface StatusData {
  name: string
  value: number
  color: string
  [key: string]: string | number
}

interface StatusDonutProps {
  data: StatusData[]
}

export default function StatusDonut({ data }: StatusDonutProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0)
  const percentage = total > 0 ? Math.round((data[0].value / total) * 100) : 0

  return (
    <div className="flex flex-col items-center justify-center py-4">
      <div className="relative w-full h-48">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="75%"
              startAngle={180}
              endAngle={0}
              innerRadius={60}
              outerRadius={90}
              paddingAngle={2}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        
        {/* Center Value */}
        <div className="absolute inset-0 flex items-end justify-center pb-4">
          <div className="text-center">
            <p className="text-5xl font-bold text-slate-900 mb-1">{percentage}%</p>
            <p className="text-sm text-slate-500 font-medium">Normal Status</p>
          </div>
        </div>
        
        {/* Scale Labels */}
        <div className="absolute bottom-0 left-8 text-slate-400 text-xs font-medium">0%</div>
        <div className="absolute bottom-0 right-8 text-slate-400 text-xs font-medium">100%</div>
      </div>
      
      {/* Legend */}
      <div className="mt-6 w-full space-y-2">
        {data.map((item, index) => (
          <div key={index} className="flex items-center justify-between px-4 py-2 rounded-lg hover:bg-slate-50 transition-colors">
            <div className="flex items-center gap-3">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: item.color }}
              />
              <span className="text-sm font-medium text-slate-700">{item.name}</span>
            </div>
            <span className="text-sm font-semibold text-slate-900">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

import { LucideIcon } from 'lucide-react'
import { ReactNode } from 'react'

interface StatCardProps {
  title: string
  value: string
  trend?: string
  trendUp?: boolean
  icon: LucideIcon
  color: 'blue' | 'cyan' | 'pink' | 'purple' | 'green' | 'orange'
  chart?: ReactNode
}

const colorVariants = {
  blue: {
    bg: 'from-blue-500 to-blue-600',
    light: 'from-blue-400/20 to-blue-500/20',
    text: 'text-blue-600',
    badge: 'bg-blue-500/20 text-blue-600'
  },
  cyan: {
    bg: 'from-cyan-500 to-cyan-600',
    light: 'from-cyan-400/20 to-cyan-500/20',
    text: 'text-cyan-600',
    badge: 'bg-cyan-500/20 text-cyan-600'
  },
  pink: {
    bg: 'from-pink-500 to-pink-600',
    light: 'from-pink-400/20 to-pink-500/20',
    text: 'text-pink-600',
    badge: 'bg-pink-500/20 text-pink-600'
  },
  purple: {
    bg: 'from-purple-500 to-purple-600',
    light: 'from-purple-400/20 to-purple-500/20',
    text: 'text-purple-600',
    badge: 'bg-purple-500/20 text-purple-600'
  },
  green: {
    bg: 'from-green-500 to-green-600',
    light: 'from-green-400/20 to-green-500/20',
    text: 'text-green-600',
    badge: 'bg-green-500/20 text-green-600'
  },
  orange: {
    bg: 'from-orange-500 to-orange-600',
    light: 'from-orange-400/20 to-orange-500/20',
    text: 'text-orange-600',
    badge: 'bg-orange-500/20 text-orange-600'
  }
}

export default function StatCard({ title, value, trend, trendUp, icon: Icon, color, chart }: StatCardProps) {
  const colors = colorVariants[color]

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100">
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-sm text-gray-600 font-medium mb-1">{title}</p>
          <h3 className={`text-3xl font-bold ${colors.text}`}>{value}</h3>
        </div>
        {trend && (
          <span className={`${colors.badge} px-3 py-1 rounded-full text-sm font-semibold`}>
            {trendUp ? '+' : ''}{trend}
          </span>
        )}
      </div>
      {chart && <div className="mt-4">{chart}</div>}
    </div>
  )
}

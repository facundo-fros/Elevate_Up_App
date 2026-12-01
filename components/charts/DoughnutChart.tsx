'use client'

import { PieChart, Pie, Cell } from 'recharts'

interface DoughnutChartProps {
  completed: number
  total: number
  size?: number
  lightTheme?: boolean
  accentColor?: string
}

export function DoughnutChart({ 
  completed, 
  total, 
  size = 80,
  lightTheme = false,
  accentColor,
}: DoughnutChartProps) {
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0
  const remaining = Math.max(0, total - completed)

  const data = total > 0
    ? [{ value: completed }, { value: remaining }]
    : [{ value: 0 }, { value: 1 }]

  const primaryFill = accentColor || (lightTheme ? 'rgba(0, 0, 0, 0.8)' : '#8B5CF6')
  const trackFill = lightTheme ? 'rgba(0, 0, 0, 0.15)' : 'rgba(255, 255, 255, 0.1)'

  const colors = [primaryFill, trackFill]

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <PieChart width={size} height={size}>
        <Pie
          data={data}
          innerRadius={23}
          outerRadius={30}
          startAngle={90}
          endAngle={-270}
          paddingAngle={0}
          dataKey="value"
          stroke="none"
        >
          {data.map((_, index) => (
            <Cell key={`cell-${index}`} fill={colors[index]} />
          ))}
        </Pie>
      </PieChart>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className={`text-xs font-semibold ${lightTheme ? 'text-gray-800' : 'text-gray-100'}`}>
          {percentage}%
        </span>
      </div>
    </div>
  )
}

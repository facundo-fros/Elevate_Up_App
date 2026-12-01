'use client'

import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

const data = [
  { name: 'Mon', completed: 4, total: 6 },
  { name: 'Tue', completed: 3, total: 5 },
  { name: 'Wed', completed: 2, total: 4 },
  { name: 'Thu', completed: 5, total: 7 },
  { name: 'Fri', completed: 3, total: 4 },
  { name: 'Sat', completed: 1, total: 2 },
  { name: 'Sun', completed: 2, total: 3 },
]

export function BarChart() {
  return (
    <ResponsiveContainer width="100%" height={350}>
      <RechartsBarChart data={data} barGap={6}>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="rgba(255, 255, 255, 0.06)"
          vertical={false}
        />
        <XAxis
          dataKey="name"
          tick={{ fill: '#9CA3AF', fontSize: 12 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: '#9CA3AF', fontSize: 12 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          cursor={{ fill: 'rgba(255, 255, 255, 0.04)' }}
          contentStyle={{
            backgroundColor: '#14161F',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '8px',
            color: '#F9FAFB',
          }}
        />
        <Bar
          dataKey="completed"
          fill="#8B5CF6"
          name="Completed"
          radius={[6, 6, 0, 0]}
          barSize={18}
        />
        <Bar
          dataKey="total"
          fill="#38BDF8"
          fillOpacity={0.85}
          name="Total"
          radius={[6, 6, 0, 0]}
          barSize={18}
        />
      </RechartsBarChart>
    </ResponsiveContainer>
  )
}

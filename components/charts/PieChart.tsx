'use client'

import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from 'recharts'

const data = [
  { name: 'To Do', value: 2, color: '#38BDF8' },
  { name: 'In Progress', value: 2, color: '#8B5CF6' },
  { name: 'Completed', value: 2, color: '#10B981' },
]

export function PieChart() {
  return (
    <ResponsiveContainer width="100%" height={350}>
      <RechartsPieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={64}
          outerRadius={88}
          paddingAngle={4}
          dataKey="value"
          stroke="none"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            backgroundColor: '#14161F',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '8px',
            color: '#F9FAFB',
          }}
          itemStyle={{ color: '#F9FAFB' }}
        />
        <Legend
          wrapperStyle={{ fontSize: '13px', color: '#D1D5DB' }}
        />
      </RechartsPieChart>
    </ResponsiveContainer>
  )
}

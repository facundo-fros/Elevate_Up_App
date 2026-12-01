'use client'

import { Card } from '@/components/ui/card'
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  AreaChart,
  Area,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

interface TaskStatsProps {
  tasks: any[]
}

const tooltipStyle = {
  backgroundColor: '#14161F',
  border: '1px solid rgba(255, 255, 255, 0.1)',
  borderRadius: '8px',
  color: '#F9FAFB',
}

export function TaskStats({ tasks }: TaskStatsProps) {
  const statusData = [
    { name: 'To Do', value: tasks.filter((t) => t.status === 'todo').length, color: '#38BDF8' },
    { name: 'In Progress', value: tasks.filter((t) => t.status === 'in_progress').length, color: '#8B5CF6' },
    { name: 'Done', value: tasks.filter((t) => t.status === 'done').length, color: '#10B981' },
  ].filter((item) => item.value > 0)

  const priorityData = [
    { name: 'High', value: tasks.filter((t) => t.urgency === 'high').length, color: '#8B5CF6' },
    { name: 'Medium', value: tasks.filter((t) => t.urgency === 'medium').length, color: '#38BDF8' },
    { name: 'Low', value: tasks.filter((t) => t.urgency === 'low').length, color: '#10B981' },
  ]

  const timelineData = [
    { name: 'Mon', tasks: 2 },
    { name: 'Tue', tasks: 1.5 },
    { name: 'Wed', tasks: 2.2 },
    { name: 'Thu', tasks: 1.8 },
    { name: 'Fri', tasks: 3 },
    { name: 'Sat', tasks: 1.5 },
    { name: 'Sun', tasks: 2.4 },
  ]

  return (
    <>
      {/* Task Status Overview */}
      <Card className="p-5 bg-[#14161F]/95 border border-white/10 col-span-1">
        <h3 className="font-semibold text-white mb-4">Task Status Overview</h3>
        <div className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statusData.length > 0 ? statusData : [{ name: 'No Tasks', value: 1, color: '#374151' }]}
                innerRadius={56}
                outerRadius={78}
                paddingAngle={4}
                dataKey="value"
                stroke="none"
              >
                {(statusData.length > 0 ? statusData : [{ color: '#374151' }]).map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: '#F9FAFB' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Task Priority Levels */}
      <Card className="p-5 bg-[#14161F]/95 border border-white/10 col-span-1">
        <h3 className="font-semibold text-white mb-4">Task Priority Levels</h3>
        <div className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={priorityData}>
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
                allowDecimals={false}
                tick={{ fill: '#9CA3AF', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: 'rgba(255, 255, 255, 0.04)' }}
                contentStyle={tooltipStyle}
                itemStyle={{ color: '#F9FAFB' }}
              />
              <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={36}>
                {priorityData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Task Completion Timeline */}
      <Card className="p-5 bg-[#14161F]/95 border border-white/10 col-span-1">
        <h3 className="font-semibold text-white mb-4">Task Completion Timeline</h3>
        <div className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={timelineData}>
              <defs>
                <linearGradient id="timelineViolet" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.02} />
                </linearGradient>
              </defs>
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
              <Tooltip contentStyle={tooltipStyle} />
              <Area
                type="monotone"
                dataKey="tasks"
                stroke="#8B5CF6"
                strokeWidth={2}
                fill="url(#timelineViolet)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </>
  )
}

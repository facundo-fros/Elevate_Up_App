'use client'

import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/services/supabase/client'
import { format, startOfWeek, addDays, isSameDay } from 'date-fns'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { TaskStats } from '@/components/dashboard/TaskStats'
import { PageBackground } from '@/components/ui/PageBackground'
import { CreateTask } from '@/components/ui/CreateTask'
import { toast } from '@/components/ui/use-toast'
import type { Task } from '@/types/task'

export default function CalendarPage() {
  const [currentWeek, setCurrentWeek] = useState(new Date())
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedDate, setSelectedDate] = useState<string>('')
  const [editingTask, setEditingTask] = useState<Partial<Task> | null>(null)
  const supabase = createClient()
  const queryClient = useQueryClient()

  const startDate = startOfWeek(currentWeek, { weekStartsOn: 1 })
  const endDate = addDays(startDate, 6)

  const { data: tasks } = useQuery({
    queryKey: ['tasks', format(startDate, 'yyyy-MM-dd')],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('tasks')
        .select(`
          *,
          project:project_id (
            id,
            name
          )
        `)
        .gte('due_date', format(startDate, 'yyyy-MM-dd'))
        .lte('due_date', format(endDate, 'yyyy-MM-dd'))
        .order('due_date')

      if (error) throw error
      return data as Task[]
    },
  })

  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(startDate, i))

  const getTasksForDay = (date: Date) => {
    return tasks?.filter((task) =>
      task.due_date && isSameDay(new Date(task.due_date), date)
    ) || []
  }

  const getUrgencyColor = (urgency: string | null) => {
    switch (urgency) {
      case 'high': return 'text-red-400 border-red-500/30'
      case 'medium': return 'text-sky-400 border-sky-500/30'
      case 'low': return 'text-emerald-400 border-emerald-500/30'
      default: return 'text-gray-400 border-gray-600'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'done': return 'bg-emerald-500'
      case 'in_progress': return 'bg-violet-500'
      default: return 'bg-sky-400'
    }
  }

  const openCreateForDate = (date: Date) => {
    setEditingTask(null)
    setSelectedDate(format(date, 'yyyy-MM-dd'))
    setModalOpen(true)
  }

  const openEditTask = (task: Task) => {
    setEditingTask(task)
    setSelectedDate('')
    setModalOpen(true)
  }

  const handleDeleteTask = async (id: string) => {
    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', id)

      if (error) throw error

      await queryClient.invalidateQueries({ queryKey: ['tasks'] })
      await queryClient.invalidateQueries({ queryKey: ['task-stats'] })
      toast({
        title: 'Success',
        description: 'Scheduled item removed from calendar',
      })
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      })
    }
  }

  const nextDueTask = tasks
    ?.filter((task) => task.due_date)
    .sort((a, b) => new Date(a.due_date!).getTime() - new Date(b.due_date!).getTime())
    .find((task) => new Date(task.due_date!) >= startOfWeek(new Date(), { weekStartsOn: 1 }))

  const urgentTasksCount = tasks?.filter((task) =>
    task.urgency === 'high' && task.status !== 'done'
  ).length || 0

  const totalTasks = tasks?.length || 0
  const completedTasksCount = tasks?.filter((task) =>
    task.status === 'done'
  ).length || 0

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#0D0B14]">
      <PageBackground />

      <div className="relative z-10 p-4 lg:p-8">
        {/* Header with Navigation */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Calendar</h1>
            <p className="text-muted-foreground">
              Click any day or item to schedule, reschedule, or edit tasks
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentWeek((date) => addDays(date, -7))}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentWeek((date) => addDays(date, 7))}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            <div className="text-sm text-muted-foreground">
              {format(startDate, 'MMMM d')} - {format(endDate, 'MMMM d, yyyy')}
            </div>
            <Button
              onClick={() => openCreateForDate(new Date())}
              className="bg-purple-600 hover:bg-purple-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add to Calendar
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card className="p-4 bg-[#14161F]/95 border border-white/10">
            <h3 className="text-sm text-gray-400">Next Due Task</h3>
            {nextDueTask && nextDueTask.due_date ? (
              <>
                <p className="text-lg font-semibold mt-1">{nextDueTask.title}</p>
                <p className="text-sm text-gray-400">
                  Due {format(new Date(nextDueTask.due_date), 'MMM d')}
                </p>
              </>
            ) : (
              <p className="text-sm text-gray-400 mt-1">No upcoming tasks this week</p>
            )}
          </Card>

          <Card className="p-4 bg-[#14161F]/95 border border-white/10">
            <h3 className="text-sm text-gray-400">Urgent Tasks</h3>
            <p className="text-lg font-semibold mt-1">{urgentTasksCount}</p>
            <p className="text-sm text-gray-400">High priority tasks</p>
          </Card>

          <Card className="p-4 bg-[#14161F]/95 border border-white/10">
            <h3 className="text-sm text-gray-400">Task Overview</h3>
            <p className="text-lg font-semibold mt-1">{completedTasksCount}/{totalTasks}</p>
            <p className="text-sm text-gray-400">Tasks completed</p>
          </Card>
        </div>

        {/* Calendar Grid */}
        <Card className="p-6 bg-[#14161F]/95 border border-white/10 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
            {weekDays.map((date) => {
              const isToday = isSameDay(date, new Date())
              return (
                <div key={date.toISOString()} className="space-y-3">
                  <div className="flex items-center justify-between px-1">
                    <div className="text-left">
                      <div className={`text-xs font-medium uppercase ${isToday ? 'text-violet-300' : 'text-gray-400'}`}>
                        {format(date, 'EEE')}
                      </div>
                      <div className={`text-2xl font-bold ${isToday ? 'text-violet-300' : 'text-white'}`}>
                        {format(date, 'd')}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openCreateForDate(date)}
                      className="h-7 w-7 text-gray-400 hover:text-white hover:bg-white/10"
                      title={`Add item on ${format(date, 'MMM d')}`}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="space-y-2 min-h-[120px] md:min-h-[210px] rounded-lg bg-white/[0.02] p-2 border border-white/5">
                    {getTasksForDay(date).map((task) => (
                      <Card
                        key={task.id}
                        onClick={() => openEditTask(task)}
                        className="p-2.5 bg-[#1E2230] border border-white/10 cursor-pointer hover:border-violet-400/40 hover:bg-[#252A3B] transition"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-medium text-xs text-white leading-snug">{task.title}</h4>
                            <div className={`w-2 h-2 rounded-full shrink-0 mt-1 ${getStatusColor(task.status)}`} />
                          </div>
                          <div className="flex items-center justify-between gap-1">
                            <p className="text-[11px] text-gray-400 truncate">{task.project?.name}</p>
                            {task.urgency && task.urgency !== 'none' && (
                              <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${getUrgencyColor(task.urgency)}`}>
                                {task.urgency}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </Card>
                    ))}
                    <button
                      type="button"
                      onClick={() => openCreateForDate(date)}
                      className="w-full py-1.5 text-[11px] text-gray-500 hover:text-violet-300 hover:bg-white/5 rounded transition text-center"
                    >
                      + Add item
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <TaskStats tasks={tasks || []} />
        </div>

        <CreateTask
          open={modalOpen}
          onClose={() => {
            setModalOpen(false)
            setEditingTask(null)
          }}
          task={editingTask}
          defaultDueDate={selectedDate}
          onDelete={handleDeleteTask}
        />
      </div>
    </div>
  )
}

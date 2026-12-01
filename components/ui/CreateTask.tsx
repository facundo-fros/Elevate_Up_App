'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createClient } from '@/services/supabase/client'
import { useQueryClient, useQuery } from '@tanstack/react-query'
import { toast } from '@/components/ui/use-toast'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import * as z from 'zod'
import React from 'react'
import { Loader2Icon, Trash2 } from 'lucide-react'
import type { Task } from '@/types/task'

const taskSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  status: z.enum(['todo', 'in_progress', 'done']).default('todo'),
  project_id: z.string().min(1, 'Project is required'),
  due_date: z.string().optional(),
  urgency: z.enum(['high', 'medium', 'low', 'none']).default('none'),
})

type TaskFormValues = z.infer<typeof taskSchema>

interface CreateTaskProps {
  open: boolean
  onClose: () => void
  task?: Partial<Task> | null
  defaultDueDate?: string
  onDelete?: (id: string) => Promise<void>
}

function toDateInputValue(value?: string | null): string {
  if (!value) return ''
  return value.length >= 10 ? value.slice(0, 10) : value
}

function toStoredDueDate(value?: string): string | undefined {
  if (!value) return undefined
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return `${value}T12:00:00.000Z`
  }
  return value
}

export function CreateTask({ open, onClose, task, defaultDueDate, onDelete }: CreateTaskProps) {
  const queryClient = useQueryClient()
  const supabase = createClient()

  const { data: projects } = useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('projects')
        .select('id, name')
        .order('name')

      if (error) throw error
      return data
    },
  })

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      description: '',
      status: 'todo',
      project_id: '',
      due_date: defaultDueDate || '',
      urgency: 'none',
    },
  })

  React.useEffect(() => {
    if (!open) return

    if (task?.id) {
      reset({
        title: task.title || '',
        description: task.description || '',
        status: (task.status as TaskFormValues['status']) || 'todo',
        project_id: task.project_id || projects?.[0]?.id || '',
        urgency: (task.urgency as TaskFormValues['urgency']) || 'none',
        due_date: toDateInputValue(task.due_date),
      })
    } else {
      reset({
        title: '',
        description: '',
        status: 'todo',
        project_id: projects?.[0]?.id || '',
        urgency: 'medium',
        due_date: defaultDueDate || new Date().toISOString().slice(0, 10),
      })
    }
  }, [task, defaultDueDate, open, projects, reset])

  const invalidateRelated = () => {
    queryClient.invalidateQueries({ queryKey: ['tasks'] })
    queryClient.invalidateQueries({ queryKey: ['task-stats'] })
    queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
    queryClient.invalidateQueries({ queryKey: ['recent-tasks'] })
    queryClient.invalidateQueries({ queryKey: ['project-tasks'] })
    queryClient.invalidateQueries({ queryKey: ['project-detail'] })
  }

  const onSubmit = async (data: TaskFormValues) => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const payload = {
        ...data,
        due_date: toStoredDueDate(data.due_date),
      }

      if (task?.id) {
        const { error } = await supabase
          .from('tasks')
          .update(payload)
          .eq('id', task.id)

        if (error) throw error

        toast({
          title: 'Success',
          description: 'Task updated successfully',
        })
      } else {
        const { error } = await supabase
          .from('tasks')
          .insert([{
            ...payload,
            user_id: user.id,
          }])

        if (error) throw error

        toast({
          title: 'Success',
          description: 'Task created successfully',
        })
      }

      invalidateRelated()
      reset()
      onClose()
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      })
    }
  }

  const handleDeleteClick = async () => {
    if (!task?.id || !onDelete) return
    await onDelete(task.id)
    invalidateRelated()
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[440px] bg-[#14161F] border-white/10 text-white">
        <DialogHeader>
          <DialogTitle>{task?.id ? 'Update Task' : 'Create Task'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="project" className="text-sm font-medium text-gray-200">Project</label>
            <Select
              value={watch('project_id') || ''}
              onValueChange={(value) => setValue('project_id', value, { shouldValidate: true })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select project" />
              </SelectTrigger>
              <SelectContent>
                {projects?.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.project_id && (
              <p className="text-sm text-red-500">{errors.project_id.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="title" className="text-sm font-medium text-gray-200">Title</label>
            <Input id="title" placeholder="e.g. Follow up with Enterprise prospect" {...register('title')} />
            {errors.title && (
              <p className="text-sm text-red-500">{errors.title.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="description" className="text-sm font-medium text-gray-200">Description</label>
            <Textarea id="description" placeholder="Add notes, agenda, or next steps..." {...register('description')} />
            {errors.description && (
              <p className="text-sm text-red-500">{errors.description.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <label htmlFor="status" className="text-sm font-medium text-gray-200">Status</label>
              <Select
                value={watch('status') || 'todo'}
                onValueChange={(value: 'todo' | 'in_progress' | 'done') => setValue('status', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todo">To Do</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="done">Done</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label htmlFor="urgency" className="text-sm font-medium text-gray-200">Urgency</label>
              <Select
                value={watch('urgency') || 'none'}
                onValueChange={(value) => setValue('urgency', value as 'high' | 'medium' | 'low' | 'none')}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select urgency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="none">None</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="due_date" className="text-sm font-medium text-gray-200">Due Date</label>
            <Input type="date" id="due_date" {...register('due_date')} />
          </div>

          <div className="flex items-center justify-between pt-2">
            {task?.id && onDelete ? (
              <Button
                type="button"
                variant="outline"
                onClick={handleDeleteClick}
                className="border-red-500/30 text-red-400 hover:bg-red-500/10 hover:text-red-300"
              >
                <Trash2 className="h-4 w-4 mr-1.5" />
                Delete
              </Button>
            ) : (
              <div />
            )}
            <div className="flex space-x-2">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting} className="bg-purple-600 hover:bg-purple-700">
                {isSubmitting ? (
                  <>
                    <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
                    {task?.id ? 'Updating...' : 'Creating...'}
                  </>
                ) : (
                  task?.id ? 'Update Task' : 'Create Task'
                )}
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

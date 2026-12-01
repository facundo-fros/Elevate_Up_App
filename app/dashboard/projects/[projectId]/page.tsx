'use client'

import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/services/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { PageBackground } from '@/components/ui/PageBackground'
import { ArrowLeft, CalendarDays, LayoutTemplate, Loader2 } from 'lucide-react'
import { format } from 'date-fns'
import { formatStatusLabel } from '@/lib/utils'

export default function ProjectDetailPage() {
  const params = useParams<{ projectId: string }>()
  const router = useRouter()
  const supabase = createClient()
  const projectId = params?.projectId

  const { data, isLoading } = useQuery({
    queryKey: ['project-detail', projectId],
    enabled: !!projectId,
    queryFn: async () => {
      const [{ data: project }, { data: tasks }] = await Promise.all([
        supabase.from('projects').select('*').eq('id', projectId).single(),
        supabase
          .from('tasks')
          .select('*')
          .eq('project_id', projectId)
          .order('created_at', { ascending: false }),
      ])
      return { project, tasks: tasks || [] }
    },
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
      </div>
    )
  }

  if (!data?.project) {
    return (
      <div className="p-8 text-center space-y-4">
        <p className="text-muted-foreground">Project not found.</p>
        <Button variant="outline" onClick={() => router.push('/dashboard/projects')}>
          Back to Projects
        </Button>
      </div>
    )
  }

  const { project, tasks } = data
  const completedCount = tasks.filter((t: any) => t.status === 'done').length

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#0D0B14]">
      <PageBackground />
      <div className="relative z-10 p-6 lg:p-8 space-y-6 max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <Link
              href="/dashboard/projects"
              className="inline-flex items-center text-sm text-gray-400 hover:text-white transition"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back to Projects
            </Link>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-bold text-white">{project.name}</h1>
              <Badge variant="outline" className="border-purple-500/40 text-purple-300">
                {formatStatusLabel(project.status)}
              </Badge>
            </div>
            <p className="text-gray-400 max-w-2xl">{project.description}</p>
          </div>

          <Link href={`/dashboard/projects/${project.id}/canvas`}>
            <Button className="bg-purple-600 hover:bg-purple-700">
              <LayoutTemplate className="h-4 w-4 mr-2" />
              Business Model Canvas
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="bg-[#1F2937]/80 border-gray-800">
            <CardHeader className="pb-2 text-sm text-gray-400">Total Tasks</CardHeader>
            <CardContent className="text-2xl font-bold">{tasks.length}</CardContent>
          </Card>
          <Card className="bg-[#1F2937]/80 border-gray-800">
            <CardHeader className="pb-2 text-sm text-gray-400">Completed</CardHeader>
            <CardContent className="text-2xl font-bold">{completedCount}</CardContent>
          </Card>
          <Card className="bg-[#1F2937]/80 border-gray-800">
            <CardHeader className="pb-2 text-sm text-gray-400">Target Date</CardHeader>
            <CardContent className="text-lg font-semibold flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-purple-400" />
              {project.due_date ? format(new Date(project.due_date), 'MMM d, yyyy') : 'TBD'}
            </CardContent>
          </Card>
        </div>

        <Card className="bg-[#1F2937]/80 border-gray-800">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Project Tasks</CardTitle>
            <Link href="/dashboard/tasks">
              <Button variant="outline" size="sm">Open Kanban Board</Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {tasks.length === 0 ? (
              <p className="text-sm text-gray-400">No tasks assigned to this project yet.</p>
            ) : (
              tasks.map((task: any) => (
                <div
                  key={task.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-lg bg-gray-900/60 border border-gray-800"
                >
                  <div>
                    <p className="font-medium text-sm text-white">{task.title}</p>
                    <p className="text-xs text-gray-400">{task.description}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant="outline" className="border-gray-700 text-gray-300">
                      {formatStatusLabel(task.status)}
                    </Badge>
                    {task.urgency && (
                      <Badge variant="outline" className="border-gray-700 text-gray-300">
                        {task.urgency}
                      </Badge>
                    )}
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

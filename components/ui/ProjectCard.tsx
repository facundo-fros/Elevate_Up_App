'use client'

import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  MoreVertical,
  Pencil,
  Trash2,
  LayoutTemplate,
} from "lucide-react"
import { projectThemes } from "@/lib/themes"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import Link from "next/link"
import { DoughnutChart } from "@/components/charts/DoughnutChart"
import { useQuery } from "@tanstack/react-query"
import { createClient } from "@/services/supabase/client"
import { formatStatusLabel } from "@/lib/utils"

interface ProjectCardProps {
  project: {
    id: string
    name: string
    description: string
    status: string
    theme?: string
  }
  onEdit: (project: any) => void
  onDelete: (id: string) => void
}

const statusStyles: Record<string, string> = {
  completed: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  in_progress: "bg-violet-500/15 text-violet-300 border-violet-500/30",
  todo: "bg-sky-500/15 text-sky-300 border-sky-500/30",
}

const themeAccentOverrides: Record<string, string> = {
  onyx: '#94A3B8',
  pearl: '#E2E8F0',
}

export function ProjectCard({ project, onEdit, onDelete }: ProjectCardProps) {
  const theme = projectThemes.find(t => t.id === project.theme) || projectThemes[0]
  const ThemeIcon = theme.icon
  const accentColor = themeAccentOverrides[theme.id] || theme.colors.primary

  const supabase = createClient()

  // Fetch tasks for this project
  const { data: taskStats } = useQuery({
    queryKey: ['project-tasks', project.id],
    queryFn: async () => {
      const { data: tasks, error } = await supabase
        .from('tasks')
        .select('status')
        .eq('project_id', project.id)

      if (error) throw error

      const total = tasks.length
      const completed = tasks.filter((task: { status: string }) => task.status === 'done').length

      return { total, completed }
    },
  })

  return (
    <Card className="relative overflow-hidden bg-[#14161F]/95 border border-white/10 hover:border-white/20 shadow-lg transition-all duration-200 flex flex-col justify-between">
      <div className="relative z-10 flex flex-col h-full">
        <CardHeader className="flex flex-row items-center justify-between pb-3 space-y-0">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div
              className="p-2 rounded-lg border shrink-0 flex items-center justify-center"
              style={{
                backgroundColor: `${accentColor}1A`,
                borderColor: `${accentColor}40`,
                color: accentColor,
              }}
            >
              <ThemeIcon className="h-4 w-4" />
            </div>
            <Link
              href={`/dashboard/projects/${project.id}`}
              className="font-semibold text-white hover:text-purple-300 transition truncate"
            >
              {project.name}
            </Link>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0 text-gray-400 hover:text-white hover:bg-white/10">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="bg-[#14161F] border-white/10"
            >
              <DropdownMenuItem
                onClick={() => onEdit(project)}
                className="text-gray-200 hover:bg-white/10"
              >
                <Pencil className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => onDelete(project.id)}
                className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardHeader>

        <CardContent className="space-y-4 flex-1">
          <p className="text-sm text-gray-400 line-clamp-2 leading-relaxed">
            {project.description}
          </p>
          <div className="flex items-center justify-between pt-1">
            <div className="text-sm">
              <p className="text-xs uppercase tracking-wider text-gray-500">Tasks</p>
              <p className="font-semibold text-gray-100 mt-0.5">
                {taskStats?.completed || 0}/{taskStats?.total || 0}
              </p>
            </div>
            <DoughnutChart
              completed={taskStats?.completed || 0}
              total={taskStats?.total || 0}
              size={64}
              accentColor={accentColor}
            />
          </div>
        </CardContent>

        <CardFooter className="flex flex-wrap gap-3 justify-between items-center pt-2 border-t border-white/5">
          <Badge
            variant="outline"
            className={statusStyles[project.status] || "bg-white/5 text-gray-300 border-white/15"}
          >
            {formatStatusLabel(project.status)}
          </Badge>
          <Link href={`/dashboard/projects/${project.id}/canvas`}>
            <Button
              variant="outline"
              size="sm"
              className="bg-white/5 border-white/10 text-gray-200 hover:bg-white/10 hover:text-white"
            >
              <LayoutTemplate className="h-4 w-4 mr-2" />
              Canvas
            </Button>
          </Link>
        </CardFooter>
      </div>
    </Card>
  )
}

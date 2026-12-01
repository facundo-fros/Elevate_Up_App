'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Calendar,
  MessageSquare,
  Settings,
  RotateCcw,
} from 'lucide-react'
import { resetDemoStore } from '@/services/supabase/client'
import { Button } from '@/components/ui/button'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from '@/components/ui/use-toast'

const routes = [
  {
    label: 'Overview',
    icon: LayoutDashboard,
    href: '/dashboard',
  },
  {
    label: 'Projects',
    icon: FolderKanban,
    href: '/dashboard/projects',
  },
  {
    label: 'Tasks',
    icon: CheckSquare,
    href: '/dashboard/tasks',
  },
  {
    label: 'Calendar',
    icon: Calendar,
    href: '/dashboard/calendar',
  },
  {
    label: 'Prompts',
    icon: MessageSquare,
    href: '/dashboard/prompts',
  },
  {
    label: 'Settings',
    icon: Settings,
    href: '/dashboard/settings',
  },
]

export function Sidebar() {
  const pathname = usePathname()
  const queryClient = useQueryClient()

  const handleResetDemo = async () => {
    resetDemoStore()
    await queryClient.invalidateQueries()
    toast({
      title: 'Demo reset',
      description: 'Sample CRM data has been restored.',
    })
  }

  return (
    <div className="space-y-4 py-4 flex flex-col h-full min-h-screen bg-[#0D0B14] border-r border-gray-800 w-64">
      <div className="px-3 py-2 flex flex-col h-full">
        <Link href="/dashboard" className="flex items-center gap-2 pl-3 mb-10">
          <h1 className="text-xl font-bold">Elevate Up</h1>
          <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-300 border border-violet-500/30">
            Demo
          </span>
        </Link>
        <div className="space-y-1">
          {routes.map((route) => (
            <Link
              key={route.href}
              href={route.href}
              className={cn(
                "text-sm group flex p-3 w-full justify-start font-medium cursor-pointer hover:bg-gray-800/50 rounded-lg transition",
                pathname === route.href ? "bg-gray-800/50 text-white" : "text-gray-300",
              )}
            >
              <div className="flex items-center flex-1">
                <route.icon className={cn("h-5 w-5 mr-3")} />
                {route.label}
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-auto px-3 pt-6">
          <Button
            variant="ghost"
            className="w-full justify-start text-sm text-gray-300 hover:text-white hover:bg-gray-800/50"
            onClick={handleResetDemo}
          >
            <RotateCcw className="h-4 w-4 mr-3" />
            Reset Demo Data
          </Button>
        </div>
      </div>
    </div>
  )
}

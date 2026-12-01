'use client'

import { useState } from 'react'
import { Sidebar } from '@/components/dashboard/Sidebar'
import { PageBackground } from '@/components/ui/PageBackground'
import { SearchCommand } from '@/components/dashboard/SearchCommand'
import { UserNav } from '@/components/dashboard/UserNav'
import { Menu, RotateCcw, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { resetDemoStore } from '@/services/supabase/client'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from '@/components/ui/use-toast'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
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
    <div className="min-h-screen flex flex-col bg-[#0D0B14]">
      {/* Permanent Demo Mode Banner */}
      <div className="sticky top-0 z-50 w-full border-b border-violet-500/25 bg-[#141124]/95 backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 md:px-6 py-2 text-xs sm:text-sm">
          <div className="flex items-center gap-2.5 text-violet-100">
            <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/20 border border-violet-400/30 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-violet-200">
              <Sparkles className="h-3 w-3 text-violet-300" />
              Demo Mode
            </span>
            <span className="text-gray-300">
              Interactive ElevateUp CRM preview — no password required. Feel free to create, edit, and schedule items; changes are saved locally in your browser.
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleResetDemo}
            className="h-7 px-2.5 text-xs text-violet-200 hover:text-white hover:bg-violet-500/20 border border-violet-500/25 shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
            Reset Demo
          </Button>
        </div>
      </div>

      <div className="flex flex-1">
        {/* Sidebar - hidden on mobile by default */}
        <div
          className={`${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } fixed inset-y-0 left-0 z-40 md:relative md:translate-x-0 transition-transform duration-200 ease-in-out`}
        >
          <Sidebar />
        </div>

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          {/* Top Navigation */}
          <header className="border-b border-gray-800 bg-[#0D0B14]/50 backdrop-blur-sm relative z-30">
            <div className="flex h-16 items-center px-4 md:px-6 gap-3">
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden bg-[#1F2937] hover:bg-[#374151] shrink-0"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                aria-label="Toggle navigation menu"
              >
                <Menu className="h-5 w-5 text-white" />
              </Button>
              <SearchCommand />
              <div className="ml-auto flex items-center gap-2">
                <UserNav />
              </div>
            </div>
          </header>

          {/* Page Content */}
          <main className="relative">
            <PageBackground />
            <div className="relative z-10">
              {children}
            </div>
          </main>
        </div>

        {/* Overlay for mobile */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-30 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </div>
    </div>
  )
}

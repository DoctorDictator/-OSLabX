import type { ReactNode } from 'react'
import type { ModuleId, ModuleInfo } from '../../core/types/modules'
import { Sidebar } from './Sidebar'
import { TopHeader } from './TopHeader'

interface AppShellProps {
  activeModule: ModuleInfo
  children: ReactNode
  onNavigate: (moduleId: ModuleId) => void
}

export function AppShell({
  activeModule,
  children,
  onNavigate,
}: AppShellProps) {
  return (
    <div className="min-h-screen px-3 py-4 text-[#f6f7ee] sm:px-5 lg:px-8 lg:py-8">
      <div className="mx-auto flex min-h-[calc(100vh-2rem)] max-w-[1480px] flex-col overflow-hidden rounded-[34px] border border-white/45 bg-[#050605] shadow-[0_38px_90px_rgba(21,32,21,0.42)] lg:min-h-[calc(100vh-4rem)] lg:flex-row">
        <Sidebar activeModuleId={activeModule.id} onNavigate={onNavigate} />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <TopHeader activeModule={activeModule} />
          <main className="flex-1 overflow-auto px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}

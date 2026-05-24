import type { ModuleInfo } from '../../core/types/modules'
import { Badge } from '../common/Badge'

interface TopHeaderProps {
  activeModule: ModuleInfo
}

export function TopHeader({ activeModule }: TopHeaderProps) {
  return (
    <header className="border-b border-white/8 bg-[#050605]/92 px-4 py-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#858a7d]">
            Current module
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-normal text-[#f6f7ee]">
            {activeModule.name}
          </h2>
        </div>
        <Badge variant="available">Ready</Badge>
      </div>
    </header>
  )
}

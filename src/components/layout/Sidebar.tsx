import { modules } from '../../app/modules'
import type { ModuleId } from '../../core/types/modules'
import { classNames } from '../../core/utils/classNames'
import { Badge } from '../common/Badge'

interface SidebarProps {
  activeModuleId: ModuleId
  onNavigate: (moduleId: ModuleId) => void
}

export function Sidebar({ activeModuleId, onNavigate }: SidebarProps) {
  return (
    <aside className="border-b border-white/10 bg-[#070807] lg:w-72 lg:border-b-0 lg:border-r lg:border-white/8">
      <div className="flex h-full flex-col">
        <div className="border-b border-white/10 px-5 py-5">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-full bg-[#f6f7ee] text-lg font-black text-[#050605]">
              OX
            </div>
            <div>
              <div className="text-lg font-semibold text-[#f6f7ee]">OSLabX</div>
              <div className="mt-1 text-xs uppercase tracking-[0.2em] text-[#858a7d]">
                OS Simulator
              </div>
            </div>
          </div>
        </div>

        <nav
          aria-label="Primary"
          className="flex gap-2 overflow-x-auto px-3 py-3 lg:flex-1 lg:flex-col lg:overflow-visible lg:px-4 lg:py-5"
        >
          {modules.map((module) => {
            const isActive = module.id === activeModuleId

            return (
              <button
                aria-current={isActive ? 'page' : undefined}
                className={classNames(
                  'group flex min-w-max items-center justify-between gap-3 rounded-full border px-3.5 py-2.5 text-left text-sm font-medium outline-none transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dfff5f] lg:min-w-0',
                  isActive
                    ? 'border-[#dfff5f]/70 bg-[#dfff5f] text-[#050605]'
                    : 'border-white/8 bg-[#191b19] text-[#c5c9be] hover:border-[#dfff5f]/40 hover:bg-[#20231f] hover:text-[#f6f7ee]',
                )}
                key={module.id}
                onClick={() => onNavigate(module.id)}
                type="button"
              >
                <span>{module.navLabel}</span>
                <Badge
                  className={classNames(
                    'hidden lg:inline-flex',
                    isActive && 'border-black/10 bg-black/10 text-[#050605]',
                  )}
                  variant="available"
                >
                  Ready
                </Badge>
              </button>
            )
          })}
        </nav>
      </div>
    </aside>
  )
}

import { dashboardCards } from './modules'
import type { ModuleId } from '../core/types/modules'
import { Badge } from '../components/common/Badge'
import { Button } from '../components/common/Button'
import { Card } from '../components/common/Card'
import { SectionHeader } from '../components/common/SectionHeader'
import { classNames } from '../core/utils/classNames'
import { DemoSimulationPanel } from './DemoSimulationPanel'
import { SimulatorHealthPanel } from './SimulatorHealthPanel'

interface DashboardPageProps {
  onOpenModule: (moduleId: ModuleId) => void
}

export function DashboardPage({ onOpenModule }: DashboardPageProps) {
  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="OSLabX"
        title="Operating system simulations in one control room"
        description="Build and inspect deterministic, step-by-step OS algorithm traces across CPU scheduling, deadlock avoidance, paging, disk scheduling, and memory allocation."
      />

      <section
        aria-label="Simulator modules"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        {dashboardCards.map((module, index) => (
          <Card
            className={classNames(
              'relative flex min-h-56 flex-col overflow-hidden',
              index % 5 === 0 && 'bg-[#dfff5f] text-[#050605]',
              index % 5 === 2 && 'bg-[#24172d]',
            )}
            key={module.id}
          >
            <div className="absolute right-5 top-5 flex gap-1.5">
              {Array.from({ length: 3 }, (_, dotIndex) => (
                <span
                  className={classNames(
                    'h-2 w-2 rounded-full',
                    index % 5 === 0
                      ? 'bg-[#050605]/45'
                      : dotIndex === 1
                        ? 'bg-[#dfff5f]'
                        : 'bg-white/20',
                  )}
                  key={dotIndex}
                />
              ))}
            </div>
            <div className="flex items-start justify-between gap-4">
              <h2
                className={classNames(
                  'max-w-[13rem] text-2xl font-semibold leading-tight tracking-normal',
                  index % 5 === 0 ? 'text-[#050605]' : 'text-[#f6f7ee]',
                )}
              >
                {module.name}
              </h2>
              <Badge
                className={index % 5 === 0 ? 'border-black/10 bg-black/10 text-[#050605]' : ''}
                variant="available"
              >
                Ready
              </Badge>
            </div>

            <p
              className={classNames(
                'mt-4 flex-1 text-sm leading-6',
                index % 5 === 0 ? 'text-[#20231f]' : 'text-[#aeb4a8]',
              )}
            >
              {module.description}
            </p>

            <div className="mt-5 flex h-14 items-end gap-2">
              {Array.from({ length: 7 }, (_, barIndex) => (
                <span
                  className={classNames(
                    'w-5 rounded-full',
                    index % 5 === 0 ? 'bg-[#050605]' : 'bg-[#dfff5f]',
                    barIndex > 3 && 'opacity-30',
                  )}
                  key={barIndex}
                  style={{ height: `${24 + ((barIndex + index) % 4) * 7}px` }}
                />
              ))}
            </div>

            <Button
              className={classNames(
                'mt-6',
                index % 5 === 0 && 'border-[#050605] bg-[#050605] text-[#f6f7ee] hover:bg-[#1a1c19]',
              )}
              onClick={() => onOpenModule(module.id)}
            >
              Open module
            </Button>
          </Card>
        ))}
      </section>

      <SimulatorHealthPanel />
      <DemoSimulationPanel />
    </div>
  )
}

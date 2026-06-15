import { useEffect, useState } from 'react'
import { dashboardCards } from './modules'
import type { ModuleId } from '../core/types/modules'
import { Button } from '../components/common/Button'
import { Card } from '../components/common/Card'
import { SectionHeader } from '../components/common/SectionHeader'

interface DashboardPageProps {
  onOpenModule: (moduleId: ModuleId) => void
}

const WELCOME_STORAGE_KEY = 'oslabx.dashboardWelcome.v1'

const moduleIcons: Record<string, string> = {
  'cpu-scheduling': '⚡',
  'bankers-algorithm': '🔒',
  'page-replacement': '📄',
  'disk-scheduling': '💽',
  'memory-allocation': '🧠',
}

export function DashboardPage({ onOpenModule }: DashboardPageProps) {
  const [showWelcome, setShowWelcome] = useState(false)

  useEffect(() => {
    const dismissed = window.localStorage.getItem(WELCOME_STORAGE_KEY)
    if (!dismissed) {
      setShowWelcome(true)
    }
  }, [])

  const dismissWelcome = () => {
    window.localStorage.setItem(WELCOME_STORAGE_KEY, 'true')
    setShowWelcome(false)
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="OSLabX"
        title="Operating system simulations in one control room"
        description="Build and inspect deterministic, step-by-step OS algorithm traces across CPU scheduling, deadlock avoidance, paging, disk scheduling, and memory allocation."
      />

      {showWelcome ? (
        <Card className="bg-[#dfff5f] text-[#050605] overflow-hidden relative">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex-1">
              <h2 className="text-xl font-semibold">Welcome to OSLabX</h2>
              <p className="mt-2 text-sm leading-6 text-[#20231f] max-w-2xl">
                This interactive simulator lets you step through classic OS algorithms one decision at a time.
                Pick a module below, configure your input, and run the simulation to see a detailed trace
                with explanations at every step. All data stays in your browser.
              </p>
              <div className="mt-4 flex gap-3">
                <Button
                  className="border-[#050605] bg-[#050605] text-[#f6f7ee] hover:bg-[#1a1c19]"
                  onClick={() => {
                    dismissWelcome()
                    onOpenModule('cpu-scheduling')
                  }}
                >
                  Start with CPU Scheduling
                </Button>
                <Button
                  className="border-[#050605] text-[#050605] hover:bg-[#050605]/10"
                  variant="secondary"
                  onClick={dismissWelcome}
                >
                  Browse modules
                </Button>
              </div>
            </div>
            <div className="hidden sm:block text-6xl opacity-50 select-none shrink-0">
              {'{ }'}
            </div>
          </div>
        </Card>
      ) : null}

      <section
        aria-label="Simulator modules"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        {dashboardCards.map((module) => (
          <Card
            className="group relative flex min-h-44 flex-col overflow-hidden transition-all duration-200 hover:border-[#dfff5f]/30 hover:shadow-[0_0_24px_rgba(223,255,95,0.06)] cursor-pointer"
            key={module.id}
            onClick={() => onOpenModule(module.id)}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-lg">{moduleIcons[module.id] ?? '📦'}</span>
                <h2 className="text-xl font-semibold text-[#f6f7ee] group-hover:text-[#dfff5f] transition-colors">
                  {module.name}
                </h2>
              </div>
            </div>

            <p className="mt-3 flex-1 text-sm leading-6 text-[#aeb4a8]">
              {module.description}
            </p>

            <div className="mt-6">
              <span className="text-sm font-medium text-[#858a7d] group-hover:text-[#dfff5f] transition-colors">
                Open module &rarr;
              </span>
            </div>
          </Card>
        ))}
      </section>
    </div>
  )
}
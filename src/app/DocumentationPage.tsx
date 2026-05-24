import { Card } from '../components/common/Card'
import { SectionHeader } from '../components/common/SectionHeader'

const modules = [
  'CPU Scheduling: FCFS, SJF, SRTF, Round Robin, Priority Non-Preemptive.',
  "Banker's Algorithm: safety checks and resource request validation.",
  'Page Replacement: FIFO, LRU, Optimal, Second Chance.',
  'Disk Scheduling: FCFS, SSTF, SCAN, C-SCAN, LOOK, C-LOOK.',
  'Memory Allocation: First Fit, Best Fit, Worst Fit.',
]

export function DocumentationPage() {
  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Documentation"
        title="About OSLabX"
        description="OSLabX is an interactive operating system simulator focused on deterministic algorithm traces, clear visualization, and local-only scenario storage."
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold text-zinc-50">
            What the app does
          </h2>
          <p className="mt-3 text-sm leading-6 text-zinc-400">
            The app turns textbook operating system algorithms into step-by-step
            traces. Each simulator separates pure TypeScript algorithm logic
            from React visualization so outputs are repeatable and easy to
            inspect.
          </p>
        </Card>
        <Card>
          <h2 className="text-lg font-semibold text-zinc-50">
            Step simulation
          </h2>
          <p className="mt-3 text-sm leading-6 text-zinc-400">
            Algorithms return a full trace instead of only final answers. The UI
            lets you move forward, move backward, reset, and inspect the current
            state snapshot and explanation.
          </p>
        </Card>
        <Card>
          <h2 className="text-lg font-semibold text-zinc-50">
            Supported modules
          </h2>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-zinc-400">
            {modules.map((module) => (
              <li key={module}>{module}</li>
            ))}
          </ul>
        </Card>
        <Card>
          <h2 className="text-lg font-semibold text-zinc-50">Tech stack</h2>
          <p className="mt-3 text-sm leading-6 text-zinc-400">
            Vite, React, TypeScript, Tailwind CSS, pure TypeScript algorithm
            engines, and localStorage for MVP saved scenarios. There is no
            backend, authentication, database, or cloud sync.
          </p>
        </Card>
        <Card className="lg:col-span-2">
          <h2 className="text-lg font-semibold text-zinc-50">Limitations</h2>
          <p className="mt-3 text-sm leading-6 text-zinc-400">
            Saved scenarios are device-local. The app is intended for
            educational simulation and visualization, not production operating
            system scheduling decisions. Very large traces are supported by the
            engines but intentionally not rendered as huge tables by default.
          </p>
        </Card>
      </div>
    </div>
  )
}

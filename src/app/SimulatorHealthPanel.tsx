import { Badge } from '../components/common/Badge'
import { Card } from '../components/common/Card'
import { runBankerExampleSelfTest } from '../data/examples/bankerExamples'
import { runDiskExampleSelfTest } from '../data/examples/diskExamples'
import { runMemoryExampleSelfTest } from '../data/examples/memoryExamples'
import { runPageReplacementExampleSelfTest } from '../data/examples/pageReplacementExamples'
import { runSchedulingExampleSelfTest } from '../data/examples/schedulingExamples'

interface HealthCheck {
  name: string
  passed: boolean
  errors: readonly string[]
}

interface HealthGroup {
  moduleName: string
  checks: readonly HealthCheck[]
}

const healthGroups: readonly HealthGroup[] = [
  { moduleName: 'CPU Scheduling', checks: runSchedulingExampleSelfTest() },
  { moduleName: "Banker's Algorithm", checks: runBankerExampleSelfTest() },
  { moduleName: 'Page Replacement', checks: runPageReplacementExampleSelfTest() },
  { moduleName: 'Disk Scheduling', checks: runDiskExampleSelfTest() },
  { moduleName: 'Memory Allocation', checks: runMemoryExampleSelfTest() },
]

const healthChecks = healthGroups.flatMap((group) => group.checks)
const passedCount = healthChecks.filter((check) => check.passed).length
const totalCount = healthChecks.length
const failedChecks = healthChecks.filter((check) => !check.passed)

export function SimulatorHealthPanel() {
  const allPassing = failedChecks.length === 0

  return (
    <section aria-labelledby="simulator-health-title" className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#858a7d]">
            Algorithm coverage
          </p>
          <h2
            className="mt-1 text-2xl font-semibold text-[#f6f7ee]"
            id="simulator-health-title"
          >
            Built-in example checks
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[#aeb4a8]">
            Each simulator ships with deterministic examples that exercise the
            engine outputs used by the interactive views.
          </p>
        </div>
        <Badge variant={allPassing ? 'available' : 'warning'}>
          {passedCount}/{totalCount} passing
        </Badge>
      </div>

      <Card>
        <div className="grid gap-4 lg:grid-cols-5">
          {healthGroups.map((group) => {
            const groupPassed = group.checks.every((check) => check.passed)

            return (
              <div
                className="rounded-[24px] border border-white/10 bg-[#101210] p-4"
                key={group.moduleName}
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-sm font-semibold text-[#f6f7ee]">
                    {group.moduleName}
                  </h3>
                  <Badge variant={groupPassed ? 'available' : 'warning'}>
                    {groupPassed ? 'Pass' : 'Review'}
                  </Badge>
                </div>
                <ul className="mt-4 space-y-2">
                  {group.checks.map((check) => (
                    <li
                      className="flex items-center justify-between gap-3 text-sm"
                      key={`${group.moduleName}-${check.name}`}
                    >
                      <span className="text-[#aeb4a8]">{check.name}</span>
                      <span
                        className={
                          check.passed ? 'text-[#dfff5f]' : 'text-[#ffbc57]'
                        }
                      >
                        {check.passed ? 'OK' : `${check.errors.length} issue`}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>

        {failedChecks.length > 0 ? (
          <div className="mt-5 rounded-[24px] border border-[#ff9d22]/30 bg-[#ff9d22]/10 p-4 text-sm text-[#ffbc57]">
            <p className="font-medium">Checks needing review</p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {failedChecks.flatMap((check) =>
                check.errors.map((error) => (
                  <li key={`${check.name}-${error}`}>
                    {check.name}: {error}
                  </li>
                )),
              )}
            </ul>
          </div>
        ) : null}
      </Card>
    </section>
  )
}

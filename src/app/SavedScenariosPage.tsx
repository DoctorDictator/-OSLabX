import { useEffect, useMemo, useState } from 'react'
import { Badge } from '../components/common/Badge'
import { Button } from '../components/common/Button'
import { Card } from '../components/common/Card'
import { Input } from '../components/common/Input'
import { Select } from '../components/common/Select'
import { SectionHeader } from '../components/common/SectionHeader'
import {
  deleteScenario,
  importSampleScenarios,
  listSavedScenarios,
  saveScenario,
  type SavedScenario,
  type ScenarioModuleType,
} from '../core/storage/scenarioStorage'
interface SavedScenariosPageProps {
  onLoadScenario: (scenario: SavedScenario) => void
}

interface ModuleFormOption {
  moduleType: ScenarioModuleType
  label: string
}

interface AlgorithmOption {
  id: string
  label: string
  moduleType: ScenarioModuleType
}

const moduleOptions: ModuleFormOption[] = [
  { moduleType: 'scheduling', label: 'CPU Scheduling' },
  { moduleType: 'bankers', label: "Banker's Algorithm" },
  { moduleType: 'paging', label: 'Page Replacement' },
  { moduleType: 'disk', label: 'Disk Scheduling' },
  { moduleType: 'memory', label: 'Memory Allocation' },
]

const algorithmOptions: AlgorithmOption[] = [
  { id: 'fcfs', label: 'FCFS', moduleType: 'scheduling' },
  { id: 'sjf-non-preemptive', label: 'SJF Non-Preemptive', moduleType: 'scheduling' },
  { id: 'sjf-preemptive', label: 'SJF Preemptive / SRTF', moduleType: 'scheduling' },
  { id: 'round-robin', label: 'Round Robin', moduleType: 'scheduling' },
  { id: 'priority-non-preemptive', label: 'Priority Non-Preemptive', moduleType: 'scheduling' },
  { id: 'safety', label: 'Safety Algorithm', moduleType: 'bankers' },
  { id: 'request', label: 'Resource Request', moduleType: 'bankers' },
  { id: 'fifo', label: 'FIFO', moduleType: 'paging' },
  { id: 'lru', label: 'LRU', moduleType: 'paging' },
  { id: 'optimal', label: 'Optimal', moduleType: 'paging' },
  { id: 'second-chance', label: 'Second Chance', moduleType: 'paging' },
  { id: 'fcfs', label: 'FCFS', moduleType: 'disk' },
  { id: 'sstf', label: 'SSTF', moduleType: 'disk' },
  { id: 'scan', label: 'SCAN', moduleType: 'disk' },
  { id: 'cscan', label: 'C-SCAN', moduleType: 'disk' },
  { id: 'look', label: 'LOOK', moduleType: 'disk' },
  { id: 'clook', label: 'C-LOOK', moduleType: 'disk' },
  { id: 'first-fit', label: 'First Fit', moduleType: 'memory' },
  { id: 'best-fit', label: 'Best Fit', moduleType: 'memory' },
  { id: 'worst-fit', label: 'Worst Fit', moduleType: 'memory' },
]

const moduleBadgeVariants: Record<ScenarioModuleType, 'available' | 'neutral' | 'warning'> = {
  scheduling: 'available',
  bankers: 'neutral',
  paging: 'warning',
  disk: 'neutral',
  memory: 'available',
}

const moduleLabels: Record<ScenarioModuleType, string> = {
  scheduling: 'Scheduling',
  bankers: 'Bankers',
  paging: 'Paging',
  disk: 'Disk',
  memory: 'Memory',
}

function formatInputSummary(scenario: SavedScenario): string {
  const input = scenario.input as Record<string, unknown>
  switch (scenario.moduleType) {
    case 'scheduling': {
      const processes = input.processes as Array<Record<string, unknown>> | undefined
      const quantum = input.timeQuantum as number | undefined
      return `${processes?.length ?? 0} processes${quantum ? `, quantum ${quantum}` : ''}`
    }
    case 'bankers': {
      const pIds = input.processIds as string[] | undefined
      const rIds = input.resourceIds as string[] | undefined
      return `${pIds?.length ?? 0} processes, ${rIds?.length ?? 0} resources`
    }
    case 'paging': {
      const ref = input.referenceString as number[] | undefined
      const frames = input.frameCount as number | undefined
      return `${ref?.length ?? 0} references, ${frames ?? 0} frames`
    }
    case 'disk': {
      const reqs = input.requests as number[] | undefined
      return `${reqs?.length ?? 0} requests`
    }
    case 'memory': {
      const blocks = input.existingBlocks as Array<unknown> | undefined
      const requests = input.processRequests as Array<unknown> | undefined
      return `${blocks?.length ?? 0} blocks, ${requests?.length ?? 0} requests`
    }
  }
}

function getInputPlaceholder(moduleType: ScenarioModuleType): string {
  switch (moduleType) {
    case 'scheduling':
      return '[{"id":"P1","arrivalTime":0,"burstTime":4,"priority":1},{"id":"P2","arrivalTime":1,"burstTime":3,"priority":2}]'
    case 'bankers':
      return '{"processIds":["P0","P1"],"resourceIds":["A","B"],"allocation":[[0,0],[0,0]],"maximum":[[1,1],[1,1]],"available":[1,1]}'
    case 'memory':
      return '{"memorySize":256,"existingBlocks":[{"id":"H1","start":0,"size":256,"type":"free"}],"processRequests":[{"processId":"P1","size":64}]}'
    default:
      return ''
  }
}

export function SavedScenariosPage({
  onLoadScenario,
}: SavedScenariosPageProps) {
  const [scenarios, setScenarios] = useState<SavedScenario[]>(() => {
    importSampleScenarios()
    return listSavedScenarios()
  })
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [formTitle, setFormTitle] = useState('')
  const [formModuleType, setFormModuleType] = useState<ScenarioModuleType>('scheduling')
  const [formAlgorithm, setFormAlgorithm] = useState('fcfs')
  const [formJsonInput, setFormJsonInput] = useState('')
  const [formRefString, setFormRefString] = useState('')
  const [formFrameCount, setFormFrameCount] = useState(3)
  const [formRequests, setFormRequests] = useState('')
  const [formInitialHead, setFormInitialHead] = useState(53)
  const [formDiskStart, setFormDiskStart] = useState(0)
  const [formDiskEnd, setFormDiskEnd] = useState(199)
  const [formDirection, setFormDirection] = useState<'left' | 'right'>('right')

  const sortedScenarios = useMemo(
    () =>
      [...scenarios].sort(
        (left, right) =>
          new Date(right.updatedAt).getTime() -
          new Date(left.updatedAt).getTime(),
      ),
    [scenarios],
  )

  const availableAlgorithms = useMemo(
    () => algorithmOptions.filter((opt) => opt.moduleType === formModuleType),
    [formModuleType],
  )

  useEffect(() => {
    const firstAlgo = availableAlgorithms[0]
    if (firstAlgo) {
      setFormAlgorithm(firstAlgo.id)
    }
  }, [availableAlgorithms])

  const needsJsonInput = formModuleType === 'scheduling' || formModuleType === 'bankers' || formModuleType === 'memory'
  const isPaging = formModuleType === 'paging'
  const isDisk = formModuleType === 'disk'

  const removeScenario = (scenarioId: string): void => {
    deleteScenario(scenarioId)
    setScenarios(listSavedScenarios())
  }

  const handleSave = (): void => {
    let input: unknown

    if (needsJsonInput) {
      try {
        input = JSON.parse(formJsonInput)
      } catch {
        return
      }
    } else if (isPaging) {
      const parsedRef = formRefString.split(',').map((s) => {
        const n = Number(s.trim())
        return Number.isInteger(n) && n >= 0 ? n : NaN
      })
      if (parsedRef.some(isNaN) || parsedRef.length === 0) return
      input = { referenceString: parsedRef, frameCount: formFrameCount }
    } else if (isDisk) {
      const parsedReqs = formRequests.split(',').map((s) => {
        const n = Number(s.trim())
        return Number.isInteger(n) && n >= 0 ? n : NaN
      })
      if (parsedReqs.some(isNaN) || parsedReqs.length === 0) return
      input = { requests: parsedReqs, initialHead: formInitialHead, diskStart: formDiskStart, diskEnd: formDiskEnd, direction: formDirection }
    } else {
      return
    }

    saveScenario({
      title: formTitle || `New ${moduleLabels[formModuleType]} scenario`,
      moduleType: formModuleType,
      algorithm: formAlgorithm,
      input,
    })
    setScenarios(listSavedScenarios())
    setShowCreateForm(false)
    resetForm()
  }

  const handleRun = (): void => {
    handleSave()
    const saved = listSavedScenarios()
    const newest = saved[0]
    if (newest) {
      onLoadScenario(newest)
    }
  }

  const resetForm = (): void => {
    setFormTitle('')
    setFormJsonInput('')
    setFormRefString('')
    setFormFrameCount(3)
    setFormRequests('')
    setFormInitialHead(53)
    setFormDiskStart(0)
    setFormDiskEnd(199)
    setFormDirection('right')
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Local storage"
        title="Saved Scenarios"
        description="Saved scenarios persist in localStorage on this device. They store simulator inputs only, not user accounts or cloud data."
      />

      <Card className="space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[#f6f7ee]">
              {sortedScenarios.length} saved scenario{sortedScenarios.length === 1 ? '' : 's'}
            </h2>
            <p className="mt-1 text-sm text-[#aeb4a8]">
              All scenarios are stored locally in this browser.
            </p>
          </div>
          <Button onClick={() => setShowCreateForm(!showCreateForm)}>
            {showCreateForm ? 'Cancel' : 'Create new scenario'}
          </Button>
        </div>

        {showCreateForm ? (
          <div className="rounded-[24px] border border-[#dfff5f]/30 bg-[#101210] p-5 space-y-5">
            <h3 className="text-base font-semibold text-[#f6f7ee]">New scenario</h3>

            <Input
              label="Title"
              onChange={(e) => setFormTitle(e.target.value)}
              value={formTitle}
              placeholder="My scenario"
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label="Module"
                onChange={(e) => setFormModuleType(e.target.value as ScenarioModuleType)}
                options={moduleOptions.map((m) => ({ label: m.label, value: m.moduleType }))}
                value={formModuleType}
              />
              <Select
                label="Algorithm"
                onChange={(e) => setFormAlgorithm(e.target.value)}
                options={availableAlgorithms.map((a) => ({ label: a.label, value: a.id }))}
                value={formAlgorithm}
              />
            </div>

            {needsJsonInput ? (
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-zinc-200">
                  Input data (JSON)
                </span>
                <textarea
                  className="min-h-32 w-full resize-y rounded-[18px] border border-white/10 bg-[#090a09] px-4 py-3 text-sm font-mono leading-6 text-[#f6f7ee] outline-none placeholder:text-[#62675e] focus:border-[#dfff5f]/70 focus:ring-2 focus:ring-[#dfff5f]/15"
                  onChange={(e) => setFormJsonInput(e.target.value)}
                  placeholder={getInputPlaceholder(formModuleType)}
                  value={formJsonInput}
                />
                <p className="mt-1 text-xs text-[#858a7d]">
                  Paste JSON matching the {moduleLabels[formModuleType]} input format.
                </p>
              </label>
            ) : null}

            {isPaging ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-zinc-200">
                    Reference string
                  </span>
                  <textarea
                    className="min-h-20 w-full resize-y rounded-[18px] border border-white/10 bg-[#090a09] px-4 py-3 text-sm font-medium leading-6 text-[#f6f7ee] outline-none placeholder:text-[#62675e] focus:border-[#dfff5f]/70 focus:ring-2 focus:ring-[#dfff5f]/15"
                    onChange={(e) => setFormRefString(e.target.value)}
                    placeholder="7,0,1,2,0,3,0,4,2,3,0,3"
                    value={formRefString}
                  />
                  <p className="mt-1 text-xs text-[#858a7d]">
                    Comma-separated page numbers.
                  </p>
                </label>
                <Input
                  label="Frame count"
                  min={1}
                  onChange={(e) => setFormFrameCount(Math.max(1, Number(e.target.value) || 1))}
                  type="number"
                  value={formFrameCount}
                />
              </div>
            ) : null}

            {isDisk ? (
              <div className="space-y-4">
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-zinc-200">
                    Request queue
                  </span>
                  <textarea
                    className="min-h-16 w-full resize-y rounded-[18px] border border-white/10 bg-[#090a09] px-4 py-3 text-sm font-medium leading-6 text-[#f6f7ee] outline-none placeholder:text-[#62675e] focus:border-[#dfff5f]/70 focus:ring-2 focus:ring-[#dfff5f]/15"
                    onChange={(e) => setFormRequests(e.target.value)}
                    placeholder="98,183,37,122,14,124,65,67"
                    value={formRequests}
                  />
                  <p className="mt-1 text-xs text-[#858a7d]">
                    Comma-separated cylinder numbers.
                  </p>
                </label>
                <div className="grid gap-4 sm:grid-cols-4">
                  <Input
                    label="Initial head"
                    min={0}
                    onChange={(e) => setFormInitialHead(Math.max(0, Number(e.target.value) || 0))}
                    type="number"
                    value={formInitialHead}
                  />
                  <Input
                    label="Disk start"
                    min={0}
                    onChange={(e) => setFormDiskStart(Math.max(0, Number(e.target.value) || 0))}
                    type="number"
                    value={formDiskStart}
                  />
                  <Input
                    label="Disk end"
                    min={0}
                    onChange={(e) => setFormDiskEnd(Math.max(0, Number(e.target.value) || 0))}
                    type="number"
                    value={formDiskEnd}
                  />
                  <Select
                    label="Direction"
                    onChange={(e) => setFormDirection(e.target.value as 'left' | 'right')}
                    options={[
                      { label: 'Right', value: 'right' },
                      { label: 'Left', value: 'left' },
                    ]}
                    value={formDirection}
                  />
                </div>
              </div>
            ) : null}

            <div className="flex gap-2 pt-2">
              <Button onClick={handleSave} variant="secondary">
                Save
              </Button>
              <Button onClick={handleRun}>
                Save and Run
              </Button>
            </div>
          </div>
        ) : null}
      </Card>

      {sortedScenarios.length === 0 ? (
        <Card>
          <div className="rounded-[24px] border border-dashed border-white/10 bg-[#101210] px-6 py-12 text-center">
            <h2 className="text-lg font-semibold text-[#f6f7ee]">
              No saved scenarios yet.
            </h2>
            <p className="mt-2 text-sm text-[#858a7d]">
              Create one above, or open a module and use Save scenario.
            </p>
          </div>
        </Card>
      ) : (
        <div className="overflow-x-auto rounded-[24px] border border-white/10 bg-[#101210]">
          <table className="min-w-full divide-y divide-white/10 text-sm">
            <thead className="bg-white/[0.05] text-[#d8dccf]">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Title</th>
                <th className="px-4 py-3 text-left font-medium">Module</th>
                <th className="px-4 py-3 text-left font-medium">Algorithm</th>
                <th className="px-4 py-3 text-left font-medium">Input</th>
                <th className="px-4 py-3 text-left font-medium">Created</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8 text-[#c5c9be]">
              {sortedScenarios.map((scenario) => (
                <tr key={scenario.id}>
                  <td className="px-4 py-3 font-medium text-[#f6f7ee]">
                    {scenario.title}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={moduleBadgeVariants[scenario.moduleType]}>
                      {moduleLabels[scenario.moduleType]}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-[#d8dccf]">{scenario.algorithm}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#858a7d]">
                    {formatInputSummary(scenario)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-xs text-[#858a7d]">
                    {new Date(scenario.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Button
                        onClick={() => onLoadScenario(scenario)}
                        size="sm"
                        variant="secondary"
                      >
                        Run
                      </Button>
                      <Button
                        onClick={() => removeScenario(scenario.id)}
                        size="sm"
                        variant="ghost"
                      >
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
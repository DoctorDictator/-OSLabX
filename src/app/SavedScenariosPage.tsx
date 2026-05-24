import { useMemo, useState } from 'react'
import { Badge } from '../components/common/Badge'
import { Button } from '../components/common/Button'
import { Card } from '../components/common/Card'
import { SectionHeader } from '../components/common/SectionHeader'
import {
  deleteScenario,
  listSavedScenarios,
  type SavedScenario,
} from '../core/storage/scenarioStorage'

interface SavedScenariosPageProps {
  onLoadScenario: (scenario: SavedScenario) => void
}

export function SavedScenariosPage({
  onLoadScenario,
}: SavedScenariosPageProps) {
  const [scenarios, setScenarios] = useState<SavedScenario[]>(() =>
    listSavedScenarios(),
  )
  const sortedScenarios = useMemo(
    () =>
      [...scenarios].sort(
        (left, right) =>
          new Date(right.updatedAt).getTime() -
          new Date(left.updatedAt).getTime(),
      ),
    [scenarios],
  )

  const removeScenario = (scenarioId: string): void => {
    deleteScenario(scenarioId)
    setScenarios(listSavedScenarios())
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Local storage"
        title="Saved Scenarios"
        description="Saved scenarios persist in localStorage on this device. They store simulator inputs only, not user accounts or cloud data."
      />

      <Card>
        {sortedScenarios.length === 0 ? (
          <div className="rounded-[24px] border border-dashed border-white/10 bg-[#101210] px-6 py-12 text-center">
            <h2 className="text-lg font-semibold text-[#f6f7ee]">
              No saved scenarios yet.
            </h2>
            <p className="mt-2 text-sm text-[#858a7d]">
              Open a completed simulator and use Save scenario.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-white/10 text-sm">
              <thead className="bg-white/[0.05] text-[#d8dccf]">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">Title</th>
                  <th className="px-4 py-3 text-left font-medium">Module</th>
                  <th className="px-4 py-3 text-left font-medium">Algorithm</th>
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
                      <Badge variant="neutral">{scenario.moduleType}</Badge>
                    </td>
                    <td className="px-4 py-3">{scenario.algorithm}</td>
                    <td className="px-4 py-3">
                      {new Date(scenario.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <Button
                          onClick={() => onLoadScenario(scenario)}
                          size="sm"
                          variant="secondary"
                        >
                          Load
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
      </Card>
    </div>
  )
}

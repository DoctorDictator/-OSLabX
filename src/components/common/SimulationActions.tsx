import { useState } from 'react'
import {
  saveScenario,
  type ScenarioModuleType,
} from '../../core/storage/scenarioStorage'
import {
  downloadCsv,
  downloadJson,
  type CsvColumn,
} from '../../core/utils/exportUtils'
import { Button } from './Button'
import { Card } from './Card'
import { Input } from './Input'

interface SimulationActionsProps<Input, Result, CsvRow> {
  title: string
  moduleType: ScenarioModuleType
  algorithm: string
  input: Input
  result: Result | null
  csvRows?: readonly CsvRow[]
  csvColumns?: readonly CsvColumn<CsvRow>[]
  resultSummary: string
  inputSummary: string
  stepExplanations?: readonly string[]
}

export function SimulationActions<Input, Result, CsvRow>({
  title,
  moduleType,
  algorithm,
  input,
  result,
  csvRows = [],
  csvColumns = [],
  resultSummary,
  inputSummary,
  stepExplanations = [],
}: SimulationActionsProps<Input, Result, CsvRow>) {
  const [scenarioTitle, setScenarioTitle] = useState(title)
  const [savedMessage, setSavedMessage] = useState<string | null>(null)
  const [showReport, setShowReport] = useState(false)

  const filenameBase = `${moduleType}-${algorithm}`
    .toLowerCase()
    .replaceAll(' ', '-')

  return (
    <Card className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-[#f6f7ee]">Save and export</h2>
        <p className="mt-1 text-sm text-[#aeb4a8]">
          Scenarios are stored locally in this browser.
        </p>
      </div>
      <div className="grid gap-3 md:grid-cols-[1fr_auto]">
        <Input
          label="Scenario title"
          onChange={(event) => setScenarioTitle(event.target.value)}
          value={scenarioTitle}
        />
        <Button
          className="self-end"
          onClick={() => {
            const savedScenario = saveScenario({
              title: scenarioTitle,
              moduleType,
              algorithm,
              input,
            })
            setSavedMessage(`Saved "${savedScenario.title}".`)
          }}
          variant="secondary"
          data-tutorial="save-scenario"
        >
          Save scenario
        </Button>
      </div>
      {savedMessage ? (
        <p className="text-sm font-medium text-[#dfff5f]">{savedMessage}</p>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <Button
          disabled={!result}
          onClick={() =>
            downloadJson(filenameBase, {
              title: scenarioTitle,
              moduleType,
              algorithm,
              input,
              result,
            })
          }
          variant="secondary"
        >
          Export JSON
        </Button>
        <Button
          disabled={!result || csvRows.length === 0 || csvColumns.length === 0}
          onClick={() => downloadCsv(filenameBase, csvRows, csvColumns)}
          variant="secondary"
        >
          Export CSV
        </Button>
        <Button
          onClick={() => setShowReport((value) => !value)}
          variant="ghost"
        >
          Printable report
        </Button>
      </div>
      {showReport ? (
        <div className="rounded-[24px] border border-white/10 bg-[#101210] p-5 text-sm text-[#c5c9be] print:bg-white print:text-black">
          <h3 className="text-xl font-semibold text-[#f6f7ee] print:text-black">
            {scenarioTitle}
          </h3>
          <dl className="mt-4 grid gap-3 md:grid-cols-2">
            <ReportFact label="Module" value={moduleType} />
            <ReportFact label="Algorithm" value={algorithm} />
            <ReportFact label="Input" value={inputSummary} />
            <ReportFact label="Result" value={resultSummary} />
          </dl>
          {stepExplanations.length > 0 ? (
            <div className="mt-5">
              <h4 className="font-semibold text-[#f6f7ee] print:text-black">
                Step explanations
              </h4>
              <ol className="mt-2 list-decimal space-y-1 pl-5">
                {stepExplanations.map((explanation, index) => (
                  <li key={`${explanation}-${index}`}>{explanation}</li>
                ))}
              </ol>
            </div>
          ) : null}
          <Button className="mt-5 print:hidden" onClick={() => window.print()}>
            Print
          </Button>
        </div>
      ) : null}
    </Card>
  )
}

function ReportFact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-[0.16em] text-[#858a7d] print:text-black">
        {label}
      </dt>
      <dd className="mt-1 text-[#f6f7ee] print:text-black">{value}</dd>
    </div>
  )
}

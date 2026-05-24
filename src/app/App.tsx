import { useEffect, useMemo, useState } from 'react'
import { AppShell } from '../components/layout/AppShell'
import type { ModuleId } from '../core/types/modules'
import type {
  SavedScenario,
  ScenarioModuleType,
} from '../core/storage/scenarioStorage'
import { BankersPage } from '../modules/deadlock/BankersPage'
import { DiskSchedulingPage } from '../modules/disk/DiskSchedulingPage'
import { MemoryAllocationPage } from '../modules/memory/MemoryAllocationPage'
import { PageReplacementPage } from '../modules/paging/PageReplacementPage'
import { SchedulingPage } from '../modules/scheduling/SchedulingPage'
import { DashboardPage } from './DashboardPage'
import { DocumentationPage } from './DocumentationPage'
import { SavedScenariosPage } from './SavedScenariosPage'
import { modules } from './modules'

const defaultModuleId: ModuleId = 'dashboard'

function App() {
  const [activeModuleId, setActiveModuleId] = useState<ModuleId>(() =>
    getInitialModuleId(),
  )
  const [loadedScenario, setLoadedScenario] = useState<SavedScenario | null>(
    null,
  )

  const activeModule = useMemo(
    () =>
      modules.find((module) => module.id === activeModuleId) ??
      modules.find((module) => module.id === defaultModuleId),
    [activeModuleId],
  )

  useEffect(() => {
    const handleHashChange = (): void => {
      const nextModuleId = getModuleIdFromHash()

      if (nextModuleId) {
        setLoadedScenario(null)
        setActiveModuleId(nextModuleId)
      }
    }

    window.addEventListener('hashchange', handleHashChange)

    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  if (!activeModule) {
    return null
  }

  const loadScenario = (scenario: SavedScenario): void => {
    setLoadedScenario(scenario)
    const moduleId = getModuleIdForScenario(scenario.moduleType)
    setActiveModuleId(moduleId)
    updateHash(moduleId)
  }

  const navigateToModule = (moduleId: ModuleId): void => {
    setLoadedScenario(null)
    setActiveModuleId(moduleId)
    updateHash(moduleId)
  }

  return (
    <AppShell activeModule={activeModule} onNavigate={navigateToModule}>
      {activeModule.id === 'dashboard' ? (
        <DashboardPage onOpenModule={navigateToModule} />
      ) : activeModule.id === 'cpu-scheduling' ? (
        <SchedulingPage
          key={getScenarioPageKey('scheduling', loadedScenario)}
          loadedScenario={loadedScenario}
        />
      ) : activeModule.id === 'bankers-algorithm' ? (
        <BankersPage
          key={getScenarioPageKey('bankers', loadedScenario)}
          loadedScenario={loadedScenario}
        />
      ) : activeModule.id === 'page-replacement' ? (
        <PageReplacementPage
          key={getScenarioPageKey('paging', loadedScenario)}
          loadedScenario={loadedScenario}
        />
      ) : activeModule.id === 'disk-scheduling' ? (
        <DiskSchedulingPage
          key={getScenarioPageKey('disk', loadedScenario)}
          loadedScenario={loadedScenario}
        />
      ) : activeModule.id === 'memory-allocation' ? (
        <MemoryAllocationPage
          key={getScenarioPageKey('memory', loadedScenario)}
          loadedScenario={loadedScenario}
        />
      ) : activeModule.id === 'saved-scenarios' ? (
        <SavedScenariosPage onLoadScenario={loadScenario} />
      ) : activeModule.id === 'documentation' ? (
        <DocumentationPage />
      ) : (
        null
      )}
    </AppShell>
  )
}

function getInitialModuleId(): ModuleId {
  return getModuleIdFromHash() ?? defaultModuleId
}

function getModuleIdFromHash(): ModuleId | null {
  if (typeof window === 'undefined') {
    return null
  }

  const hashModuleId = window.location.hash.replace(/^#/, '')

  return modules.some((module) => module.id === hashModuleId)
    ? (hashModuleId as ModuleId)
    : null
}

function updateHash(moduleId: ModuleId): void {
  if (typeof window === 'undefined') {
    return
  }

  const nextHash = `#${moduleId}`

  if (window.location.hash !== nextHash) {
    window.history.pushState(null, '', nextHash)
  }
}

export default App

function getScenarioPageKey(
  moduleType: ScenarioModuleType,
  loadedScenario: SavedScenario | null,
): string {
  return loadedScenario?.moduleType === moduleType
    ? loadedScenario.id
    : moduleType
}

function getModuleIdForScenario(moduleType: ScenarioModuleType): ModuleId {
  const mapping: Record<ScenarioModuleType, ModuleId> = {
    scheduling: 'cpu-scheduling',
    bankers: 'bankers-algorithm',
    paging: 'page-replacement',
    disk: 'disk-scheduling',
    memory: 'memory-allocation',
  }

  return mapping[moduleType]
}

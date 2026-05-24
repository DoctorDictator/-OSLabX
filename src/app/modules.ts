import type { ModuleInfo } from '../core/types/modules'

export const modules: ModuleInfo[] = [
  {
    id: 'dashboard',
    name: 'Dashboard',
    navLabel: 'Dashboard',
    description: 'Overview of every simulator available in OSLabX.',
  },
  {
    id: 'cpu-scheduling',
    name: 'CPU Scheduling',
    navLabel: 'CPU Scheduling',
    description:
      'Trace scheduling policies such as FCFS, SJF, priority, and round robin.',
  },
  {
    id: 'bankers-algorithm',
    name: "Banker's Algorithm",
    navLabel: "Banker's Algorithm",
    description:
      'Evaluate safe states, resource requests, and process completion order.',
  },
  {
    id: 'page-replacement',
    name: 'Page Replacement',
    navLabel: 'Page Replacement',
    description:
      'Visualize frame changes, page faults, and hit rates for replacement policies.',
  },
  {
    id: 'disk-scheduling',
    name: 'Disk Scheduling',
    navLabel: 'Disk Scheduling',
    description:
      'Inspect head movement and seek cost across disk scheduling algorithms.',
  },
  {
    id: 'memory-allocation',
    name: 'Memory Allocation',
    navLabel: 'Memory Allocation',
    description:
      'Compare allocation strategies with block splits, placement, and fragmentation.',
  },
  {
    id: 'saved-scenarios',
    name: 'Saved Scenarios',
    navLabel: 'Saved Scenarios',
    description:
      'Store, reopen, and delete local simulator inputs using browser storage.',
  },
  {
    id: 'documentation',
    name: 'Documentation',
    navLabel: 'Documentation',
    description:
      'Reference simulator behavior, input rules, and algorithm trace semantics.',
  },
]

export const dashboardCards = modules.filter((item) => item.id !== 'dashboard')

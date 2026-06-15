import type { TutorialConfig } from '../../core/hooks/useTutorial'

export const bankersTutorial: TutorialConfig = {
  moduleId: 'bankers-algorithm',
  steps: [
    {
      id: 'system-size',
      targetSelector: '[data-tutorial="system-size"]',
      title: 'Define System Size',
      description: 'Set the number of processes and resource types. This resizes the matrices below automatically.',
      position: 'bottom',
    },
    {
      id: 'process-resource-ids',
      targetSelector: '[data-tutorial="process-resource-ids"]',
      title: 'Name Processes & Resources',
      description: 'Give meaningful names to your processes (P0, P1...) and resources (A, B, C...). These labels appear throughout the simulation.',
      position: 'right',
    },
    {
      id: 'allocation-matrix',
      targetSelector: '[data-tutorial="allocation-matrix"]',
      title: 'Enter Allocation Matrix',
      description: 'Allocation shows resources currently held by each process. Each cell = units of resource j allocated to process i.',
      position: 'right',
    },
    {
      id: 'maximum-matrix',
      targetSelector: '[data-tutorial="maximum-matrix"]',
      title: 'Enter Maximum Matrix',
      description: 'Maximum shows the peak demand of each process. Maximum ≥ Allocation for every cell.',
      position: 'right',
    },
    {
      id: 'available-vector',
      targetSelector: '[data-tutorial="available-vector"]',
      title: 'Set Available Vector',
      description: 'Available shows free units of each resource currently in the system. This is your starting Work vector.',
      position: 'right',
    },
    {
      id: 'run-safety',
      targetSelector: '[data-tutorial="run-safety"]',
      title: 'Run Safety Check',
      description: 'Click "Run safety check" to execute Banker\'s algorithm. It determines if a safe sequence exists where all processes can complete.',
      position: 'top',
    },
    {
      id: 'step-through',
      targetSelector: '[data-tutorial="step-through"]',
      title: 'Step Through Safety Check',
      description: 'Walk through each step to see how Work grows and Finish flags are set. The Need matrix (Max - Allocation) is computed automatically.',
      position: 'top',
    },
    {
      id: 'request-check',
      targetSelector: '[data-tutorial="request-check"]',
      title: 'Test Resource Requests',
      description: 'Open "Resource request check" to test if a process request can be granted safely. The algorithm simulates granting it and re-runs the safety check.',
      position: 'top',
    },
  ],
}
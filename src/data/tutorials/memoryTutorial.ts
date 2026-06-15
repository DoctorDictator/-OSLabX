import type { TutorialConfig } from '../../core/hooks/useTutorial'

export const memoryTutorial: TutorialConfig = {
  moduleId: 'memory-allocation',
  steps: [
    {
      id: 'algorithm-select',
      targetSelector: '[data-tutorial="algorithm-select"]',
      title: 'Choose Allocation Strategy',
      description: 'First Fit uses first sufficient hole, Best Fit uses smallest sufficient hole, Worst Fit uses largest hole. Each produces different fragmentation patterns.',
      position: 'bottom',
    },
    {
      id: 'memory-size',
      targetSelector: '[data-tutorial="memory-size"]',
      title: 'Set Total Memory Size',
      description: 'Total addressable memory in KB. All blocks and requests must fit within this range.',
      position: 'right',
    },
    {
      id: 'block-editor',
      targetSelector: '[data-tutorial="block-editor"]',
      title: 'Define Initial Memory Blocks',
      description: 'Add free holes and occupied processes. Each block needs ID, start address, size, and type (free/process). Blocks must not overlap.',
      position: 'right',
    },
    {
      id: 'request-editor',
      targetSelector: '[data-tutorial="request-editor"]',
      title: 'Add Process Requests',
      description: 'Enter processes waiting for memory. Each needs an ID and size. The simulator will try to allocate each in order using the chosen strategy.',
      position: 'right',
    },
    {
      id: 'run-simulation',
      targetSelector: '[data-tutorial="run-simulation"]',
      title: 'Run Allocation',
      description: 'Execute to see step-by-step allocation decisions. Successful allocations highlight green, failures show why (no fit, fragmentation).',
      position: 'top',
    },
    {
      id: 'memory-visualization',
      targetSelector: '[data-tutorial="memory-visualization"]',
      title: 'Visualize Memory Layout',
      description: 'Blocks show as proportional segments: white = free, purple = process, yellow = currently allocating. See fragmentation visually.',
      position: 'top',
    },
    {
      id: 'compare-algorithms',
      targetSelector: '[data-tutorial="compare-algorithms"]',
      title: 'Compare Fragmentation',
      description: 'Run comparison to see allocated/failed counts, external fragmentation (unusable gaps), and largest free block for all three strategies.',
      position: 'top',
    },
  ],
}
import type { TutorialConfig } from '../../core/hooks/useTutorial'

export const pagingTutorial: TutorialConfig = {
  moduleId: 'page-replacement',
  steps: [
    {
      id: 'algorithm-select',
      targetSelector: '[data-tutorial="algorithm-select"]',
      title: 'Choose Replacement Algorithm',
      description: 'Select FIFO (first in, first out), LRU (least recently used), Optimal (future knowledge), or Second Chance (FIFO with reference bit).',
      position: 'bottom',
    },
    {
      id: 'reference-string',
      targetSelector: '[data-tutorial="reference-string"]',
      title: 'Enter Reference String',
      description: 'Type comma-separated page numbers (e.g., 7,0,1,2,0,3,0,4,2,3,0,3). This simulates memory page accesses by a process.',
      position: 'right',
    },
    {
      id: 'frame-count',
      targetSelector: '[data-tutorial="frame-count"]',
      title: 'Set Frame Count',
      description: 'Number of physical frames available. Fewer frames = more page faults. Try different values to see the effect.',
      position: 'right',
    },
    {
      id: 'run-simulation',
      targetSelector: '[data-tutorial="run-simulation"]',
      title: 'Run Simulation',
      description: 'Execute the algorithm to generate frame-by-frame trace showing hits, faults, and page replacements.',
      position: 'top',
    },
    {
      id: 'frame-visualization',
      targetSelector: '[data-tutorial="frame-visualization"]',
      title: 'Watch Frame Changes',
      description: 'Frames highlight green on hit, orange on fault. The replaced page is shown. Step through to see exactly how each algorithm manages memory.',
      position: 'top',
    },
    {
      id: 'reference-timeline',
      targetSelector: '[data-tutorial="reference-timeline"]',
      title: 'Track Reference Timeline',
      description: 'The bottom bar shows the reference string with current position highlighted. Green = hit, orange = fault at that step.',
      position: 'top',
    },
    {
      id: 'compare-algorithms',
      targetSelector: '[data-tutorial="compare-algorithms"]',
      title: 'Compare All Algorithms',
      description: 'Run comparison to see page faults, hits, and hit ratios for all four algorithms on the same input. Optimal gives the theoretical minimum.',
      position: 'top',
    },
  ],
}
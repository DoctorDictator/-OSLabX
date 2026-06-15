import type { TutorialConfig } from '../../core/hooks/useTutorial'

export const diskTutorial: TutorialConfig = {
  moduleId: 'disk-scheduling',
  steps: [
    {
      id: 'algorithm-select',
      targetSelector: '[data-tutorial="algorithm-select"]',
      title: 'Choose Disk Algorithm',
      description: 'FCFS serves in order, SSTF picks closest, SCAN/C-SCAN sweep bidirectionally/unidirectionally, LOOK/C-LOOK only go to last request.',
      position: 'bottom',
    },
    {
      id: 'request-queue',
      targetSelector: '[data-tutorial="request-queue"]',
      title: 'Enter Cylinder Requests',
      description: 'Comma-separated cylinder numbers (0-199 typical). These represent pending I/O requests waiting for the disk head.',
      position: 'right',
    },
    {
      id: 'disk-params',
      targetSelector: '[data-tutorial="disk-params"]',
      title: 'Configure Disk Geometry',
      description: 'Set initial head position, disk start/end cylinders. For SCAN/C-SCAN/LOOK/C-LOOK, also pick initial direction (left/right).',
      position: 'right',
    },
    {
      id: 'run-simulation',
      targetSelector: '[data-tutorial="run-simulation"]',
      title: 'Run Simulation',
      description: 'Execute to see service order, head movement per step, and total seek distance.',
      position: 'top',
    },
    {
      id: 'disk-line',
      targetSelector: '[data-tutorial="disk-line"]',
      title: 'Visualize Head Movement',
      description: 'The disk line shows start/end boundaries (gray), initial head (orange), current head (white), requests (purple), and serviced requests (green).',
      position: 'top',
    },
    {
      id: 'service-order',
      targetSelector: '[data-tutorial="service-order"]',
      title: 'Track Service Order',
      description: 'Green badges show serviced requests in order. Compare total head movement and average seek length across algorithms.',
      position: 'top',
    },
    {
      id: 'compare-algorithms',
      targetSelector: '[data-tutorial="compare-algorithms"]',
      title: 'Compare Seek Costs',
      description: 'Run comparison to see which algorithm minimizes head movement for your workload. SSTF often wins but can starve distant requests.',
      position: 'top',
    },
  ],
}
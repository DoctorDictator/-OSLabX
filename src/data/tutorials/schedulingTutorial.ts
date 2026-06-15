import type { TutorialConfig } from '../../core/hooks/useTutorial'

export const schedulingTutorial: TutorialConfig = {
  moduleId: 'cpu-scheduling',
  steps: [
    {
      id: 'algorithm-select',
      targetSelector: '[data-tutorial="algorithm-select"]',
      title: 'Choose an Algorithm',
      description: 'Select a CPU scheduling algorithm from the dropdown. FCFS runs processes in arrival order, SJF picks the shortest burst, Round Robin uses time slices, and Priority uses priority levels.',
      position: 'bottom',
    },
    {
      id: 'process-input',
      targetSelector: '[data-tutorial="process-input"]',
      title: 'Configure Processes',
      description: 'Add processes with arrival time, burst time, and priority. Click "Add process" to create more rows. Each process needs a unique ID.',
      position: 'right',
    },
    {
      id: 'sample-scenarios',
      targetSelector: '[data-tutorial="sample-scenarios"]',
      title: 'Try Sample Scenarios',
      description: 'New to scheduling? Load a pre-built sample scenario to see how the simulator works without entering data manually.',
      position: 'bottom',
    },
    {
      id: 'run-simulation',
      targetSelector: '[data-tutorial="run-simulation"]',
      title: 'Run the Simulation',
      description: 'Click "Run simulation" to execute the algorithm. This generates a step-by-step trace and Gantt chart.',
      position: 'top',
    },
    {
      id: 'gantt-chart',
      targetSelector: '[data-tutorial="gantt-chart"]',
      title: 'Visualize with Gantt Chart',
      description: 'The Gantt chart shows the execution timeline. Each colored block represents a process running. Hover for timing details.',
      position: 'top',
    },
    {
      id: 'step-controls',
      targetSelector: '[data-tutorial="step-controls"]',
      title: 'Step Through Execution',
      description: 'Use Previous/Next buttons to walk through each scheduling decision. The explanation panel shows why each process was chosen.',
      position: 'top',
    },
    {
      id: 'metrics-comparison',
      targetSelector: '[data-tutorial="metrics-comparison"]',
      title: 'Compare Algorithms',
      description: 'Click "Run comparison" to see how all algorithms perform on your input. Compare waiting time, turnaround time, and CPU utilization side by side.',
      position: 'top',
    },
    {
      id: 'save-scenario',
      targetSelector: '[data-tutorial="save-scenario"]',
      title: 'Save Your Work',
      description: 'Use "Save scenario" to store your configuration. Access it later from the Saved Scenarios page in the sidebar.',
      position: 'bottom',
    },
  ],
}
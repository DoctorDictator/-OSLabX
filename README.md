# OSLabX

Interactive operating system simulator built with Vite, React, TypeScript, and Tailwind CSS.

## Features

- **CPU Scheduling Simulator** – FCFS, SJF (Non-Preemptive), SJF Preemptive (SRTF), Round Robin, Priority Non-Preemptive
- **Banker's Algorithm** – Safety algorithm, resource request validation, need matrix computation
- **Page Replacement Simulator** – FIFO, LRU, Optimal, Second Chance
- **Disk Scheduling Simulator** – FCFS, SSTF, SCAN, C-SCAN, LOOK, C-LOOK
- **Memory Allocation Simulator** – First Fit, Best Fit, Worst Fit
- **Step-by-step trace controls** with detailed explanations for every algorithm step
- **Metrics tables** with per-process and aggregate statistics
- **Algorithm comparison** across all policies for the same input
- **CSV/JSON export**, printable reports, and local saved scenarios
- **Interactive tutorials** for first-time users in each module
- **Persistent localStorage** for saved scenarios across browser sessions

## Scripts

```bash
npm install
npm run dev        # Start development server
npm run typecheck  # Run TypeScript type checking
npm run build      # Production build
npm run preview    # Preview production build
```

## Project Structure

```
src/
├── app/                    # App-level pages (Dashboard, SavedScenarios, Documentation)
├── components/
│   ├── common/             # Reusable UI components (Button, Card, Table, etc.)
│   ├── layout/             # Layout components (AppShell, Sidebar, TopHeader)
│   └── visualizers/        # Step controls, explanation panels
├── core/
│   ├── hooks/              # Custom React hooks (useStepSimulation)
│   ├── storage/            # localStorage persistence (scenarioStorage)
│   ├── types/              # Shared TypeScript types
│   ├── utils/              # Utility functions
│   └── validation/         # Input validation logic
├── data/examples/          # Sample scenarios and self-tests for each module
├── modules/
│   ├── scheduling/         # CPU Scheduling algorithms
│   ├── deadlock/           # Banker's Algorithm
│   ├── paging/             # Page Replacement algorithms
│   ├── disk/               # Disk Scheduling algorithms
│   └── memory/             # Memory Allocation algorithms
└── styles/                 # Global CSS
```

## Modules Overview

### CPU Scheduling
Configure processes with arrival time, burst time, and priority. Select an algorithm, run the simulation, and step through the Gantt chart. Compare all five algorithms side-by-side.

### Banker's Algorithm
Define processes, resources, allocation/maximum matrices, and available vector. Run the safety check to see if the system is in a safe state. Test resource requests to see if they can be granted safely.

### Page Replacement
Enter a comma-separated reference string and frame count. Step through frame changes, page hits/faults, and compare all four algorithms.

### Disk Scheduling
Configure cylinder requests, initial head position, disk bounds, and direction. Visualize head movement on a disk line and compare seek costs.

### Memory Allocation
Define memory blocks (free/process) and process requests. Step through allocation decisions and compare fragmentation across First/Best/Worst Fit.

## Saved Scenarios

All simulator inputs can be saved to browser localStorage. The **Saved Scenarios** page lists all stored scenarios with options to:
- **Load** – Opens the relevant module with the saved input
- **Delete** – Removes the scenario
- **Add New** – Create a scenario from scratch with a form tailored to each module

Sample scenarios are pre-populated for each module on first visit.

## Tutorial System

First-time visitors to any module see an interactive walkthrough highlighting key UI areas:
1. **Algorithm selection** – Choose the scheduling/replacement/allocation policy
2. **Input configuration** – Set up processes, reference strings, or memory blocks
3. **Run simulation** – Execute the algorithm and generate step-by-step trace
4. **Step controls** – Navigate forward/backward through each decision
5. **Metrics & comparison** – View aggregate stats and compare algorithms

Dismiss the tutorial once familiar; it won't reappear unless localStorage is cleared.

## Data Persistence

- **Saved scenarios** persist in `localStorage` under key `oslabx.savedScenarios.v1`
- **Tutorial completion state** persists in `localStorage` under key `oslabx.tutorials.v1`
- No backend, authentication, or cloud sync – fully local-first

## Development

### Type Checking
```bash
npm run typecheck
```

### Linting
```bash
npm run lint
```

### Testing
Self-tests for each algorithm engine run on the Dashboard (if enabled) and can be executed via the example files in `src/data/examples/`.

## License

MIT
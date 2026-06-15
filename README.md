# OSLabX

Interactive operating system simulator. Step through classic OS algorithms one decision at a time with real-time visual feedback — no backend, runs entirely in the browser.

Built with **Vite · React · TypeScript · Tailwind CSS**.

---

## Quick Start

```bash
npm install
npm run dev        # Start dev server at localhost:5173
npm run typecheck  # TypeScript type checking
npm run build      # Production build → dist/
npm run preview    # Preview production build
```

---

## Features

### Five algorithm simulators

| Module | Algorithms | Visuals |
|--------|-----------|---------|
| **CPU Scheduling** | FCFS, SJF (Non-Preemptive), SJF Preemptive / SRTF, Round Robin, Priority Non-Preemptive | Animated Gantt chart with hover tooltips, CPU core indicator, ready queue pipeline |
| **Banker's Algorithm** | Safety algorithm, resource request validation, need matrix computation | Highlighted matrix rows, Work/Finish vectors, safe sequence tracking |
| **Page Replacement** | FIFO, LRU, Optimal, Second Chance | Frame state cards, reference timeline, per-step hit/fault badges |
| **Disk Scheduling** | FCFS, SSTF, SCAN, C-SCAN, LOOK, C-LOOK | Disk line with head position markers, service order trail |
| **Memory Allocation** | First Fit, Best Fit, Worst Fit | Memory block map with proportional sizing, allocated/failed tracking |

### Every module includes

- **Step-by-step trace controls** — Previous / Next / Reset to walk through each algorithm decision
- **Explanation panel** — Plain-English reasoning for the decision made at each step (e.g. *"P3 has the shortest burst among ready processes and runs to completion"*)
- **State details** — Raw step state visible below each explanation for learners who want the internals
- **Metrics dashboard** — Per-process and aggregate statistics (waiting time, turnaround, CPU utilization, throughput, context switches, hit ratio, fragmentation, etc.)
- **Algorithm comparison** — Run all policies on the same input and compare results side-by-side
- **CSV / JSON export** — Download step traces and results
- **Printable reports** — Formatted report view with print styles

### Dashboard

- **Module cards** — One-click access to every simulator with hover previews
- **First-time welcome card** — Shows once on first visit with a CTA to start with CPU Scheduling

### Saved Scenarios

- **Auto-seeded samples** — Five pre-built examples appear on first visit (one per module)
- **Create new scenarios** — Form with per-module input fields (JSON for complex inputs, dedicated fields for paging/disk)
- **"Save and Run"** — Creates the scenario and navigates directly to the module
- **Color-coded badges** — Visual distinction between Scheduling, Banker's, Paging, Disk, and Memory scenarios
- **Persistent** — All data stored in `localStorage`, survives browser restarts

### Tutorial System

- **Per-module walkthroughs** — First-time visitors see an interactive overlay highlighting key UI areas
- **Game-like flow** — Step counter, Back/Next/Skip buttons, progress dots
- **Targeted highlights** — Each step focuses on one element (algorithm selector, input area, run button, Gantt chart, step controls, comparison)
- **Remembers completion** — Dismiss once, never reappears unless `localStorage` is cleared

---

## Module Guides

### CPU Scheduling

1. Select an algorithm from the dropdown
2. Add processes with ID, arrival time, burst time (and priority for Priority Scheduling)
3. For Round Robin, set the time quantum
4. Click **Run simulation** to generate the schedule
5. Use **Previous / Next** to step through each scheduling decision
6. Hover over Gantt chart blocks for detailed timing tooltips
7. The **CPU core** indicator shows which process is currently running
8. The **Queue** display shows the ready queue order with position numbers
9. Click **Run comparison** to see all five algorithms side by side

**Sample data**: Load the "Simple no idle time" or "Idle CPU before first arrival" presets from the Samples dropdown.

### Banker's Algorithm

1. Set the number of processes and resources
2. Edit process IDs, resource IDs, Allocation matrix, Maximum matrix, and Available vector
3. Click **Run safety check** to determine if the system is in a safe state
4. Step through each Work/Finish vector transition
5. Open the **Resource request check** section to test whether a specific request can be granted

**Sample data**: "Safe state" and "Unsafe state" presets.

### Page Replacement

1. Select an algorithm (FIFO, LRU, Optimal, Second Chance)
2. Enter a comma-separated reference string (e.g. `7,0,1,2,0,3,0,4,2,3,0,3`)
3. Set the frame count
4. Click **Run simulation**
5. Step through each page reference — see which frames change
6. The reference timeline highlights the current page

**Sample data**: "Classic 3-frame reference" and "Locality with repeated pages" presets.

### Disk Scheduling

1. Select an algorithm (FCFS, SSTF, SCAN, C-SCAN, LOOK, C-LOOK)
2. Enter comma-separated cylinder requests
3. Set initial head position, disk bounds, and direction (for SCAN/C-SCAN/LOOK/C-LOOK)
4. Click **Run simulation**
5. Step through each head movement — the disk line visualization updates in real time
6. Service order shows which requests have been fulfilled

**Sample data**: "Classic disk queue" and "Left-moving queue" presets.

### Memory Allocation

1. Select an algorithm (First Fit, Best Fit, Worst Fit)
2. Set total memory size
3. Configure initial blocks (ID, start address, size, type: free or process)
4. Add process requests (ID, size)
5. Click **Run simulation**
6. Step through each allocation decision — the memory map shows block placements
7. View allocated vs failed processes, fragmentation metrics

**Sample data**: "Mixed holes" and "Fragmented memory" presets.

---

## Project Structure

```
src/
├── app/                    # Page components
│   ├── App.tsx             # Root app with module routing
│   ├── DashboardPage.tsx   # Module cards + welcome card
│   ├── SavedScenariosPage.tsx  # Scenario management
│   └── DocumentationPage.tsx
├── components/
│   ├── common/             # Reusable UI (Button, Card, Table, Input, Select, Badge, etc.)
│   ├── layout/             # AppShell, Sidebar, TopHeader
│   └── visualizers/        # StepControls, StepExplanationPanel
├── core/
│   ├── hooks/              # useStepSimulation, useTutorial
│   ├── storage/            # scenarioStorage (localStorage CRUD + sample seeding)
│   ├── types/              # Shared TypeScript types
│   ├── utils/              # classNames, exportUtils, simulationController
│   └── validation/         # Shared input validation
├── data/
│   ├── examples/           # Sample data + algorithm self-tests per module
│   └── tutorials/          # Tutorial step configurations per module
├── modules/
│   ├── scheduling/         # CPU Scheduling (fcfs, sjfNP, sjfP, rr, priorityNP)
│   ├── deadlock/           # Banker's Algorithm (safety + request)
│   ├── paging/             # Page Replacement (fifo, lru, optimal, secondChance)
│   ├── disk/               # Disk Scheduling (fcfs, sstf, scan, cscan, look, clook)
│   └── memory/             # Memory Allocation (firstFit, bestFit, worstFit)
├── styles/
│   └── global.css          # Tailwind + custom animations (fade-in)
└── main.tsx                # Vite entry point
```

Each module has its own `core/` directory containing:

```
core/
├── index.ts                # Public API
├── types.ts                # Module-specific types
├── validators.ts           # Input validation
├── metrics.ts              # Metric calculation
└── algorithmName.ts        # Algorithm implementations
```

---

## Data Persistence

| Key | Contents |
|-----|----------|
| `oslabx.savedScenarios.v1` | User-created and sample scenarios |
| `oslabx.samplesInitialized.v1` | Flag: sample scenarios seeded |
| `oslabx.tutorials.v1` | Per-module tutorial completion state |
| `oslabx.dashboardWelcome.v1` | Dashboard welcome card dismissed |

All data is stored in `localStorage` — no backend, no accounts, no cloud sync.

---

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

Each algorithm engine includes self-tests in `src/data/examples/`. These run deterministic example inputs against expected outputs (Gantt chart blocks, metric values). They can be executed programmatically via the exported `run*ExampleSelfTest()` functions (e.g. `runSchedulingExampleSelfTest()`).

---

## License

MIT

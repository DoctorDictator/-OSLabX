# OSLabX

OSLabX is an interactive, browser-based operating systems laboratory for learning classic OS algorithms through deterministic, step-by-step simulations. It combines pure TypeScript algorithm engines with React visualizations so learners can inspect every scheduling decision, resource-allocation check, page replacement, disk-head movement, and memory-placement operation.

The application runs entirely in the browser. It does not require a backend, database, account, or cloud service, and saved scenarios remain in the user's browser through `localStorage`.

> **Project status:** Active educational project. The current repository snapshot contains known TypeScript and ESLint issues listed in [Development status](#development-status).

## Contents

- [Highlights](#highlights)
- [Supported simulators](#supported-simulators)
- [Technology stack](#technology-stack)
- [Getting started](#getting-started)
- [Available commands](#available-commands)
- [Using the application](#using-the-application)
- [Module guides](#module-guides)
- [Saved scenarios and browser storage](#saved-scenarios-and-browser-storage)
- [Exports and reports](#exports-and-reports)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Algorithm-engine design](#algorithm-engine-design)
- [Validation and error handling](#validation-and-error-handling)
- [Development workflow](#development-workflow)
- [Development status](#development-status)
- [Deployment](#deployment)
- [Privacy and security](#privacy-and-security)
- [Limitations](#limitations)
- [Contributing](#contributing)
- [License](#license)

## Highlights

- Five operating-system simulation modules in one application.
- Forward, backward, and reset controls for inspecting algorithm traces.
- Plain-language explanations for individual algorithm decisions.
- Module-specific visualizations, state snapshots, and result metrics.
- Side-by-side algorithm comparison using the same input data.
- Built-in sample inputs for quick demonstrations and testing.
- Local saved scenarios with no sign-in or remote storage.
- First-visit guided tutorials for each simulator.
- CSV and JSON export for trace and result data.
- Print-friendly reports.
- Responsive, component-based React user interface.
- Pure TypeScript algorithm implementations separated from presentation code.

## Supported simulators

| Module | Algorithms | Main outputs and visualizations |
| --- | --- | --- |
| **CPU Scheduling** | First-Come, First-Served (FCFS), Shortest Job First non-preemptive, Shortest Remaining Time First, Round Robin, Priority non-preemptive | Gantt chart, ready queue, active CPU indicator, waiting time, turnaround time, response time, throughput, utilization, and context switches |
| **Banker's Algorithm** | Safety algorithm and resource-request validation | Allocation, Maximum, Need and Available data; Work and Finish vectors; safe sequence; request decision |
| **Page Replacement** | FIFO, LRU, Optimal, Second Chance | Frame states, reference timeline, page hits, page faults, hit ratio, fault ratio, and replacement decisions |
| **Disk Scheduling** | FCFS, SSTF, SCAN, C-SCAN, LOOK, C-LOOK | Head path, service order, per-step movement, total head movement, and average seek movement |
| **Memory Allocation** | First Fit, Best Fit, Worst Fit | Memory block map, placement decisions, failed allocations, remaining holes, and fragmentation metrics |

## Technology stack

- **React 19** for the interface and application state.
- **TypeScript 6** for type-safe UI and simulation logic.
- **Vite 8** for local development and production bundling.
- **Tailwind CSS 4** for utility-first styling.
- **ESLint 10** with React Hooks and React Refresh rules.
- **Prettier 3** for source formatting.
- Browser **`localStorage`** for local scenario and tutorial state.

## Getting started

### Prerequisites

Install the following before running the project:

- [Node.js](https://nodejs.org/) with a version compatible with Vite 8.
- npm, which is included with Node.js.

A current Node.js LTS release is recommended.

### Installation

```bash
git clone <repository-url>
cd OSLabX
npm install
```

When working from a downloaded archive, extract it, open a terminal in the extracted project directory, and run `npm install`.

### Start the development server

```bash
npm run dev
```

Vite prints the local address in the terminal, normally:

```text
http://localhost:5173
```

### Create a production build

```bash
npm run build
```

The production files are generated in `dist/` when the TypeScript and Vite build completes successfully.

### Preview a production build

```bash
npm run preview
```

`npm run preview` serves the generated `dist/` directory for local verification. It is not intended to be used as a production web server.

## Available commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server with hot module replacement. |
| `npm run build` | Run the TypeScript project build and generate the production bundle. |
| `npm run preview` | Preview a previously generated production bundle. |
| `npm run typecheck` | Check TypeScript projects without emitting build output. |
| `npm run lint` | Run ESLint across the repository. |
| `npm run format` | Format supported project files with Prettier. |

## Using the application

The app uses lightweight hash navigation. The selected view appears after `#` in the URL, for example `#cpu-scheduling` or `#page-replacement`. This allows a static deployment to retain direct module links without requiring server-side routing.

A typical simulation workflow is:

1. Open a module from the sidebar or dashboard.
2. Select an algorithm.
3. Enter input values or load a built-in sample.
4. Run the simulation.
5. Use the step controls to inspect each state transition.
6. Read the explanation and current raw state.
7. Review the metrics and final result.
8. Compare alternative algorithms when the module supports comparison.
9. Export or print the result when needed.

## Module guides

### CPU Scheduling

The CPU Scheduling module models a set of processes with identifiers, arrival times, burst times, and, where applicable, priorities.

#### Supported policies

- **FCFS:** Executes ready processes in arrival order.
- **SJF non-preemptive:** Chooses the ready process with the smallest burst and lets it finish.
- **SRTF / preemptive SJF:** Always runs the ready process with the least remaining burst time.
- **Round Robin:** Cycles through ready processes using a configurable time quantum.
- **Priority non-preemptive:** Selects the highest-priority ready process and runs it to completion.

#### Typical workflow

1. Choose a scheduling policy.
2. Add or edit processes.
3. Enter each process's arrival and burst time.
4. Enter priorities when using Priority Scheduling.
5. Set the time quantum when using Round Robin.
6. Run the simulation.
7. Inspect the Gantt chart, active process, and ready queue.
8. Step through each scheduling event.
9. Review per-process and aggregate metrics.
10. Run the comparison view to evaluate all supported policies on the same workload.

### Banker's Algorithm

The Banker's Algorithm module demonstrates deadlock avoidance by testing whether the system remains in a safe state.

#### Inputs

- Process identifiers.
- Resource identifiers.
- Allocation matrix.
- Maximum-demand matrix.
- Available-resource vector.
- Optional process request vector for request validation.

The simulator derives the **Need** matrix from:

```text
Need = Maximum - Allocation
```

The safety trace shows how the Work and Finish values change as eligible processes are selected. A safe result includes a safe completion sequence. An unsafe result explains why no remaining process can proceed with the currently available resources.

The resource-request check validates that a request does not exceed the requesting process's remaining need, does not exceed currently available resources, and leaves the system in a safe state after provisional allocation.

### Page Replacement

The Page Replacement module accepts a page-reference string and frame count.

#### Supported policies

- **FIFO:** Replaces the page that entered memory earliest.
- **LRU:** Replaces the page that has not been used for the longest time.
- **Optimal:** Replaces the page whose next use is farthest in the future, or which is never used again.
- **Second Chance:** Extends FIFO with reference bits so recently referenced pages receive another opportunity before replacement.

Each step identifies the requested page, whether it was a hit or fault, the current frame contents, and any page that was replaced.

### Disk Scheduling

The Disk Scheduling module models a disk request queue, initial head position, disk bounds, and movement direction where applicable.

#### Supported policies

- **FCFS:** Services requests in input order.
- **SSTF:** Services the request closest to the current head position.
- **SCAN:** Moves toward a disk boundary while servicing requests, then reverses direction.
- **C-SCAN:** Services in one direction and returns to the opposite boundary before continuing.
- **LOOK:** Reverses at the final pending request rather than the physical disk boundary.
- **C-LOOK:** Services in one direction and jumps between the furthest pending requests rather than disk boundaries.

The visual trace shows the head's current position, serviced requests, pending requests, and movement cost.

### Memory Allocation

The Memory Allocation module models free and occupied memory blocks along with a list of new process requests.

#### Supported policies

- **First Fit:** Selects the first free block large enough for the request.
- **Best Fit:** Selects the smallest suitable free block.
- **Worst Fit:** Selects the largest suitable free block.

For each request, the trace records the selected block, block splitting, the resulting memory layout, and whether allocation failed. Metrics summarize allocated and failed processes and available-hole characteristics.

## Saved scenarios and browser storage

The Saved Scenarios view allows users to create, reopen, run, and delete reusable input sets. Sample scenarios are seeded on first use.

OSLabX stores data under versioned browser keys:

| Storage key | Purpose |
| --- | --- |
| `oslabx.savedScenarios.v1` | User-created and sample scenarios. |
| `oslabx.samplesInitialized.v1` | Indicates whether default samples were created. |
| `oslabx.tutorials.v1` | Tracks completed module tutorials. |
| `oslabx.dashboardWelcome.v1` | Tracks dismissal of the dashboard welcome card. |

Because this data is stored in `localStorage`:

- It is specific to the current browser profile and origin.
- It is not synchronized between devices.
- Clearing site data removes saved scenarios and tutorial progress.
- Private-browsing modes may remove data when the session ends.
- Changing the deployed domain or protocol creates a different storage origin.

## Exports and reports

Simulation modules can expose downloadable trace or result data in CSV and JSON formats. These exports are generated client-side from the current simulation state. The application also includes print-oriented report behavior so browser printing can be used to create paper or PDF records.

Exported files should be reviewed before they are used in coursework, demonstrations, or external analysis, especially after custom input changes.

## Architecture

OSLabX separates simulation logic from rendering:

```text
User input
   │
   ▼
Validation and normalization
   │
   ▼
Pure TypeScript algorithm engine
   │
   ├── Final result and metrics
   └── Ordered trace of intermediate states
                │
                ▼
React module page and visual components
                │
                ├── Step controls
                ├── Explanation panel
                ├── Module visualization
                ├── Comparison view
                └── Export/report actions
```

This design keeps algorithm behavior deterministic and makes the engines easier to inspect independently of the UI.

### Application navigation

`src/app/App.tsx` is the application entry coordinator. It maps hash-based module identifiers to page components and handles loading a saved scenario into the appropriate simulator.

### Shared UI

Reusable controls and visual building blocks live under `src/components/`. Shared simulation hooks, types, validation helpers, storage utilities, and export functions live under `src/core/`.

### Module boundaries

Each simulator has a page component and a `core/` directory containing module-specific types, validators, metrics, and algorithm implementations. Public module exports are gathered through each module's `core/index.ts`.

## Project structure

```text
OSLabX/
├── public/
│   └── favicon.svg
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   ├── DashboardPage.tsx
│   │   ├── DocumentationPage.tsx
│   │   ├── SavedScenariosPage.tsx
│   │   └── modules.ts
│   ├── components/
│   │   ├── common/
│   │   ├── layout/
│   │   └── visualizers/
│   ├── core/
│   │   ├── hooks/
│   │   ├── storage/
│   │   ├── types/
│   │   ├── utils/
│   │   └── validation/
│   ├── data/
│   │   ├── examples/
│   │   └── tutorials/
│   ├── modules/
│   │   ├── deadlock/
│   │   ├── disk/
│   │   ├── memory/
│   │   ├── paging/
│   │   └── scheduling/
│   ├── store/
│   ├── styles/
│   │   └── global.css
│   └── main.tsx
├── .gitignore
├── .prettierrc
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts
```

## Algorithm-engine design

The simulation engines return complete traces rather than only final answers. A trace is an ordered set of state snapshots representing meaningful decisions or transitions. The UI can therefore move backward and forward without rerunning the algorithm for every click.

The repository uses shared simulation concepts under `src/core/types/simulation.ts` and module-specific state types under each module's `core/types.ts`.

When adding or modifying an algorithm:

1. Keep core algorithm functions deterministic.
2. Avoid direct DOM access, React state, or browser storage in an algorithm engine.
3. Validate inputs before executing the engine.
4. Return enough state for explanations and visualizations.
5. Calculate final metrics from explicit simulation results.
6. Add representative sample inputs and expected outcomes.
7. Check edge cases such as empty queues, ties, idle intervals, invalid bounds, and unsatisfied requests.

## Validation and error handling

Each module includes validation logic for its input domain. Examples include:

- Non-negative process arrival and burst values.
- Valid Round Robin quantum values.
- Consistent Banker matrix dimensions.
- Maximum demand not lower than current allocation.
- Valid page-frame counts.
- Disk requests within configured cylinder bounds.
- Valid memory ranges and non-overlapping blocks.

Validation failures should be presented to the user before algorithm execution. New validation messages should explain what is wrong and how to correct it rather than exposing internal implementation details.

## Development workflow

A practical change workflow is:

```bash
npm install
npm run format
npm run typecheck
npm run lint
npm run build
```

For UI work, run `npm run dev` in a second terminal and exercise the affected module with:

- A built-in sample.
- A minimal input.
- A tie or boundary case.
- An invalid input.
- A larger trace.
- Backward and forward step navigation.
- Export and print behavior where applicable.
- A saved scenario reload.

### Example data and self-tests

Deterministic sample definitions live in `src/data/examples/`. The repository exposes module-specific example self-test functions, such as scheduling, Banker's Algorithm, paging, disk, and memory self-tests. These are useful for lightweight programmatic checks, but the repository does not currently define a dedicated `npm test` script or a general test-runner configuration.

## Development status

The documentation files were prepared against the supplied repository snapshot on **July 15, 2026**.

At that snapshot:

- `npm install` completes successfully.
- `npm run typecheck` reports five `TutorialStep | undefined` assignment errors in the five simulator page components.
- `npm run build` stops on those same TypeScript errors.
- `npm run lint` reports three `react-hooks/set-state-in-effect` errors in `DashboardPage.tsx`, `SavedScenariosPage.tsx`, and `useTutorial.ts`.

These are development-time issues rather than documented runtime features. Resolve them before treating the repository as release-ready or configuring continuous deployment around `npm run build`.

## Deployment

OSLabX is a static single-page application and can be deployed to any service that hosts static files.

General deployment procedure:

1. Install dependencies with `npm install` or `npm ci`.
2. Resolve all type-checking and build errors.
3. Run `npm run build`.
4. Publish the generated `dist/` directory.

Suitable hosting options include static-site platforms, object storage with website hosting, and a conventional web server.

Because navigation uses URL hashes, a special server rewrite to `index.html` is generally unnecessary for module links. When deploying under a subdirectory, configure Vite's `base` option in `vite.config.ts` if asset URLs require it.

## Privacy and security

- OSLabX does not include a backend, user accounts, analytics integration, or cloud synchronization in this repository.
- Scenario data and tutorial state are stored locally in the browser.
- Exported files are created on the user's device.
- Do not enter confidential, regulated, or personally identifying information into educational scenarios.
- Treat imported or manually pasted JSON as untrusted input and preserve strict validation when extending scenario features.
- Keep dependencies updated and review lockfile changes before release.

To report a security concern, use the repository owner's private security-reporting channel rather than a public issue when one is available.

## Limitations

- The application is an educational simulator, not a production operating-system scheduler or resource manager.
- Results depend on the implemented assumptions and tie-breaking rules.
- Saved data is browser- and origin-specific.
- There is no account recovery, collaboration, or cloud backup.
- Large traces can be computationally or visually expensive.
- Optimal page replacement is a teaching algorithm that requires knowledge of future references and is not directly implementable as an online real-world replacement policy.
- Browser printing and downloaded filenames may vary by browser.
- Accessibility, mobile usability, and browser compatibility should be verified as part of each release.

## Contributing

Contributions that improve correctness, teaching clarity, accessibility, tests, documentation, and visual explanations are welcome.

### Recommended process

1. Fork the repository.
2. Create a focused branch.
3. Make the smallest coherent change.
4. Add or update sample cases for algorithm changes.
5. Run formatting, type checking, linting, and the production build.
6. Manually verify the affected simulator.
7. Open a pull request describing the problem, solution, validation performed, and any changed assumptions.

### Contribution guidelines

- Keep algorithm logic separate from React rendering.
- Preserve deterministic output and explicit tie-breaking.
- Use clear names for processes, resources, pages, cylinders, blocks, and metrics.
- Avoid introducing a backend requirement unless the project direction explicitly changes.
- Do not commit `node_modules/`, `dist/`, local editor state, or private scenario data.
- Include screenshots or recordings for meaningful visual changes.
- Document changes that affect input formats, metrics, storage keys, or algorithm semantics.

## License

This project is provided under the MIT License. See [LICENSE.md](LICENSE.md) for the full terms.

---

**Educational use notice:** Always compare simulator output with the definitions and assumptions used in your course or textbook. Different sources may apply different tie-breaking rules, priority conventions, or boundary-movement assumptions.

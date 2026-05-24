# OSLabX

Interactive operating system simulator built with Vite, React, TypeScript, and Tailwind CSS.

## Features

- CPU scheduling simulator for FCFS, SJF, SRTF, Round Robin, and Priority Non-Preemptive.
- Banker's Algorithm safety checks and resource request validation.
- Page replacement simulator for FIFO, LRU, Optimal, and Second Chance.
- Disk scheduling simulator for FCFS, SSTF, SCAN, C-SCAN, LOOK, and C-LOOK.
- Contiguous memory allocation simulator for First Fit, Best Fit, and Worst Fit.
- Step-by-step trace controls, metrics tables, algorithm comparisons, CSV/JSON export, printable reports, and local saved scenarios.
- Dashboard-level example checks that exercise the deterministic algorithm engines used by the UI.

## Scripts

```bash
npm install
npm run dev
npm run typecheck
npm run build
npm run preview
```

## Project Status

All primary simulator modules are implemented as local-first React views backed by pure TypeScript engines. The app has no backend, authentication, database, or cloud sync; saved scenarios persist in browser localStorage on the current device.

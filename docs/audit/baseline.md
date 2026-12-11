# Phase 10 baseline

The baseline includes the 84 staged Phase 09 paths. The working tree had no unstaged diff at entry. The referenced `~/.codex/RTK.md` was absent. Both staged and unstaged diffs passed the initial whitespace check.

| Metric | State | Evidence |
| --- | --- | --- |
| Runtime and package manager | Measured | Node 20.19.2, pnpm 12.14.0 |
| Framework and UI | Measured | Next.js 16.5.0, React and React DOM 19.3.1, TypeScript 5.9.3, Tailwind and its Turbopack adapter 4.3.3, Zustand 5.1.0, next-themes 0.4.6, Lucide 1.88.0, ESLint 10.16.0. No form or schema library. Node's built-in test runner and external Playwright Core. |
| Route and feature source count | Measured | 35 page modules including three missing-detail helpers, 25 feature directories |
| Lint and typecheck | Measured | Both exited 0 independently |
| Node tests | Measured | 68 passed, 0 failed, 0 skipped |
| Production build | Measured | Direct Next CLI exited 0, reporting 59 generated pages. The pnpm script hit a local socket EPERM in this environment. Direct invocation emitted a Turbopack worker panic but completed. |
| Public image disk footprint | Measured | 1,372 KiB allocated across brand, collection, hero and product directories, from `du -sk`. Browser transfer is recorded separately in the performance report. |
| Source coverage | Not Measured | No coverage gate configured |
| Browser timing, transfer and visual evidence | Measured separately | See the Phase 10 performance report for conditions and recorded metrics. |

The registry audit initially failed DNS in the tool sandbox. The approved registry call then succeeded with zero reported advisories across all listed severity levels. This measures the npm registry response for this unchanged lockfile. It does not establish absence of issues in the application.

Chrome 158 and Playwright Core 1.63 captured the mobile medians, 66 route/theme observations, 726 viewport checks and 40 axe scans in the [baseline evidence](../../artifacts/visual-qa/phase-10/before/browser.json). Chrome reported zero horizontal overflow cases and zero uncaught page errors in those observations. Axe reported two distinct violations across six scans.

# Testing the storefront demo

Use Node 20.9 or later and the pnpm version pinned in `package.json`. Install with `pnpm install --frozen-lockfile`. Run the following gates independently and run the browser checks against `pnpm start` after a successful production build.

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm test:integration
pnpm build
pnpm test:e2e
```

The Node suite compiles TypeScript with strict settings and uses `node:test`. The integration subset exercises composed checkout, account and support services against fixtures. The E2E entry point runs prior phase account, editorial and support suites plus the Phase 10 mobile purchase. Install Playwright Core as QA tooling outside the storefront, or supply `KAIA_PLAYWRIGHT_MODULE` for an existing installation. `KAIA_CHROME` can point at a compatible local Chrome binary. Tests use synthetic phone, address and free-text data.

```sh
KAIA_TEST_URL=http://127.0.0.1:3000 node tests/browser/phase-10-audit.mjs
KAIA_TEST_URL=http://127.0.0.1:3000 node tests/browser/phase-10-http.mjs
KAIA_AUDIT_PERF=0 KAIA_BROWSER=firefox KAIA_AUDIT_LABEL=firefox node tests/browser/phase-10-audit.mjs
KAIA_AUDIT_PERF=0 KAIA_BROWSER=webkit KAIA_AUDIT_LABEL=webkit node tests/browser/phase-10-audit.mjs
```

Set `KAIA_AXE` to an external `axe.min.js` path to run automated accessibility checks. `KAIA_BROWSER_EXECUTABLE` overrides installed browser binaries for Phase 10. Set `KAIA_AUDIT_SHOTS=1` for JPEGs and `KAIA_AUDIT_OUTPUT` to write the report and screenshots to a separate directory. Keep the browsers and sampling conditions constant for before/after comparison. Older suites have their own `KAIA_VISUAL_QA` flag.

If a sandbox blocks Turbopack's helper socket, run the exact CLI entry point `node node_modules/next/dist/bin/next build` in a local environment with loopback access. See the [baseline](audit/baseline.md) for what happened in this audit.

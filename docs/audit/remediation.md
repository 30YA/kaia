# Remediation record

| Issue | Change | Verification |
| --- | --- | --- |
| KAIA-01 | Both cart reads use the same validated storage envelope. In-memory edits survive a failed storage write or subsequent storage event. Checkout refuses to bill against stale persisted state. | Cart tests cover version compatibility, duplicates and malformed storage. Checkout tests cover persisted order-before-settlement behavior and idempotent cart settlement. Browser fixture starts with a malformed cart. |
| KAIA-02 | The result state is scoped to the current session and attempt. The account ID check runs before displaying the receipt or reconciling its cart. | Ownership tests and account browser suite; inspect the run outcomes in the final report. |
| KAIA-03 | Wishlist merge restores only unique, nonempty string IDs while keeping live Zustand actions. | Mobile guest fixture starts with an invalid wishlist payload and adds a product normally. |
| KAIA-04 | A changed quote blocks submission until the shopper returns to shipping and accepts the current quote. Checkout also revalidates the stored cart at payment initiation and completion. | Mobile guest fixture edits quantity from a second tab during review and retries after a simulated failure. |
| KAIA-05 | Site origin is parsed once. Added demo robots, opt-in sitemap from services and a home canonical when configured. | Origin parser test plus local HTTP metadata checks. Search engine indexing and domain ownership require release verification. |
| KAIA-06 | Secondary links on cart and account stop issuing speculative route requests. | See [production measurements](../performance.md). |
| KAIA-07 | External blocker. | [Commercial acceptance criteria](../release/launch-blockers.md). |
| KAIA-08, KAIA-09 | Visible cart action wording is part of the accessible name. The account sidebar landmark uses its visible name. | Axe before/after in mobile and desktop, both themes. |
| KAIA-10 | Frame denial, MIME sniffing protection and a controlled referrer policy. Disabled the framework response header. | Verify production response headers. CSP/HSTS remain deployment decisions. |

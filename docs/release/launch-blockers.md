# Commercial launch blockers

All items below are open. Build health and browser demo checks are tracked separately in the [readiness checklist](readiness-checklist.md).

| Blocker | Future owner and dependencies | Risk | Acceptance evidence |
| --- | --- | --- | --- |
| API, database and server authority | Backend, identity and catalog owners | Unauthorized reads, lost or conflicting writes | Real sessions and OTP, rate limiting, resource-level checks, versioned API, regional data storage and transactional persistence are verified. |
| Stock, quotes, payment and orders | Backend, finance, provider and fulfillment | Incorrect charges, duplicate orders, overselling | Authoritative pricing and promotions, inventory reservation, verified callbacks, reconciliation, idempotency and refunds pass sandbox and concurrency tests. |
| Delivery and returns | Operations, backend and carrier | Broken SLAs or fulfillment commitments | Approved territories, fees, ETAs, returns, exchanges and refunds agree with checkout, account and service contracts. |
| Reliability and infrastructure | Operations and security | Undetected failures, loss of data or credentials | TLS, appropriate CSP/HSTS, logging with redaction, monitoring and alerts, restore tests, deployment rollback and secrets rotation are demonstrated. |
| Product data and inventory operations | Brand and separate admin team | Misleading merchandising, stale availability | Approved products, images, licenses, SKU prices, stock, size charts and fabric details have stable provenance and an operational maintenance path. |
| Legal and privacy | Legal and business owner | Incomplete disclosures, unclear data retention | Confirm business address, phone, email and domain. Publish approved terms/privacy, retention, deletion and payment disclosures. |
| Brand and editorial | Brand/editorial owner | Publishing mock or unapproved claims | Approve the story, journal, support copy, final assets and public indexing plan for the real domain. |

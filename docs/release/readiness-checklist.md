# Release readiness

## Frontend demo

- [x] Strict type checking, lint and Node suite are independent gates.
- [x] Demo uses synthetic OTP, orders, payments, support forms with browser-owned state.
- [x] Default crawler policy disables indexing. Private and draft pages carry noindex metadata.
- [x] No committed environment secrets. Local font license and generated image provenance are documented.
- [x] Record runtime, timing, layout, visual and automated accessibility coverage in the [final report](../audit/final-report.md).
- [ ] Complete physical-device and manual assistive-technology QA.

## Commercial production

- [ ] Server-side identity, storage, authorization, privacy protections and validated environments
- [ ] Authoritative catalog, checkout, payment verification and fulfillment
- [ ] Observability, incident response, logging, backup and recovery
- [ ] Approved assets, product and fulfillment policies, business information and legal copy
- [ ] Release approval from the owners in [the blocker register](launch-blockers.md)

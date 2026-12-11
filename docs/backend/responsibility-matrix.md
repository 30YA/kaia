# Responsibility matrix

| Area | Storefront | Future backend | Separate admin or owner |
| --- | --- | --- | --- |
| Catalog and editorial | Display server-provided catalog, preserve URL and localize formatting | Publish versioned read models, SKU mappings, authoritative prices, stock and media URLs | Approve images, product facts, campaign content and stock updates |
| Identity | Collect OTP input for UX, route users and show session states | Issue/verify OTP, rate-limit, rotate/revoke session credentials, authorize every resource | Manage privileged roles and policy in the admin project |
| Cart and checkout | Local interactions and validation feedback, render quote expiry and conflict states | Cart revision, reservations, immutable quote, coupon and shipping rules, transactions and idempotency | Approve commercial rules, shipping tariffs and availability |
| Payment and orders | Redirect to authorized provider flow, present verified status and immutable summary | Provider signatures, verification, reconciliation, order snapshot, ownership, tracking and refunds | Operate fulfillment, handle refund decisions and monitor incidents |
| Customer data | Render scoped records and support local accessibility/preferences | Authorization, validation, retention, export/delete requests and notifications | Approve retention and moderation procedures |
| Support and content | Render plain text, show draft/success/error feedback | Ticket visibility, history, abuse limits, message delivery and media if approved | Staff support and publish approved legal and editorial content |
| Operations | Present recoverable errors and correlation reference | Telemetry, incident workflows, backups, audit retention and safe deploys | Own vendors, legal policies and release approvals |

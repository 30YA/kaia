# Proposed API contract

This is a draft handoff for a future backend. Current storefront calls local mock services only. Paths below are relative to the proposed `/v1` prefix. Types refer to [domain models](domain-models.md); the wire schema and transport require backend sign-off.

## Shared conventions

- JSON requests and responses. Lists return `{ items, nextCursor }` with a bounded `limit`, stable ordering and validated filters. Product listing can expose page/total if numbered pagination stays in the storefront. Normalize Persian/Arabic characters and digits before server search. Allowlist sort and filter values.
- Errors return `{ code, fieldErrors?, requestId, retryAfterSeconds? }`. Use 400 for malformed requests, 401 for missing sessions, generic 404 for inaccessible owned resources, 409 for stale revisions/conflicts, 422 for field validation, 429 for throttling, and 5xx for transient platform errors. UI localizes codes. Error payloads omit secrets and internal details.
- Use opaque identifiers, UTC ISO 8601 timestamps and explicit `{ amount, currency: "TOMAN" }` with safe integer amounts. The backend payment adapter converts to rial if the provider requires it, exactly once with overflow checks. Persian calendar rendering stays in the storefront.
- Public catalog and approved editorial reads may use conditional requests, revision keys and shared cache. Session, cart, quote, order, support and payment payloads require private/no-store caching. An anonymous cart uses an opaque, scoped credential. Signed-in resources derive ownership from a validated session.
- Cancel superseded reads. Define latency budgets and use bounded backoff only on safe reads or documented idempotent writes. Keep the same idempotency key and payload across payment/confirmation retries. A conflicting reuse returns 409. An ambiguous timeout is resolved by fetching authoritative status.
- An HttpOnly first-party session cookie is the proposed browser boundary. Set Secure in HTTPS environments and agree on SameSite and CSRF controls before integration. Provider callbacks authenticate independently. Never derive user identity from a request-body user ID.

## Identity and catalog

| Method and path | Request → response | Auth, validation and cache |
| --- | --- | --- |
| POST `/auth/otp` | `{ phone }` → `{ challengeId, expiresAt, resendAt }` | Public, no-store. Normalize Iranian mobile, bound retries, throttle by policy and avoid account enumeration. |
| POST `/auth/otp/verify` | `{ challengeId, code }` → verified session summary or expiring registration proof | Public challenge-bound. Attempt cap, expiration and single consumption. |
| POST `/auth/register` | `{ proof, displayName? }` → `{ user, expiresAt }` | Proof-bound, no-store. Atomic identity creation and proof consumption. |
| GET `/session` | No body → `{ user, expiresAt }` or 401 | Current principal, no-store. |
| POST `/session/logout`, DELETE `/sessions/{id}` | No body → 204 | Current user may revoke owned session. Repeat succeeds. |
| GET `/products` | `q, category[], collection[], color[], size[], minPrice, maxPrice, inStock, onSale, sort, page/limit` → `{ items, total, page, pageSize, facets }` | Public cached, validate sort/ranges and same-variant availability filters. |
| GET `/products/{slug}`, `/categories`, `/collections`, `/collections/{slug}` | Slug for details → Product, category list, collection list or Collection | Public published reads, 404 unknown slug. |
| GET `/search/products`, `/products/{id}/availability` | `q, limit` or variant IDs → list preview or `{ variantId, available, stock? }[]` | Bound size and cache availability briefly or by stock revision. Checkout revalidates. |

## Cart, checkout, payments and orders

| Method and path | Request → response | Auth, validation and cache |
| --- | --- | --- |
| GET `/cart`, POST `/cart/items` | No body or `{ productId, variantId, quantity, revision }` → `{ cart, revision, pricing }` | Guest or user cart owner. Positive safe quantity, current SKU and stock. Idempotency for add. |
| PATCH or DELETE `/cart/items/{variantId}` | `{ quantity, revision }` or revision precondition → updated cart | Same owner. Mutations validate revision and required stock; stale edits return latest summary. |
| PUT or DELETE `/cart/coupon`, POST `/cart/validate` | `{ code?, revision }` → cart with recalculated coupon, line issues and totals | Same owner. At most one coupon. Case-normalize, validate expiry, eligibility, minimum and cap. |
| POST `/checkout/validate`, POST `/checkout/shipping-options` | `{ cartRevision, destination, deliveryFields? }` → field issues or `{ methods: [{ id, cost, eta }] }` | Same cart owner. No-store, validate city/province plus method availability. |
| POST `/checkout/quotes` | `{ cartRevision, recipient, address, methodId }` → `{ quoteId, expiresAt, lines, pricing, method, revision }` | Same owner; validate fields, prices, inventory and eligible shipping. Quote expires and requires review on change. |
| POST `/payments/attempts` | `{ quoteId, methodId }` plus idempotency key → `{ attemptId, state, redirectUrl? }` | Quote owner. Validate provider destination and quote freshness. Amount comes from stored quote. |
| GET `/payments/attempts/{id}`, POST `/payments/attempts/{id}/verify` | No body or provider-return reference → `{ state, orderId? }` | Owned attempt. Verify with provider; browser return is a signal only. |
| POST `/payments/callback/{provider}` | Provider-specific signed payload → provider acknowledgement | Validate signature, timestamp and replay key. Duplicate deliveries converge. |
| POST `/checkout/confirm` | `{ attemptId }` and idempotency key → `{ orderId, status }` | Same owner. Server verifies paid status, then commits one immutable order and settlement transaction. |
| GET `/orders`, `/orders/{id}`, `/orders/{id}/tracking` | Status/cursor or ID → owned order page, snapshot or ordered tracking events | User session or explicit guest receipt authorization. Owner and guest rules never infer identity from recipient phone. Newest first with stable tie-break. |

## Customer, content and support

| Method and path | Request → response | Auth, validation and cache |
| --- | --- | --- |
| GET or PATCH `/profile` | Display name and approved profile fields → User profile | Current principal. Bound lengths; ownership implicit. |
| GET or POST `/addresses`, PATCH or DELETE `/addresses/{id}`, PUT `/addresses/{id}/default` | Address draft or ID → list, updated address or 204 | Current principal and row ownership. Validate address, destination and single default atomically. |
| GET `/wishlist`, PUT or DELETE `/wishlist/{productId}` | Cursor or product ID → list or 204 | User. Idempotent writes, valid product and documented guest merge. |
| GET `/reviews`, GET `/reviews/eligible`, POST `/reviews`, PATCH or DELETE `/reviews/{id}` | Cursor or `{ productId, rating, text }` → list, Review or 204 | User owns review; enforce purchased eligibility, rating range, plain-text limits, uniqueness and moderation. |
| GET `/notifications`, PUT `/notifications/{id}/read`, PUT `/notifications/read`, PATCH `/notifications/preferences` | Cursor/read filter, ID or category flags → items, receipts or preferences | User-owned only. Read operations idempotent; newest first. |
| GET `/articles`, `/articles/{slug}`, `/brand`, `/faqs`, `/policies/{slug}` | Category/search/slug where relevant → approved content and metadata | Public revisioned cache. Unpublished resources return 404. |
| GET or POST `/support/tickets`, GET `/support/tickets/{id}` | Cursor, ID or `{ category, orderId?, subject, text }` → page or Ticket | User. Validate optional order ownership and plain-text limits. Creation uses idempotency. |
| POST `/support/tickets/{id}/messages`, PUT `/support/tickets/{id}/close` | `{ text }` or no body → updated ticket | Own open ticket. Closed reply returns 409. Deduplicate writes and notifications. |
| POST `/contact`, POST `/newsletter/subscriptions` | Approved contact fields or `{ email, consent }` → accepted state | Public, no-store, rate-limited with privacy retention and consent policy approved. Avoid revealing previous subscription status. |

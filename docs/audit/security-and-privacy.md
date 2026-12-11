# Security and privacy review

The storefront is a local demo with build-time public fixtures and browser-owned session, cart and order state. The browser guard and validated local records are application behavior. A commercial deployment needs server-issued sessions, server authorization, transactional storage and authoritative pricing. See [launch blockers](../release/launch-blockers.md).

## Data inventory

| Surface | Data and purpose | Lifetime and disclosure |
| --- | --- | --- |
| Auth | One of two synthetic phone numbers, OTP, registration proof, masked account label | Phone input and challenges live in memory. Persisted session storage contains fixture user ID, timestamps, mock UUID and registration marker. Logout clears the active session; registration marker remains in that tab. |
| Checkout | Recipient and shipping contact fields, delivery notes and selected destination | Form lives in memory across checkout steps. Reload or session change drops it. The URL uses a step or opaque attempt UUID. Payment fingerprint includes catalog, pricing and demo destination IDs. Stored order omits the recipient name, street, postcode, email and phone. |
| Orders/payment | Attempt UUID, mock owner ID when signed in, status, item snapshots and amounts | Stored in browser localStorage until site data is cleared. Demo account reads filter by owner. |
| Profile, address and review | Display name, address inputs, review rating and plain text | Session-keyed memory, cleared by reload or session change. |
| Contact and support | Contact details and message for validation. Ticket subject, related order ID and conversation. | Contact data resets after mock success. Ticket text only in session-bound memory. No real messages are sent. |
| Notifications | Category preferences and read timestamps keyed by user | Local storage until site data is cleared. Support read receipts are memory-only. |
| General preferences | Theme, anonymous cart quantities, coupon, wishlist and recent product IDs | Browser-retained convenience data. Cart and wishlist survive sign-out under the demo policy. |

The public privacy page describes the demo and asks users to use synthetic inputs. Approved retention, real contact channels, legal disclosures and telemetry redaction precede real data collection.

## Frontend review

- Checked React text rendering, no raw HTML render sites in application source, internal return URL allowlist, normalized input, storage decoders and account filters. There is no file upload surface.
- Checked source environment access. Site origin and index opt-in are build-time public settings. The known OTP is an intentional demo constant.
- Production responses declare frame denial, MIME sniffing protection and a referrer policy. CSP design requires the production asset origins and a tested strategy compatible with streaming and the theme bootstrap. HTTPS infrastructure owns HSTS after domain validation.
- The npm registry audit returned zero advisories at audit time. No dependencies were added or upgraded. Public package versions were submitted to the registry; no user or commerce data was transmitted.
- Retention for local mock orders and settlement markers is unbounded until browser clearing. Web Locks protect supported browsers against concurrent checkout settlement. Commercial payment deduplication and recovery need a transactional backend. The browser cart is shared across tabs/accounts, with a last-writer-wins policy for ordinary cart edits.

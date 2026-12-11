# Storefront architecture

KAIA is a Persian RTL App Router storefront. `app/` owns routes, layouts and metadata. `features/` owns business logic, presentation and mock data access. `components/` holds shared layout, UI and editorial primitives. `config/` holds demo policy, site metadata and auth constants. The local Vazir family, geometric brand marks and semantic colors follow [Visual Identity V2](design-system.md).

## Route inventory

| Next build mode | Routes | Data and interaction |
| --- | --- | --- |
| Static public | `/`, `/about`, `/collections`, `/contact`, `/support`, `/shipping`, `/returns`, `/privacy`, `/terms` | Server-rendered mock catalog, commerce policy or editorial content. Contact is a client form. |
| Static generated detail | `/products/[slug]`, `/collections/[slug]`, `/journal/[slug]` for known slugs | 12 products, 3 collections and 6 published articles. Product selection and gallery are client islands. The proxy checks detail slugs before streaming so unknown slugs return HTTP 404. |
| Dynamic | `/products` | The URL owns filtering, sort, list/grid and pagination. The server runs the catalog service and sends cards and filter options. |
| Partial prerendering | `/faq`, `/size-guide`, `/journal` | Static shell, runtime query-dependent fragment. |
| Static shell, client reads | `/cart`, `/checkout`, `/checkout/result`, `/auth` | Cart and checkout receive mock catalog projections. The checkout draft lives in memory and the payment result is resolved in the browser. Guest checkout has no login prerequisite. |
| Static shell, client auth | `/account`, `/account/{addresses,notifications,profile,reviews,settings,support,wishlist}` | Session guard, account-scoped stores and repositories. Personal data does not enter shared prerendered HTML. |
| Partial prerendering, client auth | `/account/orders`, `/account/orders/[orderId]`, `/account/support/new`, `/account/support/[ticketId]` | URL filters/IDs are inputs. Browser services resolve records for the active account. |
| Framework and proxy helpers | Three missing-detail pages, root 404, route/global error boundaries, `/icon.svg`, `/robots.txt`, `/sitemap.xml` | Crawler routes are static and reflect the deployment's build-time configuration. |

Public catalog and editorial responses can be cached in the future by canonical query and catalog revision. Session, cart with identity, payments, orders, support and other personal data require private or no-store responses when they move to the server.

## State ownership and lifetime

| State | Owner and source | Restore and reset |
| --- | --- | --- |
| Catalog and journal/FAQ filters | URL, parsed in route and feature services | Browser history owns reset and back/forward. |
| Theme | next-themes, `kaia-theme` | Dark on first visit. Light and system persist. |
| Cart | Zustand, versioned `kaia-cart` | Decoder supports unversioned, v0, v1 and v2 envelopes. The shared store reconciles cross-tab storage events. Checkout reads persisted state before payment. |
| Wishlist | Zustand, `kaia-wishlist` | Browser-owned across demo accounts. Malformed stored IDs are ignored, duplicates are removed. Logout preserves it and the cart. |
| Auth | Auth provider and `kaia-auth` in sessionStorage | Restored after hydration, rechecked on focus and visibility, expires after eight hours. Proofs and challenges live in memory. |
| Checkout, overlays, searches | Checkout draft is keyed to the active mock session. Overlays and search input are local client state. | Address and contact fields clear on reload/session change. Checkout session IDs are tab-local. |
| Orders/payment | Versioned `kaia-mock-checkout` | A paid attempt and snapshot share one local write. Receipt markers prevent repeated basket settlement. Account order reads filter by owner. |
| Profile, addresses, reviews, support | Account or feature state keyed by mock session | Memory-only edits clear at session change or reload. Fixtures are reconstructed. |
| Notifications | Account provider, per-user preferences and non-support receipts in localStorage | Support read receipts are memory-only. |
| Recently viewed | Local product IDs | Most recent eight. Shared browser data. |

## Boundaries and integration seams

A static import scan of 238 application TypeScript modules found 735 resolved local edges and zero cycles. The root layout stays server-rendered. It passes product IDs to shell counters, and the shared overlay loads mock catalog data in a lazy client module. Cart and checkout use route-level projections while pricing rules are shared through `products/pricing`, `cart/pricing`, `promotions/coupons` and `shipping/service`. Cart re-evaluation feeds checkout, and the accepted quote creates an immutable order snapshot.

Replace mock repositories and services at the seams in [the migration plan](backend/migration-plan.md). The lazy catalog import and the cart/checkout projections are transitional. Public and private data must be separated before introducing a real account API. Local browser locking coordinates supported demo browsers. Multi-device concurrency and ordering guarantees require a transactional backend.

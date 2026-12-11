<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## KAIA storefront conventions

- Keep storefront copy, accessibility labels and metadata in Persian. Use native RTL, CSS logical properties and Persian number formatting. Keep the original local Vazir font.
- Keep product, collection, cart, wishlist, search and theme concerns in their feature modules. Access mock data through server-side service functions and store money as numbers in toman.
- Start with Server Components. Scope Client Components and persistent state to the interactions that need them.
- Use Tailwind utilities for component styling wherever possible. Keep custom CSS for behavior that Tailwind utilities cannot express cleanly.
- Use semantic tokens in `styles/tokens.css` and follow KAIA Visual Identity V2 in `design/references/v2/`. Earlier references document existing functionality. Change art direction only with a design reference.
- KAIA is cinematic, premium, and minimal. Dark is the first-visit theme, champagne is its signature accent, and light and system preferences remain available.
- Use the shared geometric uppercase KAIA wordmark and mountain mark. Favor locally hosted mountain and nature editorial photography and keep the interface mobile-first.
- Extend the existing shared components rather than introducing a parallel design system. Follow [the design-system guide](docs/design-system.md) for new pages.
- Optimize local images with correctly sized sources and reserve dimensions. Preserve keyboard access, visible focus, contrast and reduced-motion behavior in both themes.
- Run `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build`, then verify changed UI in a browser at mobile and desktop widths.
- Treat `/products` query parameters as the source of truth for catalog state. Keep catalog filtering, sorting and pagination server-side.
- Keep changes within the current phase. Product, checkout, account, order and admin routes require explicit scope.
- Develop the admin panel in its own repository. This repository covers the storefront and customer account.
- Share pricing and stock rules across product, cart, checkout and order flows. Keep paid order snapshots independent of live catalog data.
- Validate URL, browser storage and future API data at their boundaries. Keep personal fields and free text out of persistent demo storage. Mock auth must stay scoped to the demo.
- Keep the backend in its own project. Use the storefront's service boundaries and [integration handoff](docs/backend/migration-plan.md) when connecting it.

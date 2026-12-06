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
- Use semantic tokens in `styles/tokens.css` and preserve the visual identity established by `design/references/`. Change art direction only with a design reference.
- Optimize local images with correctly sized sources and reserve dimensions. Preserve keyboard access, visible focus, contrast and reduced-motion behavior in both themes.
- Run `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build`, then verify changed UI in a browser at mobile and desktop widths.
- Treat `/products` query parameters as the source of truth for catalog state. Keep catalog filtering, sorting and pagination server-side.
- Keep changes within the current phase. Product, checkout, account, order and admin routes require explicit scope.

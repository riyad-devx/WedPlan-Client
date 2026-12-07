<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# wedplan-client

Next.js 16 App Router + React 19 + Tailwind v4 + shadcn (`base-nova`) + Better Auth on MongoDB.

## Commands

Package manager is npm (`package-lock.json`). Node 22+ required (`cn` declares `>=22`).

```bash
npm run dev        # next dev (Turbopack is the default, no flag needed)
npm run build      # next build
npm run lint       # bare `eslint` — lints the whole repo
npm run typecheck  # tsc --noEmit
npm run format     # prettier --write "**/*.{ts,tsx}" (only TS files)
```

There is no test runner, test script, or test directory. Do not invent one; verify changes with `lint` → `typecheck`, and `build` when routes/RSC boundaries change. Running `format` does not touch CSS, JSON, or Markdown.

## Repo layout

- `app/` — App Router routes; `app/layout.tsx` is the only layout, `app/page.tsx` the landing page.
- `components/ui/` — shadcn components (add with `npx shadcn@latest add <name>`).
- `lib/` — `auth.ts` (server), `auth-client.ts` (client), `utils.ts`.
- `@/*` maps to the repo root, so imports are `@/components/...`, `@/lib/...`.

## Non-obvious stack details

- **shadcn style is `base-nova`, built on `@base-ui/react`, not Radix.** Match existing `components/ui/button.tsx` primitives when adding components; Radix-based snippets will not fit.
- **`cn` comes from the `cn` package** (clsx + tailwind-merge replacement), re-exported by `@/lib/utils`. New code should import from `@/lib/utils`; `components/ui/button.tsx` imports from `"cn"` directly, which resolves to the same function.
- **Tailwind v4 is CSS-first: there is no `tailwind.config.*`.** Theme tokens live in `app/globals.css` as CSS variables in `:root` / `.dark` plus the `@theme inline` block. Add design tokens there, not in JS config.
- Prettier: no semicolons, double quotes, LF, 80 columns, `prettier-plugin-tailwindcss` sorting (`cn`/`cva` are configured as class functions). Let `npm run format` do class ordering.
- Next.js 16 specifics that differ from older training data: `params`/`searchParams`/`cookies()`/`headers()` are async; `middleware.ts` is replaced by `proxy.ts`; `next lint` was removed (use the ESLint CLI). Check `node_modules/next/dist/docs/` before relying on memory.

## Auth

Better Auth with the MongoDB adapter.

- Server config: `lib/auth.ts` — hardcodes `mongodb://localhost:27017`, database `wedplan-client`. A local MongoDB must be running; change the URI there, not via env.
- Client: `lib/auth-client.ts` (`signIn`, `signUp`, `useSession`).
- Route handler: `app/api/auth/[...all]/route.ts` (`toNextJsHandler(auth)`).

Required env in `.env` (gitignored, so a fresh clone needs it created):

```
BETTER_AUTH_SECRET=...
BETTER_AUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
```

`GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` are read unconditionally in `lib/auth.ts`; set them even if you only use email/password.

---
description: Data fetching conventions - fetch only in Server Components via helper functions in /data that wrap Drizzle queries
applyTo: "app/**/*.{ts,tsx},components/**/*.{ts,tsx},data/**/*.ts"
---

# Data Fetching Instructions

## Core rule

ALL data fetching in this app MUST be done in **Server Components**, and in no other way.

- Do NOT fetch data in Client Components (`"use client"`): no `useEffect` fetching, SWR, React Query, or `fetch` calls from the browser.
- Do NOT fetch data via Route Handlers (`app/**/route.ts`) or Server Actions for reading data. Route Handlers must not be used as a data-fetching layer for the UI.
- If a Client Component needs data, fetch it in a parent Server Component and pass it down as props.

## Helper functions in `/data`

- All database access lives in helper functions in the top-level `data/` directory (e.g. `data/links.ts`, `data/users.ts`), grouped by domain/entity.
- Helpers are plain async functions that wrap Drizzle ORM queries and return typed results. Give them clear names (`getLinksByUserId`, `getLinkBySlug`).
- Helpers MUST be called from Server Components (pages, layouts, and other async Server Components). Never call them from Client Components.
- Do NOT import `db` from `@/DB` (or `drizzle-orm` operators/schema) in anything under `app/` or `components/`. Only files in `data/` may import `db`, schema tables, and Drizzle operators (`eq`, `and`, ...).
- Do NOT use raw SQL (`sql` template, `db.execute`) in Server Components. If raw SQL is truly needed, it also lives inside a `data/` helper.
- Keep helpers focused on queries: no JSX, no UI logic, no reading of request/cookie/header state. Select only the columns needed.
- Add `import "server-only";` at the top of each file in `data/` so it can never be bundled into client code.

## Auth and data ownership

- Helpers that return user-owned data MUST take the `userId` as an argument and scope the query by it (`where(eq(table.userId, userId))`). Never accept a `userId` from client input.
- The Server Component gets the `userId` from Clerk via `await auth()` (see `auth.instructions.md`) and passes it to the helper. Do not call `auth()` inside `'use cache'` scopes; pass `userId` in as an argument.

## Example

```ts
// data/links.ts
import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/DB";
import { linksTable } from "@/DB/schema";

export async function getLinksByUserId(userId: string) {
  return db.select().from(linksTable).where(eq(linksTable.userId, userId));
}
```

```tsx
// app/dashboard/page.tsx (Server Component)
import { auth } from "@clerk/nextjs/server";
import { getLinksByUserId } from "@/data/links";

export default async function DashboardPage() {
  const { userId } = await auth.protect();
  const links = await getLinksByUserId(userId);
  // render with shadcn/ui components (see ui.instructions.md)
}
```

## Review checklist

Before finishing any change that touches data, confirm:

1. Data is fetched only in Server Components; no client-side fetching, and no Route Handlers used for reads.
2. All queries live in helpers in `data/`; nothing in `app/` or `components/` imports `db`, the schema, or Drizzle operators, or uses raw SQL.
3. Helpers are called only from Server Components, and `data/` files import `"server-only"`.
4. User-owned queries are scoped by the server-side Clerk `userId`.
5. `npm run lint` passes.

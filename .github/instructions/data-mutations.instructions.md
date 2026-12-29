---
description: Data mutation conventions - mutations only via typed, zod-validated Server Actions that call helper functions in /data wrapping Drizzle queries
applyTo: "app/**/*.{ts,tsx},components/**/*.{ts,tsx},data/**/*.ts"
---

# Data Mutation Instructions

## Core rule

ALL data mutations (insert, update, delete) in this app MUST be done via **Server Actions**, and in no other way.

- Do NOT mutate data via Route Handlers (`app/**/route.ts`), Server Components, or directly from Client Components.
- Server Actions are **called from Client Components** (`"use client"`), e.g. from form submit handlers, button `onClick` handlers, or `useTransition`.
- Reading data is a separate concern and follows `data-fetching.instructions.md`.

## Server Action files

- Put Server Actions in colocated `actions.ts` files next to the route that uses them (e.g. `app/dashboard/actions.ts`).
- Every action file starts with `"use server";` and exports only async functions.

## Strictly typed arguments

- Server Action parameters MUST have explicit, strict TypeScript types (e.g. `{ url: string; slug: string }`).
- Do NOT use the `FormData` type (or `unknown`/`any`) as a parameter type. Client Components build a typed object and pass it to the action.
- Infer the parameter type from the zod schema: `type CreateLinkInput = z.infer<typeof createLinkSchema>`.

## Validation with zod

- ALL data passed to a Server Action MUST be validated with **zod** inside the action, before any other logic. Treat arguments as untrusted input even though they are typed.
- Use `safeParse` and return a typed error result on failure; do not throw raw zod errors to the client.
- Define schemas next to the action (or in a shared `lib/validations/` file when reused by client-side form validation).

## Database access only via `/data` helpers

- Server Actions MUST call helper functions in the top-level `data/` directory (e.g. `data/links.ts`) to touch the database. These helpers wrap Drizzle ORM queries.
- Server Actions MUST NEVER run raw SQL (`sql` template, `db.execute`) and MUST NEVER interact with Drizzle directly: no importing `db` from `@/DB`, schema tables, or Drizzle operators (`eq`, `and`, ...) in action files.
- Mutation helpers are plain async functions with clear names (`insertLink`, `updateLink`, `deleteLink`), typed arguments, and typed return values. Each `data/` file starts with `import "server-only";`.

## Auth and data ownership

- Every Server Action MUST get the `userId` from Clerk via `await auth()` on the server (see `auth.instructions.md`) and reject the request if there is no user. Never accept a `userId` from client input.
- Pass the `userId` to the `data/` helper, and scope update/delete queries by it (`and(eq(table.id, id), eq(table.userId, userId))`) so users can only modify their own rows.

## Example

```ts
// data/links.ts
import "server-only";
import { and, eq } from "drizzle-orm";
import { db } from "@/DB";
import { linksTable } from "@/DB/schema";

export async function insertLink(userId: string, data: { url: string; slug: string }) {
  const [link] = await db.insert(linksTable).values({ ...data, userId }).returning();
  return link;
}

export async function deleteLink(userId: string, id: number) {
  await db.delete(linksTable).where(and(eq(linksTable.id, id), eq(linksTable.userId, userId)));
}
```

```ts
// app/dashboard/actions.ts
"use server";

import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import { insertLink } from "@/data/links";

const createLinkSchema = z.object({
  url: z.url(),
  slug: z.string().min(1).max(50),
});

type CreateLinkInput = z.infer<typeof createLinkSchema>;

export async function createLink(input: CreateLinkInput) {
  const { userId } = await auth();
  if (!userId) return { success: false as const, error: "Unauthorized" };

  const parsed = createLinkSchema.safeParse(input);
  if (!parsed.success) return { success: false as const, error: "Invalid input" };

  const link = await insertLink(userId, parsed.data);
  return { success: true as const, link };
}
```

```tsx
// app/dashboard/create-link-form.tsx (Client Component)
"use client";

import { createLink } from "./actions";

// build a typed object and call: await createLink({ url, slug });
// render with shadcn/ui components (see ui.instructions.md)
```

## Review checklist

Before finishing any change that mutates data, confirm:

1. Mutations happen only in Server Actions, called from Client Components; no Route Handlers or Server Components mutate data.
2. Action parameters are strictly typed (no `FormData`, `any`, or `unknown`) and the type is inferred from the zod schema.
3. Arguments are validated with zod (`safeParse`) at the start of the action.
4. Actions never import `db`, schema, or Drizzle operators and never run raw SQL; all DB work goes through `data/` helpers.
5. The `userId` comes from Clerk on the server, and update/delete queries are scoped by it.
6. `npm run lint` passes.

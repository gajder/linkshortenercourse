---
description: Auth conventions - all authentication and authorization is handled exclusively by Clerk
applyTo: "app/**/*.{ts,tsx},components/**/*.{ts,tsx},lib/**/*.ts,proxy.ts,middleware.ts"
---

# Auth Instructions (Clerk)

## Core rule

ALL authentication and authorization in this app is handled by **Clerk** (`@clerk/nextjs`). Auth MUST NOT be handled any other way.

- Do NOT implement custom auth: no hand-rolled sessions, cookies, JWT issuing/verification, password handling, login/signup forms, OAuth flows, or API-key/basic auth for users.
- Do NOT add other auth libraries (NextAuth/Auth.js, Better Auth, Lucia, Supabase Auth, Firebase Auth, `jsonwebtoken`, etc.).
- Use Clerk's prebuilt components (`SignInButton`, `SignUpButton`, `UserButton`, `SignIn`, `SignUp`, `Show`) for auth UI, composed within the shadcn/ui rules in `ui.instructions.md`. Do not build custom sign-in/sign-up forms.
- Secrets (`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`) live in environment variables only. Never hard-code or commit them.

## Always consult the Clerk skill

Any time Clerk-related code needs to be written or changed, first read the `clerk-nextjs-patterns` skill (`.agents/skills/clerk-nextjs-patterns/SKILL.md` and its `references/*.md`) and follow it. Do not write Clerk code from memory; the installed SDK (`@clerk/nextjs` v7, Core 3) and Next.js version have breaking changes versus older patterns.

## Current setup

- `<ClerkProvider>` wraps the app in `app/layout.tsx`.
- `proxy.ts` (Next.js 16 replacement for `middleware.ts`) exports a **bare** `clerkMiddleware()`. Keep it bare.
- Conditional UI uses `<Show when="signed-in">` / `<Show when="signed-out">` (not the legacy `SignedIn` / `SignedOut`).

## Rules

- **Server vs client**: on the server use `await auth()` from `@clerk/nextjs/server` (always `await`); on the client use hooks like `useAuth()` from `@clerk/nextjs`. Never mix them.
- **Route protection**: call `await auth.protect()` (or check `isAuthenticated` / `userId` from `await auth()`) inside each page, Route Handler, and Server Action. Do NOT use `createRouteMatcher` (deprecated in `@clerk/nextjs` 7) and do not put route protection logic in `proxy.ts`.
- **Server Actions and mutations**: always check `auth()` at the start of the action and reject unauthenticated calls before touching data.
- **API/Route Handlers**: return `401` when not signed in and `403` when signed in without permission.
- **Data ownership**: always scope queries and mutations by the Clerk `userId` from `auth()`. Never trust a `userId` supplied by the client (params, body, form fields).
- **Authorization**: prefer `has({ permission })` / `<Show when={{ permission }}>` over role checks; use roles sparingly.
- **Cache Components**: wrap `<Show>` in Server Components and any Server Component calling `auth()` / `currentUser()` in `<Suspense>`. Never call `auth()` inside `'use cache'`; read `userId` outside and pass it in as an argument so it is part of the cache key.
- **Client Components** that use Clerk hooks need `"use client"`; keep auth checks in Server Components where possible.
- Next.js has breaking changes in this repo. Check `node_modules/next/dist/docs/` before writing Next.js-specific auth code (e.g. `proxy.ts`, caching).

## Review checklist

Before finishing any auth-related change, confirm:

1. All auth goes through Clerk; no custom session/JWT/password/login code and no other auth library was added.
2. The `clerk-nextjs-patterns` skill was consulted for every piece of Clerk code.
3. Every protected page, Route Handler, and Server Action checks auth itself; `proxy.ts` is still a bare `clerkMiddleware()`.
4. Data access is scoped by the server-side Clerk `userId`.
5. `await` is used with `auth()`, and auth reads are inside `<Suspense>` where required.
6. `npm run lint` passes.

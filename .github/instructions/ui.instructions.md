---
description: UI conventions - all UI must be built with shadcn/ui components
applyTo: "app/**/*.tsx,components/**/*.tsx,app/globals.css"
---

# UI Instructions (shadcn/ui)

## Core rule

All UI in this app MUST be built with shadcn/ui components. Do NOT create custom components unless absolutely necessary.

- Before writing any UI, check whether a shadcn component (or a composition of several) covers the need. Search with `npx shadcn@latest search @shadcn -q "<term>"`.
- Compose, don't reinvent: settings page = `Tabs` + `Card` + form controls; list/dashboard = `Card` + `Table` + `Badge`.
- A custom component is allowed only when no shadcn component or composition can do the job. Keep it minimal, build it from shadcn primitives, and place it in `components/` (never in `components/ui/`, which is reserved for shadcn-generated files).
- Always consult the `shadcn` skill (`.agents/skills/shadcn/SKILL.md` and its `rules/*.md`) for current usage. Run `npx shadcn@latest docs <component>` and read the docs before using or fixing a component, rather than guessing the API.

## Project setup (from `components.json` / `npx shadcn@latest info`)

- Style `base-nova`, base **`base`** (Base UI, not Radix), Tailwind v4, icon library **`lucide`** (`lucide-react`), RSC enabled.
- Aliases: `@/components`, `@/components/ui`, `@/lib/utils` (`cn`), `@/hooks`. Always import via these aliases.
- Global CSS and theme variables live in `app/globals.css`. Edit that file; never create another CSS file for theming.
- Installed components live in `components/ui/`. Check that directory before adding; don't re-add or import components that are not installed.
- Because the base is `base`, custom triggers use the `render` prop, **not** `asChild`. See `.agents/skills/shadcn/rules/base-vs-radix.md`.
- Toasts use the `toast` component for Base UI (`toast.add()`), not `sonner`.
- Files using hooks, event handlers, or browser APIs need `"use client"`; keep pages and layouts as Server Components where possible.

## Adding components

- Add with the CLI: `npx shadcn@latest add <component>`. Preview with `--dry-run` / `--diff`. Never use `--overwrite` without explicit approval.
- Never hand-write or copy shadcn component source from the web; use the CLI.
- After adding, read the generated file and verify imports, composition, and icon library.
- Only use the `@shadcn` registry unless the user names another one; ask if a different registry is needed.
- Do not edit files in `components/ui/` except to apply deliberate theme/variant changes the user requested.

## Styling

- Use built-in variants first (`variant="outline"`, `size="sm"`).
- Use semantic color tokens (`bg-primary`, `text-muted-foreground`, `bg-background`). Never raw colors like `bg-blue-500`, and no manual `dark:` color overrides.
- `className` is for layout only (spacing, width, positioning); do not override component colors or typography.
- No `space-x-*` / `space-y-*`: use `flex` + `gap-*` (`flex flex-col gap-4`).
- Use `size-*` when width equals height; use `truncate` shorthand.
- Use `cn()` from `@/lib/utils` for conditional classes.
- No manual `z-index` on overlays (Dialog, Sheet, Popover, etc.).

## Composition rules

- Forms: `FieldGroup` + `Field` + `FieldLabel` (+ `FieldDescription`/`FieldError`). Never `div` + `space-y-*` for form layout. Validation: `data-invalid` on `Field`, `aria-invalid` on the control.
- Group related checkboxes/radios in `FieldSet` + `FieldLegend`. Use `InputGroup` + `InputGroupInput`/`InputGroupAddon` for inputs with buttons/adornments.
- Items go inside their group: `SelectItem` in `SelectGroup`, `DropdownMenuItem` in `DropdownMenuGroup`, `CommandItem` in `CommandGroup`.
- `Dialog`, `Sheet`, `Drawer` always include a Title (`className="sr-only"` if hidden). Use `AlertDialog` for destructive confirmations.
- Cards use the full structure: `CardHeader` / `CardTitle` / `CardDescription` / `CardContent` / `CardFooter`.
- `TabsTrigger` must be inside `TabsList`. `Avatar` always has `AvatarFallback`.
- Replace custom markup with components: callouts → `Alert`, empty states → `Empty`, dividers → `Separator`, loading placeholders → `Skeleton`, status/labels → `Badge`, tabular data → `Table`.
- Buttons have no loading prop: compose `Spinner` + `data-icon` + `disabled`.
- 2-7 option sets use `ToggleGroup`, not looped `Button`s with manual active state.

## Icons

- Use `lucide-react` icons only.
- Inside `Button`, set `data-icon="inline-start"` or `"inline-end"` on the icon.
- No sizing classes (`size-4`, `w-4 h-4`) on icons inside shadcn components.
- Pass icons as component objects (`icon={CheckIcon}`), never as string keys.

## Review checklist

Before finishing any UI change, confirm:

1. No new custom component was created where a shadcn component or composition would work.
2. All shadcn components used are installed in `components/ui/` and imported via `@/components/ui/...`.
3. No raw colors, `space-*` utilities, or sizing classes on icons.
4. Forms use `FieldGroup`/`Field`; overlays have Titles; groups wrap their items.
5. `npm run lint` passes.

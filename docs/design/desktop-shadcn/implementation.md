# Desktop shadcn/ui implementation plan

Status: draft, 2026-12-29, branch `feature/desktop-shadcn-design-tokens`. `tokens.md` in this folder is the contract (token values, component mapping in its section 3); this file fixes the order of work, the files each step touches, and the gate each step must pass before it merges.

Scope: `apps/desktop/src`. One source tree builds the Windows, macOS, and Linux apps and the browser build that Playwright drives (`bun desktop:web`, Vite on `http://localhost:5173`, strict port), so every phase changes all four targets together. Windows-specific steps are collected in section 9.

Line numbers below were read on 2026-12-29 at commit 7fc8c9b92.

## 1. Invariants

A phase that breaks one of these is not done.

- Colors come from the tokens in `tokens.md` section 2 through the `hsl(var(--x))` theme in `apps/desktop/tailwind.config.js`. No phase redefines a token or writes a resolved color. The four closed places that hold raw hex stay closed (`tokens.md` section 2.1).
- Playwright handles stay on the replaced components: `data-sidebar-item`, `data-view`, `data-task-id`, `data-project-navigation-item`, `data-project-id`, `data-settings-key`, `data-main-content`, `data-sandbox-banner`, and `?view=<id>`. `e2e/` has 76 specs; `docs/feature-map/desktop.md` lists the handles; `bun run docs:check-feature-map` (`scripts/check-feature-map.ts`, also run by `bun run governance`) fails when a listed selector disappears from the source.
- Keyboard context keeps working. `apps/desktop/src/contexts/keybinding-context.tsx` treats `[role="dialog"][aria-modal="true"]` as "a modal is open" (line 125) and `isEditableTarget` (lines 116 to 121) excludes `input`, `textarea`, `select`, `contenteditable`, and `[role="textbox"]` from list shortcuts. `hooks/use-menu-keyboard.ts` handles arrow keys and Escape in menus. `lib/ime.ts` `isImeComposing` guards Enter and Escape during IME composition. `e2e/keyboard-ui-compat.spec.ts`, `e2e/keyboard-reorder.spec.ts`, `e2e/keyboard-multi-select.spec.ts`, and `e2e/right-click-menus.spec.ts` cover them.
- Native inputs stay where tests or the platform depend on them: row checkboxes in task lists, `type=date`, `type=time`, the Quick Add Project section `<select>` (`docs/feature-map/desktop.md` line 92), the Projects Tag filter, and the Waiting For person selector (section 6).
- Repo rules per phase: no explanatory comments in source files (`bun run lint:comments`, `scripts/ci/check_comments.py`), no AI attribution in commits or PRs, Conventional Commits, one branch `feature/desktop-shadcn-<phase>` and one PR per phase, merged in the order below.

## 2. Phase 0: token file, Tailwind config, `components.json`

No component changes. The build output must look the same as before this phase.

### 2.1 Token file

- Create `apps/desktop/src/tokens.css` with the content of `index.css` lines 6 to 585: the first `@layer base` block holding `:root`, `.dark`, and the eight `:root.theme-*` blocks. Keep the `@layer base` wrapper and the channel form (`217 91% 50%`).
- Add `--radius: 0.5rem;` to `:root` in `tokens.css`. It is not theme-dependent, so it appears once.
- `index.css` line 1 becomes `@import "./tokens.css";`, then the three `@tailwind` directives follow. The `@import` has to be the first statement: Vite inlines it with postcss-import before Tailwind runs, and postcss-import rejects an `@import` that follows another statement.
- Both entry points import `index.css` (`src/main.tsx` line 7, `src/data-folder/main.tsx` line 5). Nothing else moves.
- `docs/design/desktop-shadcn/tokens.css` is the design mirror in `hsl()` form. Update it in the same commit.

### 2.2 Tailwind config

Changes to `apps/desktop/tailwind.config.js`:

- `plugins: [require('tailwindcss-animate')]`. Every shadcn component with an open and closed state (Dialog, Select, Popover, DropdownMenu, ContextMenu, Tooltip) uses its `animate-in`, `fade-in`, `zoom-in`, and `slide-in-from-*` utilities. Install it as a devDependency of `apps/desktop`.
- `theme.extend.borderRadius`: `lg: 'var(--radius)'`, `md: 'calc(var(--radius) - 2px)'`, `sm: 'calc(var(--radius) - 4px)'`. With `--radius: 0.5rem` these resolve to 8, 6, and 4 px, which are the Tailwind defaults the app uses today (`tokens.md` section 2.2: controls `rounded-md`, dialogs `rounded-xl`).
- `colors['status-archived']: 'hsl(var(--status-archived))'`. `success`, `warning`, `info`, and their `-foreground` pairs are already mapped (lines 28 to 35).
- `keyframes` and `animation` entries only when a migrated component needs them. The components in `tokens.md` section 3 use none beyond `tailwindcss-animate`; Accordion, the one that does, is not in the mapping.
- `content` already covers `./src/**/*.{js,ts,jsx,tsx}`, so generated files under `src/components/shadcn/` are scanned.
- `darkMode: 'class'` stays; `lib/theme.ts` toggles `.dark` and one `theme-*` class on `<html>`.

### 2.3 `components.json` and output path

Write `apps/desktop/components.json` and run the CLI from `apps/desktop`, because the CLI reads the file from the working directory and `tailwind.config.js` lives there:

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": false,
  "tsx": true,
  "tailwind": {
    "config": "tailwind.config.js",
    "css": "src/index.css",
    "baseColor": "neutral",
    "cssVariables": true,
    "prefix": ""
  },
  "iconLibrary": "lucide",
  "aliases": {
    "components": "@/components/shadcn",
    "utils": "@/lib/utils",
    "ui": "@/components/shadcn",
    "lib": "@/lib",
    "hooks": "@/hooks"
  }
}
```

- `cssVariables: true` keeps the registry's Tailwind 3 variants (`bg-primary`, `text-muted-foreground`). `baseColor` is ignored when every variable is already defined.
- `aliases.utils` points at `src/lib/utils.ts`, which already exports `cn` (clsx + tailwind-merge). `@/` is mapped in `apps/desktop/tsconfig.json` and `apps/desktop/vite.config.ts` line 12; Vitest runs on the same Vite config, so tests resolve it too.
- `aliases.ui` is `@/components/shadcn`, not the default `@/components/ui`. The registry writes kebab-case file names (`button.tsx`, `dialog.tsx`, `switch.tsx`); `src/components/ui/` already holds `Button.tsx`, `Dialog.tsx`, and `Switch.tsx`. NTFS and default APFS treat those as the same name, so the CLI would overwrite or refuse, while Linux CI (case-sensitive ext4) would not catch a mistake made the other way round.
- `iconLibrary: "lucide"` matches the installed `lucide-react` ^0.344.0 and stops the CLI's prompt. If a generated component imports an icon that 0.344 lacks, swap the import to an existing icon; a lucide upgrade is its own PR.
- Command per component: `cd apps/desktop && bunx shadcn@latest add <name>`. `bunx shadcn@latest info` in the same directory must print the Tailwind 3 config path before the first `add`.
- Add dependencies per phase, not all at once: `class-variance-authority` and `@radix-ui/react-slot` with Button (phase 1), `@radix-ui/react-dialog` (phase 2), and so on. Section 9 covers the Windows install sequence. `apps/desktop/vite.config.ts` line 57 already sends `@radix-ui` imports to the `radix-vendor` chunk; `bun.lock` has no `@radix-ui` package today, so that chunk is empty until phase 1.

### 2.4 Phase 0 gate

1. Before the change, capture the running web build in all ten themes: a Playwright script with a fixed 1280×800 viewport, `seedTheme` from `e2e/seed.ts` for each of `light`, `dark`, `eink`, `nord`, `catppuccin-macchiato`, `dracula`, `gruvbox-light`, `gruvbox-dark`, `oled`, `sepia`, on `/?view=agenda`, `/?view=inbox`, and `/?view=settings`. Store the 30 PNGs under `docs/design/desktop-shadcn/previews/baseline/`.
2. After the change, capture the same 30 and compare pixel by pixel. Any difference is a bug in this phase.
3. `bun run typecheck:desktop`, `bun run lint:desktop`, `bun run lint:comments`, `bun desktop:web:build`, `bun run --filter mindwtr test`.
4. `bun run test:e2e e2e/app.spec.ts e2e/a11y.spec.ts e2e/list-density-layout.spec.ts`.

The mode strings are the `desktop: true` keys of `THEME_DESCRIPTORS` in `packages/core/src/theme-scheme.ts` (lines 24 to 38), stored in localStorage key `mindwtr-theme` (`apps/desktop/src/lib/theme.ts` line 29). `e2e/reference.spec.ts` line 83 shows the `seedTheme` call.

## 3. Phase 1: Button

783 `<Button` usages go through `components/ui/Button.tsx`. None of them changes.

- `bunx shadcn@latest add button` writes `src/components/shadcn/button.tsx` (`buttonVariants` built with `class-variance-authority`, `asChild` through `Slot`).
- Edit the generated file once so its classes match `tokens.md` section 2.2, and record the edits in the PR. A later `add button --overwrite` discards them.
  - `secondary`: `bg-muted text-foreground hover:bg-muted/80` (the registry uses `bg-secondary text-secondary-foreground`; the app's secondary button has always been muted).
  - `outline`: `border-border bg-card` (the registry uses `border-input bg-background`).
  - Sizes: `xs h-7 px-2 text-xs`, `sm h-8 px-2.5 text-xs`, `md h-9 px-3 text-sm`, `lg h-10 px-5 text-sm`, `icon h-9 w-9`, `icon-sm h-7 w-7` (the registry's `default` is `h-9 px-4 py-2`, four pixels wider than `md` today).
  - Add the `destructive-ghost` variant: `text-destructive hover:bg-destructive/10`.
- `components/ui/Button.tsx` keeps its exports (`ButtonVariant`, `ButtonSize`, `ButtonProps`, `Button`) and renders `cn(buttonVariants({ variant, size }), className)`; `primary` maps to `default`. `loading`, `fullWidth`, `leadingIcon`, and `trailingIcon` stay local props on the same element. Rewriting 783 imports to `@/components/shadcn/button` gains nothing and hides the real diff.
- `Button.test.tsx` stays. Add two cases: `primary` and `default` produce the same class string; `asChild` puts the classes on the child element.
- `TaskItem.tsx` renders three `Button`s per row (lines with `<Button`), so `bun run test:perf` is part of this gate: ListView and TimelineView with 5000 rows must render within 500 ms.

Gate: phase 0 commands, `bun run test:perf`, and `bun run test:e2e e2e/app.spec.ts e2e/a11y.spec.ts e2e/ui-simplification.spec.ts e2e/task-editor-side-pane.spec.ts`.

## 4. Phase 2: Dialog

95 `Dialog` usages go through `components/ui/Dialog.tsx`; eight other sites set `role="dialog"` by hand. Dependency: `@radix-ui/react-dialog`.

- Keep the `DialogProps` surface (`onClose`, `labelledBy`, `describedBy`, `label`, `placement`, `overlayClassName`, `panelClassName`, `closeOnBackdrop`, `closeOnEscape`, `panelRef`, `onKeyDown`) and reimplement it on `Dialog.Root`, `Portal`, `Overlay`, and `Content`. Radix Content renders `role="dialog"` with `aria-modal="true"`, so the keybinding-context check (line 125), `ModalPortal.test.tsx`, and the `closest('[role="dialog"]')` calls in `TaskItem.tsx` (lines 1520 and 1567) keep working.
- Behavior mapping:
  - `onClose`: `Root` controlled open, `onOpenChange(false)` calls it.
  - `label`: render `DialogTitle` with `sr-only`. `labelledBy` and `describedBy`: pass through as `aria-labelledby` and `aria-describedby` on Content. Radix logs a console warning when Content has no title; every path must supply one.
  - `closeOnBackdrop`: `onInteractOutside` with `preventDefault` when false. Radix dismisses on `pointerdown` outside the content, which is the existing rule that the press must start on the backdrop (`Dialog.tsx` line 57), so the `pressStartedOnBackdrop` ref is not needed.
  - `closeOnEscape` and IME: `onEscapeKeyDown` calls `preventDefault` when `closeOnEscape` is false or when `isImeComposing(event)` is true.
  - `placement: 'top'`: `items-start` on the overlay flex instead of `items-center`.
  - Focus: Radix focuses the first focusable element on open; the current code focuses the panel and then the first element (lines 69 to 70). Quick Add expects the title input to have focus; `QuickAddModal.test.tsx` and `e2e/quick-add-one-task.spec.ts` are the check.
- Radix modal dialogs set `aria-hidden` on everything outside the portal and block pointer events there. List every `createPortal` site under `src/` (`grep -rn "createPortal" apps/desktop/src`) and for each one that can be open while a dialog is open (toasts with Undo after filing an Inbox item, `ContextualHelp`, autocomplete lists), verify in the browser build that it stays visible and clickable. A toast that is `aria-hidden` while a dialog is open is a defect of this phase.
- The hand-rolled sites migrate in the same phase, one commit each: `TimelineView.tsx` line 1230, `TaskQuickActionMenu.tsx` line 1345, `TaskEditorFieldRow.tsx` line 310, `AppLockGate.tsx` line 176. Each keeps `role="dialog"` and its current `aria-label`. The four `role="dialog"` strings in test files are mocks and stay.

Gate: phase 0 commands, `bun --cwd apps/desktop test src/components/ui/Dialog.test.tsx src/contexts/keybinding-context.test.tsx src/components/QuickAddModal.test.tsx src/components/ModalPortal.test.tsx`, and `bun run test:e2e e2e/task-editor-sections.spec.ts e2e/clarify.spec.ts e2e/keyboard-ui-compat.spec.ts e2e/sandbox.spec.ts e2e/onboarding.spec.ts e2e/a11y.spec.ts`.

## 5. Phase 3: Switch, menus, popovers, tabs, tooltip

### 5.1 Switch

`components/ui/Switch.tsx` renders `<button role="switch" aria-checked>` (lines 23 to 28). Radix `Switch.Root` renders the same roles plus `data-state`, and its callback is also named `onCheckedChange`, so the 57 call sites and every `getByRole('switch')` query keep working. Replace the element inside the wrapper; keep `Switch.test.tsx`.

### 5.2 DropdownMenu and ContextMenu

44 hand-rolled `role="menu*"` sites. Dependencies: `@radix-ui/react-dropdown-menu`, `@radix-ui/react-context-menu`.

- Radix handles arrow keys, Home, End, typeahead, and Escape. `hooks/use-menu-keyboard.ts` must not be attached to a Radix `Content`, or Escape runs twice. Remove the hook at each migrated site.
- Vim `j`, `k`, and `Enter` inside menus come from `keybinding-context.tsx`; keep that path. Radix `Content` is a portal with `role="menu"`, not a modal dialog, so the context keeps receiving its keys as today.
- Order: small dropdowns in `components/views/settings` first, then `ContextualHelp` and the view toolbars, then `TaskQuickActionMenu.tsx` (1345 lines and up) last. One commit per site group.
- Check the context menu's anchor and `data-*` attributes survive: `e2e/right-click-menus.spec.ts` and the four `e2e/task-menu-*.spec.ts` files.

### 5.3 Popover and Command

Seven combobox popovers, the token autocomplete in `AutocompleteTextInput`, and GlobalSearch. Dependency: `@radix-ui/react-popover`; `Command` only if GlobalSearch moves to it. Radix Popover is not modal and does not change what the keybinding context sees, so the risk here is focus and IME in `AutocompleteTextInput`, not shortcuts. Check `e2e/quick-add-one-task.spec.ts`, `e2e/task-menu-contexts.spec.ts`, `e2e/global-search-highlights.spec.ts`.

### 5.4 Tabs

Three raw `role="tab*"` sites in the History view (Done and Archived tabs). Radix `Tabs` keeps the roles and `aria-selected`; no `data-*` changes.

### 5.5 Tooltip

`ContextualHelp.tsx` is the single `Tooltip` site. Content is portaled with `role="tooltip"`.

Gate: phase 0 commands, `bun run test:perf`, `bun run test:e2e e2e/right-click-menus.spec.ts e2e/task-menu-checklist.spec.ts e2e/task-menu-contexts.spec.ts e2e/task-menu-dates.spec.ts e2e/task-menu-project-create.spec.ts e2e/task-copy-title.spec.ts e2e/keyboard-ui-compat.spec.ts e2e/a11y.spec.ts`.

## 6. Phase 4: Select

76 native `<select>` elements. Dependency: `@radix-ui/react-select`. This is the only phase where call sites and specs change together.

- Radix Select renders `<button role="combobox">` plus a portal with `role="listbox"` and `[role="option"]`. `page.selectOption()` (19 calls in 12 specs) fails on it; each call becomes a click on the trigger followed by `getByRole('option', { name })`.
- Keyboard first. `isEditableTarget` excludes `input`, `textarea`, `select`; a `<button role="combobox">` is not excluded, so `j`, `k`, `x`, and `a` would move the list behind a focused Select trigger, and the same while its listbox is open (the modal check only matches `[role="dialog"][aria-modal="true"]`). Before the first `<select>` moves, extend `isEditableTarget` with `[role="combobox"]` and the modal check with `[role="listbox"]`, add cases to `keybinding-context.test.tsx`, and run `e2e/keyboard-ui-compat.spec.ts` (11 role queries) and `e2e/someday-sections.spec.ts` (11).
- Stays native: the Projects Tag filter and the Waiting For person selector (`tokens.md` section 3), the Quick Add Project section select (`docs/feature-map/desktop.md` line 92: it must not be cut off in the small global window), and every `type=date` and `type=time` input.
- Order: settings selects behind `data-settings-key` rows, then task editor fields (`e2e/task-menu-dates.spec.ts` has 15 role queries), then list filters.

Gate: phase 0 commands, the full `bun run test:e2e`, and `bun run docs:check-feature-map`.

## 7. Phase 5: Input, Textarea, Badge

- `bunx shadcn@latest add input textarea` writes `input.tsx` and `textarea.tsx`. 131 hand-classed `<input>` and 12 `<textarea>` sites migrate by folder in one commit each: `components/views/settings`, `components/Task`, then `QuickAddModal.tsx` and the rest. `DateField`, `TimeInput`, `AutosizeTextarea`, and `AutocompleteTextInput` stay the public wrappers and switch their inner element.
- `Badge`: `lib/status-colors.ts` `STATUS_PILL_CLASSES` becomes `badge` variants, one per `--status-<id>` at the 14 % tint and one per `--badge-*` pair. `status-archived` is in the Tailwind theme since phase 0. This step is optional; the pill classes work today.

Gate: phase 0 commands, the full `bun run test:e2e`, `bun run test:perf`.

## 8. Gate commands

| Gate | Command | Run in |
| --- | --- | --- |
| Typecheck | `bun run typecheck:desktop` | every phase |
| Lint | `bun run lint:desktop` | every phase |
| Comments | `bun run lint:comments` | every phase |
| Unit tests with the CI coverage thresholds | `bun run --filter mindwtr test -- --coverage --coverage.thresholds.lines=50 --coverage.thresholds.statements=50 --coverage.thresholds.functions=45 --coverage.thresholds.branches=50` (`.github/workflows/ci.yml` line 330) | every phase |
| Performance budget | `bun run test:perf` | phases 0 to 5 |
| Feature map | `bun run docs:check-feature-map` | every phase |
| Web build | `bun desktop:web:build` | phase 0 onward |
| Playwright subset | `bun run test:e2e <spec files>` | per phase |
| Playwright full | `bun run test:e2e` | before each merge |

`bun run verify` runs everything except Playwright and the perf budget; `scripts/ci/check-bun-version.sh` inside it requires Bun 1.4.5 (`.bun-version`).

## 9. Windows checklist

1. Dependency installs. `scripts/ci/prepare-windows-bun-install.js` removes the `query-string@7.1.3` entry from `patchedDependencies` in `package.json` and `bun.lock` because Bun's automatic patching fails on Windows; the mobile postinstall applies the same patch. Sequence for any phase that changes dependencies: run the script, run `bun install` (without `--frozen-lockfile`), then put the two removed lines back (`git diff` shows both) and commit `package.json` and `bun.lock` together. CI's `bun install --frozen-lockfile` on Linux fails when the two files disagree. Doing dependency changes on Linux or macOS avoids the manual step.
2. File-name collision between `components/ui/*.tsx` and the registry's kebab-case output (section 2.3).
3. Fonts. The mockups use Inter (OpenPencil's fallback, `tokens.md` section 4); the app uses the system stack, which is Segoe UI on Windows. Judge density and line wrapping in the Windows app, not in the mockups.
4. Native-only windows. `src/data-folder/main.tsx` imports the same `index.css`, and the global Quick Add window (`?quickAddWindow=1`) runs the same components. Playwright never opens either, so open each once in `bun desktop:dev` on Windows at the end of every phase.
5. PowerShell 5 has no heredoc and strips quotes from native arguments; write JSON for the CLI and scripts to a file instead of passing it inline.

## 10. Risks

| Risk | Phase | Handling |
| --- | --- | --- |
| `@import` after `@tailwind` is rejected by postcss-import | 0 | `@import` on line 1 of `index.css` (section 2.1) |
| Registry output collides with `components/ui/*.tsx` on NTFS and APFS; Linux CI cannot see it | 0 | `aliases.ui: @/components/shadcn` |
| A dependency change on Windows drops the `query-string` patch entry from the lockfile | any | section 9 item 1 |
| Radix modal dialogs hide every portal outside the dialog (toasts, help popovers) | 2 | inventory `createPortal` sites; test toasts during Quick Add and Inbox processing |
| Open-focus lands on a different element than today | 2 | `QuickAddModal.test.tsx`, `e2e/quick-add-one-task.spec.ts` |
| Radix Select trigger is not treated as editable by `isEditableTarget` | 4 | extend the check before the first migration; unit and e2e keyboard specs |
| `selectOption` fails on Radix Select (19 calls) | 4 | rewrite to trigger click plus `getByRole('option')` |
| A token missing from one of the ten theme blocks shows light values in a dark theme | all | `tokens.md` Appendix A matrix; the 30-screenshot comparison per phase |
| Theme rules in `index.css` (`.theme-eink`, `prefers-contrast: more`, `prefers-reduced-motion`) are written against today's class names | 1 to 5 | open every migrated component state in `theme-eink` and with `page.emulateMedia({ contrast: 'more' })` |
| Generated components add untested code and move coverage below the CI thresholds | 1 to 5 | keep the thresholds from `ci.yml` line 330; test each generated file's local edits |
| A generated component imports an icon missing from lucide-react 0.344 | any | swap the import; upgrade lucide in its own PR |

## 11. Rollback

Each phase merges as one PR after the previous one is in `main`. Reverting the phase's merge commit undoes it. Phase 0's revert restores `index.css` and removes `tokens.css` and `components.json`. Phases 1 to 3 and 5 keep every call site unchanged behind the `components/ui` wrappers, so their revert is the PR diff. Phase 4 rewrites specs and call sites; both live in the same PR, so the same revert covers them.

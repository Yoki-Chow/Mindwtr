# Desktop design tokens for the shadcn/ui migration

Status: draft, 2026-12-29, branch `feature/desktop-shadcn-design-tokens`. Confirmed items are marked; everything else is a proposal.

Scope: `apps/desktop/src` only. The tokens mirror what `apps/desktop/src/index.css` ships today so the migration to shadcn/ui changes components, not colors, typography, or density.

## 1. Files in this folder

| File | Role |
| --- | --- |
| `tokens.css` | Snapshot of every theme block in `apps/desktop/src/index.css` (`:root`, `.dark`, eight `:root.theme-*` blocks), with each `H S% L%` channel triplet wrapped in `hsl()` so OpenPencil can import the values as named color variables. The app keeps the channel form; see section 2.1. |
| `desktop-shadcn.fig` | OpenPencil document: five frames (`focus`, `settings`, `task-editor`, `quick-add`, `components`), ten component sets, and a `Theme` variable collection with the ten modes from section 2.4. |
| `mockups/desktop-shadcn.html` | Source of the `.fig`. Plain HTML and CSS that use only the tokens in `tokens.css`. |
| `previews/*.png` | Raster export of each frame, light mode. |

Regenerate the `.fig` after editing the HTML or `tokens.css` (OpenPencil 0.18 CLI, `@open-pencil/cli`):

```sh
openpencil import mockups/desktop-shadcn.html --css tokens.css --variables \
  --modes '[{"name":"Light"},{"name":"Dark","rootAttributes":{"class":"dark"}},{"name":"E-ink","rootAttributes":{"class":"theme-eink"}},{"name":"Nord","rootAttributes":{"class":"theme-nord"}},{"name":"Catppuccin Macchiato","rootAttributes":{"class":"theme-catppuccin-macchiato"}},{"name":"Dracula","rootAttributes":{"class":"theme-dracula"}},{"name":"Gruvbox Light","rootAttributes":{"class":"theme-gruvbox-light"}},{"name":"Gruvbox Dark","rootAttributes":{"class":"theme-gruvbox-dark"}},{"name":"OLED","rootAttributes":{"class":"theme-oled"}},{"name":"Sepia","rootAttributes":{"class":"theme-sepia"}}]' \
  --components --no-icon-names --pageName Desktop -o desktop-shadcn.fig
openpencil export desktop-shadcn.fig -f png --node <frame id> -o previews/<name>.png
```

## 2. Tokens

### 2.1 Color channels

Every color token is an HSL channel triplet (`217 91% 50%`), never a resolved color, so Tailwind can apply opacity with `hsl(var(--primary) / 0.1)` and the `bg-primary/10` shorthand that shadcn/ui components rely on. `tailwind.config.js` wraps each triplet in `hsl(var(--x))`; components never write `hsl()` by hand except for the badge pairs below, which are not mapped in the Tailwind theme yet.

| Group | Token | Tailwind class | Used for | shadcn/ui counterpart |
| --- | --- | --- | --- | --- |
| Surface | `--background`, `--foreground` | `bg-background`, `text-foreground` | Window and page | `background`, `foreground` |
| Surface | `--card`, `--card-foreground` | `bg-card`, `text-card-foreground` | Sidebar, settings cards, props column | `card`, `card-foreground` |
| Surface | `--popover`, `--popover-foreground` | `bg-popover`, `text-popover-foreground` | Dialog and quick-add window | `popover`, `popover-foreground` |
| Surface | `--muted`, `--muted-foreground` | `bg-muted`, `text-muted-foreground` | Count badges, secondary text, placeholders | `muted`, `muted-foreground` |
| Surface | `--border`, `--input` | `border-border`, `border-input` | 1 px separators and control borders | `border`, `input` |
| Brand | `--primary`, `--primary-foreground` | `bg-primary`, `text-primary-foreground` | Primary buttons, active sidebar row at 5 %, focus-row tint at 10 % | `primary`, `primary-foreground` |
| Brand | `--accent`, `--accent-foreground` | `bg-accent`, `text-accent-foreground` | Hover rows, pressed toolbar toggle, selected segment | `accent`, `accent-foreground` |
| Brand | `--secondary`, `--secondary-foreground` | `bg-secondary`, `text-secondary-foreground` | Secondary buttons | `secondary`, `secondary-foreground` |
| Feedback | `--destructive`, `--destructive-foreground` | `bg-destructive`, `text-destructive-foreground` | Delete, purge, errors | `destructive`, `destructive-foreground` |
| Feedback | `--success`, `--warning`, `--info` (each with `-foreground`) | `bg-success`, `text-success-foreground`, and the same for `warning`, `info` | Toasts, due-date text (`warning`), sync status | extend shadcn with `success`, `warning`, `info` |
| Focus | `--ring` | `ring-ring` | 2 px focus ring on controls | `ring` |
| Focus | `--focus-star`, `--focus-star-outline` | no mapping | Star icon, Today's Focus bar | Mindwtr only |
| Status pill | `--status-inbox`, `--status-next`, `--status-waiting`, `--status-someday`, `--status-reference`, `--status-done` | `bg-status-<id>` exists but is unused; `lib/status-colors.ts` uses `hsl(var(--status-<id>) / 0.14)` | Task status pills | Badge variants |
| Status pill | `--status-archived` | missing from `tailwind.config.js` | Archived pill | add to the Tailwind theme (proposal) |
| Badge pair | `--badge-{project,context,tag,priority,estimate,age,info}-{bg,fg}` | no mapping; `hsl(var(--x))` | Metadata badges on task rows | Badge variants |

Rules:

- Components use token classes only. Raw hex is allowed in four places that are palettes or exported payloads, not UI: `AreaColorPicker.tsx`, `SettingsWorkspacesSection.tsx` (`WORKSPACE_COLORS`), `ShareCardDialog.tsx`, and `lib/desktop-widget-data.ts` (Windows widget JSON). Keep that list closed.
- Alpha comes from the channel form: `bg-primary/5`, `hsl(var(--status-next) / 0.14)`. Do not use `opacity` on a colored element; the global disabled state (`opacity: 0.55`) is the one exception.
- Status pills are always a 14 % tint of the status token with the token as text color (`STATUS_PILL_CLASSES`).
- Starred rows outside Today's Focus use `--primary` at 10 % (12 % in dark, 6 % in Catppuccin) with a 1 px `--primary` border; e-ink and `prefers-contrast: more` use a 2 px border and no tint (`index.css`, `[data-focus-row]`).

### 2.2 Shape, type, density

| Token or rule | Value | Source |
| --- | --- | --- |
| Control radius | 6 px (`rounded-md`): buttons, inputs, selects, sidebar rows | `Button.tsx`, `Layout.tsx` |
| Pill radius | `rounded-full` for status and metadata badges | `status-colors.ts` |
| Dialog radius | 12 px (`rounded-xl`) | `Dialog.tsx` |
| Base font size | `16px * --mindwtr-text-scale` | `index.css` |
| Scaled arbitrary sizes | 10, 11, 13, 15 px are multiplied by the scale; add new arbitrary sizes to that list or they will not scale | `index.css` |
| Font stack | `ui-sans-serif, system-ui, sans-serif` plus emoji fonts; a user font is prepended through `--mindwtr-font-family` | `lib/font-family.ts` |
| Weights in use | 400 body, 500 rows and buttons, 600 headings and section titles | components |
| Control heights | `xs` 28, `sm` 32, `md` 36, `lg` 40, `icon` 36, `icon-sm` 28 | `Button.tsx` |
| Sidebar rows | 32 px tall, 10 px horizontal padding, 6 px radius (mockup; the app uses 36 px today) | `Layout.tsx`, mockup |
| Density | `comfortable` rows `px-3 py-3` (virtual estimate 120), `compact` `p-2.5` (90), `condensed` `px-2.5 py-1.5` (72) | `TaskItem.tsx`, `ListView.tsx` |
| Focus ring | 2 px `--ring` with offset on controls; inset 2 px `primary/40` on rows and sidebar items | `Button.tsx`, `Layout.tsx` |
| Motion | `transition-colors` 150 ms; disabled under `prefers-reduced-motion` | `index.css` |

### 2.3 Tailwind and shadcn/ui configuration (proposal)

- Stay on Tailwind 3 with the existing `hsl(var(--x))` theme; the shadcn registry serves Tailwind 3 variants when `components.json` points at `tailwind.config.js`.
- `components.json`: style `new-york`, `tsx`, `rsc: false`, alias `@/` (already mapped in `tsconfig.json` and `vite.config.ts`), `css: src/index.css`, `cssVariables: true`, base color irrelevant because every variable is already defined.
- Add to `tailwind.config.js`: `status-archived`, the shadcn `borderRadius` overrides on `--radius`, and the `tailwindcss-animate` plugin shadcn components import. `success`, `warning`, `info`, and their `-foreground` pairs are already mapped there (lines 28 to 35). The step-by-step changes and the `components.json` values are in `implementation.md` section 2.
- Move the token blocks out of `index.css` into `src/tokens.css` in channel form and `@import` it, so `index.css` keeps only base rules and component layers. The `tokens.css` here is the design-facing mirror of that file.

### 2.4 Themes

`lib/theme.ts` toggles `.dark` and one `theme-*` class on `<html>`; `system` follows the OS, `system-oled` applies `theme-oled` only when the OS is dark.

| Mode | Root class | `color-scheme` | Notes |
| --- | --- | --- | --- |
| Light | none | light | default |
| Dark | `dark` | dark | |
| E-ink | `theme-eink` | light | pure black on white; every shadow removed; selected, pressed, and current items get a 2 px outline |
| Nord | `theme-nord` | dark | |
| Catppuccin Macchiato | `theme-catppuccin-macchiato` | dark | focus-row tint 6 % |
| Dracula | `theme-dracula` | dark | |
| Gruvbox Light | `theme-gruvbox-light` | light | |
| Gruvbox Dark | `theme-gruvbox-dark` | dark | |
| OLED | `theme-oled` | dark | black background |
| Sepia | `theme-sepia` | light | |

Every color token must be defined in all ten blocks. A token that misses a block falls back to the light value in dark themes. The full matrix is in Appendix A.

## 3. Component mapping

Counts are literal matches in `apps/desktop/src` excluding tests, taken on 2026-12-29.

| shadcn/ui component | Replaces | Count | Notes |
| --- | --- | --- | --- |
| `Button` | `components/ui/Button.tsx` | 783 `<Button` usages | Keep the `xs` size, `loading`, `leadingIcon`, `trailingIcon`, and `destructive-ghost` variant as local extensions; map `primary` to `default`. |
| `Input`, `Textarea` | hand-classed `<input>` and `<textarea>` | 131, 12 | Keep native `type=date`, `type=time`, and checkbox inputs where the keybinding context reads them. |
| `Select` (Radix) | native `<select>` | 76 | Phase 2. Playwright uses `selectOption`, and `docs/development/ui-simplification.md` asks for quiet native controls in the Projects Tag filter and the Waiting For person selector; those two stay native. |
| `Dialog` | `components/ui/Dialog.tsx` and 8 hand-rolled `role="dialog"` | 95 | Keep the IME guard (`isImeComposing`), press-start backdrop close, and focus restore; Radix supplies the focus trap. |
| `Switch` | `components/ui/Switch.tsx` and 2 raw `role="switch"` | 57 | |
| `DropdownMenu`, `ContextMenu` | hand-rolled `role="menu*"` lists | 44 | `hooks/use-menu-keyboard.ts` and the Vim keybindings must keep working; verify with `e2e/right-click-menus.spec.ts`. |
| `Popover`, `Command` | combobox popovers (`role="combobox"`), token autocomplete, GlobalSearch | 7 | |
| `Tabs` | raw `role="tab*"` | 3 | History Done/Archived tabs. |
| `Tooltip` | `ContextualHelp` | 1 | |
| `Badge` | status pills and `--badge-*` pairs | many | Variants per status and per badge pair. |
| `Checkbox` | native row checkboxes | many | Keep the row checkbox a native input: virtual list tests and `getByRole('checkbox')` queries depend on it. |
| Toast | `ToastHost` with `ui-store` timers | 1 | Keep as is; shadcn deprecates its Toast in favor of sonner, and the store already handles pause on hover and focus. |

Selectors that Playwright and the feature map depend on stay on the replaced components: `data-sidebar-item`, `data-view`, `data-task-id`, `data-project-navigation-item`, `data-project-id`, `data-settings-key`, `data-main-content`, `data-sandbox-banner`, plus the `?view=` URL parameter. `docs/feature-map/desktop.md` lists them and `scripts/check-feature-map.ts` fails when a listed selector disappears.

## 4. Mockup notes

The frames follow the behavior contracts in `docs/development/ui-simplification.md` and `docs/TASK_EDITOR_LAYOUT.md`: Sort, Group, Details, Filters, and Select sit directly on the list toolbar; the popup editor shows Details beside Properties on a wide window; Save and Cancel stay in a fixed footer.

Importer constraints found while building the file (OpenPencil 0.18 CLI):

- Text nodes keep their surrounding whitespace, which inflates row widths and pushes trailing items out of their container. The mockup HTML is written without whitespace between tags inside flex rows.
- A column whose content overflows its fixed height, and any container with `overflow: hidden`, loses auto layout on import; its children become absolutely positioned at their browser coordinates. Content must fit its frame.
- `body` must be a block container. A flex `body` collapses `flex: 1 1 0` columns to zero width.
- Font is `Inter`, the CLI's bundled fallback. The app uses the system stack, which is Segoe UI on Windows.

## Appendix A: color matrix

Values are the channel triplets from `index.css`. `light` is `:root`, `dark` is `.dark`, the others are `:root.theme-<name>`.

| token | light | dark | e-ink | nord | catppuccin | dracula | gruvbox light | gruvbox dark | oled | sepia |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `--background` | 0 0% 100% | 220 13% 13% | 0 0% 100% | 220 16.4% 21.6% | 231.8 23.4% 18.4% | 231.4 14.9% 18.4% | 45.6 67.5% 84.3% | 0 0% 15.7% | 0 0% 0% | 42.9 56% 90.2% |
| `--foreground` | 222.2 84% 4.9% | 220 13% 91% | 0 0% 0% | 217.5 26.7% 94.1% | 227.4 68.3% 87.6% | 60 30% 96.1% | 20 5.3% 22.4% | 43.2 58.8% 81% | 220 13% 91% | 0 11.3% 20.8% |
| `--card` | 0 0% 100% | 220 13% 16% | 0 0% 100% | 221.7 16.3% 27.6% | 230.4 18.8% 26.1% | 230 14.8% 23.9% | 48.5 86.7% 88.2% | 20 3.1% 19% | 0 0% 0% | 41.7 69.7% 93.5% |
| `--card-foreground` | 222.2 84% 4.9% | 220 13% 91% | 0 0% 0% | 217.5 26.7% 94.1% | 227.4 68.3% 87.6% | 60 30% 96.1% | 20 5.3% 22.4% | 43.2 58.8% 81% | 220 13% 91% | 0 11.3% 20.8% |
| `--popover` | 0 0% 100% | 220 13% 14% | 0 0% 100% | 221.7 16.3% 27.6% | 230.4 18.8% 26.1% | 230 14.8% 23.9% | 48.5 86.7% 88.2% | 20 3.1% 19% | 0 0% 4% | 41.7 69.7% 93.5% |
| `--popover-foreground` | 222.2 84% 4.9% | 220 13% 91% | 0 0% 0% | 217.5 26.7% 94.1% | 227.4 68.3% 87.6% | 60 30% 96.1% | 20 5.3% 22.4% | 43.2 58.8% 81% | 220 13% 91% | 0 11.3% 20.8% |
| `--primary` | 217 91% 50% | 217 91% 65% | 0 0% 0% | 193.3 43.4% 67.5% | 266.5 82.7% 79.6% | 264.7 89.5% 77.6% | 189.6 89% 24.9% | 157.1 15.9% 67.2% | 213 100% 65% | 31.9 44.4% 37% |
| `--primary-foreground` | 210 40% 98% | 220 13% 13% | 0 0% 100% | 220 16.4% 21.6% | 231.8 23.4% 18.4% | 231.4 14.9% 18.4% | 48.5 86.7% 88.2% | 0 0% 15.7% | 0 0% 0% | 42.9 56% 95% |
| `--secondary` | 210 40% 96.1% | 220 13% 20% | 0 0% 100% | 220 16.8% 31.6% | 231.1 15.6% 33.9% | 231.4 9.6% 28.6% | 43.2 58.8% 81% | 20 5.3% 22.4% | 0 0% 8% | 40.5 57.1% 86.3% |
| `--secondary-foreground` | 222.2 47.4% 11.2% | 220 13% 88% | 0 0% 0% | 218.8 27.9% 88% | 228 39.2% 80% | 224 22.4% 73.7% | 21.8 7.4% 29.2% | 40.4 38.2% 73.3% | 220 13% 88% | 30 32.6% 36.1% |
| `--muted` | 210 40% 96.1% | 220 13% 22% | 0 0% 100% | 220 16.8% 31.6% | 231.1 15.6% 33.9% | 231.4 9.6% 28.6% | 43.2 58.8% 81% | 20 5.3% 22.4% | 0 0% 10% | 40.5 55.6% 85.9% |
| `--muted-foreground` | 240 5% 40% | 220 13% 70% | 0 0% 0% | 218.8 27.9% 88% | 227.4 26.8% 72.2% | 224 22.4% 73.7% | 26.7 9.7% 36.5% | 38.6 24.1% 65.9% | 218 11% 65% | 30 32.6% 36.1% |
| `--accent` | 210 40% 96.1% | 220 13% 22% | 0 0% 100% | 220 16.5% 35.7% | 229.7 13.7% 41.4% | 231.8 13.9% 31% | 40.4 38.2% 73.3% | 21.8 7.4% 29.2% | 0 0% 12% | 37.6 54.8% 81.8% |
| `--accent-foreground` | 222.2 47.4% 11.2% | 220 13% 91% | 0 0% 0% | 217.5 26.7% 94.1% | 227.4 68.3% 87.6% | 60 30% 96.1% | 20 5.3% 22.4% | 43.2 58.8% 81% | 220 13% 91% | 0 11.3% 20.8% |
| `--destructive` | 0 72% 45% | 0 72% 66% | 0 0% 0% | 354 50% 78% | 351.2 73.9% 72.9% | 0 100% 66.7% | 357.7 100% 30.8% | 6.3 96.1% 59.4% | 0 91% 71% | 7.9 50.6% 45% |
| `--destructive-foreground` | 210 40% 98% | 0 80% 10% | 0 0% 100% | 220 16.4% 21.6% | 231.8 23.4% 18.4% | 231.4 14.9% 18.4% | 48.5 86.7% 88.2% | 195 6.5% 12.2% | 0 0% 0% | 42.9 56% 95% |
| `--success` | 142 58% 32% | 142 55% 55% | 0 0% 0% | 140 40% 62% | 105.2 48.3% 72% | 135.2 94.4% 64.7% | 56.9 78.9% 24.1% | 61.2 66.2% 44.1% | 156 64% 52% | 120 30% 35% |
| `--success-foreground` | 0 0% 100% | 145 80% 10% | 0 0% 100% | 220 16.4% 21.6% | 231.8 23.4% 18.4% | 231.4 14.9% 18.4% | 48.5 86.7% 88.2% | 0 0% 15.7% | 0 0% 0% | 42.9 56% 95% |
| `--warning` | 38 92% 32% | 43 90% 62% | 0 0% 0% | 40 70% 64% | 40.3 69.9% 77.8% | 31 100% 71.2% | 19.2 96.6% 34.6% | 42 95.3% 58.2% | 43 96% 56% | 31.9 44.4% 36% |
| `--warning-foreground` | 0 0% 100% | 35 80% 12% | 0 0% 100% | 220 16.4% 21.6% | 231.8 23.4% 18.4% | 231.4 14.9% 18.4% | 48.5 86.7% 88.2% | 0 0% 15.7% | 0 0% 0% | 42.9 56% 95% |
| `--focus-star` | 45 100% 55% | 45 96% 65% | 0 0% 0% | 45 90% 68% | 40.3 69.9% 77.8% | 64.9 91.7% 76.5% | 39.6 73.4% 48.6% | 42 95.3% 58.2% | 45 96% 65% | 44 95% 52% |
| `--focus-star-outline` | 38 92% 34% | 40 90% 45% | 0 0% 0% | 38 75% 45% | 21.4 85.5% 72.9% | 31 100% 71.2% | 36.5 80.1% 39.4% | 39.6 73.4% 48.6% | 40 90% 45% | 34 85% 32% |
| `--info` | 217 91% 45% | 210 90% 65% | 0 0% 0% | 193.3 43.4% 67.5% | 220.2 82.8% 74.9% | 190.5 96.6% 76.9% | 189.6 89% 24.9% | 157.1 15.9% 58% | 213 100% 65% | 199 60% 35% |
| `--info-foreground` | 0 0% 100% | 220 50% 12% | 0 0% 100% | 220 16.4% 21.6% | 231.8 23.4% 18.4% | 231.4 14.9% 18.4% | 48.5 86.7% 88.2% | 0 0% 15.7% | 0 0% 0% | 42.9 56% 95% |
| `--border` | 240 5.9% 85% | 220 13% 30% | 0 0% 0% | 220 16.5% 35.7% | 229.7 13.7% 41.4% | 231.8 13.9% 31% | 40.4 38.2% 73.3% | 21.8 7.4% 29.2% | 215 28% 17% | 40 43.7% 79.8% |
| `--input` | 240 5.9% 85% | 220 13% 30% | 0 0% 0% | 220 16.5% 35.7% | 229.7 13.7% 41.4% | 231.8 13.9% 31% | 40.4 38.2% 73.3% | 21.8 7.4% 29.2% | 215 28% 17% | 40 43.7% 79.8% |
| `--ring` | 217 91% 50% | 217 91% 60% | 0 0% 0% | 193.3 43.4% 67.5% | 266.5 82.7% 79.6% | 264.7 89.5% 77.6% | 189.6 89% 24.9% | 157.1 15.9% 58% | 213 100% 65% | 31.9 44.4% 37% |
| `--status-inbox` | 217 91% 45% | 217 91% 65% | 0 0% 0% | 193.3 43.4% 67.5% | 220.2 82.8% 74.9% | 224 22.4% 73.7% | 21.8 7.4% 29.2% | 35 17.1% 58.8% | 217 91% 65% | 31.9 44.4% 37% |
| `--status-next` | 142 58% 32% | 142 60% 50% | 0 0% 0% | 140 40% 62% | 105.2 48.3% 72% | 135.2 94.4% 64.7% | 189.6 89% 23.3% | 157.1 15.9% 67.2% | 142 60% 50% | 120 30% 35% |
| `--status-waiting` | 38 92% 32% | 45 90% 55% | 0 0% 0% | 40 70% 64% | 40.3 69.9% 77.8% | 31 100% 71.2% | 19.2 96.6% 34.9% | 42 95.3% 58.2% | 45 90% 55% | 31.9 44.4% 36% |
| `--status-someday` | 270 70% 55% | 270 65% 70% | 0 0% 0% | 280 35% 75% | 266.5 82.7% 79.6% | 264.7 89.5% 77.6% | 322.5 38.8% 40.4% | 343.6 46.7% 67.6% | 270 65% 70% | 270 40% 38% |
| `--status-reference` | 199 80% 30% | 199 75% 60% | 0 0% 0% | 199 55% 70% | 188.8 59.4% 72.9% | 190.5 96.6% 76.9% | 143.1 29.9% 34.1% | 104.1 35.1% 62% | 199 75% 60% | 199 60% 35% |
| `--status-done` | 220 10% 38% | 220 10% 60% | 0 0% 0% | 220 10% 70% | 228.3 20% 64.7% | 225.5 26.6% 51.4% | 26.7 9.7% 36.5% | 61.2 66.2% 44.1% | 220 10% 60% | 0 11.3% 38% |
| `--status-archived` | 217 91% 45% | 217 91% 65% | 0 0% 0% | 193.3 43.4% 67.5% | 220.2 82.8% 74.9% | 224 22.4% 73.7% | 21.8 7.4% 29.2% | 35 17.1% 58.8% | 217 91% 65% | 31.9 44.4% 37% |
| `--badge-project-bg` | 214 100% 96% | 220 18% 24% | 0 0% 100% | 220 16% 31% | 230.4 18.8% 26.1% | 230 14.8% 23.9% | 63.5 35.4% 81.2% | 135 3% 26.3% | 220 18% 12% | 41.7 69.7% 90% |
| `--badge-project-fg` | 214 30% 30% | 210 40% 90% | 0 0% 0% | 217.5 26.7% 94.1% | 227.4 68.3% 87.6% | 60 30% 96.1% | 189.6 89% 24.9% | 43.2 58.8% 81% | 210 40% 90% | 0 11.3% 20.8% |
| `--badge-context-bg` | 270 100% 96% | 270 20% 26% | 0 0% 100% | 270 20% 30% | 266.5 20% 30% | 264.7 22% 30% | 38 59% 83.7% | 348.8 11.3% 27.8% | 270 20% 13% | 37.6 54.8% 85% |
| `--badge-context-fg` | 270 35% 35% | 270 40% 85% | 0 0% 0% | 217.5 26.7% 94.1% | 227.4 68.3% 87.6% | 60 30% 96.1% | 322.5 38.8% 40.4% | 43.2 58.8% 81% | 270 40% 85% | 0 11.3% 20.8% |
| `--badge-tag-bg` | 0 0% 94% | 220 13% 24% | 0 0% 100% | 220 16% 31% | 230.4 18.8% 26.1% | 230 14.8% 23.9% | 43.2 58.8% 81% | 20 5.3% 22.4% | 0 0% 10% | 40.5 55.6% 88% |
| `--badge-tag-fg` | 220 10% 30% | 220 10% 85% | 0 0% 0% | 217.5 26.7% 94.1% | 227.4 68.3% 87.6% | 60 30% 96.1% | 21.8 7.4% 29.2% | 40.4 38.2% 73.3% | 220 10% 85% | 0 11.3% 20.8% |
| `--badge-priority-bg` | 34 100% 92% | 30 40% 26% | 0 0% 100% | 35 35% 35% | 21.4 30% 30% | 31 35% 30% | 39.4 72% 81.8% | 27.3 22% 19.6% | 30 40% 13% | 37.6 54.8% 82% |
| `--badge-priority-fg` | 30 80% 30% | 35 85% 80% | 0 0% 0% | 40 80% 85% | 21.4 85.5% 72.9% | 31 100% 71.2% | 19.2 96.6% 34.9% | 27 99.1% 54.7% | 35 85% 80% | 31.9 44.4% 33% |
| `--badge-estimate-bg` | 142 70% 92% | 140 30% 24% | 0 0% 100% | 140 30% 30% | 105.2 25% 28% | 135.2 30% 26% | 50.5 57.6% 80.6% | 64 15.8% 18.6% | 140 30% 12% | 40.5 57.1% 86.3% |
| `--badge-estimate-fg` | 142 40% 30% | 140 50% 85% | 0 0% 0% | 140 60% 85% | 105.2 48.3% 72% | 135.2 94.4% 64.7% | 56.8 78.3% 23.5% | 61.2 66.2% 44.1% | 140 50% 85% | 30 32.6% 36.1% |
| `--badge-age-bg` | 45 100% 94% | 35 25% 24% | 0 0% 100% | 40 25% 30% | 40.3 30% 28% | 64.9 25% 26% | 44.2 79.2% 81.2% | 42 19.6% 20% | 35 25% 12% | 40.5 57.1% 86.3% |
| `--badge-age-fg` | 24 45% 35% | 35 70% 80% | 0 0% 0% | 40 70% 85% | 40.3 69.9% 77.8% | 64.9 91.7% 76.5% | 21.8 7.4% 29.2% | 42 95.3% 58.2% | 35 70% 80% | 30 32.6% 36.1% |
| `--badge-info-bg` | 210 40% 96% | 220 13% 24% | 0 0% 100% | 220 16% 31% | 230.4 18.8% 26.1% | 230 14.8% 23.9% | 43.2 58.8% 81% | 20 5.3% 22.4% | 0 0% 10% | 40.5 57.1% 86.3% |
| `--badge-info-fg` | 220 10% 30% | 220 13% 88% | 0 0% 0% | 217.5 26.7% 94.1% | 227.4 68.3% 87.6% | 60 30% 96.1% | 21.8 7.4% 29.2% | 40.4 38.2% 73.3% | 220 13% 88% | 30 32.6% 36.1% |

# UI Context

## Theme

Light-first, clean, and functional. The design language is a
minimal productivity tool — white surfaces, neutral grays,
a single blue accent for primary actions. No decorative
elements. Every UI element earns its place by communicating
information or enabling action. Evaluators are developers,
so clarity and correctness matter more than visual flair.

## Colors

All components must use these CSS custom property tokens.
Defined in `app/globals.css`. No hardcoded hex values in
component files.

| Role             | CSS Variable         | Value     |
| ---------------- | -------------------- | --------- |
| Page background  | `--bg-base`          | `#f9fafb` |
| Surface (card)   | `--bg-surface`       | `#ffffff` |
| Surface muted    | `--bg-muted`         | `#f3f4f6` |
| Primary text     | `--text-primary`     | `#111827` |
| Muted text       | `--text-muted`       | `#6b7280` |
| Primary accent   | `--accent-primary`   | `#2563eb` |
| Accent hover     | `--accent-hover`     | `#1d4ed8` |
| Border default   | `--border-default`   | `#e5e7eb` |
| Border focus     | `--border-focus`     | `#2563eb` |
| State error      | `--state-error`      | `#dc2626` |
| State error bg   | `--state-error-bg`   | `#fef2f2` |
| State success    | `--state-success`    | `#16a34a` |
| State success bg | `--state-success-bg` | `#f0fdf4` |
| State warning bg | `--state-warning-bg` | `#fffbeb` |

## Typography

| Role         | Font          | Tailwind class          |
| ------------ | ------------- | ----------------------- |
| UI / body    | Inter (next/font) | `font-sans text-sm`  |
| Headings     | Inter (bold)  | `font-semibold`         |
| Code / token | Geist Mono    | `font-mono text-xs`     |

Font sizes follow Tailwind defaults: `text-sm` (14px) for body,
`text-base` (16px) for inputs, `text-lg`/`text-xl` for page
headings.

## Border Radius

| Context             | Class        |
| ------------------- | ------------ |
| Inputs, badges      | `rounded-md` |
| Cards, panels       | `rounded-lg` |
| Modals, alerts      | `rounded-xl` |
| Buttons (default)   | `rounded-md` |
| Full-circle avatars | `rounded-full` |

## Component Library

shadcn/ui on top of Tailwind CSS. Components live in
`components/ui/`. Add new components via the shadcn CLI
(`npx shadcn@latest add <component>`). Never hand-edit
files inside `components/ui/`.

Key components used in this project:
- `Button` — primary (solid blue), secondary (outline),
  destructive (red outline)
- `Input`, `Textarea`, `Label` — form fields
- `Card`, `CardHeader`, `CardContent`, `CardFooter` — page sections
- `Alert` — error and success messages
- `Badge` — share type and access type labels on note detail
- `Separator` — visual dividers

## Layout Patterns

- **Auth pages** (`/login`, `/register`): centered card on a
  muted background. Card width max `w-sm` (384px). No navbar.
- **Note creation** (`/notes/new`): single centered column,
  max `w-2xl`. Navbar at top. Form fields stacked vertically
  with clear labels.
- **Note detail** (`/notes/[id]`): two-column on desktop
  (note content left, share link panel right), single column
  on mobile. Navbar at top.
- **Share page** (`/share/[token]`): centered card, max `w-md`.
  No navbar. Shows note title + content on success, or an
  error state.
- **Navbar**: top bar with site name on the left and
  logout button on the right. Height `h-14`. Bottom border.
  Only shown on authenticated pages.

## Status / Error States

- Expired link → `Alert` with warning icon, yellow background
  (`--state-warning-bg`), message "This link has expired."
- Revoked link → `Alert`, same style, "This link has been
  revoked by the owner."
- One-time already used → `Alert`, same style, "This link
  has already been used."
- Invalid token → `Alert`, error style, "Link not found."
- Wrong password → inline error below the input field, red
  text, no full-page reload.

## Share Link Display (after note creation)

Show the generated share link in a read-only `Input` with a
"Copy" button beside it. If password-protected, show the
access key in a separate read-only `Input` with its own
"Copy" button. Use a `Badge` labelled "Shown once — save it"
next to the access key field to communicate it will not be
retrievable again.

## Icons

Lucide React. Stroke-based only. Sizes:
- `h-4 w-4` for inline / inside buttons
- `h-5 w-5` for standalone action icons

Key icons: `Copy`, `Eye`, `EyeOff`, `Link2`, `ShieldCheck`,
`Clock`, `Trash2`, `LogOut`, `Lock`.

# Design system

All tokens live in [`packages/ui/src/styles/theme.css`](../packages/ui/src/styles/theme.css) and
are shared by both apps.

> **Branding is provisional.** The colours and fonts below are a neutral starting point. When the
> Ashram provides its official logo, colours and printed materials, update `theme.css` (and
> replace `LogoPlaceholder`). Components use only semantic names (`primary`, `secondary`, …), so
> they update automatically.

## Colour roles

| Token         | Current value   | Use                                                       |
| ------------- | --------------- | --------------------------------------------------------- |
| `sand-*`      | warm ivory/sand | Page backgrounds (`sand-50`), body text (`sand-900`)      |
| `primary-*`   | saffron         | Main buttons, links, highlights (`primary-700` text-safe) |
| `secondary-*` | deep maroon     | Headings, dark sections, admin sidebar                    |
| `accent-*`    | muted gold      | Ornaments, small labels – use sparingly                   |

Contrast: use `primary-700` or darker for text/buttons on light backgrounds (WCAG AA).

## Typography

- Headings: **Cormorant Garamond** (elegant serif), lining numerals enforced site-wide.
- Body: **Source Sans 3** (highly readable sans-serif), base size 17px.
- Hindi/Telugu: Noto Serif/Sans Devanagari & Telugu are already in the font stacks; load the font
  files when those languages launch.

## Shared components (`@ashram/ui`)

| Component                     | Purpose                                                |
| ----------------------------- | ------------------------------------------------------ |
| `Button`, `buttonClasses()`   | Buttons; `buttonClasses` styles links as buttons       |
| `Container`                   | Responsive page-width wrapper                          |
| `Section`                     | Spaced section with optional eyebrow/title/description |
| `Card`                        | Soft bordered panel                                    |
| `Ornament`                    | Quiet decorative divider                               |
| `PrototypeBanner`             | Top bar identifying the prototype version              |
| `PlaceholderBadge` / `Notice` | Make placeholder content obvious to reviewers          |
| `PlaceholderImage`            | Stand-in for photographs the Ashram will supply        |
| `LogoPlaceholder`             | Stand-in until the official logo is provided           |

## Responsive breakpoints (Tailwind defaults)

`sm` 640px · `md` 768px · `lg` 1024px · `xl` 1280px. Design mobile-first; the public header
switches to the full menu at `xl`, the admin sidebar appears at `lg`.

## Principles

- Calm and spacious: generous white space, slow gentle transitions, no flashy animation
  (`prefers-reduced-motion` respected).
- Readable for elderly visitors: large body text, strong contrast, visible focus outlines.
- Never present placeholder or sample content as real Ashram information.

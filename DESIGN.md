---
version: alpha
name: Tax-Planner
description: "Hybrid Fintech x Terminal look for a Thai personal income tax planner"
omitted:
  - spacing
colors:
  light:
    background: "#F3F7F5"
    foreground: "#0F1D18"
    card: "#FCFDFD"
    popover: "#FCFDFD"
    primary: "#047857"
    primary-foreground: "#FFFFFF"
    secondary: "#EDF3F0"
    muted: "#DCE6E0"
    muted-foreground: "#52665E"
    destructive: "#BE123C"
    destructive-foreground: "#FFFFFF"
    border: "#D2DFD8"
    input: "#D2DFD8"
    ring: "#00A86B"
    gold: "#B45309"
  dark:
    background: "#080B11"
    foreground: "#EEF3F8"
    card: "#0F1520"
    popover: "#0F1520"
    primary: "#14D48E"
    primary-foreground: "#041E15"
    secondary: "#141C2A"
    muted: "#1A2436"
    muted-foreground: "#8B9BB2"
    destructive: "#FB7185"
    destructive-foreground: "#0F1520"
    border: "#1E2B3E"
    input: "#1E2B3E"
    ring: "#14D48E"
    gold: "#FBBF24"
typography:
  display:
    fontFamily: Anuphan
  body:
    fontFamily: Sarabun
    fontWeight: 400
    lineHeight: 1.6
  mono-data:
    fontFamily: IBM Plex Mono
    fontFeature: "tnum"
rounded:
  base: 0.75rem
  sm: 8px
  md: 10px
  lg: 12px
  xl: 16px
components:
  page-light:
    backgroundColor: "{colors.light.background}"
    textColor: "{colors.light.foreground}"
  card-light:
    backgroundColor: "{colors.light.card}"
    textColor: "{colors.light.foreground}"
    rounded: "{rounded.xl}"
  helper-text-light:
    backgroundColor: "{colors.light.card}"
    textColor: "{colors.light.muted-foreground}"
  button-primary-light:
    backgroundColor: "{colors.light.primary}"
    textColor: "{colors.light.primary-foreground}"
    rounded: "{rounded.lg}"
  warning-text-light:
    backgroundColor: "{colors.light.card}"
    textColor: "{colors.light.destructive}"
  warning-text-on-page-light:
    backgroundColor: "{colors.light.background}"
    textColor: "{colors.light.destructive}"
  page-dark:
    backgroundColor: "{colors.dark.background}"
    textColor: "{colors.dark.foreground}"
  card-dark:
    backgroundColor: "{colors.dark.card}"
    textColor: "{colors.dark.foreground}"
    rounded: "{rounded.xl}"
  helper-text-dark:
    backgroundColor: "{colors.dark.card}"
    textColor: "{colors.dark.muted-foreground}"
  button-primary-dark:
    backgroundColor: "{colors.dark.primary}"
    textColor: "{colors.dark.primary-foreground}"
    rounded: "{rounded.lg}"
  warning-text-dark:
    backgroundColor: "{colors.dark.card}"
    textColor: "{colors.dark.destructive}"
  warning-text-on-page-dark:
    backgroundColor: "{colors.dark.background}"
    textColor: "{colors.dark.destructive}"
---

# 🎨 Design System: Tax-Planner (Hybrid Fintech x Terminal)

> Linked docs: [README.md](README.md) | [PRODUCT.md](PRODUCT.md) | [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) | [ARCHITECTURE.md](ARCHITECTURE.md)

## Overview

Tax-Planner's v2 design system is built on **shadcn/ui + Tailwind CSS v4** with a **Hybrid Fintech x Terminal** aesthetic:
- **Mint-tinted Daylight & Deep Terminal Dark:** Light mode pairs cool mint-stone surfaces (`#F3F7F5` / `#FCFDFD`) with emerald primary actions (`#047857`); dark mode switches to a deep slate-black terminal canvas (`#080B11` / `#0F1520`) with luminous emerald (`#14D48E`) accents.
- **Scannable Information Hierarchy:** Tabular monospace figures (`.font-mono-data` with `IBM Plex Mono` and `tabular-nums`), paired with clear status badges and color-coded progress bars.
- **Semantic Token Contract:** Visual tokens resolve through `src/index.css` (`@theme inline`, `:root[data-theme="light"]`, `:root[data-theme="dark"]`) and shared `@vit129/tax-ui` components. No legacy v1 CSS or component-level inline `fontSize` typography overrides are used.

## Colors

The code owns these values (`src/index.css`); the YAML above is a copy, so change the code first and this file in the same commit.

- **Themes:** light is the default (`:root`, `:root[data-theme="light"]`); dark is `:root[data-theme="dark"]`. The YAML name `border` is `--sh-border` in the CSS.
- **Background, card, popover:** canvas background, then elevated cards and containers.
- **Primary:** emerald primary actions and tax refunds.
- **Secondary:** recessed wells and inputs. **Muted foreground:** secondary text.
- **Destructive:** danger, tax payable and deficit indicators.
- **Gold:** warm amber warnings and bracket highlights.
- **Border, input, ring:** subtle divider borders, input borders and the focus ring.

Legacy semantic aliases (`--bg`, `--surface`, `--sunk`, `--fg`, `--mut`, `--line`, `--accent`, `--accent-soft`, `--gold-soft`, `--bad`, `--bad-soft`, `--blue`, `--blue-soft`, `--sim-border`) in `src/index.css` map directly to these tokens for shared `@vit129/tax-ui` compatibility.

## Typography

Configured in `src/index.css` (`@theme inline`) and driven by Tailwind utility classes in `@vit129/tax-ui` components (with `.font-mono-data` enforcing `tabular-nums` for aligned currency figures):

- **Display (`--font-display`):** `'Anuphan', 'Sarabun', system-ui, sans-serif`
- **Body (`--font-sans` / `--body`):** `'Sarabun', system-ui, sans-serif`
- **Numerical & Code (`--font-mono` / `--mono`):** `'IBM Plex Mono', ui-monospace, monospace`

## Layout

### Responsive 2-Column Desktop Grid
- **Left Column (Inputs & Steps):**
  - Header & Global Controls
  - Step 1: Salary, Employer Tabs, 12-Month Grid, Raises & Bonus
  - Step 2: 50 Tawi Withholding Tax
  - Step 3: Deductions (Family, Health, Social, Extras)
  - Step 4: Funds Already Purchased (RMF & Thai ESG)
- **Right Column (Live Analytics & Planning):**
  - Card 1: Hero Summary & Tax Bracket Ladder
  - Card 2: Smart RMF Advice & Monthly DCA Scheduler
  - Card 3: Retirement Pool (฿500k) Sub-Cap Meter
  - Card 4: Per-Company Income & Withholding Table
  - Card 5: What-If Simulator, Buy Targets & Instant Savings ROI
  - Card 6: Ask AI RMF Prompt Generator
  - Card 7: Step-by-Step Waterfall Calculation & Checklist

### Mobile Adaptive Layout
- Stacks into a single fluid column on viewports `< 980px`.
- Renders a **sticky summary bar** at the top or bottom of the mobile viewport with current refund/payable status and quick jump navigation.

## Shapes

`--radius` is `0.75rem`; `sm`, `md`, `lg` and `xl` are derived from it in `@theme inline` (-4px, -2px, 0, +4px).

## Motion & Micro-interaction

- **Interactive Feedback:** Ripple and state transitions restricted to `0.15s ease` to maintain immediate tactile responsiveness.

## Components

Shared UI comes from `@vit129/tax-ui`. The `warning-text` pairs in the YAML are `text-destructive` on a card or on the page.

- **Target Sizes:** Touch targets are at least `44px` high for primary buttons, tabs, and monetary input containers.
- **Focus Indicators:** High-contrast `2px` focus rings with keyboard accessibility (`Tab`, `Space`, `Enter`).

## Do's and Don'ts

- **Do** keep text at WCAG 2.1 AA: at least 4.5:1 for normal text, 3:1 for large text.
- **Do** keep `text-destructive` at 4.5:1 or more on the card, the page and its own 15% tint: shared components use it for small text. That is why it is darker in light mode and lighter in dark mode.
- **Don't** add legacy v1 CSS or component-level inline `fontSize` overrides.

## Screens

- **Live UI / Prototype:** Served locally via `npm run dev` or live at `https://vit129.github.io/Tax-Planner/`.

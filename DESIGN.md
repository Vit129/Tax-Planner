# 🎨 Design System: Tax-Planner (Hybrid Fintech x Terminal)

> Linked docs: [README.md](README.md) | [PRODUCT.md](PRODUCT.md) | [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) | [ARCHITECTURE.md](ARCHITECTURE.md)

## 1. Design Philosophy

Tax-Planner's v2 design system is built on **shadcn/ui + Tailwind CSS v4** with a **Hybrid Fintech x Terminal** aesthetic:
- **Mint-tinted Daylight & Deep Terminal Dark:** Light mode pairs cool mint-stone surfaces (`#F3F7F5` / `#FCFDFD`) with emerald primary actions (`#047857`); dark mode switches to a deep slate-black terminal canvas (`#080B11` / `#0F1520`) with luminous emerald (`#14D48E`) accents.
- **Scannable Information Hierarchy:** Tabular monospace figures (`.font-mono-data` with `IBM Plex Mono` and `tabular-nums`), paired with clear status badges and color-coded progress bars.
- **Semantic Token Contract:** Visual tokens resolve through `src/index.css` (`@theme inline`, `:root[data-theme="light"]`, `:root[data-theme="dark"]`) and shared `@vit129/tax-ui` components. No legacy v1 CSS or component-level inline `fontSize` typography overrides are used.

---

## 2. Color Tokens

Defined in `src/index.css`:

### Theme Light (`:root`, `:root[data-theme="light"]` — Default)
```css
:root,
:root[data-theme="light"] {
  --radius: 0.75rem;
  --background: #F3F7F5;      /* Canvas background */
  --foreground: #0F1D18;      /* High-contrast primary text */
  --card: #FCFDFD;            /* Elevated cards and containers */
  --popover: #FCFDFD;
  --primary: #047857;         /* Emerald primary actions & tax refunds */
  --primary-foreground: #FFFFFF;
  --secondary: #EDF3F0;       /* Recessed wells, inputs */
  --muted: #DCE6E0;
  --muted-foreground: #52665E;/* Secondary muted text */
  --destructive: #E11D48;     /* Danger / Tax payable / Deficit indicators */
  --sh-border: #D2DFD8;       /* Subtle divider borders */
  --input: #D2DFD8;
  --ring: #00A86B;            /* Focus ring */
  --gold: #B45309;            /* Warm amber warnings & bracket highlights */
}
```

### Theme Dark (`:root[data-theme="dark"]`)
```css
:root[data-theme="dark"] {
  --radius: 0.75rem;
  --background: #080B11;
  --foreground: #EEF3F8;
  --card: #0F1520;
  --popover: #0F1520;
  --primary: #14D48E;
  --primary-foreground: #041E15;
  --secondary: #141C2A;
  --muted: #1A2436;
  --muted-foreground: #8B9BB2;
  --destructive: #E11D48;
  --sh-border: #1E2B3E;
  --input: #1E2B3E;
  --ring: #14D48E;
  --gold: #FBBF24;
}
```

Legacy semantic aliases (`--bg`, `--surface`, `--sunk`, `--fg`, `--mut`, `--line`, `--accent`, `--accent-soft`, `--gold-soft`, `--bad`, `--bad-soft`, `--blue`, `--blue-soft`, `--sim-border`) in `src/index.css` map directly to these tokens for shared `@vit129/tax-ui` compatibility.

---

## 3. Typography Hierarchy

Configured in `src/index.css` (`@theme inline`) and driven by Tailwind utility classes in `@vit129/tax-ui` components (with `.font-mono-data` enforcing `tabular-nums` for aligned currency figures):

### Font Families
- **Display (`--font-display`):** `'Anuphan', 'Sarabun', system-ui, sans-serif`
- **Body (`--font-sans` / `--body`):** `'Sarabun', system-ui, sans-serif`
- **Numerical & Code (`--font-mono` / `--mono`):** `'IBM Plex Mono', ui-monospace, monospace`

---

## 4. UI Primitives & Layout Grid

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

---

## 5. Micro-Interactions & Accessibility
- **Target Sizes:** Touch targets are at least `44px` high for primary buttons, tabs, and monetary input containers.
- **Focus Indicators:** High-contrast `2px` focus rings with keyboard accessibility (`Tab`, `Space`, `Enter`).
- **Interactive Feedback:** Ripple and state transitions restricted to `0.15s ease` to maintain immediate tactile responsiveness.
- **Contrast Ratios:** All text elements meet WCAG 2.1 AA standards (minimum 4.5:1 for normal text, 3:1 for large text).
- **Live UI / Prototype:** Served locally via `npm run dev` or live at `https://vit129.github.io/Tax-Planner/`.

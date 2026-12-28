# Project Structure (`Tax-Planner`)

> Linked docs: [README.md](README.md) | [PRODUCT.md](PRODUCT.md) | [DESIGN.md](DESIGN.md) | [ARCHITECTURE.md](ARCHITECTURE.md)

## Folder tree

```text
Tax-Planner/
  src/
    main.jsx, App.jsx            Composition: state, persistence, handlers, CSS entry
    index.css                    Tailwind CSS v4, @theme inline, Hybrid Fintech x Terminal light/dark CSS variables
    easyTaxAdapter.js            App state <-> @vit129/thai-tax-core / @vit129/tax-ui; UI's only door into logic
    lib/utils.js                 cn() class-name helper (clsx + tailwind-merge)
    config/                      strings.js, colors.js, typography.js, taxRules.js
    logic/
      taxLogic.js                calculateTaxPlan + RMF advice over @vit129/thai-tax-core
      coreInputs.js              Tax-Planner state -> tax-core inputs (toCoreCompany, toCoreInputs)
      companyLogic.js            per-company monthly salary from the saved shape
      companyBreakdown.js        per-company income, bonus, PVD, withholding from the shared engine
      planYears.js               one plan per tax year: view, edit, start a new year
      evalExpression.js          re-exports shared formatting and expression helpers
    io/                          storage.js (localStorage access), savedPlan.js (restore + legacy migration)
    ui/                          EasyTaxApp, TaxYearSwitch, OtherIncomeSummary, shared/
  tests/
    *.test.js                    Vitest unit and integration tests (incl. architectureGuard.test.js)
    architectureGuardHelper.js   scanner and baseline-ratchet helper for architectureGuard.test.js
    fixtures/                    shared scenario data (taxLogic, otherIncome, parity) and architecture/ guard fixtures + baseline.json
    pages/                       Playwright page objects (taxLogic, otherIncome)
    tests-api/                   headless engine scenario specs (Playwright runner)
    tests-web/                   browser end-to-end specs (Playwright runner)
```

## Role to path

| Role | Path | Notes |
|---|---|---|
| core (logic) | `src/logic/` | Pure tax/salary calculations; no React, DOM, or browser storage |
| adapter | `src/easyTaxAdapter.js` | Pure mapping between app state and shared `@vit129/thai-tax-core` / `@vit129/tax-ui` (`[BE-IT]`) |
| config & strings | `src/config/` | `strings.js` for copy; `colors.js` + `src/index.css` for theme tokens; `taxRules.js` for constants |
| io (storage) | `src/io/` | Browser `localStorage` access and legacy plan migration |
| ui | `src/ui/`, `src/lib/utils.js` | React components styled with Tailwind v4 + shadcn/ui |
| composition | `src/App.jsx`, `src/main.jsx` | State wiring and CSS mount |
| tests | `tests/*.test.js`, `tests/tests-api/`, `tests/tests-web/`, `tests/pages/`, `tests/fixtures/` | Vitest + Playwright |

## Structure deviations

- §2 / §6 external shared packages: `vite.config.js` aliases `@vit129/thai-tax-core` and `@vit129/tax-ui` to sibling `My-Investment-Port/packages` source directories so core tax rules and UI primitives stay single-sourced.

## Entry points & test commands

- **Dev server:** `npm run dev`
- **Unit & integration tests:** `npm test` (Vitest)
- **Playwright E2E scenarios:** `npm run test:scenarios` (`PW_CHANNEL=""` uses bundled Chromium in CI)
- **Production build:** `npm run build`

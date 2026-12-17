# Tax-Planner Architecture

## Layers and dependency rules

The application uses six layers. Dependencies point inward toward configuration and calculation, then outward through the composition step to the UI and browser integrations.

| Layer | Folder / entry files | May import | Rules |
|---|---|---|---|
| Logic | `src/logic/` | Other logic modules, `src/config/`, and `@vit129/thai-tax-core` | Keep calculations and transformations independent of React, DOM, browser storage, and UI components. |
| Config | `src/config/` | Other config modules and `@vit129/tax-ui` token exports | `strings.js` is the source for user-facing copy; `colors.js` is the only place for color literals; `typography.js` is the only place for literal font sizes and font families. `taxRules.js` holds tax-year and deduction constants and may read labels from `strings.js`. |
| Strings | `src/config/strings.js` | None | Keep user-facing labels, messages, month names, and prompt copy here; UI components read the values instead of defining copy inline. |
| IO | `src/io/` | Browser storage APIs | Keep browser persistence access here. Callers use the storage functions rather than accessing `localStorage` directly. |
| UI | `src/ui/` | Config, `src/easyTaxAdapter.js`, and `@vit129/tax-ui` | Render the interface and handle presentation events. Keep tax calculations in logic and use config tokens and strings. |
| Composition | `src/App.jsx`; mounted by `src/main.jsx` | Logic, config, IO, `src/easyTaxAdapter.js`, and UI | Wire application state, persistence, handlers, and the top-level UI. `src/main.jsx` imports `src/index.css` and mounts `App`. |

`src/easyTaxAdapter.js` translates between the app's state shape, shared tax-core calculations, and shared UI helpers. It is an integration module used by composition and UI; it does not replace the pure calculation modules in `src/logic/`.

### Literal placement

- User-facing text belongs in `src/config/strings.js`.
- Color values belong in `src/index.css` (theme CSS variables) and `src/config/colors.js`; other styles consume color tokens.
- Literal font-size and font-family values belong in `src/index.css` (`@theme inline` / Tailwind utilities) and `src/config/typography.js`.
- Check changes by reviewing them against this layer table. To find direct browser-storage access, run `rg -n 'localStorage' src`; access should remain in `src/io/`.

## Directory layout

```
src/
  main.jsx, App.jsx            composition: state, persistence, handlers
  index.css                    Tailwind CSS v4, @theme inline, Hybrid Fintech x Terminal light/dark CSS variables
  easyTaxAdapter.js            app state <-> tax-core / tax-ui; the UI's only door into logic
  lib/utils.js                 cn() class-name helper (clsx + tailwind-merge)
  config/                      strings, colors, typography, taxRules (brackets, deduction and method constants)
  logic/                       pure calculations
    taxLogic.js                calculateTaxPlan: thin adapter over the @vit129/thai-tax-core engine (deductions, other income, methods 1/2, settlement), plus RMF advice
    coreInputs.js              Tax-Planner state -> tax-core inputs (toCoreCompany, toCoreInputs)
    companyLogic.js            per-company monthly salary, bonus, PVD and withholding estimate
    evalExpression.js          re-exports shared formatting and expression helpers
  io/                          storage.js (localStorage access), savedPlan.js (restore, raw backup on failure, legacy other-income conversion + backup)
  ui/                          EasyTaxApp (passes TaxIncomeTabs and simulator buy targets from @vit129/tax-ui), OtherIncomeSummary, shared/
tests/
  *.test.js                    Vitest unit and integration tests
  fixtures/                    shared scenario data (taxLogic, otherIncome, parity: old-engine baseline + extra cases)
  pages/                       Playwright page objects (taxLogic, otherIncome)
  tests-api/                   headless engine scenario specs (Playwright runner)
  tests-web/                   browser end-to-end specs (Playwright runner)
```

## BE vs FE mapping

Test titles carry a `[LAYER-KIND]` tag (`BE|FE` x `BL|UT|IT`, see the Dev + QA pattern).

| Tag layer | Folders | Covered by |
|---|---|---|
| BE | `src/logic/`, `src/config/`, `src/io/` | Vitest `tests/*.test.js`, `tests/tests-api/` |
| FE | `src/ui/`, `src/App.jsx` (composition) | `tests/tests-web/` through the page objects in `tests/pages/` |

`src/easyTaxAdapter.js` is BE code (pure mapping) that the FE calls; test it as `[BE-IT]`.

## Application wiring

`src/main.jsx` imports `src/App.jsx` and `src/index.css` (which defines the Tailwind v4 theme and Hybrid Fintech x Terminal light/dark CSS variables) and mounts the React root. `src/App.jsx` owns top-level app state, uses `src/io/storage.js` for persistence, calls logic and adapter functions, and passes state and handlers to `src/ui/EasyTaxApp.jsx`. `EasyTaxApp.jsx` computes `simTargets` via `buildSimulatorTargets` and passes them to `buildSimulatorModel` from `@vit129/tax-ui`. There is no `src/ui/App.jsx` in the current tree.

## Shared packages

The shared tax-core is the single engine: tax-planner no longer has its own deduction, other-income or method 1/2 code. Other income is stored in the core `OtherIncomeItem` shape under `otherIncomes` in the saved plan; a plan saved with the older `otherIncome` array is converted once on load (`migrateLegacyOtherIncome`) and the raw array is kept under `TAX_PLANNER_DATA_V2_LEGACY_OTHER_INCOME`.

Vite aliases `@vit129/thai-tax-core` and `@vit129/tax-ui` to the sibling `My-Investment-Port/packages` source directories. The application imports tax calculations from the former and UI primitives and tokens from the latter. See `vite.config.js` for the alias paths.

## Verification

Run `npm test` for the Vitest unit tests and `npm run build` for the production bundle. Review code changes against the layer table above.

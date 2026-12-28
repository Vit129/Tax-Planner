# Tax-Planner Architecture

> Linked docs: [README.md](README.md) | [PRODUCT.md](PRODUCT.md) | [DESIGN.md](DESIGN.md) | [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md)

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

Folder tree, role-to-path mapping, and structure deviations live in [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md).

## Application wiring

`src/main.jsx` imports `src/App.jsx` and `src/index.css` (which defines the Tailwind v4 theme and Hybrid Fintech x Terminal light/dark CSS variables) and mounts the React root. `src/App.jsx` owns top-level app state, uses `src/io/storage.js` for persistence, calls logic and adapter functions, and passes state and handlers to `src/ui/EasyTaxApp.jsx`. `EasyTaxApp.jsx` computes `simTargets` via `buildSimulatorTargets` and passes them to `buildSimulatorModel` from `@vit129/tax-ui`. There is no `src/ui/App.jsx` in the current tree.

## Shared packages

The shared tax-core is the single engine: tax-planner no longer has its own deduction, other-income or method 1/2 code. Other income is stored in the core `OtherIncomeItem` shape under `otherIncomes` in the saved plan; a plan saved with the older `otherIncome` array is converted once on load (`migrateLegacyOtherIncome`) and the raw array is kept under `TAX_PLANNER_DATA_V2_LEGACY_OTHER_INCOME`.

Vite aliases `@vit129/thai-tax-core` and `@vit129/tax-ui` to the sibling `My-Investment-Port/packages` source directories. The application imports tax calculations from the former and UI primitives and tokens from the latter. See `vite.config.js` for the alias paths.

## Domain Language

- **SSO Ceiling (2569):** Statutory Social Security (ม.33) wage cap of `฿17,500/month` (`5% = ฿875/month`, `฿10,500/year` deduction cap) (_Avoid_: legacy `฿750` cap, flat SSO).
- **Retirement Pool (`฿500,000` Cap):** Combined annual tax-deductible ceiling across PVD/GPF/NSF, RMF, and Pension Insurance (_Avoid_: mutual fund limit, savings cap).
- **Pension Overflow:** Tax rule where Pension Insurance fills unused General Life & Health Insurance room (up to `฿100,000`) before counting against the `15%` / `฿200,000` pension cap and `฿500,000` retirement pool (_Avoid_: double deduction, surplus insurance).
- **Thai ESG Pool (`฿300,000` Cap):** Separate deduction bucket (`30%` of assessable income up to `฿300,000`) stacking on top of the `฿500,000` Retirement Pool (_Avoid_: retirement fund, RMF sub-limit).
- **Simulator Buy Target:** Precomputed investment targets (`Drop 1 Bracket`, `Full RMF`, `Full Thai ESG`) produced by `buildSimulatorTargets` from the current tax plan so slider dragging stays instant (_Avoid_: live recommendation, portfolio rebalance).

## Testing & Invariants

Test titles carry `[LAYER-KIND]` tags (`BE|FE` × `BL|UT|IT`), mapping BE (`src/logic/`, `src/config/`, `src/io/`, `src/easyTaxAdapter.js`) to Vitest (`tests/*.test.js`, `tests/tests-api/`) and FE (`src/ui/`, `src/App.jsx`) to Playwright (`tests/tests-web/` via `tests/pages/`).

- **Calculation & parity invariants (`npm test`):** Deductions, method 1/2 tax calculations, Pension Overflow, and 2569 SSO `฿10,500/yr` cap match `@vit129/thai-tax-core` baseline fixtures.
- **Persistence & migration safety:** Only `src/io/` touches `localStorage`; legacy `otherIncome` arrays migrate once (`migrateLegacyOtherIncome`) while preserving raw backups under `TAX_PLANNER_DATA_V2_LEGACY_OTHER_INCOME`.
- **Build check:** `npm run build` verifies the Vite production bundle.
- **Architecture guard (`tests/architectureGuard.test.js`):** Runs inside `npx vitest run` to enforce `src/logic/` purity (no React, `src/ui/`, `src/io/`, or `document`/`window`/`localStorage`/`fetch`), Thai text only in `src/config/strings.js`, color literals only in `src/config/colors.js`, literal `fontSize`/`fontFamily` only in `src/config/typography.js`, and valid `STRINGS` key reads against a shrink-only baseline at `tests/fixtures/architecture/baseline.json`. Negative controls live beside the baseline.

## Decisions & ADRs

No separate ADR files recorded; sharing `@vit129/thai-tax-core` + `@vit129/tax-ui` and the Tailwind v4 + shadcn/ui v2 migration are documented above.

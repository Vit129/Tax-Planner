import React, { useMemo } from 'react';
import {
  TaxEasyApp,
  TaxIncomeTabs,
  TAX_UI_TH_STRINGS,
  buildSimulatorModel,
  buildSimulatorTargets,
  isSampleBannerVisible,
} from '@vit129/tax-ui';
import STRINGS from '../config/strings';
import OtherIncomeSummary from './OtherIncomeSummary';
import TaxYearSwitch from './TaxYearSwitch';
import {
  toEasyInputs,
  toEasyPlan,
  createEasySimulatorRecalculate,
  buildEasyAiPrompt,
} from '../easyTaxAdapter';

export default function EasyTaxApp({
  companies,
  deductions,
  foreignIncome = 0,
  otherIncome = [],
  onChangeOtherIncome,
  flowState,
  onUpdateFlow,
  simExtra,
  onChangeSimExtra,
  onUpdateCompany,
  onAddCompany,
  onRemoveCompany,
  onUpdateWithholding,
  onResetToAutoWithholding,
  onUpdateDeduction,
  onUpdateRmf,
  onUpdateEsg,
  onResetSample,
  onClearData,
  isSampleData,
  theme,
  onToggleTheme,
  taxYear,
  openYears,
  onSelectYear,
  onOpenAi,
}) {
  const isDark = theme === 'dark';

  const easyInputs = useMemo(
    () => toEasyInputs(companies, deductions),
    [companies, deductions]
  );

  const easyPlan = useMemo(
    () => toEasyPlan(companies, deductions, { foreignIncome, otherIncome }),
    [companies, deductions, foreignIncome, otherIncome]
  );

  // Targets depend only on what was entered, so they are not recomputed while the slider moves.
  const simTargets = useMemo(
    () =>
      buildSimulatorTargets({
        base: easyPlan,
        recalculate: createEasySimulatorRecalculate(companies, deductions, foreignIncome, otherIncome),
      }),
    [companies, deductions, foreignIncome, otherIncome, easyPlan]
  );

  const simModel = useMemo(() => {
    const recalculate = createEasySimulatorRecalculate(companies, deductions, foreignIncome, otherIncome);
    return buildSimulatorModel({
      base: easyPlan,
      simExtra,
      targets: simTargets,
      recalculate,
    });
  }, [companies, deductions, foreignIncome, otherIncome, easyPlan, simExtra, simTargets]);

  const labels = useMemo(
    () => ({
      ...TAX_UI_TH_STRINGS,
      AI_HOUSES: STRINGS.DEFAULT_AI_HOUSES,
      VAL_TAX_FORM_90: STRINGS.VAL_TAX_FORM_90,
    }),
    []
  );

  const handleBuildAiPrompt = (params) =>
    buildEasyAiPrompt(params, { basePlan: easyPlan, taxYear });

  const hasSavedOwnData = Boolean(flowState?.hasSavedOwnData);
  const sampleBannerShown = isSampleBannerVisible({ isSampleData, hasSavedOwnData });


  return (
    <div className="easy-tax-shell min-h-screen bg-background text-foreground" data-theme={theme}>
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-end gap-2 px-4 pt-3">
        <TaxYearSwitch years={openYears} selectedYear={taxYear.ce} onSelectYear={onSelectYear} />
        {!sampleBannerShown && (
          <button
            type="button"
            className="min-h-9 rounded-lg border border-border bg-card px-3 py-1 text-xs font-semibold text-foreground transition-colors hover:bg-secondary cursor-pointer"
            onClick={onResetSample}
            data-testid="btn-load-sample"
          >
            {STRINGS.BTN_LOAD_SAMPLE}
          </button>
        )}
        <button
          type="button"
          className="min-h-9 rounded-lg border border-border bg-card px-3 py-1 text-xs font-semibold text-foreground transition-colors hover:bg-secondary cursor-pointer"
          onClick={onToggleTheme}
          data-testid="btn-toggle-theme"
        >
          {STRINGS.BTN_TOGGLE_THEME(isDark)}
        </button>
      </div>

      <TaxEasyApp
        renderIncomeStep={(salary) => (
          <TaxIncomeTabs salary={salary} entries={otherIncome} onChange={onChangeOtherIncome} labels={labels} />
        )}
        incomeSummary={<OtherIncomeSummary plan={easyPlan} />}
        inputs={easyInputs}
        plan={easyPlan}
        flowState={flowState}
        onUpdateFlow={onUpdateFlow}
        simExtra={simExtra}
        simModel={simModel}
        onChangeSimExtra={onChangeSimExtra}
        onUpdateCompany={onUpdateCompany}
        onAddCompany={onAddCompany}
        onRemoveCompany={onRemoveCompany}
        onUpdateWithholding={onUpdateWithholding}
        onResetToAutoWithholding={onResetToAutoWithholding}
        onUpdateDeduction={onUpdateDeduction}
        onUpdateRmf={onUpdateRmf}
        onUpdateEsg={onUpdateEsg}
        onResetSample={onResetSample}
        onClearData={onClearData}
        isSampleData={isSampleData}
        taxYear={taxYear}
        labels={labels}
        buildAiPrompt={handleBuildAiPrompt}
        onOpenAi={onOpenAi}
      />

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 pb-40">
        <div
          className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs text-destructive"
          role="note"
          data-testid="disclaimer-banner"
        >
          <b>{STRINGS.DISCLAIMER_BOLD}</b> {STRINGS.DISCLAIMER_TEXT}
        </div>
      </div>
    </div>
  );
}

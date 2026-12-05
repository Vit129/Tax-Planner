import React from 'react';
import STRINGS from '../config/strings';
import { formatBaht } from '../easyTaxAdapter';

export default function OtherIncomeSummary({ plan }) {
  const other = plan?.otherIncomeSummary;
  if (!other || (other.includedIncome === 0 && other.excludedIncome === 0)) return null;
  const format = formatBaht;
  return (
    <section className="grid gap-2 rounded-xl border border-border bg-card p-3.5 text-xs text-card-foreground">
      <strong className="font-display text-sm text-foreground">{STRINGS.OTHER_TITLE}</strong>
      {other.incompleteCategories?.length > 0 && (
        <div role="alert" className="font-medium text-destructive">
          {STRINGS.OTHER_SUMMARY_INCOMPLETE}
        </div>
      )}
      <div>{STRINGS.OTHER_SALARY}: <span className="font-mono">{format(plan.domesticIncome)}</span></div>
      <div>{STRINGS.OTHER_SUMMARY}: <span className="font-mono">{format(other.includedIncome)}</span></div>
      <div>{STRINGS.OTHER_EXCLUDED_SUMMARY}: <span className="font-mono">{format(other.excludedIncome)}</span></div>
      <div>{STRINGS.OTHER_DIVIDEND_CREDIT}: <span className="font-mono">{format(other.dividendTaxCredit)}</span></div>
      {plan.taxMethods?.applies && (
        <div className="mt-1 grid gap-1 border-t border-border pt-2">
          <strong className="text-foreground">{STRINGS.OTHER_METHODS}</strong>
          <div>{STRINGS.OTHER_METHOD1}: <span className="font-mono">{format(plan.taxMethods.progressiveTax)}</span></div>
          <div>
            {STRINGS.OTHER_METHOD2}: <span className="font-mono">{format(plan.taxMethods.calculated)}</span>{' '}
            {plan.taxMethods.exempt && STRINGS.OTHER_METHOD2_EXEMPT}
          </div>
          <div>{STRINGS.OTHER_METHOD_USED}: <span className="font-semibold text-primary">{plan.taxMethods.selectedMethod}</span></div>
        </div>
      )}
    </section>
  );
}

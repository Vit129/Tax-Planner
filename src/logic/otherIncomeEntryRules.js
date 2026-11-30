// Field resets when the user changes an other-income entry's type or 40(4) kind.
// exclusionKind is only set when an entry is excluded, never on an included one.
const SUBTYPES = { '3': 'rights', '5': 'building', '6': 'medical' };

export function resetEntryForType(item, type) {
  const subType = SUBTYPES[type];
  const expenseMethod = type === '8' ? 'actual' : ['2', '4'].includes(type) ? undefined : 'standard';
  const { exclusionKind: _dropped, ...rest } = item;
  return { ...rest, type, subType, expenses: undefined, actualExpense: 0, actualExpenseEntered: false, expenseMethod, electionGroup: type === '4' ? 'interest' : undefined, treatment: 'included', dividendCorpTaxRate: undefined };
}

export function resetEntryForKind(item, group, priorTreatment) {
  const eligible = ['interest', 'thai_dividend'].includes(group);
  const { exclusionKind: _dropped, ...rest } = item;
  const treatment = eligible ? priorTreatment || 'included' : 'included';
  return { ...rest, electionGroup: group, treatment, ...(treatment === 'excluded' ? { exclusionKind: 'final' } : {}), dividendCorpTaxRate: undefined };
}

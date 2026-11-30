import { describe, expect, it } from 'vitest';
import { resetEntryForType, resetEntryForKind } from '../src/logic/otherIncomeEntryRules.js';
import { summarizeOtherIncome } from '../src/logic/otherIncome.js';

const base = { type: '2', gross: 10000, withholding: 0, treatment: 'included' };

describe('[BE-UT] other income entry field resets', () => {
  it.each(['3', '4', '5', '6', '7', '8'])('[TC-OTHER-UT-101][BE-UT][Edge] changing the type to 40(%s) keeps the entry summarizable', (type) => {
    const entry = resetEntryForType({ ...base, exclusionKind: 'final' }, type);
    expect(entry).not.toHaveProperty('exclusionKind');
    expect(() => summarizeOtherIncome([entry], 0)).not.toThrow();
  });
  it('[TC-OTHER-UT-102][BE-UT][Edge] choosing a non-eligible 40(4) kind keeps the entry summarizable', () => {
    const entry = resetEntryForKind({ ...base, type: '4', electionGroup: 'interest' }, 'other_investment');
    expect(entry).toMatchObject({ electionGroup: 'other_investment', treatment: 'included' });
    expect(() => summarizeOtherIncome([entry], 0)).not.toThrow();
  });
  it('[TC-OTHER-UT-103][BE-UT][Success] an eligible kind inherits the prior excluded election with a final exclusion', () => {
    const entry = resetEntryForKind({ ...base, type: '4' }, 'thai_dividend', 'excluded');
    expect(entry).toMatchObject({ treatment: 'excluded', exclusionKind: 'final' });
  });
});

import { describe, it, expect } from 'vitest';
import { compareIncomeTaxMethods } from '../src/logic/incomeTaxMethods.js';

describe('[BE-UT] annual tax method comparison', () => {
  it('[TC-TAXMETHOD-UT-001][BE-UT][Edge] excludes method 2 below the income threshold', () => {
    expect(compareIncomeTaxMethods(200, 119999).applies).toBe(false);
  });
  it('[TC-TAXMETHOD-UT-002][BE-UT][Edge] includes method 2 exactly at the 120,000 threshold', () => {
    expect(compareIncomeTaxMethods(0, 120000)).toMatchObject({ applies: true, calculated: 600, exempt: true, taxBeforeCredits: 0 });
  });
  it('[TC-TAXMETHOD-UT-003][BE-UT][Edge] exempts method 2 up to and including 5000 baht', () => {
    expect(compareIncomeTaxMethods(200, 1000000)).toMatchObject({ applies: true, calculated: 5000, exempt: true, taxBeforeCredits: 200 });
  });
  it('[TC-TAXMETHOD-UT-004][BE-UT][Success] selects method 2 when it is higher and not exempt', () => {
    expect(compareIncomeTaxMethods(4000, 1200000)).toMatchObject({ calculated: 6000, exempt: false, selectedMethod: 2, taxBeforeCredits: 6000 });
  });
  it('[TC-TAXMETHOD-UT-005][BE-UT][Alternative] selects progressive tax when it is higher', () => {
    expect(compareIncomeTaxMethods(7000, 1200000).taxBeforeCredits).toBe(7000);
  });
  it('[TC-TAXMETHOD-UT-006][BE-UT][Edge] rejects invalid amounts', () => {
    expect(() => compareIncomeTaxMethods(0, -1)).toThrow(RangeError);
  });
});

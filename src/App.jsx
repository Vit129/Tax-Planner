import { getStorageItem, setStorageItem } from './io/storage.js';
import { loadSavedPlan, restoreField, restoreOtherIncome } from './io/savedPlan.js';
import React, { useState, useEffect, useMemo } from 'react';
import { INITIAL_FLOW_STATE } from '@vit129/tax-ui';
import EasyTaxApp from './ui/EasyTaxApp';
import STRINGS from './config/strings';
import { getTaxYearMetadata } from './logic/taxLogic';
import { DEFAULT_DATA_YEAR, getOpenTaxYears, viewYear, writeYear } from './logic/planYears';
import { evalNumber } from './logic/evalExpression';
import {
  fromCoreCompany,
  createNextTpCompany,
  applyEasyDeductionUpdate,
  hasTaxSummaryData,
  buildAiChatUrl,
} from './easyTaxAdapter';

const STORAGE_KEY = 'TAX_PLANNER_DATA_V2';
const THEME_STORAGE_KEY = 'TAX_PLANNER_THEME';

function createEmptyCompany(overrides = {}) {
  return {
    name: '',
    baseSalary: '',
    startMonth: 1,
    endMonth: 12,
    bonusFixedMonths: '',
    bonusVariable: '',
    pvdRateEmp: '',
    pvdRateCo: '',
    withholdingTax: '',
    salaryAdjustments: [],
    monthlyOverrides: {},
    otMonthly: {},
    ...overrides,
  };
}

const DEFAULT_SAMPLE_COMPANIES = [
  createEmptyCompany({
    name: STRINGS.SAMPLE_COMPANY_A_NAME,
    baseSalary: '40000',
    startMonth: 1,
    endMonth: 3,
    bonusFixedMonths: '0',
    bonusVariable: '0',
    pvdRateEmp: '3',
    pvdRateCo: '3',
    otMonthly: { 2: 3000 },
  }),
  createEmptyCompany({
    name: STRINGS.SAMPLE_COMPANY_B_NAME,
    baseSalary: '48000',
    startMonth: 4,
    endMonth: 12,
    bonusFixedMonths: '1.5',
    bonusVariable: '0',
    pvdRateEmp: '5',
    pvdRateCo: '5',
    salaryAdjustments: [{ month: 9, salary: 52000 }],
    otMonthly: { 6: 2500, 9: 5000 },
  }),
];

const DEFAULT_SAMPLE_DEDUCTIONS = {
  hasSpouse: false,
  childrenCount: 0,
  parentsCount: 1,
  lifeInsurance: '20000',
  healthInsurance: '12000',
  rmf: '30000',
  thaiEsg: '10000',
};

const EMPTY_DEDUCTIONS = {
  hasSpouse: false,
  childrenCount: 0,
  parentsCount: 0,
  lifeInsurance: '',
  healthInsurance: '',
  rmf: '',
  thaiEsg: '',
};

function cloneCompanies(list) {
  return (list || []).map((c) =>
    createEmptyCompany({
      ...c,
      salaryAdjustments: Array.isArray(c.salaryAdjustments)
        ? c.salaryAdjustments.map((adj) => ({ ...adj }))
        : [],
      monthlyOverrides: { ...(c.monthlyOverrides || {}) },
      otMonthly: { ...(c.otMonthly || {}) },
    })
  );
}

const BLANK_YEAR = {
  companies: [createEmptyCompany()],
  deductions: EMPTY_DEDUCTIONS,
  foreignIncome: 0,
  otherIncome: [],
};

export default function App() {
  const [now] = useState(() => new Date());
  const [selectedYear, setSelectedYear] = useState(() => getTaxYearMetadata(now).ce);
  const taxYear = useMemo(() => getTaxYearMetadata(now, selectedYear), [now, selectedYear]);
  const openYears = useMemo(() => getOpenTaxYears(now), [now]);

  const [theme, setTheme] = useState(() => getStorageItem(THEME_STORAGE_KEY) || 'light');

  const [plan, setPlan] = useState(() => {
    const saved = loadSavedPlan(STORAGE_KEY);
    const restore = (step, fallback) => restoreField(STORAGE_KEY, saved, step, fallback);
    return {
      isSampleMode: restore((data) => Boolean(data.isSampleMode), () => true),
      companies: restore(
        (data) => cloneCompanies(Array.isArray(data.companies) && data.companies.length > 0 ? data.companies : DEFAULT_SAMPLE_COMPANIES),
        () => cloneCompanies(DEFAULT_SAMPLE_COMPANIES)
      ),
      deductions: restore(
        (data) => (data.deductions ? { ...EMPTY_DEDUCTIONS, ...data.deductions } : { ...DEFAULT_SAMPLE_DEDUCTIONS }),
        () => ({ ...DEFAULT_SAMPLE_DEDUCTIONS })
      ),
      foreignIncome: restore((data) => evalNumber(data.foreignIncome), () => 0),
      otherIncome: restoreOtherIncome(STORAGE_KEY, saved),
      dataYear: restore((data) => Number(data.dataYear) || DEFAULT_DATA_YEAR, () => selectedYear),
      yearArchive: restore((data) => data.yearArchive || {}, () => ({})),
    };
  });

  const { companies, deductions, foreignIncome, otherIncome, isSampleMode } = useMemo(
    () => viewYear(plan, selectedYear, BLANK_YEAR),
    [plan, selectedYear]
  );
  const updateYear = (updater) => setPlan((prev) => writeYear(prev, selectedYear, BLANK_YEAR, updater));
  const updateCompanies = (updater) => updateYear((prev) => ({ companies: updater(prev.companies) }));
  const updateDeduction = (field, val) =>
    updateYear((prev) => ({ deductions: applyEasyDeductionUpdate(prev.deductions, field, val) }));

  const [flowState, setFlowState] = useState(() => ({
    ...INITIAL_FLOW_STATE,
    isSummaryMode: hasTaxSummaryData(companies, deductions, foreignIncome, otherIncome),
  }));

  const [simExtra, setSimExtra] = useState({
    extraRmf: 0,
    extraEsg: 0,
  });

  useEffect(() => {
    try {
      setStorageItem(
        STORAGE_KEY,
        JSON.stringify({
          companies: plan.companies,
          deductions: plan.deductions,
          foreignIncome: plan.foreignIncome,
          otherIncomes: plan.otherIncome,
          isSampleMode: plan.isSampleMode,
          dataYear: plan.dataYear,
          yearArchive: plan.yearArchive,
        })
      );
    } catch (error) {
      console.warn('Plan could not be saved', error);
    }
  }, [plan]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      setStorageItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleStartOwn = () => {
    updateYear(() => ({ ...BLANK_YEAR, isSampleMode: false }));
    setSimExtra({ extraRmf: 0, extraEsg: 0 });
    setFlowState({
      ...INITIAL_FLOW_STATE,
      hasSavedOwnData: true,
      isSummaryMode: false,
    });
  };

  const handleLoadSample = () => {
    updateYear(() => ({
      companies: cloneCompanies(DEFAULT_SAMPLE_COMPANIES),
      deductions: { ...DEFAULT_SAMPLE_DEDUCTIONS },
      foreignIncome: 0,
      otherIncome: [],
      isSampleMode: true,
    }));
    setSimExtra({ extraRmf: 0, extraEsg: 0 });
    setFlowState({
      ...INITIAL_FLOW_STATE,
      hasSavedOwnData: false,
      isSummaryMode: true,
    });
  };

  const handleUpdateCompany = (idx, nextCore) => {
    updateCompanies((prev) =>
      prev.map((c, i) => (i === idx ? fromCoreCompany(nextCore, c) : c))
    );
  };

  const handleAddCompany = () => {
    updateCompanies((prev) => [
      ...prev,
      createNextTpCompany(prev, STRINGS.COMPANY_DEFAULT_PREFIX),
    ]);
  };

  const handleRemoveCompany = (idx) => {
    updateCompanies((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));
  };

  const handleUpdateWithholding = (idx, val) => {
    updateCompanies((prev) =>
      prev.map((c, i) =>
        i === idx
          ? {
              ...c,
              withholdingTax:
                val === null || val === undefined || String(val).trim() === ''
                  ? ''
                  : evalNumber(val),
            }
          : c
      )
    );
  };

  const handleResetToAutoWithholding = () => {
    updateCompanies((prev) => prev.map((c) => ({ ...c, withholdingTax: '' })));
  };

  const handleUpdateDeduction = (field, val) => {
    updateDeduction(field, val);
  };

  // A new real amount changes the remaining room, so any what-if purchase starts over.
  const handleUpdateFund = (field, val) => {
    setSimExtra({ extraRmf: 0, extraEsg: 0 });
    updateDeduction(field, val);
  };

  const handleSelectYear = (year) => {
    setSelectedYear(year);
    setSimExtra({ extraRmf: 0, extraEsg: 0 });
  };

  return (
    <EasyTaxApp
      companies={companies}
      deductions={deductions}
      foreignIncome={foreignIncome}
      otherIncome={otherIncome}
      onChangeOtherIncome={(next) => updateYear(() => ({ otherIncome: next }))}
      flowState={flowState}
      onUpdateFlow={setFlowState}
      simExtra={simExtra}
      onChangeSimExtra={setSimExtra}
      onUpdateCompany={handleUpdateCompany}
      onAddCompany={handleAddCompany}
      onRemoveCompany={handleRemoveCompany}
      onUpdateWithholding={handleUpdateWithholding}
      onResetToAutoWithholding={handleResetToAutoWithholding}
      onUpdateDeduction={handleUpdateDeduction}
      onUpdateRmf={(val) => handleUpdateFund('rmf', val)}
      onUpdateEsg={(val) => handleUpdateFund('thaiEsg', val)}
      onResetSample={handleLoadSample}
      onClearData={handleStartOwn}
      isSampleData={isSampleMode}
      theme={theme}
      onToggleTheme={handleToggleTheme}
      taxYear={taxYear}
      openYears={openYears}
      onSelectYear={handleSelectYear}
      onOpenAi={(provider, prompt) => window.open(buildAiChatUrl(provider, prompt), '_blank', 'noopener,noreferrer')}
    />
  );
}

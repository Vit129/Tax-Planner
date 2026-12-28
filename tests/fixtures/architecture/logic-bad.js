import React from 'react';
import EasyTaxApp from '../../../src/ui/EasyTaxApp.jsx';
import { loadPlan } from '../../../src/io/storage.js';

export async function badLogic() {
  const mod = await import('../../../src/ui/TaxYearSwitch.jsx');
  const req = require('../../../src/io/savedPlan.js');
  const url = 'https://example.com/api';
  return { mod, req, w: window.location, d: document.title, s: localStorage.getItem('k'), r: fetch(url) };
}
export const saved = () => globalThis.localStorage;

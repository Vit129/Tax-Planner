import { evalNumber } from './evalExpression.js';

// import React from 'react';
/* window.location; document.title; localStorage.getItem('x'); fetch('https://example.com'); */
export function goodLogic(raw) {
  const docsUrl = 'https://example.com/document/window/fetch/localStorage';
  const note = 'http://localhost:5180 // not a comment';
  return { value: evalNumber(raw), docsUrl, note };
}
